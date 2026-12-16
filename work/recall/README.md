# RECALL OS
An on-call engineer sees HTTP 503 twice. The first failure exhausted database connections. In the second case the upstream is unavailable. The central question is when to reuse a verified fix and when to withhold it.

## Run the website
Use Node 24. From this folder run npm start and open http://127.0.0.1:3000/ in Chrome. On Windows use Start RECALL OS.cmd. Opening index.html directly supports local examples only.

## One-minute demo
1. Choose Connect Hindsight from the top bar. Enter your Hindsight Cloud key and choose Find my banks. Select the test bank or enter its exact ID. Test & connect reads bank statistics from https://api.hindsight.ai. Check the verified bank name. Without credentials choose Continue in local demo.
2. Explore incident opens Incidents. Review the symptom, failed restart, actual fix and evidence. Verify & retain sends the synthetic record to the selected bank in live mode. This can consume credits. In local mode only the browser saves it.
3. Universe shows retained records. Choose Inspect records or select a glowing point. Choose Compare alert.
4. In Arena select Compare responses. In live mode inspect the facts, their document IDs and Hindsight reflection. The app requests Reflect only when Recall returns facts. Allow time for indexing. If there is no linked evidence, the app withholds a fix.
5. Choose Try upstream outage. A matching error code alone cannot justify applying the earlier fix. With one retained pool incident the expected result is Withheld. All recommendations require human review.

## Privacy and coverage
Direct key entry is limited to the loopback Node server. The key stays in server memory for up to one hour and is never packaged, logged by the app or placed in browser storage. Disconnect ends the session. Reloading requires reconnecting. Cloud facts persist in Hindsight, but direct mode only links verified incident records retained in this tab. The Incidents sample uses the fixed ID INC-042, so use an isolated bank. New / edit creates another ID. Use synthetic data only. Do not expose this local server to the internet.

Local mode uses browser storage and deterministic rules. Cloud mode adds Hindsight retrieval and reflection. In both modes the recommendation gate uses service, signal and conflicts. The baseline is fixed. Version, deployment environment, automatic log ingestion, production authentication, and full incident isolation are outside this prototype. The Band agents are separate from the incident workflow.

## Optional managed server
For persistence across sessions use a dedicated Supabase project. Apply schema.sql once. Set server-only DEMO_TOKEN, HINDSIGHT_URL, HINDSIGHT_KEY, HINDSIGHT_BANK, SUPABASE_URL and SUPABASE_SERVICE_KEY in a private .env. Start with node --env-file=.env server.js. Choose Connect Hindsight, expand Server setup and enter the demo token. Direct key entry is separate and never grants access to the server ledger. Check the ledger by reconnecting and replaying the same incident. A failed database write after retention can leave a cloud fact without a ledger entry. Check before retrying.

GROQ_API_KEY enables an additional same-model comparison only in managed mode. It sends up to six facts to Groq. Default model is openai/gpt-oss-120b. Vercel uses the managed path only. Never publish the private agent directory or an .env file.

## Checks
Run node --test test.js for mocked server contracts. With the server running, use Python Playwright and Chromium for browser_test.py, layout_test.py and motion_test.py. These local tests cannot verify a cloud integration. The earlier walkthrough reflects an older visual design. The embedded Michroma font is covered by Michroma-license.txt.
