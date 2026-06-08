import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";
import User from "../models/User.js";
import { isUserOnline } from "../configs/socket.js";

// Generate a consistent conversation ID from two user IDs
const getConversationId = (userId1, userId2) => {
  return [userId1, userId2].sort().join("_");
};

// Get or create a conversation
export const getOrCreateConversation = async (req, res) => {
  try {
    const { participantId, providerType, providerItemId, providerName, providerImage } = req.body;
    const userId = req.user._id.toString();

    if (!participantId) {
      return res.status(400).json({ success: false, message: "Participant ID is required" });
    }

    const conversationId = getConversationId(userId, participantId);

    let conversation = await Conversation.findOne({
      participants: { $all: [userId, participantId] },
    }).populate("participants", "name phone profilePhoto");

    if (!conversation) {
      conversation = new Conversation({
        participants: [userId, participantId],
        providerType: providerType || "maid",
        providerItemId: providerItemId || null,
        providerName: providerName || "",
        providerImage: providerImage || "",
        unreadCount: new Map(),
      });
      await conversation.save();
      conversation = await Conversation.findById(conversation._id).populate(
        "participants",
        "name phone profilePhoto"
      );
    }

    // Check if the other participant is online
    const otherOnline = isUserOnline(participantId);

    res.status(200).json({
      success: true,
      data: {
        ...conversation.toObject(),
        conversationId,
        otherUserOnline: otherOnline,
      },
    });
  } catch (error) {
    console.error("Error in getOrCreateConversation:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get all conversations for the logged-in user
export const getConversations = async (req, res) => {
  try {
    const userId = req.user._id.toString();

    const conversations = await Conversation.find({
      participants: userId,
    })
      .populate("participants", "name phone profilePhoto")
      .sort({ updatedAt: -1 });

    // Add online status for each conversation's other participant
    const enriched = conversations.map((conv) => {
      const other = conv.participants.find(
        (p) => p._id.toString() !== userId
      );
      const unread = conv.unreadCount?.get(userId) || 0;
      return {
        ...conv.toObject(),
        conversationId: getConversationId(
          conv.participants[0]._id.toString(),
          conv.participants[1]._id.toString()
        ),
        otherUser: other,
        otherUserOnline: other ? isUserOnline(other._id.toString()) : false,
        myUnreadCount: unread,
      };
    });

    res.status(200).json({ success: true, data: enriched });
  } catch (error) {
    console.error("Error in getConversations:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get messages for a conversation
export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user._id.toString();
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const messages = await Message.find({ conversationId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Mark unread messages as seen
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

    // Reset unread count for this user in the conversation
    await Conversation.updateOne(
      { participants: { $all: conversationId.split("_") } },
      { $set: { [`unreadCount.${userId}`]: 0 } }
    );

    res.status(200).json({
      success: true,
      data: messages.reverse(),
      pagination: { page, limit },
    });
  } catch (error) {
    console.error("Error in getMessages:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Send a message (REST fallback, primarily use Socket.IO)
export const sendMessage = async (req, res) => {
  try {
    const { conversationId, receiverId, text, image } = req.body;
    const senderId = req.user._id.toString();

    if (!conversationId || !receiverId) {
      return res.status(400).json({
        success: false,
        message: "conversationId and receiverId are required",
      });
    }

    const message = new Message({
      conversationId,
      sender: senderId,
      receiver: receiverId,
      text: text || "",
      image: image || "",
    });

    await message.save();

    // Update conversation's last message
    await Conversation.findOneAndUpdate(
      { participants: { $all: [senderId, receiverId] } },
      {
        lastMessage: {
          text: text || (image ? "📷 Image" : ""),
          sender: senderId,
          createdAt: new Date(),
        },
        $inc: { [`unreadCount.${receiverId}`]: 1 },
      }
    );

    // Emit via socket if available
    const io = req.app.get("io");
    if (io) {
      io.to(receiverId).emit("new_message", message.toObject());
      io.to(receiverId).emit("conversation_updated");
    }

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    console.error("Error in sendMessage:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Mark messages as seen
export const markAsSeen = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user._id.toString();

    const result = await Message.updateMany(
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

    // Notify sender that messages were seen
    const io = req.app.get("io");
    if (io) {
      const otherUserId = conversationId
        .split("_")
        .find((id) => id !== userId);
      if (otherUserId) {
        io.to(otherUserId).emit("messages_seen", {
          conversationId,
          seenBy: userId,
          seenAt: new Date(),
        });
      }
    }

    res.status(200).json({ success: true, data: { modifiedCount: result.modifiedCount } });
  } catch (error) {
    console.error("Error in markAsSeen:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
