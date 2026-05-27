import mongoose from "mongoose";

const tasteHuntProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    city: { type: String, required: true, default: "Vadodara" },
    visitedPlaces: [{ type: String }],
    progressPercentage: { type: Number, default: 0 },
    badgeUnlocked: { type: Boolean, default: false }
  },
  { timestamps: true }
);

tasteHuntProgressSchema.index({ userId: 1, city: 1 }, { unique: true });

export default mongoose.model("TasteHuntProgress", tasteHuntProgressSchema);
