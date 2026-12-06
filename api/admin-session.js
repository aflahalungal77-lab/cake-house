const { isAuthorized } = require("./_admin-auth");

module.exports = async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Pragma", "no-cache");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end(JSON.stringify({ authenticated: false, error: "Method not allowed" }));
  }
  if (!process.env.ADMIN_KEY) {
    return res.status(503).end(JSON.stringify({ authenticated: false, error: "Admin login is not configured." }));
  }
  if (!isAuthorized(req)) return res.status(401).end(JSON.stringify({ authenticated: false }));
  return res.status(200).end(JSON.stringify({ authenticated: true }));
};