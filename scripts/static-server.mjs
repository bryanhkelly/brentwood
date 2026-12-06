import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { resolve, extname, relative, isAbsolute } from "node:path";

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".vtt": "text/vtt",
};

/** Serves a static directory on 127.0.0.1. Resolves to {origin, close}. */
export async function serveStatic(root) {
  const server = createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
      const file = resolve(root, "." + pathname);
      const rel = relative(root, file);
      if (rel === ".." || rel.startsWith("../") || rel.startsWith("..\\") || isAbsolute(rel)) {
        res.writeHead(403).end();
        return;
      }
      if (!(await stat(file)).isFile()) {
        res.writeHead(404).end();
        return;
      }
      res.setHeader("Content-Type", mime[extname(file)] ?? "application/octet-stream");
      createReadStream(file).pipe(res);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((done, fail) => {
    server.once("error", fail);
    server.listen(0, "127.0.0.1", done);
  });
  return {
    origin: "http://127.0.0.1:" + server.address().port,
    close: () => new Promise((done) => server.close(done)),
  };
}
