import express from "express";
import Favorite from "../models/Favorite.js";
import User from "../models/User.js";
import { isDBConnected } from "../config/db.js";

const router = express.Router();

router.post("/sync", async (req, res) => {
  try {
    const { supabaseId, email, name, profilePhoto, homeCity, bio } = req.body;
    if (!isDBConnected()) {
      return res.json({
        _id: supabaseId || "demo-user",
        supabaseId,
        email,
        name: name || email?.split("@")[0] || "Demo user",
        profilePhoto,
        homeCity: homeCity || "Vadodara",
        bio: bio || "",
        favorites: [],
        offline: true
      });
    }

    const user = await User.findOneAndUpdate(
      { supabaseId },
      {
        $set: { email },
        $setOnInsert: {
          name: name || email?.split("@")[0],
          profilePhoto,
          homeCity: homeCity || "Vadodara",
          bio: typeof bio === "string" ? bio : ""
        }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    if (!isDBConnected()) {
      return res.json({
        _id: req.params.id,
        name: "Demo user",
        email: "",
        homeCity: "Vadodara",
        bio: "",
        profilePhoto: "",
        favorites: [],
        offline: true
      });
    }

    const user = await User.findById(req.params.id).populate("favorites");
    res.json(user);
  } catch (error) {
    res.status(404).json({ message: "User not found" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const updates = {
      ...(typeof req.body.name === "string" ? { name: req.body.name.trim() } : {}),
      ...(typeof req.body.homeCity === "string" ? { homeCity: req.body.homeCity.trim() || "Vadodara" } : {}),
      ...(typeof req.body.profilePhoto === "string" ? { profilePhoto: req.body.profilePhoto.trim() } : {}),
      ...(typeof req.body.bio === "string" ? { bio: req.body.bio.trim() } : {})
    };

    if (!updates.name) {
      return res.status(400).json({ message: "Name is required" });
    }

    if (!isDBConnected()) {
      return res.json({ _id: req.params.id, ...updates, favorites: [], offline: true });
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    }).populate("favorites");

    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.patch("/supabase/:supabaseId", async (req, res) => {
  try {
    const updates = {
      ...(typeof req.body.name === "string" ? { name: req.body.name.trim() } : {}),
      ...(typeof req.body.homeCity === "string" ? { homeCity: req.body.homeCity.trim() || "Vadodara" } : {}),
      ...(typeof req.body.profilePhoto === "string" ? { profilePhoto: req.body.profilePhoto.trim() } : {}),
      ...(typeof req.body.bio === "string" ? { bio: req.body.bio.trim() } : {})
    };

    if (!updates.name) {
      return res.status(400).json({ message: "Name is required" });
    }

    if (!isDBConnected()) {
      return res.json({ _id: req.params.supabaseId, supabaseId: req.params.supabaseId, ...updates, favorites: [], offline: true });
    }

    const user = await User.findOneAndUpdate({ supabaseId: req.params.supabaseId }, updates, {
      new: true,
      runValidators: true
    }).populate("favorites");

    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.post("/:id/favorites/:placeId", async (req, res) => {
  try {
    if (!isDBConnected()) {
      return res.json({ _id: req.params.id, favorites: [req.params.placeId], offline: true });
    }

    await Favorite.findOneAndUpdate(
      { userId: req.params.id, placeId: req.params.placeId },
      { userId: req.params.id, placeId: req.params.placeId },
      { upsert: true }
    );
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { favorites: req.params.placeId } },
      { new: true }
    ).populate("favorites");
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete("/:id/favorites/:placeId", async (req, res) => {
  try {
    if (!isDBConnected()) {
      return res.json({ _id: req.params.id, favorites: [], offline: true });
    }

    await Favorite.findOneAndDelete({ userId: req.params.id, placeId: req.params.placeId });
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $pull: { favorites: req.params.placeId } },
      { new: true }
    ).populate("favorites");
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
