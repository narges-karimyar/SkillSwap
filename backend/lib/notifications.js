import Notification from "../models/notification.js";
import User from "../models/user.js";

export async function createNotification({ user, type, message, resourceType = "", resourceId = null }) {
  if (!user) return null;
  const recipient = await User.findById(user).select("notificationPreferences");
  if (!recipient) return null;
  const preferences = recipient.notificationPreferences || {};
  if ((type === "exchange_request" || type.startsWith("exchange_")) && preferences.swapRequests === false) return null;
  if (type === "new_message" && preferences.newMessages === false) return null;
  if ((type.includes("feedback") || type.includes("review")) && preferences.newReviews === false) return null;
  return Notification.create({ user, type, message, resourceType, resourceId });
}
