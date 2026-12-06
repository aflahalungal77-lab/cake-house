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

function readAdminCookie(req) {
  // Vercel's Node request exposes cookies both in the raw header and,
  // depending on the runtime adapter, through req.cookies.
  const parsed = req.cookies && req.cookies.cake_admin;
  if (typeof parsed === "string" && parsed) return parsed;

  const header = req.headers && (req.headers.cookie || req.headers.Cookie);
  if (typeof header !== "string") return "";
  const item = header.split(";").map(v => v.trim())
    .find(v => v.startsWith("cake_admin="));
  if (!item) return "";
  try { return decodeURIComponent(item.slice("cake_admin=".length)); }
  catch (_) { return ""; }
}

function isAuthorized(req) {
  if (!process.env.ADMIN_KEY) return false;
  const supplied = readAdminCookie(req);
  if (!supplied) return false;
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
