import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const port = Number(process.argv[2] ?? 9575);
if (port !== 9575 && port !== 9576) throw new Error("Use 9575 for the page or 9576 for tests.");
// Only this computer can open it, unless another address is given: "::" lets every computer on the network in.
const host = process.argv[3] ?? "127.0.0.1";
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
};

createServer(async (request, response) => {
  try {
    const path = normalize(decodeURIComponent(new URL(request.url, "http://localhost").pathname));
    const file = join("site", path.endsWith("/") ? `${path}index.html` : path);
    const body = await readFile(file);
    response.writeHead(200, { "content-type": types[extname(file)] ?? "text/plain" }).end(body);
  } catch {
    response.writeHead(404).end("Not found");
  }
}).listen(port, host, () => console.log(`http://${host.includes(":") ? `[${host}]` : host}:${port}/`));
