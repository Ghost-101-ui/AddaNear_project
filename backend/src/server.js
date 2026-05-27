import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import placesRouter from "./routes/places.js";
import tasteHuntRouter from "./routes/tasteHunt.js";
import uploadsRouter from "./routes/uploads.js";
import usersRouter from "./routes/users.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true
  })
);
app.use(express.json({ limit: "10mb" }));

app.get("/", (_req, res) => {
  res.json({ name: "AddaNear API", status: "ok" });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

app.use("/api/places", placesRouter);
app.use("/api/users", usersRouter);
app.use("/api/taste-hunt", tasteHuntRouter);
app.use("/api/uploads", uploadsRouter);

connectDB();

const server = app.listen(port, () => {
  console.log(`AddaNear API running on port ${port}`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Stop the existing backend or set PORT to another value.`);
    process.exit(1);
  }

  console.error("Server failed to start:", error.message);
  process.exit(1);
});

let shuttingDown = false;

function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Received ${signal}. Closing API server...`);

  server.close(async () => {
    await mongoose.disconnect().catch(() => {});
    process.exit(0);
  });

  setTimeout(() => process.exit(0), 3000).unref();
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
