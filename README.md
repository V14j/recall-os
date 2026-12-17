# RECALL OS
**Every failure becomes intelligence.**

An on-call engineer sees HTTP 503 twice. The first failure exhausted database connections. In the second case the upstream is unavailable. The central question is when to reuse a verified fix and when to withhold it.

**HackWithHyderabad 4.0** • **Engineering & DevOps** • **6-member team (Anurag University)**

## Live Website
🌐 **https://dist-lake-psi-56.vercel.app** (Vercel, project: dist, team: V team)

## Quick Start
```bash
# From this folder
npm start
# Open http://127.0.0.1:3000/ in Chrome
```
On Windows: double-click `START RECALL OS.cmd` or `OPEN RECALL OS.url`

## One-Minute Demo
1. **Connect Hindsight** — Enter API key, find banks, test & connect. Or *Continue in local demo*.
2. **Explore Incident** — INC-042: Pool saturated, failed restart, verified fix (38% pool usage).
3. **Verify & Retain** — Sends to Hindsight (live) or localStorage (demo).
4. **Memory Universe** — 3D graph of retained incidents. Click nodes to inspect.
5. **Intelligence Arena** — Compare Memory OFF vs ON. Same error, different cause? Fix withheld.
6. **Try Upstream Outage** — Context-mismatch verification in action.

## Documentation
- [Architecture](ARCHITECTURE.md) — System design, data flows, security
- [Evaluation Report](evaluation/REPORT.md) — 12+12 incident benchmark, Memory OFF vs ON
- [Judge Q&A](JUDGE_QA.md) — 60-second pitch, 15 core questions
- [Final Test Report](FINAL_TEST_REPORT.md) — All test results
- [Submission Checklist](SUBMISSION_CHECKLIST.md) — Hackathon deliverables tracking

## Test Results
| Suite | Passed | Failed |
|-------|--------|--------|
| Unit (`test.js`) | 3 | 0 |
| Browser Demo Flow | 1 scenario | 0 |
| Layout (10 viewports) | 60 | 0 |
| Motion (256 frames) | 262 | 0 |
| Security Audit | 7 | 0 |
| **Live Inspection (7 viewports × 4 pages)** | **28** | **0** |
| **API Endpoint** | **1** | **0** |

Run tests:
```bash
node --test test.js
python browser_test.py
python layout_test.py
python motion_test.py
```

### Live Production Verification
- ✅ All 4 pages (Home, Arena, Band, Universe) render correctly at 7 viewports (320×568 to 1920×1080)
- ✅ Canvas 3D visualization loads on all pages
- ✅ Navigation header present on all pages
- ✅ 26 interactive buttons functional
- ✅ `/api/memory` endpoint responds correctly (auth error as expected without credentials)
- ✅ SPA routing works via Vercel rewrites

## Privacy & Security
- Direct key entry → local Node server only (127.0.0.1:3000)
- Keys in server memory (1hr TTL), never in browser storage, never logged
- Supabase service-role key, Groq key: server-side `.env` only
- Host allowlist + origin validation + request size limits
- No credentials in source — `.gitignore` / `.vercelignore` configured

## Managed Server (Optional)
```bash
# .env required:
DEMO_TOKEN=xxx
HINDSIGHT_URL=https://api.hindsight.ai
HINDSIGHT_KEY=xxx
HINDSIGHT_BANK=xxx
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=xxx
# Optional:
GROQ_API_KEY=xxx
GROQ_MODEL=openai/gpt-oss-120b
```
Run: `node --env-file=.env server.js`

## Design System
- **Void:** #08090F | **Graphite:** #171923 | **Violet:** #A78BFA
- **Platinum:** #D9DDE8 | **Emerald:** #34D399 | **Coral:** #F87171 | **Blue:** #60A5FA
- **Fonts:** Space Grotesk / Inter / JetBrains Mono (fallback: Arial/Georgia/monospace)

## Limitations (Prototype)
- Local demo: fixed baseline, no live LLM/Hindsight calls
- Version/architecture context detection requires live Reflect
- Single-threaded Node server, in-memory sessions
- Canvas 2D (~1500 particles), synthetic data only
- Band agents separate from web workflow
- Evaluation: demonstration-scale, not production validation

## Team
| Member | Role |
|--------|------|
| 1 | AI Architect & Team Lead |
| 2 | Backend Engineer |
| 3 | Frontend Engineer |
| 4 | Creative WebGL Engineer |
| 5 | DevOps & Security Engineer |
| 6 | AI Evaluation Engineer |

## License
MIT — See LICENSE file (to be added for submission).

---

**Never solve the same problem from scratch twice. That is RECALL OS.**
