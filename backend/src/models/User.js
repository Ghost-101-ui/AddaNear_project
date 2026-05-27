import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    supabaseId: { type: String, index: true, unique: true, sparse: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    profilePhoto: String,
    bio: { type: String, trim: true, maxlength: 240 },
    homeCity: { type: String, default: "Vadodara" },
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: "Place" }],
    badges: [{ type: String }]
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
