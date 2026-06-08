import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";

// Store user-socket mappings
const userSocketMap = new Map();

export const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "*", // Configure this based on your frontend URL
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Socket.IO authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error("Authentication error: No token provided"));
      }

      // Verify token
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "your-secret-key",
      );

      // Find user
      const user = await User.findById(decoded.userId);

      if (!user) {
        return next(new Error("Authentication error: User not found"));
      }

      // Attach user to socket
      socket.userId = user._id.toString();
      socket.user = user;

      next();
    } catch (error) {
      next(new Error("Authentication error: Invalid token"));
    }
  });

  // Handle connections
  io.on("connection", (socket) => {
    const userId = socket.userId;

    // Store user-socket mapping
    userSocketMap.set(userId, socket.id);

    console.log(`User connected: ${userId} (Socket: ${socket.id})`);

    // Join user to their personal room
    socket.join(userId);

    // Broadcast online status to all connected users
    io.emit("user_online", { userId });

    // Send connection confirmation
    socket.emit("connected", {
      message: "Connected to notification server",
      userId: userId,
    });

    // ═══ Chat Events ═══

    // Send a chat message
    socket.on("send_message", async (data) => {
      try {
        const { conversationId, receiverId, text, image } = data;

        if (!conversationId || !receiverId) return;

        const message = new Message({
          conversationId,
          sender: userId,
          receiver: receiverId,
          text: text || "",
          image: image || "",
        });

        await message.save();

        // Update conversation's last message & unread count
        await Conversation.findOneAndUpdate(
          { participants: { $all: [userId, receiverId] } },
          {
            lastMessage: {
              text: text || (image ? "📷 Image" : ""),
              sender: userId,
              createdAt: new Date(),
            },
            $inc: { [`unreadCount.${receiverId}`]: 1 },
          }
        );

        const msgObj = message.toObject();

        // Send to receiver
        io.to(receiverId).emit("new_message", msgObj);
        // Confirm to sender
        socket.emit("message_sent", msgObj);
        // Notify both about conversation update
        io.to(receiverId).emit("conversation_updated");
        socket.emit("conversation_updated");
      } catch (error) {
        console.error("Socket send_message error:", error);
        socket.emit("message_error", { error: "Failed to send message" });
      }
    });

    // Typing indicator
    socket.on("typing", ({ conversationId, receiverId }) => {
      if (receiverId) {
        io.to(receiverId).emit("user_typing", {
          conversationId,
          userId,
        });
      }
    });

    // Stop typing indicator
    socket.on("stop_typing", ({ conversationId, receiverId }) => {
      if (receiverId) {
        io.to(receiverId).emit("user_stop_typing", {
          conversationId,
          userId,
        });
      }
    });

    // Mark messages as seen
    socket.on("mark_seen", async ({ conversationId, senderId }) => {
      try {
        await Message.updateMany(
          {
            conversationId,
            receiver: userId,
            seen: false,
          },
          {
            seen: true,
            seenAt: new Date(),
          }
        );

        // Reset unread count
        await Conversation.updateOne(
          { participants: { $all: conversationId.split("_") } },
          { $set: { [`unreadCount.${userId}`]: 0 } }
        );

        // Notify the original sender that their messages were seen
        if (senderId) {
          io.to(senderId).emit("messages_seen", {
            conversationId,
            seenBy: userId,
            seenAt: new Date(),
          });
        }
      } catch (error) {
        console.error("Socket mark_seen error:", error);
      }
    });

    // Check if a specific user is online
    socket.on("check_online", ({ targetUserId }) => {
      const online = userSocketMap.has(targetUserId);
      socket.emit("online_status", { userId: targetUserId, online });
    });

    // Handle disconnect
    socket.on("disconnect", () => {
      console.log(`User disconnected: ${userId} (Socket: ${socket.id})`);
      userSocketMap.delete(userId);
      // Broadcast offline status
      io.emit("user_offline", { userId });
    });

    // Handle custom events (optional)
    socket.on("ping", () => {
      socket.emit("pong", { timestamp: Date.now() });
    });
  });

  return io;
};

// Helper function to get socket ID for a user
export const getUserSocketId = (userId) => {
  return userSocketMap.get(userId.toString());
};

// Helper function to emit notification to specific user
export const emitNotificationToUser = (io, userId, notification) => {
  const userIdStr = userId.toString();
  const socketId = userSocketMap.get(userIdStr);

  if (socketId) {
    // User is online, emit notification
    io.to(userIdStr).emit("notification", notification);
    console.log(`Notification sent to user ${userIdStr}`);
    return true;
  } else {
    // User is offline, notification is already saved in DB
    console.log(`User ${userIdStr} is offline, notification saved in DB`);
    return false;
  }
};

// Get all connected users
export const getConnectedUsers = () => {
  return Array.from(userSocketMap.keys());
};

// Check if user is online
export const isUserOnline = (userId) => {
  return userSocketMap.has(userId.toString());
};

export { userSocketMap };
