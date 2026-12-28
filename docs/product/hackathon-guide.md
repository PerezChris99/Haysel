# Open Agentic Web Challenge: Haysel submission and winning plan

**Last reviewed:** 28 December 2026  
**Project:** Haysel — Uganda's open agentic harvest market  
**Competition:** Cognizant Open Agentic Web Challenge  
**Submission deadline:** 11 January 2027, 8:00 a.m. Pacific Time = 4:00 p.m. UTC = 7:00 p.m. East Africa Time.

Official sources:
- [Devpost challenge and requirements](https://cognizant-agenticweb.devpost.com/)
- [Official rules](https://cognizant-agenticweb.devpost.com/rules)
- [MVP 0.2 specification that applied at the start of the submission period](https://github.com/cognizant-ai-labs/agentic-web/blob/d4905e671a572554a0a2bbe4c4b2351722995f6e/docs/worldwide_agentic_web_mvp_spec.md)
- [Pinned Stage 1 reference checker documentation](https://github.com/cognizant-ai-labs/agentic-web/blob/59efd7299d35fc4b49153d3c8436178a2c523254/conformance/README.md)

## 1. What the hackathon is asking for

This contest is about an **open web where websites publish agents that other websites' agents can discover and use**. It is not enough to add a chatbot to a conventional website.

The practical requirement is a public HTTPS website that publishes:
1. a public JSON manifest and a portable agent-network definition;
2. a browser runtime capable of running that network;
3. a human-usable agent interface;
4. optionally, a provider/model/API-key configuration interface;
5. website actions that an agent can invoke, with optional peer websites it can discover and delegate to.

The browser is the agent host. Visitors control inference and give consent before the browser contacts another site. A peer site publishes declarative JSON; the caller loads and executes that peer network in its own browser. A central server-side agent platform is not the defining feature.

## 2. Requirement-by-requirement Haysel mapping

| Official requirement | What it means | Haysel implementation | Status at deployed release |
|---|---|---|---|
| New or significantly updated project | The project must be new during the submission period, or materially updated after it began. | GitHub created the public Haysel repository on **21 December 2026**, after the submission period opened on **11 November 2026**. | **New repository established** — retain clear attribution for third-party components. |
| Public, working open agentic website | A live HTTPS URL that works in a current browser. | Three independent Vite sites: Market, Farm and Haul, deployed to public Cloudflare Pages origins. | **Production deploys successful** — live browser and Stage 1 conformance still need verification. |
| Public conforming agent files | Another site can find the manifest and network definition. | Each site publishes `agent-manifest.json`, a network JSON file, discovery metadata and `links.json`. | **Deployed artifacts present** — public GET/CORS and official Stage 1 checks remain required. |
| Browser runtime | The agent network runs in the visitor's browser. | Each site vendors 38 pinned nsDeploy runtime files and verifies upstream Git blob hashes during build. | **Production builds successful** — official checker/browser validation remains required. |
| Human and agent interaction | A visitor can use the agent and it can call website actions. | Market, Farm and Haul interfaces plus site-owned action modules. | **Deployed** — real browser test pending. |
| Inference configuration (optional) | A visitor can choose an inference provider, model and key. | Runtime BYOK settings and a browser-compatible OpenAI-style default router. | **Deployed configuration** — test with a valid visitor key. |
| Website and peer interaction | A site's agent calls local capabilities and optionally another site's agent. | Market publishes two internal agents: `haysel_buyer` delegates read-only matching to `haysel_deal_matcher`, then discovers Farm and Haul via published links, consent and peer allowlists. Farm/Haul retain their own actions. CRUSE action context is scoped to the buyer agent. | **Implemented and preview-build verified** — live cross-origin and Stage 1 verification pending. |
| Project description | Explain the project, workflow and local value. | Project copy in [submission-description.md](submission-description.md), including all three canonical URLs. | **Draft ready for entrant review** — attach verified Stage 1 evidence when available. |
| Short demonstration video | A public browser walkthrough under two minutes, narrated by the entrant. | Uganda-first, 1:50 script in [demo-script.md](demo-script.md). | **Not recorded** — entrant must narrate and upload. |
| Screenshots | Genuine screenshots of the submitted site. | Architecture and requirements diagrams are prepared. | **Not complete** — capture actual website screenshots after deployment. |
| Open and free judge access | Judges can test the site without payment/login through judging. | Intended public static sites. | **Not verified** — keep sites accessible through judging. |
| Ownership and licensing | Entrant owns their work and respects third-party licences. | Haysel MIT source plus separately attributed Apache-2.0 nsDeploy runtime. | **Documented** — inspect npm dependency licences before final submission. |

**The Stage 1 conformance gate is decisive.** Source files alone do not make an entry eligible. The three public sites must be deployed and the official checker must pass.

## 3. Why this is a Ugandan project

Haysel is being built in Uganda, and Uganda is its first operating context—not just a country name in the project description.

- **Buyer:** a produce buyer in Kampala.
- **Farm origin examples:** Masindi and Kiryandongo.
- **Crops:** maize and beans.
- **Transport example:** an illustrative Masindi-to-Kampala trip.
- **Local units and currency:** metric tonnes and UGX.

This focus responds to an issue documented in Uganda's agricultural marketing agenda. FAO's reporting on Uganda's 2026–2030 National Agricultural Marketing Strategy identifies fragmented rural markets, high transaction costs, weak market links and limited market information systems, alongside inadequate storage, processing and marketing infrastructure. Maize and beans appear among its priority food crops. The Ministry of Agriculture also highlights market access, post-harvest handling and value addition in its sector priorities.

Haysel does not claim to solve all those structural issues. It demonstrates one practical digital coordination layer: allowing a buyer-side agent to discover and compare crop offers and transport quotes published by independent providers on their own sites.

**The positioning is “built in Uganda, useful beyond Uganda.”** The Ugandan example makes the need concrete, while the open-network design can be reused in other countries and commodity chains.

**Important honesty boundary:** Masindi/Kiryandongo lots, Kampala route quotes, trucks, dates and UGX amounts are fictional demo fixtures. They are not real supplier prices, live availability or evidence of farmer/carrier partnerships. Haysel does not claim measured savings or commercial adoption.

See [Uganda context and references](uganda-context.md).

## 4. How Haysel fits the challenge

![Haysel three-site agent network](../architecture/assets/haysel-network.svg)

- **Market** coordinates the Kampala buyer request. Its `haysel_buyer` front agent delegates candidate ranking to the internal, read-only `haysel_deal_matcher` specialist.
- **Farm** independently publishes crop lots and its own actions.
- **Haul** independently publishes carrier capacity, route coverage and trip quotes.
- **Browser runtime** executes the Market network and loads Farm/Haul network definitions after visitor consent.
- **Owner-origin action boundary** keeps each site's write operations on the site that owns the capability.
- **Visitor** reviews the proposal and confirms before irreversible actions.

The non-obvious idea is that the marketplace composes independent agentic websites; it does not require every supplier to hand its data and actions to one central platform.

## 5. What the technical demonstration must prove

The final live browser walkthrough should show:

1. **Portable networks:** each site publishes its manifest and resolved network JSON.
2. **Browser execution:** the browser loads and runs the network using the pinned runtime.
3. **Pluggable inference:** visitor settings select a supported router, model and key; the key remains with the caller and is never forwarded to peers.
4. **Peer discovery:** Market resolves exact Farm and Haul network URLs from its public links map.
5. **Consent:** the runtime identifies the peer and asks before contacting it.
6. **Grounded actions:** Farm and Haul return their own published facts; Market must not invent lot IDs, prices, availability, vehicle capacity or receipts.
7. **Trust and failure handling:** denied peers, malformed data, cancellation and unknown write outcomes must never be described as success.
8. **Private-context isolation:** no personal data, secrets, chat history or visitor keys are sent to peers.

The current owner-origin bridge is an extension beyond the minimum portable network profile. Demonstrate it only after testing in a real browser.

## 6. Inference setup

The original manifests pointed at the hosted Otari URL, which the official provider guide says blocks direct browser calls. Haysel now uses a browser-compatible OpenAI-style endpoint and aligns the network model to `gpt-4.1-mini`.

This fixes a source-level integration mismatch; it does not prove a particular key works. Test a real browser inference request before the demo. Do not commit API keys or show them in screenshots/video.

## 7. Judging criteria

Stage 1 is a pass/fail conformance gate. Projects that qualify proceed to four equally weighted judging areas.

| Criterion | What judges assess | Haysel's strongest argument | What strengthens the submission |
|---|---|---|---|
| Technical implementation | Quality of the open-agentic-web implementation. | Three independently published networks, consent-based discovery, browser execution and separate owner actions. | Clean Stage 1 results and live peer-delegation evidence. |
| Design | A coherent, usable product. | One Kampala buyer journey across Market, Farm and Haul. | Smooth real-browser walkthrough, clear error states and readable UGX totals. |
| Potential impact | A real problem, real audience and useful response. | Uganda's fragmented farm-to-market coordination problem and the local produce/transport example. | Permissioned interviews or feedback from actual Ugandan farmers, buyers and carriers. Do not invent adoption or savings figures. |
| Quality of idea | Originality and clarity of the solution. | Independent local business websites cooperate without becoming one central marketplace. | Explain how local ownership, consent and reusable open networks matter beyond one buyer or one country. |

![Haysel requirements-to-implementation map](../architecture/assets/requirements-map.svg)

A good-looking chatbot is not enough. The strongest story is **Ugandan businesses coordinating through open, user-approved agentic websites while retaining ownership of their own offers and actions**.

## 8. Winning submission plan

1. **Pass Stage 1 first.** Deploy the three sites, run the pinned official checker, fix every FAIL/DOWN and material REVIEW, and retain evidence.
2. **Show genuine peer activity.** In Market, show the named consent prompts, actual Farm/Haul network loads, action traces and returned facts. Do not present the local sample fallback as live peer data.
3. **Make the Ugandan impact concrete.** Conduct a small number of permissioned interviews with farmers, produce buyers, cooperatives or transporters. Use the neutral questions and evidence template in [field-validation.md](field-validation.md). Report the actual number and roles interviewed, summarize repeated pain points, and include quotations only with explicit permission. Do not imply the small sample is representative.
4. **Show the local details.** Use Kampala, Masindi/Kiryandongo, maize/beans, tonnes and UGX. Clearly mark fixtures as synthetic so judges can distinguish the scenario from real business data.
5. **Use every evidence format.** Provide the description, genuine product screenshots and public YouTube walkthrough under two minutes, in the entrant's own voice.
6. **Share the reusable preflight tool.** It is an additional community contribution, but explain that the official checker is the Stage 1 authority.
7. **Keep the sites live.** Ensure the sites remain available without payment/login through the judging period.

### Suggested 1:50 video

- **0:00–0:15:** Ugandan context: Kampala buyer, Masindi/Kiryandongo produce, transport coordination.
- **0:15–0:28:** Three separate websites and their public manifests.
- **0:28–0:45:** Buyer asks for two tonnes of maize delivered to Kampala.
- **0:45–1:08:** Consent to Farm and Haul, then show the real peer action trace.
- **1:08–1:27:** Display the lot, trip quote, tonnes, UGX amounts and source facts.
- **1:27–1:40:** Show site-owned confirmation only if genuinely verified; otherwise remain read-only.
- **1:40–1:50:** Explain why independent business websites can compose an open market while retaining control.

The entrant must speak in their own voice. Keep the video below two minutes and hide API keys.

## 9. Prizes

The current official rules list:

| Place | Cash | Other |
|---|---:|---|
| First | $5,000 USD | $1,500 Otari credits, swag and social promotion |
| Second | $3,000 USD | $750 Otari credits, swag and social promotion |
| Third | $2,000 USD | $500 Otari credits, swag and social promotion |
| Employee prize | No cash listed | $250 Otari credits, swag and social promotion; only for eligible employee entrants |

A submission can receive only one prize. Employee entrants are restricted to the employee prize. Confirm the current rules again before submission.

## 10. Schedule

- Submission deadline: **11 January 2027, 8:00 a.m. Pacific Time** = 4:00 p.m. UTC = 7:00 p.m. Uganda time.
- Judging: **11–18 January 2027**.
- Winners expected: around **19 January 2027**.

## 11. Hosting and deployment

The hackathon does not mandate a particular web host. Cloudflare Pages is Haysel's selected host because the repository is a static Vite monorepo and the existing deployment/security configuration uses Cloudflare Pages origins. It is our chosen host, not a provider endorsed or required by the organisers.

Use **Git integration**, not Direct Upload, for the initial setup. Cloudflare states that a Direct Upload project cannot later be converted to Git integration. Git-connected Pages projects can provide branch previews for `perez` and production deploys from `main`.

Create three Git-connected Pages projects using the same GitHub repo:

| Project | Production branch | Repository root | Build output |
|---|---|---|---|
| `haysel` | `main` | repository root | `sites/market/dist` |
| `hayselfarm` | `main` | repository root | `sites/farm/dist` |
| `hayselhaul` | `main` | repository root | `sites/haul/dist` |

For each project, use this root build command:

```bash
npm ci --no-audit --no-fund && npm audit --audit-level=high && npm run check:manifests && npm run check:agentic-sites && npm test && npm run build
```

Keep the root directory at the repository root so the workspace lockfile, shared code and root scripts are available. Node.js is pinned through `.nvmrc`.

The release flow is: commit/push to `perez` → review previews → merge PR to `main` → production deployments → fast-forward `perez` to `main`.

The three Cloudflare Pages projects are already connected to this repository. Their current configuration, build settings and deployment record are documented in [Cloudflare Pages operations](../operations/deployment.md).

**Current deployment evidence:** all three Cloudflare Pages production checks passed for commit `48abfc00b75b0653e40b1b00fbc1d057ac0c2c7e` on 28 December 2026. That release includes the two-agent Market network and owner-origin bridge hardening. All three Cloudflare Pages preview checks also passed for PR #20 candidate `c852aef85fe9e39523d72cefd0d3548ba88639dd`, which scopes the CRUSE action catalogue to the buyer front agent. These are build/deploy results, not proof of a live browser interaction or an official Stage 1 PASS. The canonical URLs are Market `https://haysel.pages.dev/`, Farm `https://hayselfarm.pages.dev/`, and Haul `https://hayselhaul.pages.dev/`.

## 12. Ownership and third-party licences

The public Haysel repository was created on 21 December 2026, after the 11 November 2026 submission-period start. Haysel-authored source is MIT-licensed. The pinned nsDeploy browser runtime is Apache-2.0; its licence is preserved in [LICENSES/Apache-2.0.txt](../../LICENSES/Apache-2.0.txt), with attribution in [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md). npm dependencies retain their own licences.

## 13. Submission checklist

- [ ] Confirm entrant eligibility and Devpost registration.
- [x] Deploy all three public HTTPS URLs (production Cloudflare checks succeeded on release `10222fd`; latest development previews succeeded on `4e6f9bf`).
- [ ] Obtain clean official Stage 1 conformance results.
- [ ] Test live inference with a real browser-compatible provider key.
- [ ] Test peer consent, network loading, action grounding and safe failure handling.
- [ ] Ensure sample data is never described as real inventory or completed bookings.
- [ ] Capture at least two genuine website screenshots.
- [ ] Record and upload a public YouTube video under two minutes, narrated by the entrant.
- [ ] Final-review [submission-description.md](submission-description.md) and paste it into Devpost.
- [ ] Link the local preflight tool and explain its limitations.
- [ ] Keep all sites accessible through the judging period.
