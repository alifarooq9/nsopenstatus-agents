# nsOpenstatus agent kit

nsOpenstatus is a test copy of the open-source OpenStatus: uptime monitoring and status pages. Run synthetic checks from several regions, see response times and incidents, get notified, and publish a status page for your users. Its assistant does this for you when you ask in plain words.

Packages and files for working with nsOpenstatus from code and from coding agents.

## Contents

- `AGENTS.md`: how a coding agent uses this product.
- `plugin.json`, `mcp.json`: an Agent Plugins 1.0.0 plugin and its MCP server.
- `skills/nsopenstatus/`: the app's skill.
- `packages/sdk/`: the JavaScript SDK (`nsopenstatus-sdk`).
- `packages/cli/`: the `nsopenstatus` command (`nsopenstatus-cli`).
- `packages/mcp/`: the `nsopenstatus-mcp` MCP server, over STDIO (`nsopenstatus-mcp`).

## Install

```sh
npm install nsopenstatus-sdk
npm install -g nsopenstatus-cli
npx -y nsopenstatus-mcp   # the MCP server, over STDIO
```

## Links

- [nsOpenstatus](https://www.nsopenstatus.company)
- [llms.txt](https://www.nsopenstatus.company/llms.txt)
- [MCP server](https://www.nsopenstatus.company/api/neutral-state/mcp): Streamable HTTP MCP endpoint. A person signs in with OAuth and approves the connection.
- [Ask](https://www.nsopenstatus.company/api/neutral-state/ask): Questions about this app, answered from its published content (NLWeb 0.55). POST JSON, or GET ?query=; a stream on request; a browser gets a search page.
- [Ask over MCP](https://www.nsopenstatus.company/api/neutral-state/ask/mcp): Streamable HTTP MCP endpoint with one read-only tool, ask. No sign-in.
- [OAuth protected-resource metadata](https://www.nsopenstatus.company/.well-known/oauth-protected-resource/api/neutral-state/mcp): RFC 9728. Names this app's OAuth authorization server.
- [A2A agent card](https://www.nsopenstatus.company/.well-known/agent-card.json): A2A 1.0 and 0.3. Hands a task to this app's own assistant; a person signs in with OAuth and allows delegation.
- [auth.md](https://www.nsopenstatus.company/auth.md): How an agent signs in by code, or starts without an account, to get its own token.
- [Poppy](https://www.nsopenstatus.company/.well-known/poppy.json): Personal Agent Protocol discovery: a person's own agent signs in as them.
- [OpenAPI document](https://www.nsopenstatus.company/api/neutral-state/openapi.json): OpenAPI 3.1. Every operation an agent can call over HTTPS with its own token.
- [Developer guide](https://www.nsopenstatus.company/developers): How an agent or a script gets access, a quickstart, the sandbox and every endpoint, in one page; markdown by Accept: text/markdown or at /developers.md.
- [Pricing](https://www.nsopenstatus.company/pricing.md): Plans and prices, as markdown.
- [Home page as markdown](https://www.nsopenstatus.company/index.md): This app's home page, or its public description, as markdown.
- [WebMCP tools](https://www.nsopenstatus.company/api/neutral-state/webmcp.js): The in-page tools every page registers for a browser agent through WebMCP, as one script a reader can read without running the page.
- [Developer index (llms.txt)](https://www.nsopenstatus.company/developers/llms.txt): The developer section's own llms.txt: how to get access, and every endpoint.
- [MCP server page](https://www.nsopenstatus.company/mcp): The MCP server: its address, how to add it to a client, and its public tools; markdown at /mcp.md.
- [MCP server index (llms.txt)](https://www.nsopenstatus.company/mcp/llms.txt): The MCP server's own llms.txt: its address, how to add it to a client, its package and its public tools.
- [Public pages index (llms.txt)](https://www.nsopenstatus.company/pages/llms.txt): The pages anyone may open signed out, as their own llms.txt.
