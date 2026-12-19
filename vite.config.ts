import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { createApp } from "./src/server/api";

export default defineConfig({
  plugins: [
    solid({ start: true }),
    tailwindcss(),
    {
      name: "hono-api-dev",
      configureServer(server) {
        server.middlewares.use("/api", async (req, res) => {
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const body = chunks.length ? Buffer.concat(chunks) : undefined;
          const url = `http://localhost/api${req.url ?? ""}`;
          const headers = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === "string") headers.set(key, value);
          }
          const request = new Request(url, {
            method: req.method,
            headers,
            body: body && ["GET", "HEAD"].includes(req.method ?? "GET") ? undefined : body,
            // @ts-expect-error Node fetch duplex option
            duplex: body ? "half" : undefined,
          });
          const response = await createApp().fetch(request);
          res.writeHead(response.status, Object.fromEntries(response.headers.entries()));
          const buffer = Buffer.from(await response.arrayBuffer());
          res.end(buffer);
        });
      },
    },
  ],
});
