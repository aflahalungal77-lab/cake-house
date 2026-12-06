const crypto = require("crypto");
const { isAuthorized } = require("./_admin-auth");

function respond(res, status, data) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  return res.status(status).end(JSON.stringify(data));
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return respond(res, 405, { error: "Method not allowed" });
  }

  if (!process.env.ADMIN_KEY || !isAuthorized(req)) {
    return respond(res, 401, { error: "Admin authorization failed. Please sign in again." });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return respond(res, 503, {
      error: "Cloudinary is not fully configured. Check CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in Vercel Production."
    });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "the-cake-house/products";
  const signature = crypto.createHash("sha1")
    .update("folder=" + folder + "&timestamp=" + timestamp + apiSecret)
    .digest("hex");

  return respond(res, 200, { cloudName, apiKey, timestamp, signature, folder });
};
