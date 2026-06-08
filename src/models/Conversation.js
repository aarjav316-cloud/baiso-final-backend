import mongoose from "mongoose";

const ConversationSchema = new mongoose.Schema(
  {
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    lastMessage: {
      text: { type: String, default: "" },
      sender: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      createdAt: { type: Date, default: Date.now },
    },
    // Provider info for display
    providerType: {
      type: String,
      enum: ["maid", "chef", "tiffin", "hostel", "flat"],
      default: "maid",
    },
    providerItemId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    providerName: {
      type: String,
      default: "",
    },
    providerImage: {
      type: String,
      default: "",
    },
    unreadCount: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient participant lookups
ConversationSchema.index({ participants: 1 });
ConversationSchema.index({ updatedAt: -1 });

const Conversation = mongoose.model("Conversation", ConversationSchema);

export default Conversation;
