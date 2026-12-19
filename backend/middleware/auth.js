import jwt from "jsonwebtoken";
import User from "../models/user.js";

export async function protect(req, res, next) {
  const token = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : "";
  if (!token) return res.status(401).json({ message: "Authentication required." });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: "Account not found. Please sign in again." });
    if ((payload.tokenVersion || 0) !== (user.tokenVersion || 0)) return res.status(401).json({ message: "Your session has expired. Please sign in again." });
    if (user.suspendedAt) return res.status(403).json({ message: "This account is suspended. Contact support for help." });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Your session is invalid or has expired." });
  }
}

export async function optionalAuth(req, _res, next) {
  const token = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : "";
  if (!token) return next();
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    if (user && !user.suspendedAt && (payload.tokenVersion || 0) === (user.tokenVersion || 0)) req.user = user;
  } catch {
    // Public endpoints remain accessible when an optional session has expired.
  }
  return next();
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") return res.status(403).json({ message: "Admin access required." });
  next();
}

export function requireVerified(req, res, next) {
  if (!["verified", "pro"].includes(req.user?.memberStatus)) return res.status(403).json({ message: "Complete two mutually confirmed exchanges with feedback to unlock this feature." });
  next();
}

export function requirePro(req, res, next) {
  if (req.user?.instructorStatus !== "approved" || req.user?.memberStatus !== "pro") return res.status(403).json({ message: "An approved Pro Instructor account is required." });
  next();
}
