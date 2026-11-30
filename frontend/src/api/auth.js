const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function postAuthRequest(path, payload) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Could not reach the server. Make sure the backend is running.");
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.message || "Something went wrong. Please try again.");
  }

  return result;
}

export function registerUser(details) {
  return postAuthRequest("register", details);
}

export function loginUser(details) {
  return postAuthRequest("login", details);
}
