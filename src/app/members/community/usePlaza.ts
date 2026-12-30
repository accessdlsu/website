import { useEffect, useRef, useState } from "react";

export const api = "/api/members/community";
export async function request<T>(query: string, data?: object): Promise<T> {
  const res = await fetch(api + query, data ? {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  } : { cache: "no-store" });
  const result = await res.json() as T & { error?: string };
  if (!res.ok) throw new Error(result.error || "Sign in again to use the plaza.");
  return result;
}

export function useFeed<T>(query: string, revision: number) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    request<T>(query).then(value => {
      if (active) { setData(value); setError(""); }
    }).catch(() => {
      if (active) setError("Could not load this conversation. Refresh or check your sign-in.");
    });
    return () => { active = false; };
  }, [query, revision]);
  return { data, error };
}

export function usePlaza(topic: number, visible: boolean, inbox: boolean) {
  const [online, setOnline] = useState<{ names: string[]; count: number }>();
  const [typing, setTyping] = useState<{ name: string; topic: number }>();
  const [revision, setRevision] = useState(0);
  const socket = useRef<WebSocket | null>(null);
  const last = useRef(0);
  const watch = useRef({ topic, visible, inbox });
  useEffect(() => {
    watch.current = { topic, visible, inbox };
    if (socket.current?.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify({ type: "watch", topic, visible }));
    }
  }, [topic, visible, inbox]);
  const devStream = process.env.NODE_ENV === "development" ? api + "/live?topic=" + topic + "&visible=" + Number(visible) : "";
  useEffect(() => {
    let stopped = false;
    let retry: number, clear: number, refresh: number | undefined;
    let delay = 1500;
    const notify = () => {
      if (refresh !== undefined) return;
      refresh = window.setTimeout(() => { refresh = undefined; setRevision(n => n + 1); }, 250);
    };
    function receive(event: MessageEvent) {
      if (stopped) return;
      const data = JSON.parse(event.data);
      if (data.type === "presence") setOnline(data);
      const { topic, inbox } = watch.current;
      if (data.type === "change" && (topic ? data.topic === topic : inbox || data.list)) notify();
      if (data.type === "typing" && data.topic === topic) {
        setTyping(data);
        window.clearTimeout(clear);
        clear = window.setTimeout(() => setTyping(undefined), 3000);
      }
    }
    let stream: EventSource | undefined;
    function connect() {
      if (devStream) {
        stream = new EventSource(devStream);
        stream.onmessage = receive;
        stream.onopen = notify;
        stream.onerror = () => setOnline(undefined);
        return;
      }
      const ws = new WebSocket((location.protocol === "https:" ? "wss://" : "ws://") + location.host + api + "/live");
      socket.current = ws;
      ws.onopen = () => {
        delay = 1500;
        const { topic, visible } = watch.current;
        ws.send(JSON.stringify({ type: "watch", topic, visible }));
        notify();
      };
      ws.onmessage = receive;
      ws.onclose = () => {
        if (stopped) return;
        setOnline(undefined);
        retry = window.setTimeout(connect, delay);
        delay = Math.min(delay * 2, 60000);
      };
    }
    connect();
    return () => {
      stopped = true;
      stream?.close();
      socket.current?.close();
      window.clearTimeout(retry);
      window.clearTimeout(clear);
      window.clearTimeout(refresh);
    };
  }, [devStream]);

  function signal() {
    if (!visible || !topic || Date.now() - last.current < 2000) return;
    last.current = Date.now();
    if (process.env.NODE_ENV === "development") {
      void fetch(api + "/live?topic=" + topic, { method: "POST", headers: { "Content-Type": "application/json" } }).catch(() => {});
    } else if (socket.current?.readyState === WebSocket.OPEN) socket.current.send('{"type":"typing"}');
  }
  return { online, typing: typing?.topic === topic ? typing.name : "", signal, revision, refresh: () => setRevision(n => n + 1) };
}
