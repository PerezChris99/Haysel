# Haysel demo script — public hackathon video

**Target length:** 1 minute 50 seconds.  
**Required:** browser footage, entrant's own spoken explanation, public YouTube upload. No AI narration and no unlicensed third-party music.

## Record the live path, not only the keyless snapshot

Before recording, deploy all three sites, run the official Stage 1 checker, configure a valid browser-compatible BYOK provider in the browser, and verify cross-origin peer calls. Use a fresh browser profile. Never show the API key or include it in screen recordings.

1. **0:00–0:12 — Problem.** “A buyer needs produce and transport, but farms and carriers are separate businesses with separate information and authority.”
2. **0:12–0:25 — Three independent websites.** Briefly show Market, Farm and Haul each have their own public agent manifest and network URL.
3. **0:25–0:42 — Request.** In Market's live agent, ask for a specific crop, quantity, destination and delivery date. Do not show provider secrets.
4. **0:42–1:05 — Interoperability.** Show the runtime's named consent prompt for Farm and Haul. Approve the read, then show the trace of both peer networks and the site-owned actions they call.
5. **1:05–1:25 — Grounded result.** Show the compatible lot and truck, line-item prices, quantity, destination and source IDs. Explain that the model cannot invent stock, price or capacity.
6. **1:25–1:40 — User control.** If a write is actually verified, show the Farm and Haul owner-origin confirmations and their receipts. Otherwise, do not attempt a write; show the read-only comparison instead.
7. **1:40–1:50 — Why it matters.** “Each business owns its own website and actions. The buyer's browser composes the networks with permission; Haysel does not centralize every supplier.”

## Keyless guided demo (backup only)

The Market page's guided demo is useful as a fallback when a visitor has no API key. It can use published JSON catalogue snapshots or a clearly labelled local sample snapshot. Those catalogues are static fixtures and its receipt is browser-local demonstration state. It does **not** prove live agent inference, cross-origin delegation, real inventory or a real shipment booking. Do not use that path as the main proof of Open Agentic Web interoperability.

## Recording quality checklist

- Keep the whole video under 2:00; aim for 1:50.
- Show the project running in a real desktop browser, not slides alone.
- Narrate in the entrant's own voice.
- Hide browser secrets, personal data, API keys and account dashboards.
- Do not include copyrighted music or trademarks without permission.
- Make the YouTube video publicly visible and paste its URL into the Devpost submission.
- Capture genuine full-page or viewport screenshots separately; diagrams in repository documentation are explanatory illustrations, not website screenshots.
