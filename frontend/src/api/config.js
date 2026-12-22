const configuredApiUrl = import.meta.env.VITE_API_URL || "https://skill-swap-backend-one.vercel.app";

export const API_BASE_URL = configuredApiUrl.replace(/\/+$/, "");
