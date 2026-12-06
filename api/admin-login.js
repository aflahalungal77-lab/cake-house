const { safeEqual, setSession } = require("./_admin-auth");

module.exports = async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Pragma", "no-cache");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end(JSON.stringify({ error: "Method not allowed" }));
  }
  if (!process.env.ADMIN_KEY) {
    return res.status(503).end(JSON.stringify({ error: "Admin login is not configured. Add ADMIN_KEY in Vercel Environment Variables for Production, then redeploy." }));
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (_) { body = null; }
  }
  const password = body && typeof body.password === "string" ? body.password : "";
  if (!password || !safeEqual(password, process.env.ADMIN_KEY)) {
    return res.status(401).end(JSON.stringify({ error: "Incorrect admin key. Check the key and try again." }));
  }

  setSession(res);
  return res.status(200).end(JSON.stringify({ success: true }));
};