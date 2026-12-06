const { isAuthorized } = require("./_admin-auth");

const REPO = "aflahalungal77-lab/cake-house";
const FILE_PATH = "data/products.json";
const BRANCH = "main";

// Reuse catalogue data and its GitHub blob SHA on warm serverless instances.
let cachedProducts = null;
let cachedSha = null;
let cacheUntil = 0;
const CACHE_TTL_MS = 30 * 1000;

function respond(res, status, data) {
  res.status(status);
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  return res.end(JSON.stringify(data));
}

async function githubRequest(method, body) {
  if (!process.env.GITHUB_TOKEN) throw new Error("GITHUB_TOKEN is missing in Vercel Environment Variables.");
  const headers = {
    Authorization: "Bearer " + process.env.GITHUB_TOKEN,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28"
  };
  if (body) headers["Content-Type"] = "application/json";
  const response = await fetch("https://api.github.com/repos/" + REPO + "/contents/" + FILE_PATH, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const reason = data.message || "GitHub API request failed";
    if (response.status === 401 || response.status === 403) {
      throw new Error("GitHub token is invalid or lacks Contents read/write permission: " + reason);
    }
    throw new Error(reason);
  }
  return data;
}

module.exports = async function handler(req, res) {
  if (req.method === "GET") {
    try {
      if (cachedProducts && Date.now() < cacheUntil) return respond(res, 200, cachedProducts);
      const file = await githubRequest("GET");
      const raw = Buffer.from(file.content.replace(/\\n/g, ""), "base64").toString("utf8");
      cachedProducts = JSON.parse(raw);
      cachedSha = file.sha;
      cacheUntil = Date.now() + CACHE_TTL_MS;
      return respond(res, 200, cachedProducts);
    } catch (error) {
      return respond(res, 502, { error: "Could not load the cake menu. Check GITHUB_TOKEN and data/products.json.", detail: error.message });
    }
  }

  if (req.method !== "PUT") {
    res.setHeader("Allow", "GET, PUT");
    return respond(res, 405, { error: "Method not allowed" });
  }

  if (!process.env.ADMIN_KEY || !process.env.GITHUB_TOKEN) {
    return respond(res, 503, { error: "Admin API is not configured. Add ADMIN_KEY and GITHUB_TOKEN in Vercel Production Environment Variables, then redeploy." });
  }
  if (!isAuthorized(req)) return respond(res, 401, { error: "Your admin session expired. Please log in again." });

  try {
    let payload = req.body;
    if (typeof payload === "string") {
      try { payload = JSON.parse(payload); } catch (_) { payload = null; }
    }
    if (!payload || !Array.isArray(payload.products)) {
      return respond(res, 400, { error: "Invalid product data." });
    }

    const current = cachedSha ? { sha: cachedSha } : await githubRequest("GET");
    const content = Buffer.from(JSON.stringify({ products: payload.products }, null, 2) + "\n").toString("base64");
    const updated = await githubRequest("PUT", {
      message: "Update Cake House product catalogue",
      content,
      sha: current.sha,
      branch: BRANCH
    });
    cachedProducts = { products: payload.products };
    cachedSha = updated.content && updated.content.sha ? updated.content.sha : null;
    cacheUntil = Date.now() + CACHE_TTL_MS;
    return respond(res, 200, { success: true, commit: updated.commit.sha });
  } catch (error) {
    return respond(res, 502, { error: "Could not save the product database.", detail: error.message });
  }
};