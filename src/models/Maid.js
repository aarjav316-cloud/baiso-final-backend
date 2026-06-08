import mongoose from "mongoose";

const maidSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    location: { type: String, required: true },
    cookingType: {
      type: String,
      enum: ["veg", "non-veg"],
      required: true,
    },
    price: { type: Number, required: true, min: 0 },
    experience: { type: Number, required: true, min: 0 },
    availability: {
      type: String,
      enum: ["morning", "evening", "both"],
      required: true,
    },
    // Extra fields from frontend
    image: { type: String, default: "" },
    gender: { type: String, default: "" },
    age: { type: String, default: "" },
    idProof: { type: String, default: "" },
    workingHours: { type: String, default: "" },
    reference: { type: String, default: "" },
    description: { type: String, default: "" },
    tasks: { type: String, default: "" },
    skills: { type: [String], default: [] },
    languages: { type: [String], default: [] },
    priceBasis: { type: String, default: "Per Month" },
  },
  { timestamps: true },
);

maidSchema.index({ location: 1 });
maidSchema.index({ price: 1 });

const Maid = mongoose.model("Maid", maidSchema);
export default Maid;
