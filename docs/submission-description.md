# Haysel — Open Agentic Harvest Market

Haysel connects buyers, independent farms and transport operators through a network of separately published agentic websites.

A buyer can describe a harvest shipment in plain language: the crop, quantity, destination and delivery date. The Haysel Market agent uses its browser runtime to discover Haysel Farm and Haysel Haul, load their published agent networks after visitor consent, and request grounded information from each business. Farm publishes its own crop lots and prices; Haul publishes its own routes, capacity and trip quotes. Market compares compatible offers and presents the line items, total and source references for the buyer to review.

Unlike a conventional central marketplace, Haysel does not require every farm and carrier to move its information or business actions into one platform. Each site publishes its own public JSON agent manifest and network definition, runs its agent in the browser through the nsDeploy runtime, and retains ownership of its own website actions. The Market agent composes those networks in the visitor's browser. Cross-site contact is permission-based, and each site's write action stays on its owning origin.

Visitors can configure a supported inference provider, model and API key in the runtime settings. The key is used by the caller's browser to contact the selected router; Haysel does not publish a provider secret or forward the visitor's key to a peer site.

The project is built with standard web technologies and publishes three independent sites:
- Haysel Market — buyer requests, discovery and offer comparison.
- Haysel Farm — farm-owned harvest listings and lot actions.
- Haysel Haul — carrier-owned fleet, route and quote actions.

Haysel is an open demonstration of how independent business websites can cooperate through portable agent networks while preserving local ownership and user control. The same pattern could be reused for other fragmented supply chains where the buyer needs information and capabilities from multiple independent providers.

**Demonstration boundary:** the published catalogues are sample fixtures, and the current reservation receipts are browser-local demonstrations. They are not a globally shared inventory ledger, a real fleet-dispatch system, a payment flow or a confirmed commercial shipment. The project does not collect payment or book real transport.

Source code and the local preflight utility are available in the public [Haysel repository](https://github.com/PerezChris99/Haysel). The deployed URLs and official conformance evidence will be added after hosting verification.
