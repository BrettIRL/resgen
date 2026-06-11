import * as http from "http";
import * as path from "path";
import { Arguments } from "yargs";
import { render } from "../lib/render.js";
import { watchFiles, WatchHandle } from "../lib/watch.js";

export interface PreviewArgs {
  data: string;
  template: string;
  port: number;
}

const RELOAD_SCRIPT = `
<script>
(function() {
  try {
    var es = new EventSource('/events');
    es.onmessage = function() { location.reload(); };
  } catch (e) { /* preview without reload */ }
})();
</script>
`;

const clients = new Set<http.ServerResponse>();
const HEARTBEAT_MS = 25_000;

export async function previewCommand(argv: Arguments<PreviewArgs>): Promise<void> {
  const dataPath = path.resolve(argv.data);
  const templatePath = path.resolve(argv.template);

  const server = http.createServer(async (req, res) => {
    try {
      if (req.url === "/events") {
        res.writeHead(200, {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
          "X-Accel-Buffering": "no",
        });
        res.write(":heartbeat\n\n");
        clients.add(res);
        req.on("close", () => {
          clients.delete(res);
        });
        return;
      }

      const html = await render(dataPath, templatePath);
      const injected = html.replace("</body>", RELOAD_SCRIPT + "</body>");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(injected);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      res.writeHead(500, { "Content-Type": "text/html; charset=utf-8" });
      res.end(`<pre>Preview error:\n\n${message}</pre>`);
    }
  });

  const handle: WatchHandle = watchFiles([dataPath, templatePath], () => {
    for (const client of clients) {
      try {
        client.write("data: reload\n\n");
      } catch {
        clients.delete(client);
      }
    }
  });

  const heartbeat = setInterval(() => {
    for (const client of clients) {
      try {
        client.write(":heartbeat\n\n");
      } catch {
        clients.delete(client);
      }
    }
  }, HEARTBEAT_MS);

  await new Promise<void>((resolve) =>
    server.listen(argv.port, "0.0.0.0", resolve),
  );
  console.log(`Preview server: http://localhost:${argv.port}`);
  console.log(`Watching: ${dataPath}, ${templatePath}`);

  const shutdown = async () => {
    console.log("\nShutting down preview server");
    clearInterval(heartbeat);
    await handle.close();
    server.close(() => process.exit(0));
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
