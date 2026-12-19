const crypto = require("crypto");
const { put, list, del } = require("@vercel/blob");
const seed = require("./_tracks");
const dashboard = require("./_dashboard");

const TTL = 8 * 3600, WINDOW = 15 * 60e3, MAX_FAILS = 5;
const env = process.env;
const hmac = (s) => crypto.createHmac("sha256", env.SESSION_SECRET).update(s).digest("base64url");
const same = (a, b) => crypto.timingSafeEqual(Buffer.from(hmac(String(a))), Buffer.from(hmac(String(b))));
const cookie = (v, age) => `session=${v}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;

function authed(req) {
  const m = /(?:^|;\s*)session=(\d+)\.([\w-]+)/.exec(req.headers.cookie || "");
  return !!m && Number(m[1]) > Date.now() && same(m[2], hmac("s:" + m[1] + env.ADMIN_PASSWORD));
}
const versions = async (kind) =>
  (await list({ prefix: `cms/${kind}/` })).blobs.sort((a, b) => a.pathname.localeCompare(b.pathname));
async function read(kind) {
  const last = (await versions(kind)).pop();
  return last ? (await fetch(last.url)).json() : null;
}
async function write(kind, data) {
  await put(`cms/${kind}/${Date.now()}.json`, JSON.stringify(data), { access: "public", contentType: "application/json", addRandomSuffix: true });
  const old = (await versions(kind)).slice(0, -5);
  if (old.length) await del(old.map((b) => b.url));
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const send = (code, body) => res.status(code).json(body);
  const a = req.query.a;
  try {
    if (!env.ADMIN_USERNAME || !env.ADMIN_PASSWORD || (env.SESSION_SECRET || "").length < 32)
      if (a !== "content" && a !== "tracks") return send(500, { error: "Admin environment variables are not set." });
    if (a === "content") return send(200, (await read("published")) || {});
    const tracks = async () => (await read("tracks")) || { categories: seed.categories, tracks: seed.tracks };
    if (a === "tracks") {
      const d = await tracks();
      return send(200, { categories: d.categories, tracks: d.tracks.filter((t) => t.published) });
    }
    if (a === "tracks-page") {
      if (!authed(req)) return res.writeHead(302, { Location: "/admin/login" }).end();
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return res.status(200).send(require("./_tracks-page"));
    }
    if (a === "page") {
      if (!authed(req)) return res.writeHead(302, { Location: "/admin/login" }).end();
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return res.status(200).send(dashboard);
    }
    if (req.method === "POST" && req.headers["x-admin"] !== "1") return send(403, { error: "Forbidden" });

    if (a === "login" && req.method === "POST") {
      const ip = hmac(String(req.headers["x-forwarded-for"] || "local").split(",")[0]).slice(0, 24);
      const prefix = `rl/${ip}/`;
      // Record the attempt before checking it, so parallel guesses are counted too.
      const mine = await put(prefix + Date.now(), "1", { access: "public", addRandomSuffix: true });
      const recent = (await list({ prefix })).blobs.filter((b) => Date.now() - new Date(b.uploadedAt) < WINDOW);
      if (recent.length > MAX_FAILS) {
        await del(mine.url);
        return send(429, { error: "Too many attempts. Try again in 15 minutes." });
      }
      const { username = "", password = "" } = req.body || {};
      const ok = same(username, env.ADMIN_USERNAME) & same(password, env.ADMIN_PASSWORD);
      if (!ok) return send(401, { error: "Incorrect username or password." });
      await del(recent.map((b) => b.url).concat(mine.url));
      const exp = Date.now() + TTL * 1000;
      res.setHeader("Set-Cookie", cookie(`${exp}.${hmac("s:" + exp + env.ADMIN_PASSWORD)}`, TTL));
      return send(200, { ok: true });
    }

    if (!authed(req)) return send(401, { error: "Please log in again." });
    if (a === "draft") return send(200, (await read("draft")) || (await read("published")) || {});
    if (a === "tracks-all") return send(200, await tracks());
    if (req.method !== "POST") return send(405, { error: "Method not allowed" });
    if (a === "logout") {
      res.setHeader("Set-Cookie", cookie("", 0));
      return send(200, { ok: true });
    }
    if (a === "save" || a === "publish") {
      const data = req.body;
      // Content is one JSON document (see content-defaults.js). To move to a database, replace read()/write() above.
      if (!data || typeof data !== "object" || Array.isArray(data) || data.version !== 2 || JSON.stringify(data).length > 1000000) return send(400, { error: "Invalid content." });
      const images = (x) => JSON.stringify(x || {}).match(/https:[^"]+\/images\/upload[^"]+/g) || [];
      const before = a === "publish" ? images([await read("published"), await read("draft")]) : [];
      await write("draft", data);
      if (a === "publish") {
        await write("published", data);
        const kept = new Set(images(data));
        const gone = [...new Set(before)].filter((u) => !kept.has(u));
        if (gone.length) await del(gone).catch(console.error);
      }
      return send(200, { ok: true });
    }
    if (a === "tracks-save") {
      let next;
      try { next = seed.clean(req.body); } catch (e) { return send(400, { error: e.message }); }
      const urls = (d) => d.tracks.flatMap((t) => [t.photo, t.layout]).filter((u) => u && u.includes("/images/upload"));
      const before = urls(await tracks()), kept = new Set(urls(next));
      await write("tracks", next);
      const gone = before.filter((u) => !kept.has(u));
      if (gone.length) await del(gone).catch(console.error);
      return send(200, next);
    }
    if (a === "upload") {
      const ext = { "image/jpeg": "jpg", "image/jpg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" }[req.query.type];
      if (!ext || !Buffer.isBuffer(req.body) || req.body.length > 4e6) return send(400, { error: "Use a JPG, PNG, WebP or GIF under 4 MB." });
      const blob = await put(`images/upload.${ext}`, req.body, { access: "public", contentType: req.query.type, addRandomSuffix: true });
      return send(200, { url: blob.url });
    }
    send(404, { error: "Not found" });
  } catch (err) {
    console.error(err);
    send(500, { error: "Server error. Check the Vercel function logs." });
  }
};
