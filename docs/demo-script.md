# Haysel demo script — public hackathon video

**Target length:** 1 minute 50 seconds.  
**Required:** real browser footage, entrant's own spoken explanation, and public YouTube upload. No AI narration and no unlicensed third-party music.

## Main live demonstration

Before recording, deploy all three sites, run the official Stage 1 checker, configure a valid browser-compatible BYOK provider, and verify cross-origin peer calls. Use a fresh browser profile. Never show the API key.

1. **0:00–0:15 — Start in Uganda.** “I'm building Haysel in Uganda. This example follows a buyer in Kampala comparing a sample maize lot from Masindi or Kiryandongo with a carrier's route quote. The market information and offers belong to different businesses.”
2. **0:15–0:28 — Show three independent websites.** Briefly open Market, Farm and Haul. Show each site's public agent manifest and explain that the values shown are sample fixtures in UGX, not live listings.
3. **0:28–0:45 — Make the request.** In Market's live agent, request two tonnes of maize delivered to Kampala. Show the BYOK provider/model setting without exposing the key.
4. **0:45–1:08 — Show interoperability.** Show the runtime's named consent prompt for Farm and Haul. Approve the read, then show the trace of both peer networks and their site-owned actions.
5. **1:08–1:27 — Show the grounded offer.** Display the lot origin, crop, grade, tonnes, UGX price, truck origin/destination, capacity, trip quote and source references. Explain that the agent compares what the peers returned; it cannot invent real stock or availability.
6. **1:27–1:40 — Show ownership and consent.** If a write has genuinely been tested, show the Farm and Haul owner-origin confirmations. Otherwise keep the demonstration read-only; do not imply a real booking.
7. **1:40–1:50 — Close with the idea.** “Haysel is built around a Ugandan supply-chain example, but the same open network can connect independent businesses in other regions. Each provider keeps control of its own website and actions.”

## Keyless guided demo (backup only)

The guided demo is useful if no API key is available. It attempts the published peer snapshots first and can use a clearly labelled local sample snapshot if the peers are not deployed. The Masindi/Kiryandongo lots, Kampala route, vehicles and prices are fictional fixtures. This fallback does **not** prove live inference, cross-origin delegation, live inventory or a real shipment booking. Do not use it as the main proof of Open Agentic Web interoperability.

## Recording quality checklist

- Keep the video below 2:00; aim for 1:50.
- Show the project running in a real browser, not slides alone.
- Narrate in the entrant's own voice.
- Hide API keys, account dashboards, personal data and other secrets.
- Do not include copyrighted music or third-party trademarks without permission.
- Make the YouTube video publicly visible and paste its URL into Devpost.
- Capture genuine website screenshots separately. Repository diagrams explain the architecture; they are not substitutes for website screenshots.
