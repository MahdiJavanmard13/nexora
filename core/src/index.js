import { DurableObject } from "cloudflare:workers";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

function validRoom(value) {
  return typeof value === "string" && /^[a-zA-Z0-9_-]{6,48}$/.test(value);
}
function validName(value) {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= 32;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return json({ service: "Nexora Core", status: "ok", version: "0.1.0" });
    }

    if (url.pathname !== "/ws") return json({ error: "Not found" }, 404);
    if (request.headers.get("Upgrade") !== "websocket") {
      return json({ error: "WebSocket upgrade required" }, 426);
    }

    // Restrict browser origins after setting ALLOWED_ORIGIN in Worker variables.
    const allowedOrigin = env.ALLOWED_ORIGIN;
    const origin = request.headers.get("Origin");
    if (allowedOrigin && origin !== allowedOrigin) return json({ error: "Origin not allowed" }, 403);

    const room = url.searchParams.get("room") || "";
    const name = (url.searchParams.get("name") || "Guest").trim();
    if (!validRoom(room) || !validName(name)) return json({ error: "Invalid room or display name" }, 400);

    const stub = env.ROOMS.getByName(room);
    return stub.fetch(request);
  },
};

export class NexoraRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair("ping", "pong"),
    );
  }

  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Expected WebSocket", { status: 426 });
    }

    const url = new URL(request.url);
    const name = (url.searchParams.get("name") || "Guest").trim().slice(0, 32);
    const peers = this.ctx.getWebSockets();
    if (peers.length >= 4) {
      return new Response("Room is full (prototype limit: 4)", { status: 409 });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    const peerId = crypto.randomUUID();
    const state = { peerId, name, joinedAt: Date.now() };

    this.ctx.acceptWebSocket(server);
    server.serializeAttachment(state);

    const existing = this.ctx.getWebSockets()
      .filter((socket) => socket !== server && socket.readyState === WebSocket.OPEN)
      .map((socket) => socket.deserializeAttachment())
      .filter(Boolean);

    server.send(JSON.stringify({ type: "welcome", self: state, peers: existing }));
    this.broadcast({ type: "peer-joined", peer: state }, server);

    return new Response(null, { status: 101, webSocket: client });
  }

  broadcast(message, except = null) {
    const payload = JSON.stringify(message);
    for (const socket of this.ctx.getWebSockets()) {
      if (socket !== except && socket.readyState === WebSocket.OPEN) {
        try { socket.send(payload); } catch { /* disconnected socket */ }
      }
    }
  }

  async webSocketMessage(socket, raw) {
    if (typeof raw !== "string" || raw.length > 16000) {
      socket.close(1009, "Message too large");
      return;
    }

    let message;
    try { message = JSON.parse(raw); } catch {
      socket.close(1007, "Invalid JSON");
      return;
    }

    const sender = socket.deserializeAttachment();
    if (!sender || !message || typeof message !== "object") return;

    if (message.type === "signal") {
      const target = message.target;
      const signal = message.signal;
      if (typeof target !== "string" || !signal || typeof signal !== "object") return;
      const allowedTypes = ["offer", "answer", "ice-candidate"];
      if (!allowedTypes.includes(signal.type)) return;

      const recipient = this.ctx.getWebSockets().find((candidate) => {
        if (candidate === socket || candidate.readyState !== WebSocket.OPEN) return false;
        return candidate.deserializeAttachment()?.peerId === target;
      });
      if (recipient) {
        recipient.send(JSON.stringify({
          type: "signal",
          from: sender.peerId,
          name: sender.name,
          signal,
        }));
      }
      return;
    }

    if (message.type === "ping") {
      socket.send(JSON.stringify({ type: "pong", at: Date.now() }));
    }
  }

  async webSocketClose(socket, code, reason) {
    const state = socket.deserializeAttachment();
    try { socket.close(code, reason); } catch {}
    if (state) this.broadcast({ type: "peer-left", peerId: state.peerId });
  }

  async webSocketError(socket) {
    try { socket.close(1011, "WebSocket error"); } catch {}
  }
}
