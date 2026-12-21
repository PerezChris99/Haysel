# Security notes

- No API keys, personal information or credentials in source, manifests, HOCON/JSON networks or static data.
- Public peer artifacts use CORS; business action endpoints are not widened to arbitrary origins.
- CSP is restrictive and enumerates the provider/peer destinations.
- Action handlers validate inputs and use stable request IDs for deduplication.
- Writes distinguish refused, cancelled, succeeded and unknown outcomes.
- No implicit retry after an unknown write.
- The static sample is not a production reservation service.
