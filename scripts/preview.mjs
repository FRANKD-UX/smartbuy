import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";

const root = resolve("out");
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const port = Number(process.env.PORT || 4173);
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".txt": "text/plain", ".webp": "image/webp", ".woff2": "font/woff2", ".woff": "font/woff", ".ico": "image/x-icon", ".svg": "image/svg+xml" };
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    if (base && pathname === base) {
      response.writeHead(308, { Location: `${base}/` }).end();
      return;
    }
    if (!pathname.startsWith(`${base}/`)) throw new Error("Outside the preview mount");
    const filename = resolve(root, "." + pathname.slice(base.length));
    if (filename !== root && !filename.startsWith(root + sep)) throw new Error("Outside the output directory");
    const info = await stat(filename);
    const file = info.isDirectory() ? resolve(filename, "index.html") : filename;
    const fileInfo = await stat(file);
    response.writeHead(200, {
      "Content-Type": types[extname(file)] || "application/octet-stream",
      "Content-Length": fileInfo.size,
    });
    if (request.method === "HEAD") response.end();
    else createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404, { "Content-Type": "text/html" });
    const notFound = createReadStream(resolve(root, "404.html"));
    notFound.on("error", () => response.end("Not found. Run npm run build first."));
    notFound.pipe(response);
  }
});
server.listen(port, "127.0.0.1", () => console.log(`Static preview at http://127.0.0.1:${port}${base}/`));
