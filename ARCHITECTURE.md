# RECALL OS — Architecture Documentation

**Version:** 1.0  
**Date:** 2026-12-17

---

## System Overview

RECALL OS is an organizational intelligence platform that converts engineering incidents into persistent, reusable memory using Hindsight. The system demonstrates four signature capabilities:

1. **Memory Universe** — Interactive 3D visualization of incident relationships
2. **Negative Memory** — Tracks failed approaches and why they failed
3. **Incident Time Machine** — Chronological replay from symptoms to resolution
4. **Intelligence Arena** — Compares same model with/without memory

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER (Client)                         │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌──────────┐  │
│  │   Landing   │ │ Incidents   │ │  Universe   │ │  Arena   │  │
│  │  (3D Hero)  │ │  (Forms)    │ │  (Three.js) │ │ (Compare)│  │
│  └──────┬──────┘ └──────┬──────┘ └──────┬──────┘ └────┬────┘  │
│         │               │               │             │        │
│         └───────────────┼───────────────┼─────────────┘        │
│                         ▼               ▼                      │
│              ┌─────────────────────────────────┐               │
│              │      Local Demo Mode            │               │
│              │  • localStorage persistence     │               │
│              │  • Rule-based comparison        │               │
│              │  • Synthetic incidents          │               │
│              └─────────────────────────────────┘               │
└─────────────────────────────────────────────────────────────────┘
                              │
                    HTTP/JSON (local dev path)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    NODE.JS SERVER (server.js)                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  • Serves index.html                                     │   │
│  │  • Host allowlist (127.0.0.1:3000, localhost:3000)      │   │
│  │  • Session management (1hr TTL, in-memory)              │   │
│  │  • Proxies /api/memory to api/memory.js                 │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                    API calls (server-side)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      EXTERNAL SERVICES                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Hindsight   │  │  Supabase    │  │    Groq      │          │
│  │  Cloud API   │  │  PostgreSQL  │  │  (Optional)  │          │
│  │              │  │              │  │              │          │
│  │ • Banks      │  │ • Episodes   │  │ • Comparison │          │
│  │ • Memories   │  │ • RLS        │  │   LLM calls  │          │
│  │ • Recall     │  │ • Service    │  │              │          │
│  │ • Reflect    │  │   role only  │  │              │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

---

## Component Details

### 1. Frontend (index.html — Single Page Application)

**Pages (via `go(n)` navigation):**
- `go(0)` — Home/Landing with 3D hero canvas
- `go(1)` — Incidents (Replay, Review, Retain, Edit)
- `go(2)` — Memory Universe (3D graph + record list)
- `go(3)` — Intelligence Arena (Compare responses)

**Key JavaScript Modules:**
- `setup()` — Hindsight connection dialog
- `login()` / `offline()` — Session management
- `retain()` — Incident retention (Hindsight or localStorage)
- `compare()` — Context-mismatch verification logic
- `go(n)` — Navigation + view rendering
- `draw()` — 3D canvas animation loop (Three.js-style procedural)

**3D Visualization (Canvas):**
- Scene 0 (Home): Orbital particle sphere with pointer parallax
- Scene 2 (Universe): Memory nodes as interactive points on sphere
- Procedural geometry — no external assets
- Respects `prefers-reduced-motion`
- Adaptive DPR (max 2x)

---

### 2. Local and managed memory APIs

**Endpoints (all POST /api/memory):**

| Action | Auth | Description |
|--------|------|-------------|
| `banks` | Localhost only, direct key | List Hindsight banks |
| `connect` | Localhost only, direct key | Create session, verify bank |
| `check` | Same-origin managed entry or local session | Verify bank access, return ledger status |
| `list` | Session token | List Supabase episodes (if configured) |
| `retain` | Session token | Store incident in Hindsight + Supabase |
| `compare` | Session token | Recall + Reflect + optional Groq comparison |
| `disconnect` | Session token | End session |

