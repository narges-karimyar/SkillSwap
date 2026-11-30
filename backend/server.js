import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";

const envConfig = dotenv.config({
  path: fileURLToPath(new URL("./.env", import.meta.url)),
});

// Fall back to the project file when a runner has an empty env var pre-defined.
for (const key of ["MONGO_URI", "JWT_SECRET"]) {
  if (!process.env[key]?.trim() && envConfig.parsed?.[key]) {
    process.env[key] = envConfig.parsed[key];
  }
}

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Add it to backend/.env.");
  process.exit(1);
}

try {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
