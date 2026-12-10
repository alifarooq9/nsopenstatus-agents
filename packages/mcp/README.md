# nsopenstatus-mcp

nsOpenstatus's MCP server for a client that starts a local command (STDIO). It forwards each message to https://www.nsopenstatus.company/api/neutral-state/mcp with your own sign-in; the package holds no key.

Sign in once, then add it to your client:

```sh
npx -y nsopenstatus-mcp login --email you@example.com
claude mcp add nsopenstatus -- npx -y nsopenstatus-mcp
```

Or in a client's JSON configuration:

```json
{"mcpServers":{"nsopenstatus":{"command":"npx","args":["-y","nsopenstatus-mcp"]}}}
```

A client that speaks streamable HTTP can connect to https://www.nsopenstatus.company/api/neutral-state/mcp directly.

## Links

- [nsOpenstatus](https://www.nsopenstatus.company)
- [Developer guide](https://www.nsopenstatus.company/developers)
- [llms.txt](https://www.nsopenstatus.company/llms.txt)
- [Sign in by code (auth.md)](https://www.nsopenstatus.company/auth.md)
- [Source](https://github.com/alifarooq9/nsopenstatus-agents)