**Managed deployment**

The static app and handler in `dist/` run on Vercel. A same-origin check verifies the bank and ledger before issuing a signed 30-minute Secure, HttpOnly, SameSite=Strict cookie. List, compare and retain require that cookie. Disconnect clears it. The browser limits each check and list request to 20 seconds so an interrupted connection can be retried. The signing secret stays on the server. This demo has no individual user accounts.

**Local session management**
- UUID-based, 1-hour TTL, in-memory Map
- Auto-cleanup every 30s
- Host header validation (localhost only)

**Hindsight Integration:**
- Base URL: `https://api.hindsight.ai` (configurable via env)
- Banks API: `/v1/default/banks/`
- Memories API: `/v1/default/banks/{bank}/memories`
- Recall API: `/v1/default/banks/{bank}/memories/recall`
- Reflect API: `/v1/default/banks/{bank}/reflect`

**Supabase Integration:**
- REST API: `{SUPABASE_URL}/rest/v1/episodes`
- Auth: Service role key (server-side only)
- RLS enabled. Only server SELECT, INSERT and UPDATE are granted for episodes.
- Schema: `episodes(id, service, signal, failed, fix, proof, created_at)`

**Groq Comparison (Optional):**
- Only in managed mode (not direct key entry)
- Model: `openai/gpt-oss-120b` (configurable)
- Compares same prompt with/without recalled evidence

---

### 3. Data Models

**Incident Record (Client + Server):**
```javascript
{
  id: "INC-042",           // Unique identifier
  service: "Checkout API", // Service name
  signal: "Pool saturated", // Observed symptom
  failed: "Restarting workers only helped for two minutes.",
  fix: "Release database connections on the timeout path.",
  proof: "Pool usage fell from 100% to 38% under the same load."
}
```

**Hindsight Memory Item:**
```javascript
{
  document_id: "INC-042",
  content: JSON.stringify(incident),
  metadata: { episode: "INC-042", synthetic: "true" },
  tags: ["recall-os", "synthetic", "judge"]
}
```

**Supabase Episode Row:**
```sql
id TEXT PRIMARY KEY,
service TEXT NOT NULL,
signal TEXT NOT NULL,
failed TEXT NOT NULL,
fix TEXT NOT NULL,
proof TEXT NOT NULL,
created_at TIMESTAMPTZ DEFAULT NOW()
```

---

### 4. Security Architecture

**Threat Model:**
- Local development only (host allowlist)
- No internet exposure intended
- Credentials entered at runtime, never stored

**Controls:**
| Layer | Control |
|-------|---------|
| Network | Server binds 127.0.0.1:3000 only |
| Host Validation | Rejects non-localhost Host headers |
| Origin Validation | Rejects cross-origin requests |
| CSRF | Same-origin + origin check |
| Rate Limiting | 40 requests per 60 seconds per socket address per instance, plus a 12,000-byte payload limit |
| Session | Local 1-hour UUID or managed signed cookie |
| Credentials | Never logged, never in browser storage (direct mode) |
| Supabase | Service role key server-side only |
| Hindsight | Local session memory or managed server environment |
| Groq | API key server-side only |

**Data Flow:**
```
User enters Hindsight key → Server validates with Hindsight → 
Session created (server memory) → User retains incident → 
Local direct mode uses Hindsight only. Managed mode also upserts and verifies the ledger row. →
User disconnects → Session deleted
```

---

### 5. Context-Mismatch Verification Logic

**Local Demo (client-side in `compare()`):**
```javascript
// 1. Filter by service name (case-insensitive)
candidates = records.filter(r => r.service.toLowerCase() === service.toLowerCase())

// 2. Filter by signal match (excluding "Unknown cause")
matches = candidates.filter(r => r.signal === signal && signal !== signals[2])

// 3. Check for conflicts
conflict = new Set(matches.map(r => r.fix)).size > 1

// 4. Generate recommendation
if (conflict) → "Conflicting resolutions. Request human review."
else if (match) → Show matched fix + failed attempt + proof
else if (candidates.length) → "Withheld — signal differs"
else → "No verified evidence linked to this service"
```

