const crypto = require("crypto");

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function isAuthorized(req) {
  if (!process.env.ADMIN_KEY) return false;
  const header = req.headers && (req.headers.authorization || req.headers.Authorization);
  if (typeof header === "string" && /^Bearer\s+/i.test(header)) {
    const supplied = header.replace(/^Bearer\s+/i, "").trim();
    return safeEqual(supplied, process.env.ADMIN_KEY);
  }
  // Backward compatibility with any existing admin cookie.
  const cookies = req.cookies || {};
  let supplied = typeof cookies.cake_admin === "string" ? cookies.cake_admin : "";
  if (!supplied && req.headers && typeof req.headers.cookie === "string") {
    const item = req.headers.cookie.split(";").map(v => v.trim()).find(v => v.startsWith("cake_admin="));
    if (item) { try { supplied = decodeURIComponent(item.slice("cake_admin=".length)); } catch (_) {} }
  }
  if (!supplied) return false;
  const legacy = crypto.createHmac("sha256", process.env.ADMIN_KEY)
    .update("the-cake-house-admin-session-v1").digest("hex");
  return safeEqual(supplied, legacy);
}

module.exports = { safeEqual, isAuthorized };
