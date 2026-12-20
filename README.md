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
1. Select **Connect Hindsight** on the live site to verify the managed bank and ledger. To practice without writes, select **Continue in local demo**. Localhost also supports a separate, temporary direct session.
2. Open **Incidents** to review the synthetic example. Only select **Verify & retain** in local demo or an explicitly designated test bank. A live retention persists data.
3. Inspect the saved example in **Memory Universe** and open **Arena**. Compare the matching signal, then choose **Try upstream outage** to check withholding.

## Release and validation

- Deploy from `dist/` on the existing Vercel project `v-team6/dist`. The production function is `dist/api/memory.js`. Local development uses `server.js` and `api/memory.js`. Keep these copies aligned.
- [Final test report and rollback](FINAL_TEST_REPORT.md) · [Architecture](ARCHITECTURE.md) · [Measured QA runs](evaluation/closure.json)
- Run `node --test test.js` for offline contract tests. The live evaluation runner can persist records. Use an isolated test bank and separate ledger for any write tests.
- The Arena screen builds HTTP 503 queries. The HTTP 429 trial used the comparison API directly. Local demo uses a fixed baseline and browser storage.
- Production Recall requires both `recall-os` and the selected scope tag (`judge` by default). Untagged history may be invisible. A successful connection does not guarantee matching evidence.

## Privacy and deployment

The managed demo issues a signed, short-lived session after a same-origin check. It is a shared demonstration, not per-user isolation. Use synthetic, non-sensitive data only. Never commit environment files, CLI state, cookies or keys.

Vercel supplies `HINDSIGHT_URL`, `HINDSIGHT_BANK`, `HINDSIGHT_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `DEMO_TOKEN`, `GROQ_API_KEY` and `GROQ_MODEL`. The server checks the Hindsight endpoint and bank. Local Node uses a loopback-only, one-hour in-memory session. Local demo remains usable without these services.

## Design System
- **Void:** #08090F | **Graphite:** #171923 | **Violet:** #A78BFA
- **Platinum:** #D9DDE8 | **Emerald:** #34D399 | **Coral:** #F87171 | **Blue:** #60A5FA
- **Fonts:** Space Grotesk / Inter / JetBrains Mono (fallback: Arial/Georgia/monospace)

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
