import { createApp } from "./api.js";

/**
 * Vercel Function handler for one API path, written in the Node
 * (request, response) style instead of relying on a web-Request adapter.
 *
 * Vercel invokes Node functions with (req, res); the adapter from
 * `@hono/vercel` (a one-argument web handler) failed at invocation time
 * on this runtime, and the dynamic `api/[...path].ts` catch-all did not
 * register as a function from an inline file deployment, so each endpoint
 * gets its own explicit file (api/health.ts, api/config.ts, ...) that
 * calls the shared Hono app with a fixed path. If Vercel ever calls the
 * handler with a web Request instead, that is handled too.
 */
export function vercelHandler(path: string) {
  return async (req: unknown, res?: unknown): Promise<Response | void> => {
    if (req instanceof Request) {
      return createApp().fetch(req);
    }
    const nodeReq = req as {
      method?: string;
      url?: string;
      headers: Record<string, string | string[] | undefined>;
    };
    const host = nodeReq.headers.host;
    const hostValue = Array.isArray(host) ? host[0] : host;
    const rawUrl = nodeReq.url ?? "";
    const query = rawUrl.includes("?") ? rawUrl.slice(rawUrl.indexOf("?")) : "";
    const url = `https://${hostValue ?? "localhost"}${path}${query}`;
    const headers = new Headers();
    for (const [key, value] of Object.entries(nodeReq.headers)) {
      if (typeof value === "string") headers.set(key, value);
      else if (Array.isArray(value)) headers.set(key, value.join(", "));
    }
    const method = nodeReq.method ?? "GET";
    let body: Buffer | undefined;
    if (method !== "GET" && method !== "HEAD") {
      const chunks: Buffer[] = [];
      for await (const chunk of req as unknown as AsyncIterable<Uint8Array>) {
        chunks.push(Buffer.from(chunk));
      }
      if (chunks.length > 0) body = Buffer.concat(chunks);
    }
    const request = new Request(url, {
      method,
      headers,
      body: body && body.length > 0 ? (body as unknown as BodyInit) : undefined,
      // @ts-expect-error Node fetch duplex option
      duplex: body ? "half" : undefined,
    });
    const response = await createApp().fetch(request);
    const nodeRes = res as {
      writeHead: (status: number, headers: Record<string, string>) => void;
      end: (body: Uint8Array) => void;
    };
    if (!nodeRes || typeof nodeRes.writeHead !== "function") {
      return response;
    }
    nodeRes.writeHead(response.status, Object.fromEntries(response.headers.entries()));
    nodeRes.end(new Uint8Array(await response.arrayBuffer()));
  };
}
