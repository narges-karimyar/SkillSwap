const attempts = new Map();

export function rateLimit({ windowMs = 15 * 60 * 1000, max = 20, message = "Too many requests. Please try again later." } = {}) {
  return (req, res, next) => {
    const key = `${req.ip}:${req.baseUrl}${req.route?.path || req.path}`;
    const now = Date.now();
    let entry = attempts.get(key);
    if (!entry || entry.resetAt <= now) entry = { count: 0, resetAt: now + windowMs };
    entry.count += 1;
    attempts.set(key, entry);
    if (attempts.size > 10000) {
      for (const [storedKey, value] of attempts) if (value.resetAt <= now) attempts.delete(storedKey);
    }
    res.setHeader("RateLimit-Limit", max);
    res.setHeader("RateLimit-Remaining", Math.max(0, max - entry.count));
    res.setHeader("RateLimit-Reset", Math.ceil(entry.resetAt / 1000));
    if (entry.count > max) return res.status(429).json({ message });
    return next();
  };
}
