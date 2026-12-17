# RECALL OS — Judge Q&A Preparation

**One-page reference for 60-second demo and judge questions**

---

## 60-Second Demo Flow

| Time | Action | Key Message |
|------|--------|-------------|
| 0–8s | Landing page — "Every failure becomes intelligence" | Cinematic 3D sphere, ideology upfront |
| 8–18s | Explore INC-042 — Pool saturated, failed restart, verified fix | Real incident structure: symptoms → failed → fix → proof |
| 18–28s | Verify & Retain — Send to Hindsight/localStorage | Memory persistence demonstrated |
| 28–40s | Intelligence Arena — Compare responses with memory | Same error, same cause? Memory recalls fix |
| 40–50s | Try Upstream Outage — Fix withheld | Context-mismatch: same 503, different cause |
| 50–60s | Evaluation results — Measured comparison | Evidence-backed, not fabricated metrics |

---

## Core Questions — Concise Answers

### **What exactly are you solving?**
Engineering teams repeat investigations because incident knowledge is scattered across logs, tickets, and people's heads. RECALL OS creates a persistent memory layer that retains verified outcomes, failed attempts, and evidence — so the next responder starts with organizational intelligence, not from scratch.

### **Why Hindsight? Why not RAG or vector DB?**
RAG retrieves documents; Hindsight retains **experiences** with structured metadata (what failed, what worked, verification proof). It supports **Reflect** — analyzing retrieved facts for conflicts and applicability — which is critical for not blindly reusing fixes. This is persistent application-level learning, not just semantic search.

### **Why Supabase?**
PostgreSQL with Row Level Security, realtime, and auth built-in. Service-role key stays server-side. Schema enforces episode structure. Enables cross-session persistence and workspace isolation — localStorage can't do this.

### **RAG vs Persistent Experience — what's the difference?**
| RAG | RECALL OS (Hindsight) |
|-----|----------------------|
| Retrieves similar text | Recalls structured experiences |
| No notion of "failed attempt" | Negative memory explicit |
| No verification tracking | Verification status per record |
| Context = text chunks | Context = service, version, signal, proof |
| Stateless | Persistent, correctable memory |

### **What is Negative Memory?**
Most AI remembers answers. We also remember **what didn't work** — the failed restart, the config patch that got overwritten, the timeout increase that caused cascade failure. Each incident record includes `failed` field. The Arena shows "Failed previously" badges. This prevents repeating mistakes.

### **How does Contextual Verification work?**
Before reusing a historical fix, we check:
1. **Service match** — Same service?
2. **Signal match** — Same observed symptom?
3. **Version/environment** — (Live: Reflect analyzes metadata)
4. **Conflicts** — Multiple fixes for same signal?

If signal differs (e.g., "Pool saturated" vs "Upstream timeout"), fix is **withheld** — not applied blindly.

### **Model weights vs External memory — aren't you just doing RAG?**
The LLM weights **never change**. Intelligence improves because the **context provided to the model improves**. Hindsight supplies verified, structured evidence (not raw logs). The same model with better context makes better recommendations. This is measurable: Memory OFF vs Memory ON comparison in the Arena.

### **What does Band AI actually do?**
Tom (analyst) and Jerry (reviewer) are **separate agents** registered on Band.ai for the hackathon requirement. They demonstrate multi-agent orchestration: Tom retrieves history, Jerry checks applicability. They are **not** embedded in the web workflow — the website works independently. Band is a parallel integration.

### **Why the 3D visualization?**
The Memory Universe makes organizational memory **spatially explorable**, not a hidden database. Each glowing point = a verified incident. Click to inspect. The 3D transitions (Awakening → Fragmentation → Reconstruction → Intelligence) tell the story: scattered knowledge → connected memory → actionable intelligence. It's not decoration — it's the product metaphor made visible.

