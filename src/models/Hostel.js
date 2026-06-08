import mongoose from "mongoose";

const hostelSchema = new mongoose.Schema(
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
    roomsAvailable: { type: Number, default: 1, min: 0 },
    amenities: { type: [String], default: [] },
    gender: {
      type: String,
      enum: ["male", "female", "co-ed"],
      default: "co-ed",
    },
    foodIncluded: { type: Boolean, default: false },
    // Extra fields from frontend
    images: { type: [String], default: [] },
    featuredImage: { type: String, default: "" },
    description: { type: String, default: "" },
    sharingType: { type: String, default: "" },
    attachedBathroom: { type: String, default: "" },
    deposit: { type: Number, default: 0 },
    furnishing: { type: String, default: "" },
    floor: { type: String, default: "" },
    available: { type: String, default: "" },
    offers: { type: String, default: "" },
    rules: { type: String, default: "" },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

hostelSchema.index({ location: 1, gender: 1 });
hostelSchema.index({ rent: 1 });
hostelSchema.index({ userId: 1 }, { unique: true });

const Hostel = mongoose.model("Hostel", hostelSchema);
export default Hostel;
