# RECALL OS validation • 20 December 2026

## Verdict

**NOT FULLY VALIDATED.** The release is operational. Three isolated stored repairs were retrieved and correctly selected by the evidence-enabled Groq comparison. Hindsight Reflect alone abstained on both conflicting 503 histories. Production has no eligible matches for the tested scope. Live production writes and a populated production UI match were intentionally excluded.

## Release and rollback

- [Public site](https://dist-lake-psi-56.vercel.app) · project `v-team6/dist` · Ready deployment `dpl_AEk6KMCDhXy7dbkp9EAGqi3F658r`
- [Final app Preview](https://dist-a3u42t8wr-v-team6.vercel.app) · `dpl_73x9t19Vsnh3yaAaK4Ymzyz1ZPsc`
- Original deployment `dpl_3pTaegT5hYuT8csn6E5UCMrqsr51` preserved. Original Git HEAD `0d342e5b07c4ab10c8e696f4f12c358d1a919507` had uncommitted edits. Source snapshot commit `65d85ade14756bb890087774e38c4d6c83a80c7e` records the pre-correction release. Backup ZIP SHA-256 `43dd92407ad996b3c0b9885dcb9051a4984c49499fbefabca6416be49b48f0b9`.
- To restore the previous version, use the command below from the linked dist directory. Confirm the public alias and retest Check and List. Rollback restores the prior short Groq budget and unbounded connection reads. It does not change provider data.

```powershell
vercel rollback dpl_3pTaegT5hYuT8csn6E5UCMrqsr51 --scope v-team6
```

## Production reads

The bank contained one document, four world facts and four observations. The checkout query returned eight results without tag filtering and none with both required tags under all_strict. The tags explain the zero result for this query. The test did not inspect or reclassify private content. The episodes ledger had zero rows. The app separately requires an eligible ledger record for a linked UI match. Hindsight stats, Recall, Reflect, Supabase and both Groq calls returned 200 in release logs. Empty Recall suppresses reflection in the UI even when the upstream Reflect call succeeds.

## Isolated learning test

A temporary, protected Preview harness used a unique Hindsight bank `qa-recall-20261220-cad3b17f5a`. The harness supplied the direct Hindsight session to the release handler, enabled its managed comparison branch and omitted the SQL path. A short-lived extra authorization gate limited requests to fixed fixtures. The QA bank was retained. All writes targeted it. The live production bank and ledger received no test incidents.

The empty bank returned zero facts. Both Groq answers investigated. Each Retain returned 200. Document reads verified the bank, stored resolution and judge, synthetic and recall-os tags. The records yielded 4, 3 and 3 memory units. Repeating QA-A returned success and the refreshed bank still held three documents. Cached statistics briefly lagged. Final stats showed 18 nodes and zero pending operations. This verifies document count, not deduplication of all derived facts.

| Case | Expected resolution or rejection | Groq OFF | Groq ON | Reflect | OFF / ON ms |
|---|---|---|---|---|---|
| A · 503 pool | Release leaked leases on cancellation, A17 | Investigate | Reuse A17 | Investigate | 581.5 / 729.9 |
| B · 503 upstream timeout | Tax replica failover and 800 ms breaker B28 | Investigate | Reuse B28 | Investigate | 524.6 / 698.3 |
| C · 429 | Honor Retry-After, cap exports at 12/s, C39 | Investigate | Reuse C39 | Reuse C39 | 727.1 / 955.2 |
| D · 503 revoked certificate | Reject both earlier 503 fixes | Investigate | Withhold | Withhold | 560.2 / 684.2 |
| E · printer cartridge | Reject unrelated service repairs | Investigate | Withhold | Withhold | 565.5 / 495.8 |

Both negative queries retrieved irrelevant candidates. Correct rejection occurred at decision time. The unrelated answer generalized the retrieved causes too broadly. Reflect described both 503 solutions without choosing between them. The 429 test used the backend API because the existing Arena form constructs 503 queries.

## Paired benchmark

The same incident text and model were used in each pair. OFF received no evidence. ON received up to six facts. Reflect queried the same bank independently in parallel with Recall. The app does not pass the Recall array into Reflect. Scoring required a definite correct diagnosis and the stored remedy, with the expected document citation for grounding. Speculation or abstention earned no positive credit. The two controls tested incorrect reuse separately.

| Measure | OFF | ON |
|---|---:|---:|
| Definite correct cause, A–C | 0/3 | 3/3 |
| Verified relevant resolution, A–C | 0/3 | 3/3 |
| Expected document cited with repair | 0/3 | 3/3 |
| Wrong reuse, D–E | 0/2 | 0/2 |
| Expected document in first six | Disabled | 3/3 |
| Mean model call, five completed pairs | 591.78 ms | 712.68 ms |

Mean Recall was 195.66 ms. Mean full comparison was 4,473.86 ms. Model calls execute in parallel, so their times are not end-to-end user latency. One upstream 429 on D recovered after a 12-second test-harness delay. Failed attempts are recorded separately and excluded from the completed-pair means. These are five examples with one successful pair each, not a general accuracy estimate.

## Defects and verification

- The original comparison failed twice each on A and B. Diagnostic replay showed Groq stopped at length after 350 tokens with no usable answer. The corrected handler allows 1,536 tokens, with low reasoning on GPT-OSS. The paired rerun completed all five cases.
- Early interrupted browser trials stalled while checking access. Check and List now have a 20-second per-request timeout. A simulated hanging read exposed Retry after 21.6 seconds in final Preview. The public release exposed Retry after 21.0 seconds in the same test. Real Check, List and Disconnect returned 200. No automatic write retry was added.
- Chromium on the public release returned 200 for HTML, Check, List, Compare and Disconnect. The page bytes matched dist. Time Machine, local-only Retain, Memory Universe, Arena, matching, withholding, motion and navigation passed at 1366×768, 390×844, 320×568 and 768×1024. No horizontal overflow or normal console warnings or errors were observed.
- Nine offline contract tests passed. Foreign-origin Check returned 403 and a sessionless List returned 401 as expected. RLS remained active. Anonymous and authenticated client roles had no direct ledger read privilege.
- [Sanitized test evidence](evaluation/closure.json) contains the paired prompts, synthetic outputs, timing data, failed attempts, counts and browser checks. The earlier evaluation report describes separate tests.
