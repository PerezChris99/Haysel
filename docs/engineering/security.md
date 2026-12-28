# Security notes

- No API keys, personal information or credentials in source, manifests, HOCON/JSON networks or static data.
- Public peer artifacts use CORS; business action endpoints are not widened to arbitrary origins.
- CSP is restrictive and includes all providers exposed by the pinned runtime settings: OpenAI, OpenRouter, Groq, Google AI Studio and Anthropic.
- BYOK profiles are stored in browser localStorage (and the active tab setup in sessionStorage); they are not encrypted by the application. Never use a shared/public browser for a saved key.
- In a composed Market-to-Farm/Haul turn, the key stays in the caller's browser and is sent directly to the selected inference provider for model calls; it is not sent to peer origins.
- Action handlers validate inputs and use stable request IDs for deduplication.
- Writes distinguish refused, cancelled, succeeded and unknown outcomes.
- No implicit retry after an unknown write.
- The static sample is not a production reservation service.
