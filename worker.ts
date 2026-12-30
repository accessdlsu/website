import next from "./.open-next/worker.js";
export * from "./.open-next/worker.js";
import { interval, refreshActivity } from "./src/lib/activityCache";

export { PlazaHub } from "./src/lib/plazaHub";

type PlazaEnv = CloudflareEnv & { PLAZA: DurableObjectNamespace };

const worker = {
  ...next,
  async fetch(request: Request, env: PlazaEnv, ctx: ExecutionContext) {
    const url = new URL(request.url);
    const base = "/api/members/community";
    if (url.pathname === base + "/live") {
      if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket" ||
          request.headers.get("Origin") !== url.origin || request.method !== "GET") {
        return new Response(null, { status: 403 });
      }
      const session = await next.fetch(new Request(new URL("/api/auth/session", url), {
        headers: { cookie: request.headers.get("cookie") || "" },
      }), env, ctx);
      const data = await session.json() as { user?: { email?: string; name?: string }; expires?: string } | null;
      const expires = Date.parse(data?.expires ?? "");
      if (!data?.user?.email?.toLowerCase().endsWith("@dlsu.edu.ph") || !(expires > Date.now())) {
        return new Response(null, { status: 401 });
      }
      return env.PLAZA.getByName("community").fetch("https://plaza/socket", {
        headers: {
          Upgrade: "websocket",
          "X-Plaza-Name": encodeURIComponent(Array.from(data.user.name || "Student").slice(0, 80).join("")),
          "X-Plaza-Expires": String(Math.min(expires, Date.now() + 3600000)),
        },
      });
    }
    const response: Response = await next.fetch(request, env, ctx);
    if (url.pathname === base && request.method === "POST" && response.ok) {
      const copy = response.clone();
      ctx.waitUntil((async () => {
        const { topic, list } = await copy.json() as { topic: number; list?: boolean };
        await env.PLAZA.getByName("community").fetch("https://plaza/change", {
          method: "POST", body: JSON.stringify({ topic, list }),
        });
      })());
    }
    return response;
  },
  async scheduled(event: ScheduledController, env: CloudflareEnv) {
    // Cron triggers have one-minute resolution.
    await refreshActivity(env.DB);
    const delay = event.scheduledTime + interval - Date.now();
    if (delay > 0) await new Promise(resolve => setTimeout(resolve, delay));
    await refreshActivity(env.DB);
  },
};

export default worker;