**Live Mode (server-side in `compare` action):**
1. Hindsight Recall with query: `{service} HTTP 503, {signal}`
2. Reflect runs alongside Recall with the same strict scope. The response includes reflection only when results exist.
3. Managed Groq calls use identical incident text with zero or up to six recalled facts.
4. Returns: results, reflection, comparison

---

### 6. Deployment Architecture

**Local Development:**
```
npm start → node server.js → http://127.0.0.1:3000/
```

**Vercel (Serverless):**
- `vercel.json` configures `api/memory.js` as serverless function
- Max duration: 100s
- Environment variables in Vercel dashboard
- Static `index.html` served from root

---

## Technology Stack

| Layer | Technology | Version/Notes |
|-------|------------|---------------|
| Runtime | Node.js | 22.x (package.json specifies 24.x) |
| Server | Native http module | No Express/Fastify |
| Frontend | Vanilla HTML/JS/CSS | Single file, no build step |
| 3D | Canvas 2D API | Procedural, no Three.js dependency |
| Memory | Hindsight Cloud | REST API |
| Database | Supabase PostgreSQL | REST API + RLS |
| LLM (Optional) | Groq | OpenAI-compatible API |
| Testing | Node.js test runner, Playwright | Unit + E2E |

---

## Data Flow: Incident Retention

```
User reviews incident (Incidents page)
       │
       ▼
Clicks "Verify & retain"
       │
       ▼
Client POST /api/memory {action: "retain", item: incident}
       │
       ▼
Server: validate session, validate fields
       │
       ├─→ Hindsight: POST /memories {async: false, items: [...]}
       │
       ├─→ Supabase (if configured): POST /episodes (upsert)
       │
       ▼
Response: {saved: true}
       │
       ▼
Client: update local records, navigate to Universe
```

---

## Data Flow: Intelligence Arena Comparison

```
User enters service + selects signal
       │
       ▼
Clicks "Compare responses"
       │
       ▼
Client POST /api/memory {action: "compare", query: "Service HTTP 503, Signal"}
       │
       ▼
Server: 
  1. Run Recall and Reflect concurrently using all_strict with recall-os and judge or evaluation.
  2. Return up to eight facts. Suppress empty-result reflection.
  3. Compare managed Groq outputs in parallel. Use up to 1,536 tokens and low reasoning for GPT-OSS.
       │
       ▼
Response: {results, reflection, comparison}
       │
       ▼
Client renders split view:
  LEFT: Without memory (fixed baseline)
  RIGHT: With memory (Hindsight + rules)
  DETAILS: Recalled facts, Reflect output, Groq comparison
```

---

## Scalability Considerations

| Aspect | Current | Production Path |
|--------|---------|-----------------|
| Sessions | In-memory Map | Redis or database |
| Rate Limiting | Per-instance request counter | Token bucket per session |
| Hindsight | Direct API calls | Connection pooling, retry logic |
| Supabase | Direct REST | Connection pooler (PgBouncer) |
| Frontend | Single HTML | CDN + code splitting |
| 3D Canvas | CPU rendering | WebGL/Three.js for complexity |

---

## Known Limitations

1. **Local single-threaded Node server** — Not suitable for concurrent production load
2. **Local in-memory sessions** — Lost on restart, no horizontal scaling
3. **Shared demo** — Signed session cookies do not identify individual users
4. **Observability** — Sanitized upstream status logs are not a per-user audit trail
5. **Canvas 2D for 3D** — Limited to ~1500 particles; WebGL needed for scale
6. **No real-time updates** — Polling or refresh required
7. **Synthetic data only** — No log ingestion pipeline