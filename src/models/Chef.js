import mongoose from "mongoose";

const chefSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    location: { type: String, required: true, trim: true, index: true },
    cuisine: {
      type: String,
      enum: ["indian", "chinese", "italian", "continental", "multi-cuisine"],
      required: true,
    },
    price: { type: Number, required: true, min: 0 },
    experience: { type: Number, required: true, min: 0 },
    availability: {
      type: String,
      enum: ["morning", "evening", "both", "full-time"],
      required: true,
    },
    // Extra fields from frontend
    image: { type: String, default: "" },
    idProof: { type: String, default: "" },
    dietary: { type: String, default: "" },
    certifications: { type: String, default: "" },
    description: { type: String, default: "" },
    signatureDishes: { type: String, default: "" },
    specialties: { type: [String], default: [] },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

chefSchema.index({ location: 1, cuisine: 1 });
chefSchema.index({ price: 1 });
chefSchema.index({ userId: 1 }, { unique: true });

const Chef = mongoose.model("Chef", chefSchema);
export default Chef;
