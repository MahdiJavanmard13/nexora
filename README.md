# Nexora 🌐
### Connect Beyond Boundaries

Nexora is a Persian-first online meeting and virtual classroom platform concept.

## Build 03 — Live meeting interface

The new `meeting.html` page adds a LiveKit-powered meeting room interface:
- Connect to a room using a LiveKit Cloud development token server
- Microphone and camera controls
- Participant video/audio track rendering
- Screen sharing (browser support required)
- Leave meeting and participant count

**Important:** this is an integration prototype. It requires a LiveKit Cloud project and its Development Token Server ID. The development token server is for testing only and is not suitable for production. Before public launch, replace it with an authenticated backend token endpoint, room authorization, rate limits, and appropriate privacy/security controls. Never put LiveKit API secrets in browser code or GitHub.

To test, open `meeting.html`, enter a room name/code and the development token server ID from the LiveKit project settings, then connect. Use a second browser/device with the same room name to test another participant. Camera and microphone are off until enabled with the meeting controls.

## Build 02 — Dashboard preview

`dashboard.html` includes a local demo room creator, local room-code lookup, and room list saved in the current browser. These demo rooms are not synchronized across devices. The dashboard now links to the live meeting prototype.

## Build 01 — Website

- Responsive Persian RTL landing page
- Light/dark themes
- Product feature overview and plan previews
- Mobile navigation

## Project files

- `index.html` — landing page
- `dashboard.html` — dashboard and local demo room management
- `meeting.html` — LiveKit meeting interface prototype
- `styles.css` — landing page styles
- `script.js` — landing page interactions

## Product direction

- Audience: individuals, educators, teams, organizations
- Initial language: Persian
- Business model: Freemium (planned)
- Brand colors: navy, purple, cyan
- Tagline: Connect Beyond Boundaries

## Roadmap

- [x] Product direction and brand
- [x] Build 01 landing page
- [x] Build 02 dashboard prototype
- [x] Build 03 LiveKit meeting interface prototype
- [ ] Secure production token backend and room authorization
- [ ] User accounts and guest access
- [ ] Persistent room management
- [ ] Chat, moderation, and collaboration tools
- [ ] Production testing and launch

---
© 2026 Nexora.
