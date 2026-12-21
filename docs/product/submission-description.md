# Haysel — Uganda's Open Agentic Harvest Market

**Built in Uganda, designed for the open web.**

Haysel is a Uganda-first demonstration of how independent farms, produce buyers and transport operators could coordinate through a network of separately published agentic websites. It starts with a recognisable local example: produce offers from areas such as Masindi and Kiryandongo being compared with transport quotes for a journey into Kampala. The interface uses Ugandan shillings (UGX), quantities in tonnes and route-based truck capacity.

The problem is not invented for the hackathon. FAO's reporting on Uganda's 2026–2030 National Agricultural Marketing Strategy identifies small and fragmented rural markets, high transaction costs, inadequate storage and marketing infrastructure, weak market linkages and information systems as barriers to connecting farmers with markets. The strategy includes food crops such as maize and beans among its priority areas. Haysel addresses one narrow digital coordination slice of that wider challenge: making farm-published produce offers and carrier-published transport quotes easier for a buyer to discover, compare and review. It does not claim to solve road infrastructure, storage, finance or post-harvest losses.

A buyer can describe a shipment in plain language: crop, quantity, destination and delivery date. Haysel Market uses its browser runtime to discover Haysel Farm and Haysel Haul, load their published agent networks after visitor consent, and request grounded information from each site. Farm publishes crop lots and prices; Haul publishes routes, vehicle capacity and trip quotes. Market compares compatible offers and presents the line items, total and source references for the buyer to review.

Unlike a conventional central marketplace, Haysel does not require every farm and carrier to move its information or business actions into one platform. Each site publishes its own public JSON agent manifest and network definition, runs its agent in the browser through the nsDeploy runtime, and retains ownership of its website actions. The Market agent composes those networks in the visitor's browser. Cross-site contact is permission-based, and each site's write action stays on its owning origin.

Visitors can configure a supported inference provider, model and API key in the runtime settings. The key is used by the caller's browser to contact the selected router; Haysel does not publish a provider secret or forward the visitor's key to a peer site.

The project has three independent sites:
- **Haysel Market** — the Kampala buyer's request, discovery and deal comparison.
- **Haysel Farm** — independent farm-side crop lots and owner-controlled listing actions.
- **Haysel Haul** — independent carrier-side routes, capacity and quote actions.

The current Masindi/Kiryandongo-to-Kampala catalogue is a fictional demonstration scenario. The lots, vehicles, prices and dates are fixtures; they do not represent real suppliers, actual commercial offers, verified road conditions or a live dispatch network. Reservation receipts are browser-local demonstrations, not shared inventory records, payments or confirmed transport bookings. Haysel does not claim existing farmer partnerships, measured savings or live commercial adoption.

The longer-term idea is reusable beyond Uganda: any region with independent producers, buyers and carriers could connect their own business websites through portable agent networks while keeping ownership and user approval at each step.

## Live project sites

- **Haysel Market:** https://haysel.pages.dev/
- **Haysel Farm:** https://hayselfarm.pages.dev/
- **Haysel Haul:** https://hayselhaul.pages.dev/

All three production Cloudflare deployments completed successfully on 21 December 2026. Deployment success is not a substitute for the official Stage 1 conformance result; the pinned checker and real-browser peer workflow still need to be run and evidenced before final submission.

Source code and the reusable local agent-site preflight utility are available in the public [Haysel repository](https://github.com/PerezChris99/Haysel).

## Uganda context references

- [FAO: From parish to market — Uganda's National Agricultural Marketing Strategy (2026–2030)](https://www.fao.org/in-action/mafap/success-stories/from-parish-to-market--how-fao-supported-uganda-to-develop-an-agricultural-marketing-strategy-for-its-parish-development-model/en)
- [FAO: Uganda launches its National Agricultural Marketing Strategy](https://www.fao.org/in-action/mafap/news-details/uganda-launches-new-national-agricultural-marketing-strategy-with-support-from-fao-s-mafap-programme/en)
- [Uganda Ministry of Agriculture: Strategic direction of the agricultural sector](https://www.agriculture.go.ug/strategic-12-campaign-enterprise-manuals/)
