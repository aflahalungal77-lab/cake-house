const crypto = require("crypto");

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function sessionToken() {
  return crypto.createHmac("sha256", process.env.ADMIN_KEY || "")
    .update("the-cake-house-admin-session-v1")
    .digest("hex");
}

function isAuthorized(req) {
  if (!process.env.ADMIN_KEY) return false;
  const raw = (req.headers.cookie || "").split(";").map(v => v.trim())
    .find(v => v.startsWith("cake_admin="));
  if (!raw) return false;
  let supplied = "";
  try { supplied = decodeURIComponent(raw.slice("cake_admin=".length)); }
  catch (_) { return false; }
  return safeEqual(supplied, sessionToken());
}

function setSession(res) {
  res.setHeader("Set-Cookie", "cake_admin=" + sessionToken() +
    "; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=28800");
}

function clearSession(res) {
  res.setHeader("Set-Cookie", "cake_admin=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0");
}

module.exports = { safeEqual, isAuthorized, setSession, clearSession };
