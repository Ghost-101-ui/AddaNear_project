import express from "express";
import { cloudinary, cloudinaryConfigured } from "../config/cloudinary.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.post("/", upload.array("images", 6), async (req, res) => {
  if (!cloudinaryConfigured) {
    return res.status(400).json({ message: "Cloudinary is not configured" });
  }

  try {
    const uploads = await Promise.all(
      req.files.map(
        (file) =>
          new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
              { folder: "addanear" },
              (error, result) => (error ? reject(error) : resolve(result.secure_url))
            );
            stream.end(file.buffer);
          })
      )
    );

    res.json({ urls: uploads });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
