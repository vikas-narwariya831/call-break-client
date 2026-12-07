# Call Break — Client

Real-time multiplayer **Call Break (Turap / Lakdi)** card game frontend built with React, Vite, Tailwind CSS, and Socket.IO.

## Features
- **Real-time Multiplayer & AI Bots**: Play with friends via room codes or solo against AI bots.
- **3D Card Fan & Animations**: Smooth arched hand fan, card dealing cinematics, and trick-win animations.
- **Custom Casino UI**: Felt table theme, custom SVG card backs, and Web Audio sound effects.
- **Live Scoreboard**: Round-by-round tracking with Gulam-selected Turap and circle penalties.

## Tech Stack
- React 19 + Vite
- Tailwind CSS v4
- Socket.IO Client
- `@heruka_urgyen/react-playing-cards`
- `lucide-react` & `canvas-confetti`

## Getting Started

```bash
npm install
npm run dev
```

The app runs at `http://localhost:3000` and connects to the backend server at `http://localhost:4000`.

Set `VITE_SITE_URL` to the public frontend origin before running `npm run build`
when deploying to a different domain. The build uses it for the canonical
homepage, social previews, `robots.txt`, and `sitemap.xml`. Invite links keep
their room code for joining and point search engines to the homepage.

The English and Hindi switch is available in the lobby and at the table. The
browser remembers the selection. The build includes static policy pages at
`/privacy/`, `/terms/`, `/hi/privacy/` and `/hi/terms/`. Set
`VITE_LEGAL_CONTACT_EMAIL` to a public inbox to show a contact link on both pages.

Enable Web Analytics in the frontend project's Vercel dashboard and redeploy to
start collecting page views. The client removes query strings and fragments
from URLs before they are sent to Vercel.
