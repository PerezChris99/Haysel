# ChatGPT connection for Cloudflare Pages

Haysel uses the official Cloudflare API MCP server, not a custom proxy that stores Cloudflare credentials.

## Private plugin

The private ChatGPT plugin is **Haysel Cloudflare Pages**. It connects to:

```text
https://mcp.cloudflare.com/mcp
```

Cloudflare documents this as its managed remote API MCP endpoint. It uses Streamable HTTP and Cloudflare OAuth; after connecting, the account owner is asked to choose the permissions to grant.

## Connect it

1. Open the plugin in ChatGPT: [Haysel Cloudflare Pages](https://chatgpt.com/plugins/plugins_6b293f2c2d4081918396ff6f921cb451).
2. Add/enable the private plugin when prompted.
3. Select Connect and sign in to Cloudflare.
4. Select the Cloudflare account that should host Haysel.
5. Grant Pages read/write permissions needed to list, create and configure Pages projects and inspect deployments. Do not grant unrelated DNS, Workers, billing or account-administration permissions for this deployment task.
6. Return to this conversation and ask to inspect the Cloudflare Pages account.

Do not paste a Cloudflare API token, Global API key, password or MFA code into chat. The plugin uses the official OAuth flow and the credentials remain with Cloudflare.

## Separate GitHub authorisation

Cloudflare Pages Git integration also needs the Cloudflare Workers & Pages GitHub App to be authorised for the `PerezChris99/Haysel` repository. That is a separate consent screen from Cloudflare MCP OAuth. Complete it through Cloudflare Dashboard → Workers & Pages → Create application → Pages → Import an existing Git repository → GitHub. Grant repository-only access if GitHub offers that option.

## What can be automated

Once connected, the official API MCP can inspect the account, list Pages projects, create/configure Git-connected Pages projects, inspect deployments and manage supported Pages settings through Cloudflare's API. The account owner still must authorise Cloudflare OAuth and the GitHub App. A successful API request to create a project is not proof the site deployed; inspect the deployment state and test all three public sites and the official Stage 1 conformance checker.

## Project setup values

See [deployment.md](deployment.md) for exact settings. Summary:

| Project | Output directory | Production branch |
|---|---|---|
| `haysel-market` | `sites/market/dist` | `main` |
| `haysel-farm` | `sites/farm/dist` | `main` |
| `haysel-haul` | `sites/haul/dist` | `main` |

All three use repository root `/` and the same root install/audit/preflight/test/build command. Preview deployments should include `perez`.
