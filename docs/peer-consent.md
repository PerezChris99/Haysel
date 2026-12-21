# Peer consent and trust boundaries

## Origin ownership

Market calls only the peer origins listed in its manifest allowlist. The runtime must ask before contacting a third-party network. The destination origin and requested operation must be visible to the visitor.

Farm and Haul expose peer-visible capabilities through their own action bridge. Remote action definitions use exact caller-origin allowlists; writes are never shared with wildcard origins. The owning site's bridge validates the caller origin, schema and requested arguments.

## Private context

Private context is deny-by-default. Haysel passes only the ordinary request needed to obtain a quote. Visitor API keys, credentials, names, phone numbers, email addresses, private notes and chat history are not forwarded to peer networks.

The visitor's inference key remains in the Market browser runtime and is never included in peer requests, action arguments, published files, traces or analytics.

## Writes and uncertain outcomes

A write is not considered successful merely because the browser dispatched it. The owner action must return a structured receipt. The owning origin enforces idempotency using the stable runtime `requestId`; repeated request IDs return the original result instead of applying the write twice.

A timeout, network interruption or invalid response after a write begins is an **unknown outcome**. The UI must tell the visitor to inspect the owning site before attempting another reservation. It must not retry automatically.

There is no atomic transaction across independent static sites. A partial reservation is possible if the farm reservation succeeds but the haulage reservation fails. Such a state must be surfaced as partial/needs reconciliation, not rolled back by a fabricated success claim.

## Demo mode

The keyless guided demo uses clearly labelled sample data and browser-local demo receipts. These receipts are not real reservations and do not reserve inventory for other visitors.
