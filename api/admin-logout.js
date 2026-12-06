const { clearSession } = require("./_admin-auth");

module.exports = async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end(JSON.stringify({ error: "Method not allowed" }));
  }
  clearSession(res);
  return res.status(200).end(JSON.stringify({ success: true }));
};