# Tethered Application Architecture

> Last Updated: December 3, 2025

## Overview

Tethered is a **collaborative whiteboard application** built with Next.js, featuring real-time multiplayer capabilities powered by Cloudflare Durable Objects and authenticated via Supabase.

## High-Level Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                              │
│                                                                   │
│  ┌────────────┐  ┌──────────────┐  ┌─────────────────────────┐ │
│  │  Landing   │  │  Dashboard   │  │  Multiplayer Rooms      │ │
│  │  Pages     │  │  (Next.js)   │  │  (Tldraw + WebSockets) │ │
│  └────────────┘  └──────────────┘  └─────────────────────────┘ │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
                            ↓ HTTP/WebSocket
┌──────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                            │
│                                                                   │
│  ┌─────────────────────┐         ┌──────────────────────────┐  │
│  │  Next.js API Routes │         │  Cloudflare Workers       │  │
│  │  - /api/projects    │         │  - /api/rooms            │  │
│  │  - /api/integrations│    ←→   │  - /api/connect/:roomId  │  │
│  │  - Auth callbacks   │         │  - Durable Objects       │  │
│  └─────────────────────┘         └──────────────────────────┘  │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
                            ↓
┌──────────────────────────────────────────────────────────────────┐
│                       DATA LAYER                                  │
│                                                                   │
│  ┌──────────────────┐              ┌─────────────────────────┐  │
│  │  Supabase        │              │  Cloudflare Storage     │  │
│  │  - Auth          │              │  - R2 (Room snapshots)  │  │
│  │  - Postgres      │              │  - R2 (Asset uploads)   │  │
│  │  - Storage       │              │  - DO Storage (Room ID) │  │
│  └──────────────────┘              └─────────────────────────┘  │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
```

## Component Breakdown

### 1. Client Layer (Next.js App)

#### Public Pages
- **Landing Page** (`/`) - Marketing page with hero, features, pricing
- **Login** (`/login`) - Authentication with Google One Tap
- **Password Reset** (`/reset-password`, `/update-password`)

#### Authenticated Pages
- **Dashboard** (`/dashboard`) - Main hub showing user's whiteboards
  - Lists all rooms user has access to
  - Create new collaborative whiteboards
  - Delete/manage rooms

- **Multiplayer Rooms** (`/rooms/[roomId]`) - Real-time collaborative whiteboards
  - Powered by Tldraw editor
  - WebSocket-based real-time sync via Durable Objects
  - Authenticated connections with Supabase JWT
  - Presence indicators, multiplayer cursors

#### Legacy Pages (To Be Migrated/Deprecated)
- **Whiteboard** (`/whiteboard/[id]`) - Old single-user whiteboard
  - Saves directly to Supabase
  - No real-time collaboration
  - Uses `projects` table

### 2. Application Layer

#### Next.js API Routes (`app/api/`)

**Project Management** (Legacy)
- `GET /api/projects` - List user's projects
- `POST /api/projects` - Create new project
- `PATCH /api/projects/[id]` - Update project data
- `DELETE /api/projects/[id]` - Delete project

**Integrations** (Widgets)
- `GET /api/integrations?project_id=X` - Get project integrations
- `POST /api/integrations` - Add integration widget
- `GET /api/integrations/[id]` - Get specific integration
- `DELETE /api/integrations/[id]` - Remove integration
- `GET /api/integrations/crypto` - Get crypto data

#### Cloudflare Workers (`worker/`)

**Room Management**
- `POST /api/rooms` - Create new multiplayer room
  - Authenticates user via Supabase JWT
  - Creates room in Postgres
  - Adds creator as owner in `room_members`

- `GET /api/user/rooms` - Get user's accessible rooms
  - Returns all rooms where user is a member
  - Includes role (owner/editor/viewer)

- `POST /api/rooms/:roomId/members` - Add user to room
  - Requires owner/admin role
  - Adds user to `room_members` table

**Real-time Sync**
- `GET /api/connect/:roomId` - WebSocket connection for multiplayer
  - Routes to Durable Object for the room
  - Verifies Supabase JWT
  - Checks room permissions
  - Establishes WebSocket connection

**Asset Management**
- `POST /api/uploads/:uploadId` - Upload image/video
- `GET /api/uploads/:uploadId` - Retrieve asset

**Utilities**
- `GET /api/unfurl` - Get bookmark preview metadata

### 3. Data Layer

#### Supabase (Primary Database)

**Authentication**
- User management via `auth.users`
- JWT token generation
- Session management
- Google OAuth integration

**Tables**

```sql
-- Legacy project storage
projects (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES auth.users,
  name TEXT,
  tldraw_data JSONB,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)

