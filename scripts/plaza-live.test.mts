import { test } from "node:test";
import assert from "node:assert/strict";
import { PlazaHub } from "../src/lib/plazaHub.ts";

test("presence is opt-in, typing stays in the watched room, and clients cannot forge updates", async () => {
  function visitor(label: string, topic: number) {
    let state = { label, topic, visible: false, last: 0, expires: Date.now() + 60000 };
    const messages: string[] = [];
    return {
      socket: {
        deserializeAttachment: () => ({ ...state }),
        serializeAttachment: (next: typeof state) => { state = next; },
        send: (message: string) => messages.push(message),
      } as unknown as WebSocket,
      messages,
    };
  }
  const hidden = visitor("Hidden", 1), visible = visitor("Visible", 1), other = visitor("Other", 2);
  const hub = new PlazaHub({ getWebSockets: () => [hidden.socket, visible.socket, other.socket] } as DurableObjectState);
  hub.webSocketMessage(visible.socket, JSON.stringify({ type: "watch", topic: 1, visible: true, label: "Fake" }));
  hub.webSocketMessage(hidden.socket, '{"type":"typing"}');
  hub.webSocketMessage(hidden.socket, '{"type":"change","topic":1}');
  hub.webSocketMessage(visible.socket, '{"type":"typing"}');
  assert.deepEqual(hidden.messages.map(m => JSON.parse(m)), [
    { type: "presence", names: ["Visible"], count: 1 },
    { type: "typing", name: "Visible", topic: 1 },
  ]);
  assert.equal(other.messages.length, 1);
  assert.equal(visible.messages.length, 1);
  await hub.fetch(new Request("https://plaza/change", { method: "POST", body: '{"topic":1}' }));
  assert.deepEqual(JSON.parse(hidden.messages.at(-1)!), { type: "change", topic: 1 });
});
