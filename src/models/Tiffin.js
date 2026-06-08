import mongoose from "mongoose";

const tiffinSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    location: { type: String, required: true, trim: true, index: true },
    foodType: {
      type: String,
      enum: ["veg", "non-veg", "both"],
      required: true,
    },
    price: { type: Number, required: true, min: 0 },
    deliveryAvailable: { type: Boolean, default: false },
    mealType: {
      type: String,
      enum: ["lunch", "dinner", "both"],
      default: "both",
    },
    // Extra fields from frontend
    image: { type: String, default: "" },
    featuredImage: { type: String, default: "" },
    owner: { type: String, default: "" },
    fssai: { type: String, default: "" },
    operatingHours: { type: String, default: "" },
    priceMeal: { type: String, default: "" },
    trial: { type: String, default: "" },
    menu: { type: String, default: "" },
    rules: { type: String, default: "" },
    cuisines: { type: [String], default: [] },
    meals: { type: [String], default: [] },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

tiffinSchema.index({ location: 1, foodType: 1 });
tiffinSchema.index({ price: 1 });
tiffinSchema.index({ userId: 1 }, { unique: true });

const Tiffin = mongoose.model("Tiffin", tiffinSchema);
export default Tiffin;