-- Widget integrations
integrations (
  id UUID PRIMARY KEY,
  project_id UUID REFERENCES projects,
  type TEXT,
  config JSONB,
  position JSONB,
  created_at TIMESTAMPTZ
)

-- Multiplayer rooms
rooms (
  id TEXT PRIMARY KEY,
  name TEXT,
  owner_id UUID REFERENCES auth.users,
  visibility TEXT CHECK (visibility IN ('public', 'private')),
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)

-- Room permissions
room_members (
  room_id TEXT REFERENCES rooms,
  user_id UUID REFERENCES auth.users,
  role TEXT CHECK (role IN ('owner', 'editor', 'viewer')),
  added_at TIMESTAMPTZ,
  added_by UUID REFERENCES auth.users,
  PRIMARY KEY (room_id, user_id)
)
```

**Row Level Security (RLS)**
- Users can only see rooms they own or are members of
- Public rooms are visible to all authenticated users
- Only owners can add/remove members

#### Cloudflare Storage

**R2 Buckets**
- `rooms/{roomId}` - Room snapshots (saved every 10 seconds)
- `uploads/{uploadId}` - User-uploaded assets (images, videos)

**Durable Object Storage**
- `roomId` - Persistent room ID for each Durable Object instance

## Data Flow Diagrams

### Creating a New Room

```
User clicks "New Whiteboard"
  ↓
Dashboard → POST /api/rooms
  ↓
Cloudflare Worker
  1. Verify Supabase JWT
  2. Generate unique roomId
  3. Insert into rooms table
  4. Insert creator into room_members as owner
  ↓
Return roomId to client
  ↓
Navigate to /rooms/{roomId}
```

### Joining a Room

```
User navigates to /rooms/{roomId}
  ↓
Room component mounts
  1. Fetch Supabase session token
  2. Initialize useSync hook with token
  ↓
WebSocket connection to /api/connect/{roomId}?token=...
  ↓
Cloudflare Worker routes to Durable Object
  ↓
TldrawDurableObject.handleConnect()
  1. Verify JWT with Supabase
  2. Check room_members for permission
  3. Create WebSocketPair
  4. Load room from R2 (or create new)
  5. Connect to TLSocketRoom
  ↓
Real-time collaboration active
  - Changes sent via WebSocket
  - TLSocketRoom maintains state in memory
  - Snapshots saved to R2 every 10 seconds
```

### Real-time Collaboration Flow

```
User A draws a shape
  ↓
Tldraw editor captures change
  ↓
Sent via WebSocket to Durable Object
  ↓
TLSocketRoom (in Durable Object memory)
  - Applies operational transform
  - Updates in-memory state
  - Broadcasts to all connected users
  ↓
User B, C, D receive update via WebSocket
  ↓
Their Tldraw editors update immediately
  ↓
[After 10 seconds]
  ↓
Durable Object saves snapshot to R2
```

### Asset Upload Flow

```
User pastes/uploads image
  ↓
multiplayerAssetStore.upload()
  1. Get Supabase auth token
  2. Generate unique uploadId
  3. POST /api/uploads/{uploadId}
  ↓
Cloudflare Worker
  1. Validate content-type (image/video only)
  2. Save to R2 bucket
  ↓
Return URL: /api/uploads/{uploadId}
  ↓
Tldraw stores URL in asset record
  ↓
When displayed:
  GET /api/uploads/{uploadId}
    - Served from R2 (with caching)
```

## Security Architecture

### Authentication Flow

```
1. User Login
   ↓
Supabase Auth (Google OAuth)
   ↓
JWT token issued (expires in 7 days)
   ↓
Token stored in browser (httpOnly cookie)
   ↓
