import express from "express";
import TasteHuntProgress from "../models/TasteHuntProgress.js";
import User from "../models/User.js";
import { isDBConnected } from "../config/db.js";
import { tasteHuntCheckpoints } from "../data/demo.js";

const router = express.Router();

router.get("/:userId/:city", async (req, res) => {
  try {
    if (!isDBConnected()) {
      return res.json({
        city: req.params.city,
        checkpoints: tasteHuntCheckpoints,
        visitedPlaces: ["Mahakali Sev Usal", "Eat Punjab"],
        progressPercentage: 50,
        badgeUnlocked: false
      });
    }

    const progress = await TasteHuntProgress.findOne({
      userId: req.params.userId,
      city: req.params.city
    });

    res.json({
      city: req.params.city,
      checkpoints: tasteHuntCheckpoints,
      visitedPlaces: progress?.visitedPlaces || [],
      progressPercentage: progress?.progressPercentage || 0,
      badgeUnlocked: progress?.badgeUnlocked || false
    });
  } catch (error) {
    res.json({
      city: req.params.city,
      checkpoints: tasteHuntCheckpoints,
      visitedPlaces: ["Mahakali Sev Usal", "Eat Punjab"],
      progressPercentage: 50,
      badgeUnlocked: false
    });
  }
});

router.post("/:userId/:city/visit", async (req, res) => {
  try {
    if (!isDBConnected()) {
      return res.status(503).json({ message: "Database is offline. Add MongoDB IP access to save Taste Hunt progress." });
    }

    const { placeName } = req.body;
    const existing = await TasteHuntProgress.findOne({
      userId: req.params.userId,
      city: req.params.city
    });

    const visited = Array.from(new Set([...(existing?.visitedPlaces || []), placeName]));
    const progressPercentage = Math.round((visited.length / tasteHuntCheckpoints.length) * 100);
    const badgeUnlocked = progressPercentage >= 100;

    const progress = await TasteHuntProgress.findOneAndUpdate(
      { userId: req.params.userId, city: req.params.city },
      { visitedPlaces: visited, progressPercentage, badgeUnlocked },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    if (badgeUnlocked) {
      await User.findByIdAndUpdate(req.params.userId, {
        $addToSet: { badges: `TasteHunter - ${req.params.city}` }
      });
    }

    res.json({ ...progress.toObject(), checkpoints: tasteHuntCheckpoints });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
