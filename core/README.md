# Nexora Core — Build 04

Nexora Core is the first signaling-server prototype for small peer-to-peer meetings.

## Architecture

- Cloudflare Worker: HTTP entry point and WebSocket routing
- Durable Object per room: coordinates participants in that room
- WebSocket: exchanges WebRTC signaling messages
- WebRTC: planned direct media path between browsers

## Current prototype

- Health endpoint: GET /health
- Signaling endpoint: GET /ws?room=ROOM_CODE&name=DISPLAY_NAME
- Room name: 6–48 letters, digits, underscore or hyphen
- Display name: 1–32 characters
- Prototype room limit: 4 participants
- Signal types relayed: offer, answer, ice-candidate
- Hibernatable WebSockets are used for room connections

## Important limitations

This is an early development prototype, not a production-ready meeting service.
The signaling endpoint currently does not authenticate users or verify room invitations. A room code is not a security boundary. Do not use it for private or sensitive meetings and do not publish it as a public service yet.

Before public deployment, implement signed short-lived join tokens, room ownership/authorization, abuse prevention and rate limits, strict message schemas and payload validation, monitoring, privacy controls, and a managed or self-hosted TURN service. Configure ALLOWED_ORIGIN to the exact deployed Nexora website origin. Do not put API keys or secrets in source control.

This signaling server does not relay audio/video. WebRTC peer connections and STUN/TURN configuration are the next client-side milestone. P2P bandwidth and device load increase with each additional participant, so this prototype is intentionally limited to small rooms.

## Local development

1. Install a current Node.js LTS release and Wrangler.
2. From this directory run: `npm install -D wrangler`
3. Run: `npx wrangler dev`
4. Check: `http://localhost:8787/health`

## Deployment

Deploy only after reviewing the security limitations and configuring the allowed origin:
`npx wrangler deploy`

See Cloudflare Durable Objects WebSocket documentation:
https://developers.cloudflare.com/durable-objects/best-practices/websockets/
