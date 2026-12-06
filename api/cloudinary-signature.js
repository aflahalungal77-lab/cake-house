const crypto = require("crypto");
const { isAuthorized } = require("./_admin-auth");

function respond(res, status, data) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  return res.status(status).end(JSON.stringify(data));
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return respond(res, 405, { error: "Method not allowed" });
  }

  if (!process.env.ADMIN_KEY || !isAuthorized(req)) {
    return respond(res, 401, { error: "Please log in to the admin panel again." });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return respond(res, 503, {
      error: "Cloudinary signing is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in Vercel Production, then redeploy."
    });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "the-cake-house/products";
  const toSign = "folder=" + folder + "&timestamp=" + timestamp;
  const signature = crypto.createHash("sha1").update(toSign + apiSecret).digest("hex");

  return respond(res, 200, { cloudName, apiKey, timestamp, signature, folder });
};
