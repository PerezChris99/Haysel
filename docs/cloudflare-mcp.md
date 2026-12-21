# ChatGPT connection for Cloudflare Pages

Haysel uses Cloudflare's official API MCP server, not a custom proxy that stores Cloudflare credentials.

## Private plugin

The private ChatGPT plugin is **Haysel Cloudflare Pages**. It connects to:

```text
https://mcp.cloudflare.com/mcp
```

Cloudflare documents this as its managed remote API MCP endpoint. It uses Streamable HTTP and Cloudflare OAuth; the account owner chooses which permissions to grant during the connection flow.

## Connect it

1. Open [Haysel Cloudflare Pages](https://chatgpt.com/plugins/plugins_6b293f2c2d4081918396ff6f921cb451).
2. Add or enable the private plugin when prompted.
3. Select **Connect** and sign in to Cloudflare.
4. Select the Cloudflare account that should host Haysel.
5. Grant the Pages read/write permissions needed to list, create and configure Pages projects and inspect deployments.
6. Return to the Haysel conversation and ask to inspect the Cloudflare Pages account.

Do not paste a Cloudflare API token, Global API key, password or MFA code into chat. The plugin uses Cloudflare's official OAuth flow; credentials remain with Cloudflare.

## Separate GitHub authorisation

Cloudflare Pages Git integration also needs the Cloudflare Workers & Pages GitHub App to be authorised for the `PerezChris99/Haysel` repository. This is a separate consent screen from Cloudflare MCP OAuth.

Complete it through Cloudflare Dashboard → Workers & Pages → Create application → Pages → Import an existing Git repository → GitHub. Grant repository-only access if GitHub offers that option.

## What can be automated

Once connected, the official API MCP can inspect the account, list Pages projects, create/configure Pages projects, and inspect deployments and supported settings through Cloudflare's API. The account owner still must authorise Cloudflare OAuth and the GitHub App.

A successful project-creation API response is not proof that the site is deployed. Inspect deployment status, open all three public sites and run the official Stage 1 conformance checker.

## Haysel project configuration

See [deployment.md](deployment.md) for exact steps. Summary:

| Project | Output directory | Production branch |
|---|---|---|
| `haysel-market` | `sites/market/dist` | `main` |
| `haysel-farm` | `sites/farm/dist` | `main` |
| `haysel-haul` | `sites/haul/dist` | `main` |

All three use the repository root and the full root install/audit/preflight/test/build command. The `perez` branch should have preview deployments enabled.
