# Six-person demo guide

## One-minute narration for Walkthrough.mp4
**0–7 seconds** When checkout goes down, a responder needs to know which earlier fixes are safe to reuse. This is Recall OS.

**7–17** In this synthetic incident the connection pool filled up. Restarting workers bought just two minutes. Releasing connections on timeout brought usage down to 38 percent under the same load.

**17–25** Before verification, our local comparison has no incident evidence. It can only suggest routine checks.

**25–36** A responder reviews the outcome and retains it. The green point opens the original record, including the failed attempt. This recording uses browser storage.

**36–47** The next checkout alert has the same signal. Now the team can inspect the prior fix, see the test result and avoid repeating the unsuccessful restart.

**47–60** Now change one fact. The upstream service is offline. We still see a 503, but the previous fix no longer fits. Recall withholds it. The most useful memory can be knowing when to ask for more evidence.

## Team assignments
1. Incident lead owns the narrative, synthetic timeline and a repeatable demo reset.
2. Memory engineer verifies retain, recall and reflect with a real bank and captures document identifiers.
3. Data engineer checks Supabase policies, cross-session persistence and partial-write recovery.
4. Interface engineer tests the globe, keyboard navigation, motion preference and phone layout.
5. Evaluation lead collects matched, unrelated, unknown and conflicting cases. Record source linkage, wrong recommendations, abstentions and latency for each.
6. Demo producer captures the live run, times the pitch and checks the official content guide. Each member owns their own article, social post and video.

## Questions to practice
**Why would a team pay?** Ask responders to open their last repeated alert and time how long it takes to find the prior investigation. Pilot against their existing search tool before claiming savings.

**What did the agent learn?** A verified outcome tied to a service and signal. The system changes available evidence without updating model weights.

**What is the contribution beyond search?** Failed attempts are shown with their outcomes. Retrieved documents must link to verified records and pass an applicability check. A different signal blocks reuse.

**Can it still be wrong?** Yes. Two pool failures can have different root causes. Add version, dependency and deployment evidence, and test on withheld cases before expanding scope.

**How do you measure value?** Track time to a verified lead, incorrect reuse and missed matches. A hypothetical 30 incidents × 25 minutes × 2 people × ₹1,000/hour ÷ 60 equals ₹25,000 of engineering time per month. This is a scenario, not a measured saving.

**Where is Hindsight?** Show the retained document, retrieved fact and reflection in live mode. Offline mode cannot satisfy the required integration.

## Submission gates
The supplied brief assigns 30% to innovation, 25% to Hindsight, 20% to implementation, 15% to user experience and 10% to impact. Before submitting, actually download and use [Band AI Desktop](https://www.band.ai), verify Hindsight, record the live integration and prepare the GitHub repo and judge demo. Obtain the official content guide from organizers and check each member's deliverables. No accounts, posts or submissions have been made.

## Design and engineering sources
[Google SRE postmortems](https://sre.google/sre-book/postmortem-culture/) explains learning from incidents to prevent recurrence. This prototype tests whether those lessons can help during subsequent triage. [OriginKit Globe Cage](https://www.originkit.dev/components/globe-mesh) informed the point sphere and wireframe direction. The implementation and prompt below are original. [Hindsight](https://hindsight.vectorize.io/) and [source](https://github.com/vectorize-io/hindsight) document the memory layer. The API shapes were checked against hindsight-client 1.3.2.

## Single prompt for the next VS Code session
Read README.md, TEAM.md, index.html and api/memory.js. Preserve the dark kinetic wireframe globe, keyboard-accessible record list and synthetic offline demo. Add a replayable evaluation set of 20 anonymized incidents including near matches, stale fixes and conflicting outcomes. Require matching service, version range and dependency evidence before reusing a fix. Show the exact evidence and abstention reason. Compare the same model with and without Hindsight evidence. Report measured results, never invented metrics. Keep secrets server-side, mock providers for tests, run the UI and server tests, and document all failures. Do not publish, spend credits or send data to providers without explicit authorization.
