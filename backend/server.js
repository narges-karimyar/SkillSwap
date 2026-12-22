import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import exchangeRoutes from "./routes/exchangeRoutes.js";
import sessionRoutes from "./routes/sessionRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import instructorRoutes from "./routes/instructorRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { bundleRouter, liveClassRouter } from "./routes/courseExtrasRoutes.js";
import skillRoutes from "./routes/skillRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

const envConfig = dotenv.config({
  path: fileURLToPath(new URL("./.env", import.meta.url)),
});

for (const key of [
  "MONGO_URI",
  "JWT_SECRET",
  "ADMIN_EMAILS",
  "FRONTEND_ORIGIN",
  "COURSE_MODERATION_REQUIRED",
]) {
  if (!process.env[key]?.trim() && envConfig.parsed?.[key]) {
    process.env[key] = envConfig.parsed[key];
  }
}

const app = express();
app.disable("x-powered-by");

const allowedOrigins = new Set(
  (process.env.FRONTEND_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => {
      try {
        return new URL(value).origin;
      } catch {
        return value.replace(/\/+$/, "");
      }
    }),
);
allowedOrigins.add("https://skill-swap-lake-sigma.vercel.app");
allowedOrigins.add("https://skill-swap-xuhe.vercel.app");
allowedOrigins.add("https://skill-swap-two-navy.vercel.app");

if (process.env.NODE_ENV !== "production") {
  allowedOrigins.add("http://localhost:5173");
  allowedOrigins.add("http://127.0.0.1:5173");
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin is not allowed by CORS."));
    },
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Connect on demand so Vercel can initialize the function even when the
// database is unavailable. The health endpoint remains independent of MongoDB.
app.use("/api", async (req, res, next) => {
  if (req.path === "/health") return next();

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: "Server configuration error: JWT_SECRET is missing.",
    });
  }

  try {
    await connectDB();
    return next();
  } catch (error) {
    console.error("Database connection failed:", error.message);
    return res.status(503).json({
      message: "Database is unavailable. Check the backend database configuration.",
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/exchanges", exchangeRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/instructors", instructorRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/course-bundles", bundleRouter);
app.use("/api/live-classes", liveClassRouter);
app.use("/api/skills", skillRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/admin", adminRoutes);

app.use("/api", (_req, res) =>
  res.status(404).json({ message: "API route not found." }),
);

app.use((error, _req, res, _next) => {
  if (error?.type === "entity.too.large") {
    return res.status(413).json({
      message:
        "Request is too large. Use an image URL or a smaller profile image.",
    });
  }

  if (error?.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Request body must contain valid JSON.",
    });
  }

  if (error?.name === "CastError") {
    return res.status(400).json({
      message: "Invalid resource identifier.",
    });
  }

  if (error?.message === "Origin is not allowed by CORS.") {
    return res.status(403).json({
      message: "Request origin is not allowed.",
    });
  }

  if (error?.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }

  if (error?.code === 11000) {
    return res.status(409).json({
      message: "That record already exists.",
    });
  }

  console.error("API error:", error.message);

  return res.status(500).json({
    message: "Server error. Please try again.",
  });
});

const PORT = process.env.PORT || 5000;

// Start the local development server only.
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// Export Express app for Vercel.
export default app;
