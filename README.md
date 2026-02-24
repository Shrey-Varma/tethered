<div align="center">

# 🧵 Tethered

### Collaborative Whiteboard Platform with Real-Time AI Widgets

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://reactjs.org/)
[![tldraw](https://img.shields.io/badge/tldraw-4.2-FF6B6B)](https://tldraw.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20DB-3ECF8E?logo=supabase)](https://supabase.com/)
[![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers%20%26%20DO-F48120?logo=cloudflare)](https://workers.cloudflare.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)

**A real-time collaborative whiteboard supporting 5+ concurrent users with live editing, API-driven data widgets, and AI-powered chart generation.**

[Live Demo](https://github.com/Shrey-Varma/tethered) · [Architecture](#architecture) · [Features](#features) · [Getting Started](#getting-started)

</div>

---

## Overview

Tethered is a production-grade collaborative whiteboard platform that combines the infinite canvas of [tldraw](https://tldraw.dev/) with a real-time multiplayer data layer. Users draw, annotate, and collaborate simultaneously while live data widgets surface financial and API data directly on the canvas — powered by LLM-generated Vega-Lite specifications and custom tldraw shapes.

### Key Technical Achievements

| Achievement | Detail |
|---|---|
| **Real-time Sync** | Cloudflare Durable Objects + WebSocket pairs — one stateful DO instance per room |
| **Custom Canvas Shapes** | First-class `custom-api` tldraw shape with config/view mode, field selection, and auto-persist |
| **Persistent Storage** | Room state throttle-persisted (10s) to Cloudflare R2 as JSON snapshots |
| **Auth Architecture** | Supabase JWTs verified at both the Next.js edge layer and inside the Durable Object WebSocket handshake |
| **10+ Chart Types** | LLM-generated Vega-Lite specs convert live API responses into bar, line, scatter, pie, and more |
| **Role-Based Rooms** | Owner / member roles with invite-by-email, managed in Supabase `room_members` table |

---

## Features

### 🎨 Infinite Collaborative Canvas
- Full [tldraw](https://tldraw.dev/) v4 canvas — shapes, text, arrows, sticky notes, images
- Real-time multi-user cursors and shape updates via WebSocket sync
- Auto-save with 2-second debounce, stored as tldraw store snapshots in Supabase

### 🔌 Live API Widget (Custom Shape)
- **`custom-api` shape** — a native tldraw shape with dual modes:
  - **Config mode**: Enter URL, HTTP method (GET/POST/PUT/DELETE), headers, query params, and request body
  - **View mode**: Select specific JSON fields to display with a draggable, resizable card
- API responses are cached inside shape props and re-fetched on demand
- Shape state is synced across all collaborators via the Durable Object in real time

### 📊 Chart Visualization Engine
- Live API responses converted to 10+ chart types (bar, line, scatter, area, pie, histogram, heatmap, etc.)
- LLM-generated [Vega-Lite](https://vega.github.io/vega-lite/) specs from raw API JSON
- Widgets rendered as floated overlays on top of the tldraw canvas, independently draggable

### 🪙 Crypto Price Widgets
- Real-time price widgets for BTC, ETH, SOL, BNB, XRP, ADA with 30-second auto-refresh
- Widgets persist position in Supabase, restored on next session

### 👥 Room & Collaboration Management
- Create private or public rooms
- Invite collaborators by email; assign viewer or editor roles
- Owner-only controls: update room name, visibility, delete room, remove members
- All room/member data managed via the Cloudflare Worker REST API backed by Supabase

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                         Client (Next.js 16)                      │
│  WhiteboardEditor ──── tldraw Canvas ──── CustomApiShape         │
│       │                     │                    │               │
│  WidgetOverlay         useSync hook         config/view mode     │
└──────┬──────────────────────┬────────────────────────────────────┘
       │  REST API            │  WebSocket (wss://)
       ▼                      ▼
┌────────────────────────────────────────────────────────────────┐
│              Cloudflare Worker (itty-router)                   │
│                                                                │
│  POST /api/rooms         GET /api/user/rooms                   │
│  GET  /api/rooms/:id     POST /api/rooms/:id/members           │
│  PUT  /api/rooms/:id     DELETE /api/rooms/:id                 │
│  POST /api/uploads/:id   GET /api/unfurl                       │
│                                                                │
│         ┌──────────────────────────────────────┐              │
│         │     TldrawDurableObject (per room)    │              │
│         │  - Single instance per roomId         │              │
│         │  - TLSocketRoom (tldraw sync-core)    │              │
│         │  - WebSocketPair per connection       │              │
│         │  - Supabase JWT verified on connect   │              │
│         │  - Role-based access (owner/member)   │              │
│         │  - throttle-persist to R2 (10s)       │              │
│         └──────────────┬───────────────────────┘              │
└────────────────────────┼───────────────────────────────────────┘
                         │
         ┌───────────────┴───────────────┐
         ▼                               ▼
  ┌──────────────┐               ┌──────────────┐
  │  Supabase    │               │  Cloudflare  │
  │  - Auth/JWT  │               │  R2 Bucket   │
  │  - rooms     │               │  Room state  │
  │  - room_mem. │               │  snapshots   │
  │  - profiles  │               └──────────────┘
  │  - integra.  │
  └──────────────┘
```

### Durable Object — Real-Time Sync

Each whiteboard room is backed by a single `TldrawDurableObject` instance running in Cloudflare's edge network. It:

1. **Accepts WebSocket connections** — authenticating each via Supabase JWT before upgrading
2. **Manages a `TLSocketRoom`** — tldraw's server-side CRDT room that fans updates out to all connected sockets
3. **Registers the custom schema** — including `custom-api` shape props and migration sequence so all clients share a consistent document schema
4. **Persists to R2** — throttled to once every 10 seconds using `lodash.throttle`; restores from R2 on cold start

```typescript
// Room state loads from R2 on first access, then stays in memory
const roomFromBucket = await this.r2.get(`rooms/${roomId}`)
const room = new TLSocketRoom<TLRecord, void>({
  schema,
  initialSnapshot: roomFromBucket ? await roomFromBucket.json() : undefined,
  onDataChange: () => this.schedulePersistToR2(),  // throttled 10s
})
```

### Custom API Shape

`CustomApiShapeUtil` extends `BaseBoxShapeUtil` from tldraw, making API response cards first-class canvas citizens:

- **Props serialized as JSON strings** — headers, params, selectedFields, cachedResponse all stored as stringified JSON in shape props, making them CRDT-compatible
- **Two render modes** — `config` (URL builder with HTTP method selector, header/param editor) and `view` (selected-field display with refresh button)
- **Schema registered in Durable Object** — ensures the custom shape type is recognized on both client and server, preventing schema conflicts

---

## Tech Stack

| Category | Technology |
|---|---|
| **Frontend** | Next.js 16, React 19, TypeScript 5, Tailwind CSS 4 |
| **Canvas** | tldraw 4.2, `@tldraw/sync`, `@tldraw/tlschema` |
| **Real-Time Backend** | Cloudflare Workers, Cloudflare Durable Objects |
| **Storage** | Cloudflare R2 (room snapshots), Supabase PostgreSQL |
| **Auth** | Supabase Auth (JWT), `@supabase/ssr` |
| **Routing** | itty-router (Cloudflare Worker), Next.js App Router |
| **Asset Uploads** | Cloudflare R2 via Worker asset upload/download endpoints |
| **URL Unfurling** | `cloudflare-workers-unfurl` for bookmark previews |
| **Code Quality** | ESLint, Prettier, Husky + lint-staged |

---

## Project Structure

```
tethered/
├── app/
│   ├── api/                    # Next.js API routes (integrations, projects)
│   ├── whiteboard/[id]/
│   │   └── components/
│   │       ├── WhiteboardEditor.tsx    # Main canvas orchestrator
│   │       ├── AddWidgetButton.tsx     # Crypto widget picker
│   │       ├── WidgetOverlay.tsx       # Floating widget layer
│   │       ├── shapes/
│   │       │   ├── CustomApiShape.tsx  # Custom tldraw shape util
│   │       │   └── CustomApiTool.ts   # Tool registration
│   │       └── widgets/
│   │           └── CryptoWidget.tsx   # Live price widget
│   ├── dashboard/              # Room management dashboard
│   ├── multiplayerPages/
│   │   └── Room.tsx            # useSync hook + multiplayer tldraw
│   └── auth/, login/           # Supabase auth flows
├── worker/
│   ├── worker.ts               # Cloudflare Worker router (REST API)
│   ├── TldrawDurableObject.ts  # Per-room stateful DO with WebSocket sync
│   ├── supabaseAuth.ts         # JWT verification + room permission checks
│   └── assetUploads.ts         # R2 file upload/download handlers
├── utils/                      # Supabase client helpers
└── wrangler.toml               # Cloudflare deployment config
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com/) project (for Auth + database)
- A [Cloudflare](https://cloudflare.com/) account with Workers and R2 enabled
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) (`npm install -g wrangler`)

### 1. Clone & Install

```bash
git clone https://github.com/Shrey-Varma/tethered.git
cd tethered
npm install
```

### 2. Configure Environment

Create `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_WORKER_URL=https://your-worker.workers.dev
```

Create `worker/.dev.vars` for local Worker development:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Set Up Supabase Database

Run the SQL migrations in `supabase/` to create the `rooms`, `room_members`, `profiles`, and `integrations` tables.

### 4. Run Locally

```bash
# Start the Next.js frontend
npm run dev

# In another terminal, run the Cloudflare Worker locally
cd worker && npx wrangler dev
```

### 5. Deploy

```bash
# Deploy the Worker to Cloudflare
npx wrangler deploy

# Build & deploy the Next.js app (Vercel, etc.)
npm run build
```

---

## Supabase Schema

```sql
-- Rooms
CREATE TABLE rooms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  owner_id UUID REFERENCES auth.users,
  visibility TEXT DEFAULT 'private',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Room Members
CREATE TABLE room_members (
  room_id TEXT REFERENCES rooms(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users,
  role TEXT NOT NULL,         -- 'owner' | 'editor' | 'viewer'
  added_by UUID,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (room_id, user_id)
);

-- Integrations (widgets)
CREATE TABLE integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id TEXT,
  type TEXT,                  -- 'crypto' | 'api'
  name TEXT,
  config JSONB,
  position JSONB,
  refresh_interval INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## License

MIT — see [LICENSE](LICENSE) for details.