All authenticated requests include token
```

### Authorization Layers

**Layer 1: Next.js Middleware**
- Validates session for protected routes
- Redirects to `/login` if unauthenticated

**Layer 2: API Route Protection**
```typescript
// Next.js API routes
const supabase = await createClient()
const { data: { user } } = await supabase.auth.getUser()
if (!user) return 401
```

**Layer 3: Cloudflare Worker JWT Verification**
```typescript
// Worker endpoints
const token = request.headers.get('Authorization')
const user = await verifySupabaseToken(token, SUPABASE_URL, SUPABASE_ANON_KEY)
if (!user) return error(401)
```

**Layer 4: Room-Level Permissions**
```typescript
// WebSocket connections
const { hasAccess, role } = await checkRoomPermission(
  SUPABASE_URL, SUPABASE_ANON_KEY, token, roomId
)
if (!hasAccess) return error(403)
```

**Layer 5: Database Row Level Security**
```sql
-- Supabase RLS policies enforce permissions at DB level
CREATE POLICY "Users can view accessible rooms"
  ON rooms FOR SELECT
  USING (
    visibility = 'public' OR
    owner_id = auth.uid() OR
    EXISTS (SELECT 1 FROM room_members WHERE room_id = rooms.id AND user_id = auth.uid())
  );
```

## State Management

### Client-Side State

**Dashboard**
- `useState` for rooms list
- `useEffect` for fetching rooms on mount
- Supabase client for auth state

**Multiplayer Room**
- Tldraw `useSync` hook manages editor state
- WebSocket connection handles real-time updates
- No Redux/Context needed - Tldraw handles everything

### Server-Side State

**Durable Objects (Per Room)**
```typescript
class TldrawDurableObject {
  private roomId: string | null  // Persistent room identifier
  private roomPromise: Promise<TLSocketRoom> | null  // In-memory room state

  // State lifecycle:
  // 1. Created on first WebSocket connection
  // 2. Loaded from R2 snapshot (if exists)
  // 3. Maintained in memory while users connected
  // 4. Saved to R2 every 10 seconds
  // 5. Can be evicted by Cloudflare (then reloaded from R2)
}
```

**TLSocketRoom (Tldraw's sync engine)**
- Maintains complete document state in memory
- Handles operational transforms
- Manages WebSocket connections
- Broadcasts changes to all clients
- Conflict-free replicated data type (CRDT) under the hood

## Deployment Architecture

### Production Setup

```
┌─────────────────────────────────────────────────────────────┐
│ Cloudflare (Edge Network)                                   │
│                                                              │
│  ┌────────────────────────┐    ┌──────────────────────┐   │
│  │  Workers               │    │  Durable Objects      │   │
│  │  - API endpoints       │ →  │  - One per room       │   │
│  │  - Route requests      │    │  - In-memory state    │   │
│  └────────────────────────┘    └──────────────────────┘   │
│                                                              │
│  ┌────────────────────────────────────────────────────┐   │
│  │  R2 Storage                                         │   │
│  │  - Room snapshots: rooms/{roomId}                  │   │
│  │  - Assets: uploads/{uploadId}                      │   │
│  └────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Vercel (or similar hosting)                                 │
│                                                              │
│  ┌────────────────────────────────────────────────────┐   │
│  │  Next.js Application                                │   │
│  │  - SSR pages                                        │   │
│  │  - API routes (legacy projects, integrations)      │   │
│  │  - Static assets                                    │   │
│  └────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ Supabase Cloud                                              │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌─────────────────┐  │
│  │  Auth        │  │  Postgres    │  │  Storage (opt)   │  │
│  │  - JWT       │  │  - Users     │  │  - Backups       │  │
│  │  - Sessions  │  │  - Rooms     │  │                  │  │
│  └──────────────┘  │  - Projects  │  └─────────────────┘  │
│                     └──────────────┘                        │
└─────────────────────────────────────────────────────────────┘
```

### Local Development

```
Terminal 1: npm run dev (Next.js on :3000)
Terminal 2: npx wrangler dev (Cloudflare Worker on :8787)

