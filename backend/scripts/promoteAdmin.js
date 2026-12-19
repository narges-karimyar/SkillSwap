import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/user.js";

const envConfig = dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });
for (const key of ["MONGO_URI", "ADMIN_EMAILS"]) {
  if (!process.env[key]?.trim() && envConfig.parsed?.[key]) process.env[key] = envConfig.parsed[key];
}
const email = String(process.argv[2] || "").trim().toLowerCase();
const configuredAdmins = (process.env.ADMIN_EMAILS || "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean);

if (!email || !configuredAdmins.includes(email)) {
  console.error("Provide an account email listed in backend/.env ADMIN_EMAILS.");
  process.exitCode = 1;
} else {
  try {
    await connectDB();
    const user = await User.findOne({ email });
    if (!user) throw new Error("Create and sign in to the account before promoting it.");
    user.role = "admin";
    await user.save();
    console.log(`Admin role granted to ${user.email}.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
