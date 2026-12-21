# Architecture

## Topology

Haysel consists of three separate static origins. Each has its own React 18/Vite application, published agent manifest, resolved network JSON, peer link map, same-origin action module and action bridge. A site can be built and conformance-checked without importing code or business logic from another site.

- Market owns buyer request state and the final deal record.
- Farm owns the public lot catalogue and lot-reservation operation.
- Haul owns the public fleet catalogue, route quoting and truck-reservation operation.

The root `shared/` directory contains presentation-only components and styles. It must never contain inventory, reservation, agent instructions or other business logic.

## Runtime

The official nsDeploy browser runtime is vendored by `scripts/vendor-runtime.mjs` from the pinned commit recorded in `scripts/runtime-lock.json`. The vendor script verifies every Git blob identifier before copying. It does not patch or transpile upstream runtime files.

Each public manifest points at its local network file and `./site-actions.js`. The network file is resolved JSON in the Neuro SAN HOCON-compatible data shape. The published peer graph is explicit and closed by default.

## Data flow

1. The buyer submits a crop, quantity, destination and delivery date.
2. Market reads its state and asks Farm for available matching lots.
3. Market asks Haul for transport quotes appropriate to the chosen lot and destination.
4. Market compares complete price components and presents a deal card containing the source lot, truck, totals and a factual reason.
5. The visitor reviews the action proposal and the destination sites. The owning sites remain responsible for their own write confirmations.
6. Market records a confirmed deal only after the relevant peer receipts have been returned and checked.

A peer error, refusal, cancellation or unknown write outcome stops the corresponding workflow. The coordinator must not invent an offer or reinterpret an unknown write as a successful reservation.

## Static demo boundary

The sample catalogue is public fixture data. Browser-local demo reservations demonstrate interface behavior only; they are not multi-user inventory locking. A live deployment needs an authoritative owner-origin reservation API or MCP service behind each site's action module. This avoids representing static localStorage as a production reservation database.
