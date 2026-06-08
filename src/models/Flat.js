import mongoose from "mongoose";

const flatSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    location: { type: String, required: true, trim: true, index: true },
    rent: { type: Number, required: true, min: 0 },
    bhk: {
      type: String,
      enum: ["1RK", "1BHK", "2BHK", "3BHK", "4BHK", "5BHK"],
      required: true,
    },
    furnished: {
      type: String,
      enum: ["fully-furnished", "semi-furnished", "unfurnished"],
      required: true,
    },
    deposit: { type: Number, default: 0, min: 0 },
    availableFrom: { type: Date, default: Date.now },
    // Extra fields from frontend
    images: { type: [String], default: [] },
    featuredImage: { type: String, default: "" },
    description: { type: String, default: "" },
    area: { type: String, default: "" },
    bathrooms: { type: String, default: "" },
    balconies: { type: String, default: "" },
    preferences: { type: String, default: "" },
    noticePeriod: { type: String, default: "" },
    floor: { type: String, default: "" },
    available: { type: String, default: "" },
    rules: { type: String, default: "" },
    amenities: { type: [String], default: [] },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

flatSchema.index({ location: 1, bhk: 1 });
flatSchema.index({ rent: 1 });
flatSchema.index({ userId: 1 }, { unique: true });

const Flat = mongoose.model("Flat", flatSchema);
export default Flat;
