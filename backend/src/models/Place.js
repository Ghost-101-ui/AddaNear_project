import mongoose from "mongoose";

const placeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    tags: [{ type: String }],
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    address: String,
    city: { type: String, default: "Vadodara", index: true },
    images: [{ type: String }],
    ratings: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    priceLevel: { type: Number, default: 2 },
    description: String,
    timings: { type: String, default: "10:00 AM - 11:00 PM" },
    socialLinks: {
      instagram: String,
      website: String
    },
    verified: { type: Boolean, default: false },
    trendingScore: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

placeSchema.index({ name: "text", category: "text", tags: "text", city: "text" });
placeSchema.index({ latitude: 1, longitude: 1 });

export default mongoose.model("Place", placeSchema);
