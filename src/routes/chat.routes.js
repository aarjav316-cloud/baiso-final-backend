import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  getOrCreateConversation,
  getConversations,
  getMessages,
  sendMessage,
  markAsSeen,
} from "../controllers/chat.controller.js";

const router = Router();

// All chat routes require authentication
router.use(authMiddleware);

// Conversations
router.post("/conversations", getOrCreateConversation);
router.get("/conversations", getConversations);

// Messages
router.get("/messages/:conversationId", getMessages);
router.post("/messages", sendMessage);
router.put("/messages/:conversationId/seen", markAsSeen);

export default router;
