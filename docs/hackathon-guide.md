# Open Agentic Web Challenge: Haysel submission and winning plan

**Last reviewed:** 21 December 2026  
**Project:** Haysel — an open agentic harvest market  
**Competition:** Cognizant Open Agentic Web Challenge  
**Submission deadline:** 11 January 2027, 8:00 a.m. Pacific Time = 16:00 UTC = 7:00 p.m. East Africa Time.

Official sources:
- [Devpost challenge and requirements](https://cognizant-agenticweb.devpost.com/)
- [Official rules](https://cognizant-agenticweb.devpost.com/rules)
- [MVP 0.2 specification that applied at the start of the submission period](https://github.com/cognizant-ai-labs/agentic-web/blob/d4905e671a572554a0a2bbe4c4b2351722995f6e/docs/worldwide_agentic_web_mvp_spec.md)
- [Pinned Stage 1 reference checker documentation](https://github.com/cognizant-ai-labs/agentic-web/blob/59efd7299d35fc4b49153d3c8436178a2c523254/conformance/README.md)

## 1. What the hackathon is asking for — in plain English

This is a contest to build part of an **open web where websites publish agents that other websites' agents can discover and use**. It is not enough to add a chatbot to a conventional website.

The practical requirement is a normal public HTTPS website that publishes:
1. a public JSON manifest and resolved JSON agent-network definition;
2. a browser runtime capable of running that network;
3. a human-usable agent interface;
4. optionally, a control panel where a visitor chooses the model, provider/router and API key;
5. at least one real website capability the agent can call, and optionally one or more peer sites it can discover and delegate work to.

The browser is the agent host. The visitor controls inference and gives consent before the browser contacts another site. A peer site publishes declarative JSON; the caller loads and executes the peer network in its own browser. A central server-side agent platform is not the defining feature.

## 2. Requirement-by-requirement Haysel mapping

| Official requirement | What it means | Haysel implementation | Status before hosted checks |
|---|---|---|---|
| New or significantly updated project | A project must be new during the submission period, or significantly updated after it began. If an earlier project is reused, explain the material changes. | GitHub created the public Haysel repository on **21 December 2026**, after the submission period opened on **11 November 2026**. The submitted work is the three-site implementation in this repository. | **New repository established** — ensure the final submission accurately describes the entrant's own work and all third-party components. |\n| Publicly accessible, working open agentic website | A live HTTPS URL that works in a current browser, and behaves like the submission video/description. | Three independent Vite sites: Market, Farm and Haul; Cloudflare Pages deployment configuration exists. | **Not verified** — projects/origins and hosted browser behavior still need deployment checks. |
| Public conforming JSON agent file | A public manifest that points to a portable, data-only agent network. | Each site publishes `agent-manifest.json` and a resolved `*.network.json`; all declare MVP `0.2`. | **Implemented in source** — public GET/CORS must be verified after deploy. |
| Browser runtime | The published page must load a runtime that executes the JSON network in the browser. | Each build vendors 38 official nsDeploy runtime files from a pinned upstream commit and verifies Git blob hashes. | **Implemented in source** — must confirm all files are present on each deployed host. |
| Human/agent interaction | A visitor can use the agent, and the network can call website capabilities. | Each site boots the runtime UI; each exposes owner-local actions such as listing lots, quoting trucks and preparing a buyer request. | **Implemented in source** — real browser interaction remains unverified. |
| LLM/key configuration interface (optional) | Visitor may select a provider/router, model and key. When BYOK is offered, the key must stay with the caller and not be passed to peer sites. | The official runtime UI includes provider/model/key settings. Manifests now default to browser-compatible OpenAI routing; site source contains no provider secret. | **Implemented in source** — a live request must still be tested with a valid visitor key. |
| Website and/or cross-site agent interaction | Agent calls a grounded site action and can load another site's network. | Market discovers Farm and Haul via named peer links; Farm/Haul publish their own networks and owner-origin action bridges. Peer origins are allowlisted; runtime consent is required. | **Implemented in source** — cross-origin HTTPS and live interaction are not yet verified. |
| Text description | Explain what the project does and how it works. | Draft provided in [submission-description.md](submission-description.md). | **Draft ready** — check the final deployed URLs before submitting. |
| Demonstration video under two minutes | Real browser footage, with the entrant personally explaining the project; public YouTube link. | A live-delegation storyboard is included in [demo-script.md](demo-script.md). | **Not done** — entrant must record and upload the video. Do not use AI narration. |
| One or more screenshots | Real screenshots of the submitted website. | Architecture and requirement diagrams are included below for explanation. | **Not done** — capture genuine browser screenshots after deployment; the diagrams are not substitutes for website screenshots. |
| Judges can test it free and without restrictions | Keep the project accessible and unrestricted through the judging period. | Static public sites can be exposed without login/payment. | **Not verified** — keep all URLs up through the judging period and remove access barriers. |
| Open-source ownership and third-party terms | Work must be original/owned, and third-party code/API use must be authorized under its licence/terms. | Haysel source is MIT-licensed and uses a pinned official nsDeploy runtime. | **Check before submission** — retain attributions and follow all third-party terms. |
| Otari-specific form fields, only if Otari is used | Supply Otari account email and 1–2 sentences on a problem and improvement. | Hosted Otari has been removed as the default because the official provider guide says the hosted endpoint blocks browser calls. Haysel now defaults to browser-callable OpenAI-compatible routing. | **Not applicable unless you actually use Otari**. Do not claim Otari usage or invent an account email. |

**The biggest remaining gate is hosting and proof.** Source-level files do not make the entry eligible by themselves. The public URLs must be deployed, the official Stage 1 checker must pass, and the actual browser path shown in the video must work.

## 3. How Haysel fits the challenge

![Haysel three-site agent network](images/haysel-network.svg)

- **Market** is the buyer-facing coordinator. It turns a buyer's crop, load size, destination and delivery date into a structured request.
- **Farm** independently publishes farm-owned lot listings and its own actions.
- **Haul** independently publishes carrier capacity, routes and trip quotes.
- **The browser runtime** runs the Market network and loads the Farm/Haul network definitions by URL after the visitor grants consent.
- **The owner-origin action boundary** keeps each site's write operations on the site that owns that capability. Market does not silently write into another site's storage.
- **The visitor** reviews the offer and confirms before an irreversible action. The model proposes; the browser/runtime controls confirmation.

This is the project's non-obvious idea: the marketplace is a composition of independent agentic websites, not one central marketplace database pretending to represent every farm and carrier.

## 4. The specification checks we must demonstrate

The MVP 0.2 specification defines more than the Devpost submission checklist. Haysel's final browser demonstration should prove these observable behaviors:

1. **Portable network:** each agent is declared as JSON data and resolves to its published network file.
2. **Browser execution:** the agent network runs in the visitor's browser using the pinned nsDeploy runtime.
3. **Pluggable inference:** a visitor can set a supported provider/router, model and key. The key remains on the caller site and is never included in peer requests.
4. **Peer publication and discovery:** Market identifies the exact Farm and Haul network URLs from its public links map.
5. **Consent:** the runtime names the peer destination and asks before the browser contacts it.
6. **Grounded actions:** Farm returns its own public lot data; Haul returns its own truck/route quote; the Market result must use those returned facts rather than invented figures.
7. **Trust and failure handling:** denied peers, invalid network data, unsupported actions, cycles, cancellation, and uncertain write outcomes must not be shown as success.
8. **Private context isolation:** do not pass personal data, secrets, chat history or the visitor's LLM key to a peer network.

The official MVP 0.2 profile also makes clear that cross-origin site-action bridges and atomic multi-site transactions are extensions, not prerequisites for the minimum interoperable profile. Haysel goes beyond the minimum by attempting owner-origin action bridges, but we must verify that extension in a real browser.

## 5. The live inference correction

The original manifests pointed at `https://api.otari.ai/api/v1`. The official Open Agentic Web provider guide states that **hosted Otari blocks browser calls**, so a static public site calling that endpoint directly will fail with a browser CORS error. Self-hosted Otari can work when it is configured to allow the Haysel origins, but it requires separate hosting and configuration.

Haysel now uses:
- default router: `https://api.openai.com/v1`;
- default network model: `gpt-4.1-mini`;
- visitor BYOK settings from the official browser runtime;
- CSP allowlists for the supported browser-callable providers (OpenAI, OpenRouter, Groq and Google AI Studio).

This fixes the known source-level mismatch. It does **not** prove the provider accepts a particular key or that a live model call works; test the real agent in Chrome before recording the video. Never commit an API key. Keep a bounded spending limit on the demo key and remove it from the browser after the session.

## 6. Judging criteria — each is equally weighted

After Stage 1's pass/fail conformance gate, the four judging criteria are equally weighted:

| Criterion | What judges are looking for | Haysel's strongest case | What will raise the score |
|---|---|---|---|
| Technological implementation | Quality of the build and effective use of the open-agentic-web specification. | Three independently published networks, browser execution, named peer links, consent, local website actions, isolated owner-origin writes and key separation. | Obtain a clean Stage 1 result for each origin; demonstrate real cross-origin peer loading and live inference; show the trace and public JSON. |
| Design | A complete, coherent product rather than a proof of concept. | A buyer journey across three focused sites, deal comparison, clear consent and visible demo boundaries. | Record a crisp mobile/desktop walkthrough; remove confusing setup states; show useful empty/error states and readable totals. |
| Potential impact | A credible real problem, real audience and working response; extra shared tools/services also count. | Harvest buyers need to coordinate produce supply and transport; independent providers keep control of their own offers. | Speak to real farmers, buyers and carriers; quote actual pain points with permission; publish the reusable preflight script and a setup guide. Do not invent adoption or savings numbers. |
| Quality of idea | A creative, non-obvious use of an open agentic website and genuine problem understanding. | Haysel lets independent businesses collaborate through portable agent networks without handing their operations to a central marketplace. | Explain why a network of independent sites is useful, where trust and control remain, and how the same pattern can be reused for other local supply chains. |

![Haysel requirements-to-implementation map](images/requirements-map.svg)

A good-looking chatbot alone will not win this challenge. Our strongest pitch is **independent business websites acting as one user-approved supply network**.

## 7. A winning submission strategy

1. **Secure Stage 1 first.** Deploy the three sites, run the pinned official checker, resolve every FAIL/DOWN and material REVIEW, and retain the outputs. A failed Stage 1 means the four scoring categories do not matter.
2. **Show genuine peer activity.** In the live path, start from Market, show consent for Farm and Haul, show each named network load and action result, and display the final offer with source IDs. Do not present the local guided-demo snapshot as live peer data.
3. **Make the business boundary clear.** Explain that the current catalogue/receipt data are demonstration fixtures and browser-local state, not live warehouse stock, a carrier dispatch board or a globally shared reservation ledger. The hackathon does not require a production logistics platform; honesty protects credibility.
4. **Make the impact concrete.** Before submission, collect a few short, permissioned observations from actual potential users: who currently coordinates produce and transport, how they compare quotes, and what information is missing. Include only verified observations and label them as interviews, not measured outcomes.
5. **Use all evidence surfaces.** Submit a focused description, at least two genuine product screenshots, and a public YouTube demo no longer than 1:59. The entrant must speak in their own voice. Avoid copyrighted music and unrelated third-party branding.
6. **Share a community tool.** The repository now includes a no-dependency local agent-site preflight utility. Link it in the submission as a small reusable contribution, while making clear that the official checker—not this local utility—is the Stage 1 authority.
7. **Leave the project public.** Judges must be able to access and test the project free of charge and without restriction through the judging period, ending 18 January 2027.

### Two-minute demo sequence (target 1:45–1:55)

- **0:00–0:12 — Problem:** “A buyer needs produce and transport, but the information and authority live with different businesses.”
- **0:12–0:25 — Explain the model:** Show Market, Farm and Haul as three separate sites with independent agent manifests.
- **0:25–0:45 — User request:** Enter a real request in Market. Show the selected BYOK provider/model without exposing the key.
- **0:45–1:10 — Interoperability:** Show the Market runtime asking permission to reach Farm and Haul, then show the agent/tool trace and returned facts from both peers.
- **1:10–1:30 — Outcome:** Show the offer, its line items, quantity, route and source IDs. If you demonstrate a write, show both owner-site confirmations and the actual receipts; otherwise stay with read-only comparison.
- **1:30–1:48 — Why open:** Show the manifest/network JSON URL and explain that each business owns its own network and actions.
- **1:48–1:55 — Close:** State the potential reuse for other independent supply chains.

Do not try to squeeze a feature tour, source-code tour and speculative roadmap into the video. One complete path is more persuasive.

## 8. Prizes

The current Devpost rules list:

| Place | Cash | Other |
|---|---:|---|
| First | $5,000 USD | $1,500 Otari credits, swag and social promotion |
| Second | $3,000 USD | $750 Otari credits, swag and social promotion |
| Third | $2,000 USD | $500 Otari credits, swag and social promotion |
| Employee prize | No cash listed | $250 Otari credits, swag and social promotion; only for eligible employee entrants |

A submission can receive only one prize. Employee entrants are eligible only for the employee prize. The award remains subject to sponsor verification and applicable rules. Check the live Devpost rules again before submission in case the organizer updates them.

## 9. Hosting and deployment decision

The challenge does **not** name or mandate a particular website hosting provider. The official rules require a publicly accessible working project, and the Open Agentic Web documentation describes ordinary public HTTPS hosting. Otari is an optional LLM inference gateway, not a website host and not a required hosting provider. The repository's existing deployment target is Cloudflare Pages; that is our chosen compatible static host, not a provider specifically endorsed or mandated by the hackathon.

Haysel's existing target is **Cloudflare Pages**, a suitable static host for the three Vite bundles. The deployment script is guarded and publishes these separate projects:
- `haysel-market`
- `haysel-farm`
- `haysel-haul`

It requires three Pages projects plus `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the deployment shell. No credentials were available in this execution, and project creation/deployment has not been performed. The `*.pages.dev` addresses in the repo are intended target URLs, not proof of live deployment.

After credentials and projects exist:
1. Run the manual checks in [ci-policy.md](ci-policy.md).
2. Run `npm run build`.
3. Run `npm run deploy:pages` from the selected release branch with the Cloudflare environment variables set. The script runs tests/build checks before publishing.
4. Verify that all three public roots and each manifest/network/links JSON are served over HTTPS.
5. Run `npm run check:conformance` and browser smoke tests.
6. Capture genuine screenshots and record the live demo only after the path works.

## 10. Ownership and third-party licences\n\nThe public Haysel repository was created on 21 December 2026, after the 11 November 2026 submission-period start. Haysel-authored source is licensed under MIT. The vendored nsDeploy browser runtime is from Cognizant AI Lab's nsDeploy repository at pinned commit `58e5f31f1ab279c918cc091f394a479c7703526c`, which supplies an Apache-2.0 licence. Its licence is preserved at [LICENSES/Apache-2.0.txt](../LICENSES/Apache-2.0.txt), and the source/version attribution is in [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md). The root MIT licence applies to Haysel-authored files only; it does not replace the licences of vendored runtime files or npm dependencies. Review dependency licences and retain any required notices before final submission.\n\n## 11. Submission checklist

- [ ] Confirm entrant eligibility and Devpost registration.
- [ ] Deploy and verify all three public HTTPS URLs.
- [ ] Obtain clean official Stage 1 conformance results.
- [ ] Test live inference with a real browser-compatible provider key.
- [ ] Test peer consent, named network loading, action grounding and safe failure handling.
- [ ] Ensure no test/demo fixtures are described as real inventory or completed orders.
- [ ] Capture at least two genuine website screenshots.
- [ ] Record and upload a public YouTube demonstration under two minutes in the entrant's own voice.
- [ ] Paste the final project description from [submission-description.md](submission-description.md), replacing any placeholders with live URLs.
- [ ] Link the shared local preflight tool and explain its limitations.
- [ ] Keep the public project accessible through the end of judging.