### **Security — where are the secrets?**
- **Hindsight API key**: Entered in browser → sent to local Node server → kept in server memory (1hr TTL) → never in localStorage, never logged
- **Supabase service-role key**: Server-side `.env` only, never in frontend
- **Groq key**: Server-side only
- **Demo token**: Server-side, gates managed mode
- **Host allowlist**: Server binds 127.0.0.1 only, validates Host header
- **No credentials in git** — `.gitignore` excludes `.env*`, `band-login/`, caches

### **How do you measure benchmark performance?**
12 historical incidents (2 per 6 root-cause categories) retained.  
12 held-out evaluation incidents: 4 matching, 4 misleading, 2 outdated, 2 insufficient evidence.  
Compare **same model, same prompts** with Memory OFF vs ON.  
Metrics: root-cause accuracy, top-3 accuracy, evidence correctness, failed-approach repetition, context-mismatch handling, appropriate abstention, latency.  
Results saved to `evaluation/results.json`. No fabricated percentages.

### **What are the limitations?**
- Local demo uses fixed baseline — no live LLM/Hindsight calls
- Version/architecture context detection requires live Reflect
- Single-threaded Node server (dev only)
- In-memory sessions (no horizontal scaling)
- Canvas 2D limits particle count (~1500)
- Synthetic data only — no production log ingestion
- Band agents separate from web workflow
- Evaluation is demonstration-scale, not production validation

### **Business potential?**
Target: SaaS startups, IT services, teams without dedicated SRE.  
Integration path: GitHub Issues, Jira, Slack, Grafana, Sentry, OpenTelemetry.  
Hypothetical savings: 30 incidents/mo × 25 min × 2 engineers × ₹1,000/hr = **₹25,000/mo** engineering time (scenario, not measured).  
Post-hackathon: 10+ professional interviews to validate willingness to pay.

### **Future scalability?**
- Horizontal scaling: Redis sessions, PgBouncer, connection pooling
- Real-time: Supabase Realtime for live memory updates
- Ingestion: OpenTelemetry/GitHub webhooks → automatic incident drafts
- Multi-workspace: Supabase RLS + Hindsight bank-per-workspace
- WebGL/Three.js for larger memory graphs
- Enterprise: SSO, audit logs, compliance exports

---

## Quick Rebuttals

| Skepticism | Response |
|------------|----------|
| "Just a search tool" | Shows failed attempts, withholds on context mismatch, measures accuracy |
| "LLM can do this" | LLM has no organizational memory. We provide verified context it cannot hallucinate. |
| "Vector DB + RAG = same" | RAG has no negative memory, no verification tracking, no Reflect for applicability |
| "Demo is synthetic" | All synthetic data labeled. Architecture supports live Hindsight/Supabase. |
| "3D is gimmick" | Universe = actual record graph. Arena = measured comparison. Not decoration. |
| "No live Hindsight in demo" | Local mode proves logic. Live credentials = 5 min config. |

---

## Team Ownership (6 Members)

| Member | Role | Demo Segment |
|--------|------|--------------|
| You | AI Architect / Team Lead | Hindsight integration, Arena logic |
| Member 2 | Backend Engineer | FastAPI/Supabase (future), server.js |
| Member 3 | Frontend Engineer | Next.js migration, API integration |
| Member 4 | Creative WebGL Engineer | 3D Universe, cinematic transitions |
| Member 5 | DevOps/Security Engineer | Deployment, secrets, Vercel |
| Member 6 | Evaluation Engineer | Dataset, benchmarks, REPORT.md |

---

## Demo Backup Plan

If internet fails:
1. Local demo works fully (localStorage, rule-based)
2. Pre-recorded walkthrough.mp4 (7MB) shows live Hindsight flow
3. Screenshots at 6 viewports × 4 pages in `screenshots/`
4. Evaluation results in `evaluation/REPORT.md`

---

## Final Pitch Line

> **"Never solve the same problem from scratch twice. That is RECALL OS."**