import { auth } from "@/lib/auth";

// Next dev does not run the Worker upgrade handler. Stream changes between local clients.
type Local = { name: string; topic: number; visible: boolean; send: (event: object) => void };
const clients = new Set<Local>();

function presence() {
  const names = [...new Set([...clients].filter(c => c.visible).map(c => c.name))];
  for (const c of clients) c.send({ type: "presence", names, count: names.length });
}

export async function GET(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  const user = (await auth())?.user;
  if (!user?.email?.toLowerCase().endsWith("@dlsu.edu.ph")) return new Response(null, { status: 401 });
  const params = new URL(request.url).searchParams;
  const encoder = new TextEncoder();
  let close: () => void;
  const stream = new ReadableStream({
    start(controller) {
      const channel = new BroadcastChannel("access-plaza-dev");
      const client: Local = {
        name: user.name || "Student", visible: params.get("visible") === "1", topic: Number(params.get("topic")),
        send: event => controller.enqueue(encoder.encode("data: " + JSON.stringify(event) + "\n\n")),
      };
      clients.add(client);
      channel.onmessage = ({ data }) => {
        if (data.type === "change" || (data.topic === client.topic && data.name !== client.name)) client.send(data);
      };
      presence();
      close = () => {
        if (!clients.delete(client)) return;
        channel.close();
        presence();
      };
      request.signal.addEventListener("abort", close, { once: true });
    },
    cancel() { close(); },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development" || request.headers.get("content-type") !== "application/json")
    return new Response(null, { status: 404 });
  const user = (await auth())?.user;
  if (!user?.email?.toLowerCase().endsWith("@dlsu.edu.ph")) return new Response(null, { status: 401 });
  const topic = Number(new URL(request.url).searchParams.get("topic"));
  const channel = new BroadcastChannel("access-plaza-dev");
  channel.postMessage({ type: "typing", name: user.name || "Student", topic });
  channel.close();
  return new Response(null, { status: 204 });
}