Both connect to:
- Supabase Cloud (auth, database)
- Local environment variables
```

## Key Design Decisions

### Why Cloudflare Durable Objects?

**Pros:**
- ✅ Guaranteed single instance per room (no race conditions)
- ✅ In-memory state for instant updates
- ✅ Built-in WebSocket support
- ✅ Geographic distribution (low latency)
- ✅ Scales automatically per room

**Cons:**
- ❌ Cannot run on Vercel/traditional hosts
- ❌ Cold start when room inactive
- ❌ Proprietary to Cloudflare

### Why Hybrid Architecture (Next.js + Workers)?

- **Next.js**: Excellent for SSR, routing, API routes for traditional CRUD
- **Cloudflare Workers**: Necessary for Durable Objects (real-time state)
- **Supabase**: Best-in-class auth + Postgres with RLS

This hybrid approach uses the best tool for each job.

### Migration Path

**Current State:**
- Old `projects` table with single-user whiteboards
- New `rooms` table with multiplayer whiteboards
- Dashboard now creates `rooms` by default

**Future Options:**
1. **Migrate projects to rooms**: Convert existing projects to multiplayer rooms
2. **Keep both**: Allow users to choose single-user or multiplayer mode
3. **Deprecate projects**: Phase out old system entirely

## Performance Considerations

### Optimizations in Place

1. **Durable Objects**
   - In-memory state (sub-millisecond updates)
   - Only persist to R2 every 10 seconds

2. **Asset Caching**
   - R2 assets cached with `max-age=31536000` (1 year)
   - Cloudflare CDN edge caching

3. **Database Queries**
   - Indexes on `room_members.user_id` and `rooms.owner_id`
   - RLS policies optimized with EXISTS clauses

4. **WebSocket Efficiency**
   - Binary protocol (tldraw sync)
   - Operational transforms (minimal data transfer)
   - Only send deltas, not full state

### Known Bottlenecks

1. **Cold Starts**
   - Durable Object cold start: ~50-200ms
   - Loading room from R2: ~100-500ms
   - **Mitigation**: Keep-alive pings, warm standby rooms

2. **Large Documents**
   - 1000+ shapes can slow down initial load
   - **Mitigation**: Lazy loading, chunked snapshots (future)

3. **High Concurrency**
   - 50+ users in one room may cause issues
   - **Mitigation**: Connection limits, rate limiting (future)

## Monitoring & Observability

### Current Logging

**Cloudflare Workers:**
- Console logs in wrangler tail
- Error tracking in catch blocks
- Connection logs: `User ${email} (${role}) connected to room ${roomId}`

**Next.js:**
- Server logs in console
- Client errors in browser console

### Metrics to Track (Future)

- Active Durable Object instances
- WebSocket connection count per room
- Average room size (MB)
- P95 latency for WebSocket messages
- R2 read/write operations
- User session duration

## Security Considerations

### Current Protections

1. ✅ JWT authentication on all endpoints
2. ✅ Row Level Security in Postgres
3. ✅ CORS configured for specific domains
4. ✅ Content-type validation for uploads
5. ✅ Room permission checks before WebSocket connection

### Future Enhancements

1. Rate limiting on API endpoints
2. Upload file size limits
3. Malware scanning for uploaded files
4. Audit logging for permission changes
5. 2FA for sensitive operations
6. Content Security Policy headers

## Disaster Recovery

### Data Backup Strategy

**Supabase Postgres:**
- Automatic daily backups (Supabase managed)
- Point-in-time recovery available
- Export capability for manual backups

**R2 Room Snapshots:**
- Persisted every 10 seconds
- Versioning enabled (previous versions retained)
- Manual export scripts (future)

**Recovery Scenarios:**

1. **User accidentally deletes room:**
   - Implement soft delete (add `deleted_at` column)
   - 30-day grace period before hard delete

2. **Durable Object crashes:**
   - Automatic restart by Cloudflare
   - Room reloaded from latest R2 snapshot
   - Max 10 seconds of data loss

3. **R2 bucket corruption:**
   - Fallback to previous snapshot versions
   - Manual recovery from Postgres metadata

## Future Roadmap

### Planned Features

1. **Room Management UI**
   - Settings page per room
   - Invite links with expiration
   - Permission management interface

2. **Enhanced Collaboration**
   - Comments and annotations
   - Version history
   - Presence avatars

3. **Advanced Permissions**
   - Read-only mode for viewers
   - Granular permissions (shapes, layers)
   - Guest access (no account required)

4. **Performance**
   - Lazy loading for large documents
   - Offline mode with sync on reconnect
   - Optimistic updates

5. **Integrations**
   - Slack notifications
   - Export to PDF/PNG
   - Embed in other apps

### Technical Debt

1. Migrate legacy `projects` to new `rooms` system
2. Add comprehensive error handling
3. Implement retry logic for failed R2 writes
4. Add automated tests (unit, integration, E2E)
5. Set up staging environment

## Conclusion

Tethered combines modern web technologies to deliver a high-performance, real-time collaborative whiteboard experience:

- **Next.js** for the application shell and SSR
- **Cloudflare Durable Objects** for stateful real-time sync
- **Supabase** for authentication and data persistence
- **Tldraw** for the whiteboard editor

The architecture is designed to scale efficiently while maintaining low latency and strong security guarantees.
