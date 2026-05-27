import mongoose from "mongoose";

mongoose.set("bufferCommands", false);

export function isDBConnected() {
  return mongoose.connection.readyState === 1;
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn("MONGODB_URI is missing. API will run with demo/local fallback data.");
    return false;
  }

  try {
    await mongoose.connect(uri, {
      connectTimeoutMS: 3000,
      serverSelectionTimeoutMS: 3000,
      tlsAllowInvalidCertificates: process.env.MONGODB_RELAX_TLS === "true"
    });
    console.log("MongoDB connected");
    return true;
  } catch (error) {
    console.warn("MongoDB connection failed. API will keep serving demo/local fallback data:", error.message);
    return false;
  }
}
