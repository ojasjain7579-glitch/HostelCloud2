const fs = require("fs");
const path = require("path");
const cloudinary = require("cloudinary").v2;

const ROOT = path.join(__dirname, "..", "..", "uploads");
const PREFIX = "hostelcloud/";
const OPTS = { resource_type: "raw", type: "authenticated" };
const known = new Set();
let busy = false;

const localFiles = () => {
  if (!fs.existsSync(ROOT)) return [];
  return fs.readdirSync(ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) => fs.readdirSync(path.join(ROOT, d.name)).map((f) => d.name + "/" + f));
};

const restore = async () => {
  let cursor;
  do {
    const page = await cloudinary.api.resources({ ...OPTS, prefix: PREFIX, max_results: 500, next_cursor: cursor });
    for (const r of page.resources) {
      const rel = r.public_id.slice(PREFIX.length);
      const file = path.join(ROOT, rel);
      if (!fs.existsSync(file)) {
        const res = await fetch(cloudinary.url(r.public_id, { ...OPTS, sign_url: true, secure: true }));
        if (!res.ok) { console.log("Could not restore", rel, res.status); continue; }
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
      }
      known.add(rel);
    }
    cursor = page.next_cursor;
  } while (cursor);
};

const sync = async () => {
  if (busy) return;
  busy = true;
  try {
    const files = localFiles();
    for (const rel of files) {
      const file = path.join(ROOT, rel);
      if (known.has(rel) || !fs.existsSync(file) || Date.now() - fs.statSync(file).mtimeMs < 3000) continue;
      await cloudinary.uploader.upload(file, { ...OPTS, public_id: PREFIX + rel });
      known.add(rel);
      console.log("Saved to cloud:", rel);
    }
    for (const rel of [...known]) {
      if (fs.existsSync(path.join(ROOT, rel))) continue;
      await cloudinary.uploader.destroy(PREFIX + rel, { ...OPTS, invalidate: true });
      known.delete(rel);
    }
  } catch (e) {
    console.log("Cloud sync error:", e.message || e.error?.message);
  } finally {
    busy = false;
  }
};

if (process.env.CLOUDINARY_URL) {
  restore()
    .then(sync)
    .then(() => { console.log("Cloud sync ready, files:", known.size); setInterval(sync, 10000); })
    .catch((e) => console.log("Cloud restore failed:", e.message || e.error?.message));
}
