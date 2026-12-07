type StompMessage = { destination: string; body: string };
type StompHandlers = {
  onConnected: () => void;
  onMessage: (message: StompMessage) => void;
  onState: (state: "connecting" | "connected" | "disconnected") => void;
};

function websocketUrl() {
  const configured = import.meta.env.VITE_WS_BASE_URL;
  if (configured) return configured;
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/ws`;
}

function frame(command: string, headers: Record<string, string> = {}, body = "") {
  const values = Object.entries(headers).map(([key, value]) => `${key}:${value}`).join("\n");
  return `${command}\n${values}\n\n${body}\0`;
}

export function connectChatSocket(token: string, handlers: StompHandlers) {
  let socket: WebSocket | null = null;
  let stopped = false;
  let retryTimer = 0;
  let attempts = 0;
  const subscriptions = new Map<string, string>();
  let heartbeatTimer = 0;

  const send = (destination: string, payload: unknown) => {
    if (!socket || socket.readyState !== WebSocket.OPEN) return false;
    socket.send(frame("SEND", { destination, "content-type": "application/json" }, JSON.stringify(payload)));
    return true;
  };

  const subscribe = (destination: string, callback: (body: string) => void) => {
    const id = `sub-${subscriptions.size + 1}`;
    subscriptions.set(destination, id);
    const subscriptionKey = `callback:${destination}`;
    (callbacks as Map<string, (body: string) => void>).set(subscriptionKey, callback);
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(frame("SUBSCRIBE", { id, destination, ack: "auto" }));
    }
  };
  const callbacks = new Map<string, (body: string) => void>();

  const open = () => {
    if (stopped) return;
    handlers.onState(attempts === 0 ? "connecting" : "disconnected");
    socket = new WebSocket(websocketUrl(), ["v12.stomp"]);
    socket.onopen = () => {
      socket?.send(frame("CONNECT", {
        "accept-version": "1.2",
        "heart-beat": "10000,10000",
        Authorization: `Bearer ${token}`,
      }));
    };
    socket.onmessage = (event) => {
      const data = String(event.data);
      if (data === "\n" || data === "") return;
      for (const raw of data.split("\0")) {
        if (!raw.trim()) continue;
        const splitAt = raw.indexOf("\n\n");
        const headerText = splitAt < 0 ? raw : raw.slice(0, splitAt);
        const body = splitAt < 0 ? "" : raw.slice(splitAt + 2);
        const [command, ...headerLines] = headerText.split("\n");
        if (command === "CONNECTED") {
          attempts = 0;
          handlers.onState("connected");
          for (const [destination, id] of subscriptions) {
            socket?.send(frame("SUBSCRIBE", { id, destination, ack: "auto" }));
          }
          handlers.onConnected();
          window.clearInterval(heartbeatTimer);
          heartbeatTimer = window.setInterval(() => {
            if (socket?.readyState === WebSocket.OPEN) socket.send("\n");
          }, 10000);
        } else if (command === "MESSAGE") {
          const destination = headerLines.find((line) => line.startsWith("destination:"))?.slice(12);
          if (destination) {
            handlers.onMessage({ destination, body });
            callbacks.get(`callback:${destination}`)?.(body);
          }
        } else if (command === "ERROR") {
          handlers.onState("disconnected");
        }
      }
    };
    socket.onclose = () => {
      window.clearInterval(heartbeatTimer);
      handlers.onState("disconnected");
      if (!stopped) {
        attempts += 1;
        retryTimer = window.setTimeout(open, Math.min(30000, 1000 * 2 ** Math.min(attempts, 5)));
      }
    };
    socket.onerror = () => socket?.close();
  };

  open();
  return {
    subscribe,
    send,
    close() {
      stopped = true;
      window.clearTimeout(retryTimer);
      window.clearInterval(heartbeatTimer);
      socket?.close(1000, "client closed");
    },
  };
}
