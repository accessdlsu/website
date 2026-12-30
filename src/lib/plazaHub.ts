// Only the Worker can reach this object. Message bodies always go through the authenticated D1 API.
type Visitor = { label: string; visible: boolean; topic: number; last: number; expires: number };

export class PlazaHub {
  private readonly state: DurableObjectState;
  constructor(state: DurableObjectState) { this.state = state; }

  private broadcast(data: object, except?: WebSocket, topic?: number) {
    const text = JSON.stringify(data);
    for (const socket of this.state.getWebSockets()) {
      const user = socket.deserializeAttachment() as Visitor;
      if (user.expires <= Date.now()) { socket.close(1000, "Session ended"); continue; }
      if (socket === except || (topic && user.topic !== topic)) continue;
      try { socket.send(text); } catch { socket.close(); }
    }
  }

  private presence() {
    const names = new Set<string>();
    for (const socket of this.state.getWebSockets()) {
      const user = socket.deserializeAttachment() as Visitor;
      if (user.visible && user.expires > Date.now()) names.add(user.label);
    }
    this.broadcast({ type: "presence", names: [...names].slice(0, 48), count: names.size });
  }

  async fetch(request: Request) {
    if (request.method === "POST") {
      const { topic, list } = await request.json() as { topic: number; list: boolean };
      this.broadcast({ type: "change", topic, list });
      return new Response(null, { status: 204 });
    }
    const pair = new WebSocketPair();
    const socket = pair[1];
    this.state.acceptWebSocket(socket);
    socket.serializeAttachment({
      label: decodeURIComponent(request.headers.get("X-Plaza-Name") || "Student"),
      visible: false, topic: 0, last: 0, expires: Number(request.headers.get("X-Plaza-Expires")),
    });
    this.presence();
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  webSocketMessage(socket: WebSocket, text: string | ArrayBuffer) {
    if (typeof text !== "string" || text.length > 128) return socket.close(1008);
    const user = socket.deserializeAttachment() as Visitor;
    if (user.expires <= Date.now()) return socket.close(1000);
    let message;
    try { message = JSON.parse(text); } catch { return; }
    if (message?.type === "watch" && Number.isSafeInteger(message.topic) && message.topic >= 0) {
      const visible = message.visible === true;
      const changed = user.visible !== visible;
      socket.serializeAttachment({ ...user, topic: message.topic, visible });
      if (changed) this.presence();
    } else if (message?.type === "typing" && user.visible && user.topic && Date.now() - user.last > 1800) {
      socket.serializeAttachment({ ...user, last: Date.now() });
      this.broadcast({ type: "typing", name: user.label, topic: user.topic }, socket, user.topic);
    }
  }

  webSocketClose(socket: WebSocket) {
    const user = socket.deserializeAttachment() as Visitor;
    socket.close();
    if (user.visible) {
      socket.serializeAttachment({ ...user, visible: false });
      this.presence();
    }
  }
}
