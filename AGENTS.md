# nsOpenstatus

nsOpenstatus is a test copy of the open-source OpenStatus: uptime monitoring and status pages. Run synthetic checks from several regions, see response times and incidents, get notified, and publish a status page for your users. Its assistant does this for you when you ask in plain words.

This file tells a coding agent how to use nsOpenstatus, the product: connect, sign in, call its tools. It is not about changing nsOpenstatus's code.

## Connect

- MCP server (streamable HTTP, OAuth): https://www.nsopenstatus.company/api/neutral-state/mcp
- Claude Code: `claude mcp add --transport http nsopenstatus https://www.nsopenstatus.company/api/neutral-state/mcp`
- Codex: `codex mcp add nsopenstatus --url https://www.nsopenstatus.company/api/neutral-state/mcp`
- A client that starts a local command (STDIO): `npx -y nsopenstatus-mcp`, after signing in once with `npx -y nsopenstatus-mcp login --email you@example.com`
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

## Sign in

An agent with no browser signs in by code, as https://www.nsopenstatus.company/auth.md describes: it asks for a sign-in, a person opens the link and types the 6-digit code, and the agent gets a 15-minute access token and a refresh token.

With the CLI: `nsopenstatus login --email you@example.com` keeps the token for later commands.

## Call the API

```sh
curl -sS -X POST https://www.nsopenstatus.company/api/neutral-state/tools/<tool> -H "Authorization: Bearer $TOKEN" -H "content-type: application/json" -d '{}'
curl -sS https://www.nsopenstatus.company/api/neutral-state/tools -H "Authorization: Bearer $TOKEN"   # the tools your token may call
```

```js
import { createClient } from "nsopenstatus-sdk";

const client = createClient({ token: process.env.TOKEN });
const result = await client.call("incidents", {});
```

## Tools

- `incidents` (group): Everything that communicates a problem: acknowledge and resolve the incidents OpenStatus raised automatically, write and update the status reports visitors read, and schedule maintenance windows. An incident is detected; a status report is written. They are different objects — search here before assuming which one you need.
- `monitorAnalytics` (group): Read-only telemetry for monitors: 24-hour uptime percentages, check counts, latency percentiles, timing phases, per-region breakdowns, individual check results and the audit trail. For the uptime of one or many monitors, or which monitor has the lowest uptime, call monitorAvailability_last24h once with the monitorIds from monitor.list; it returns uptimePercentage per monitor. The tinybird_* members take a monitorId as a STRING even though monitor.list returns a number. Periods are 1d/7d/14d/30d-style strings; ask for a schema before guessing. If a member fails because telemetry is not configured on this deployment, the others will fail the same way: report that there is no telemetry data rather than repeating the call for the next monitor.
- `monitors` (group): Uptime monitors: create, inspect, clone, reconfigure and delete them, manage their tags, and run one-off HTTP/TCP/DNS probes without saving a monitor. Search this group for the goal ("start checking a url", "change how often x runs", "stop monitoring y") rather than guessing a member name — each monitor setting has its own narrow update procedure. Creating an HTTP check is one call, and this is the whole input: {op:"call", tool:"monitor_new", input:{name, url, jobType:"http", method:"GET", headers:[], assertions:[], active:true, skipCheck:true}}. It is jobType, not type; headers and assertions are required arrays; active defaults to false, and skipCheck:true skips a live probe that fails for anything unreachable from Amsterdam. monitor_list returns every monitor as one object each, with an `active` flag and no totals, so a question like "how many are active" is answered by counting those objects exactly — not by estimating from how long the list looked.
- `notifiers` (group): Where alerts go: create, test, update and delete notifiers (email, Slack, Discord, Telegram, webhook, PagerDuty, Opsgenie…) and manage installed integrations. Attaching a notifier to a monitor is done from the monitors group, with monitor.updateNotifiers. The whole input for an email channel is {op:"call", tool:"notification_new", input:{name, provider:"email", data:{email:"someone@example.com"}, monitors:[]}} — it is provider, not type. `provider` is the delivery-service kind; `data` is keyed by that same provider name and holds the destination, so data.email is the recipient address.
- `statusPages` (group): Author and configure status pages: create them, put monitors on them, set branding, theme, locales, links and access control, and attach a custom domain. Creating a page that shows a monitor is page_create with monitors: [{ monitorId }]; adding one to a page that already exists is pageComponent_updateOrder. Each other setting has its own narrow update procedure taking the page id. For the visitor-facing read surface use the statusPageVisitor group. The whole input for a page that already shows a monitor is {op:"call", tool:"page_create", input:{workspaceId, title, slug, description, monitors:[{monitorId}]}} — workspaceId and description are required and easy to miss (workspace_list returns the id; send "" for no description).
- `subscribers` (group): The people who asked to be told. Manage a status page's subscriber list — email and webhook channels, per-component scope, verification and unsubscribes — and send the notifications for a status report or a maintenance window. Sending is not a dry run: these members deliver real email to real subscribers.
- `workspace` (group): The account around the monitoring: workspace settings and limits, members and invitations, API keys, private checker locations, and links into Stripe for billing. Several members here change who can access what — read the description before calling.

## Rules

- Every answer that is not a success is RFC 9457 problem+json: branch on its `code`, follow its `next`.
- A `429` carries `Retry-After`: wait that long. `RateLimit` says how many calls are left.
- Send an `Idempotency-Key` on a write you may retry: the same key never runs it twice.
- A write can be held until a person approves it in the app; the answer says so.
