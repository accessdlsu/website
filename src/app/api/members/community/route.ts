import { boardApi } from "./handler";

const board = boardApi(false);
export const GET = board.GET;
export async function POST(request: Request) {
  const response = await board.POST(request);
  if (response.ok && process.env.NODE_ENV === "development") {
    const { topic, list } = await response.clone().json() as { topic: number; list?: boolean };
    const channel = new BroadcastChannel("access-plaza-dev");
    channel.postMessage({ type: "change", topic, list });
    channel.close();
  }
  return response;
}
