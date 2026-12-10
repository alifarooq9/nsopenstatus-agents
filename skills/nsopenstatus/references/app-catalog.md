# Tool and route catalog

Generated from this application's Neutral State catalog at build time. The caller's live `tools/list` result is authoritative; a name below that is absent from it was disabled, renamed, or is outside the caller's grant.

## Tool groups

| Group | Title | Description | Members |
| --- | --- | --- | --- |
| `billingWebhooks` | Stripe webhook handlers (privileged) | The three handlers OpenStatus's Stripe webhook route calls after it has verified Stripe's signature. Reached as tools they carry NO signature check, so calling one applies a billing event that Stripe never sent. They are exposed only because this deployment asked for the complete backend surface. Do not call them to change a plan — use the workspace group's checkout and portal links, which put a human in the loop. | `stripeRouter_webhooks_sessionCompleted`, `stripeRouter_webhooks_customerSubscriptionUpdated`, `stripeRouter_webhooks_customerSubscriptionDeleted` |
| `demoToolbox` | Demo toolbox | Sample app-authored tools bundled behind one entry: text formatting, arithmetic, and two canned data readers. Search it for a goal rather than guessing a name. | `formatText`, `sumNumbers`, `getData`, `testData` |
| `externalServices` | External service status | OpenStatus's public directory of third-party service status — the upstream providers a customer depends on. All read-only except report, which files a community report. Services and components are addressed by slug. | `externalService_grid`, `externalService_detail`, `externalService_components`, `externalService_component`, `externalService_incidents`, `externalService_reports`, `externalService_report` |
| `incidents` | Incidents, reports and maintenance | Everything that communicates a problem: acknowledge and resolve the incidents OpenStatus raised automatically, write and update the status reports visitors read, and schedule maintenance windows. An incident is detected; a status report is written. They are different objects — search here before assuming which one you need. | `incident_list`, `incident_acknowledge`, `incident_resolve`, `incident_delete`, `statusReport_list`, `statusReport_get`, `statusReport_create`, `statusReport_createStatusReportUpdate`, `statusReport_updateStatusReportUpdate`, `statusReport_updateStatus`, `statusReport_deleteUpdate`, `statusReport_delete`, `maintenance_list`, `maintenance_new`, `maintenance_update`, `maintenance_delete` |
| `monitorAnalytics` | Monitor analytics | Read-only telemetry for monitors: 24-hour uptime percentages, check counts, latency percentiles, timing phases, per-region breakdowns, individual check results and the audit trail. For the uptime of one or many monitors, or which monitor has the lowest uptime, call monitorAvailability_last24h once with the monitorIds from monitor.list; it returns uptimePercentage per monitor. The tinybird_* members take a monitorId as a STRING even though monitor.list returns a number. Periods are 1d/7d/14d/30d-style strings; ask for a schema before guessing. If a member fails because telemetry is not configured on this deployment, the others will fail the same way: report that there is no telemetry data rather than repeating the call for the next monitor. | `monitorAvailability_last24h`, `tinybird_list`, `tinybird_get`, `tinybird_uptime`, `tinybird_metrics`, `tinybird_metricsRegions`, `tinybird_metricsLatency`, `tinybird_metricsTimingPhases`, `tinybird_globalMetrics`, `tinybird_workspace30d`, `tinybird_auditLog`, `auditLog_list`, `auditLog_get` |
| `monitors` | Monitors | Uptime monitors: create, inspect, clone, reconfigure and delete them, manage their tags, and run one-off HTTP/TCP/DNS probes without saving a monitor. Search this group for the goal ("start checking a url", "change how often x runs", "stop monitoring y") rather than guessing a member name — each monitor setting has its own narrow update procedure. Creating an HTTP check is one call, and this is the whole input: {op:"call", tool:"monitor_new", input:{name, url, jobType:"http", method:"GET", headers:[], assertions:[], active:true, skipCheck:true}}. It is jobType, not type; headers and assertions are required arrays; active defaults to false, and skipCheck:true skips a live probe that fails for anything unreachable from Amsterdam. monitor_list returns every monitor as one object each, with an `active` flag and no totals, so a question like "how many are active" is answered by counting those objects exactly — not by estimating from how long the list looked. | `monitor_list`, `monitor_get`, `monitor_new`, `monitor_clone`, `monitor_updateGeneral`, `monitor_updateSchedulingRegions`, `monitor_updateResponseTime`, `monitor_updateRetry`, `monitor_updateFollowRedirects`, `monitor_updatePublic`, `monitor_updateOtel`, `monitor_updateNotifiers`, `monitor_updateTags`, `monitor_updateMonitors`, `monitor_delete`, `monitor_deleteMonitors`, `monitorTag_list`, `monitorTag_syncTags`, `checker_testHttp`, `checker_testTcp`, `checker_testDns`, `checker_triggerChecker` |
| `notifiers` | Alerting and integrations | Where alerts go: create, test, update and delete notifiers (email, Slack, Discord, Telegram, webhook, PagerDuty, Opsgenie…) and manage installed integrations. Attaching a notifier to a monitor is done from the monitors group, with monitor.updateNotifiers. The whole input for an email channel is {op:"call", tool:"notification_new", input:{name, provider:"email", data:{email:"someone@example.com"}, monitors:[]}} — it is provider, not type. `provider` is the delivery-service kind; `data` is keyed by that same provider name and holds the destination, so data.email is the recipient address. | `notification_list`, `notification_new`, `notification_updateNotifier`, `notification_sendTest`, `notification_delete`, `notification_createTelegramToken`, `notification_getTelegramUpdates`, `integrationRouter_list`, `integrationRouter_generateInstallToken`, `integrationRouter_deleteIntegration` |
| `platform` | Platform utilities | Cross-cutting utilities that belong to no single domain: file upload, product feedback, importing monitors from another provider, and the assistant's own chat sessions. | `blob_upload`, `feedback_submit`, `import_preview`, `import_run`, `chatSession_list`, `chatSession_get`, `chatSession_delete` |
| `statusPages` | Status pages | Author and configure status pages: create them, put monitors on them, set branding, theme, locales, links and access control, and attach a custom domain. Creating a page that shows a monitor is page_create with monitors: [{ monitorId }]; adding one to a page that already exists is pageComponent_updateOrder. Each other setting has its own narrow update procedure taking the page id. For the visitor-facing read surface use the statusPageVisitor group. The whole input for a page that already shows a monitor is {op:"call", tool:"page_create", input:{workspaceId, title, slug, description, monitors:[{monitorId}]}} — workspaceId and description are required and easy to miss (workspace_list returns the id; send "" for no description). | `page_list`, `page_get`, `page_getSlugUniqueness`, `page_new`, `page_create`, `page_updateGeneral`, `page_updateAppearance`, `page_updateCustomTheme`, `page_updateLocales`, `page_updateLinks`, `page_updatePageConfiguration`, `page_updatePasswordProtection`, `page_updateCustomDomain`, `page_getUptimeHistory`, `page_delete`, `pageComponent_list`, `pageComponent_updateOrder`, `pageComponent_delete`, `domain_getDomainResponse`, `domain_getConfigResponse`, `domain_verifyDomain` |
| `statusPageVisitor` | Status page (visitor view) | The public, visitor-facing status page surface, addressed by SLUG rather than by id. Read a page and its monitors, uptime, incidents and maintenance exactly as a visitor sees it, and manage that visitor's own email subscription. These are public procedures: they work without a workspace and they answer for the page's published state, not its draft. | `statusPage_get`, `statusPage_getLight`, `statusPage_getGate`, `statusPage_getMonitors`, `statusPage_getMonitor`, `statusPage_getUptime`, `statusPage_getNoopUptime`, `statusPage_getReport`, `statusPage_getNoopReport`, `statusPage_getMaintenance`, `statusPage_isPasswordAuthorized`, `statusPage_verifyPassword`, `statusPage_validateEmailDomain`, `statusPage_verifyEmail`, `statusPage_subscribe`, `statusPage_getSubscriptionByToken`, `statusPage_getSubscriberByToken`, `statusPage_updateSubscription`, `statusPage_unsubscribe` |
| `subscribers` | Status page subscribers | The people who asked to be told. Manage a status page's subscriber list — email and webhook channels, per-component scope, verification and unsubscribes — and send the notifications for a status report or a maintenance window. Sending is not a dry run: these members deliver real email to real subscribers. | `pageSubscriber_list`, `pageSubscriber_getByToken`, `pageSubscriber_upsert`, `pageSubscriber_createSubscription`, `pageSubscriber_verify`, `pageSubscriber_updateScope`, `pageSubscriber_updateChannel`, `pageSubscriber_sendTestWebhook`, `pageSubscriber_unsubscribe`, `pageSubscriber_delete`, `subscriberNotification_statusReport`, `subscriberNotification_maintenance`, `emailRouter_sendPageSubscriptionVerification`, `emailRouter_sendTeamInvitation` |
| `workspace` | Workspace, team and billing | The account around the monitoring: workspace settings and limits, members and invitations, API keys, private checker locations, and links into Stripe for billing. Several members here change who can access what — read the description before calling. | `workspace_get`, `workspace_list`, `workspace_updateName`, `user_get`, `user_deleteAccount`, `member_list`, `member_delete`, `invitation_list`, `invitation_get`, `invitation_create`, `invitation_accept`, `invitation_delete`, `apiKeyRouter_getAll`, `apiKeyRouter_create`, `apiKeyRouter_revoke`, `privateLocation_list`, `privateLocation_new`, `privateLocation_update`, `privateLocation_delete`, `stripeRouter_getUserCustomerPortal`, `stripeRouter_getCheckoutSession`, `stripeRouter_addAddon` |

## MCP UI components

| Component | ID | Attached tools | Show tool |
| --- | --- | --- | --- |
| Api Key Routers (live) | `api-key-router` | `workspace` | `show_mcp_ui_c9524b95df27470a` |
| Audit Logs (live) | `audit-log` | `monitorAnalytics` | `show_mcp_ui_108201beddb06ec8` |
| Chat Sessions (live) | `chat-session` | `platform` | `show_mcp_ui_fa0095aa0b8f8e0b` |
| Domain | `domain` | `statusPages` | `show_mcp_ui_f2ff83860a4dc203` |
| External Service | `external-service` | `externalServices` | `show_mcp_ui_09b8522d60684485` |
| Incidents (live) | `incident` | `incidents` | `show_mcp_ui_d4191834714542dc` |
| Integration Routers (live) | `integration-router` | `notifiers` | `show_mcp_ui_5e9ba307c18f7d5b` |
| Invitations (live) | `invitation` | `workspace` | `show_mcp_ui_a3013c082c75edc9` |
| Maintenances (live) | `maintenance` | `incidents` | `show_mcp_ui_8589c63b0943a62b` |
| Members (live) | `member` | `workspace` | `show_mcp_ui_e31ab643c44f7a0e` |
| Monitor Availability | `monitor-availability` | `monitorAnalytics` | `show_mcp_ui_ef1f2c6938e45c11` |
| Monitor Tags (live) | `monitor-tag` | `monitors` | `show_mcp_ui_3ce1389fa9bbb68e` |
| Monitors | `src/app/(dashboard)/monitors/(list)/client.tsx::Client` | `monitor_list` | `show_mcp_ui_bd1e23fba69cb8cf` |
| Monitors (live) | `monitor` | `monitors` | `show_mcp_ui_7de97367c9cdc3c6` |
| Monitors (read only) | `monitors-read-only` | `monitor_list` | `show_mcp_ui_95e45f9640bdedc6` |
| Monitors list (read only) | `monitors-read-only-native` | `monitor_list` | `show_mcp_ui_794ce3755ee65911` |
| Notifications | `src/app/(dashboard)/notifications/client.tsx::Client` | `notification_list` | `show_mcp_ui_3e7adb6c636e3f87` |
| Notifications (live) | `notification` | `notifiers` | `show_mcp_ui_1242ab99f6773a84` |
| Page Components (live) | `page-component` | `statusPages` | `show_mcp_ui_5e831d171c3296b8` |
| Page Subscriber | `page-subscriber` | `subscribers` | `show_mcp_ui_ffd9727944269444` |
| Pages (live) | `page` | `statusPages` | `show_mcp_ui_3660315a9af3df25` |
| Private Locations (live) | `private-location` | `workspace` | `show_mcp_ui_0e74365217f67868` |
| Status Page | `status-page` | `statusPageVisitor` | `show_mcp_ui_040d34e0c4c61066` |
| Status Pages | `src/app/(dashboard)/status-pages/(list)/client.tsx::Client` | `page_list` | `show_mcp_ui_d33ad7dfb6537a8c` |
| Status Reports (live) | `status-report` | `incidents` | `show_mcp_ui_f301b7e9b6a0ee8d` |
| Tinybird | `tinybird` | `monitorAnalytics` | `show_mcp_ui_4bb388b057f58301` |
| User | `user` | `workspace` | `show_mcp_ui_04f8996da763b7a9` |
| Workspaces (live) | `workspace` | `workspace` | `show_mcp_ui_21a3230e03772a58` |

## Navigable routes

| Route | Description |
| --- | --- |
| `/` | Redirects to /overview. Never a destination — navigate to /overview instead. |
| `/about` | About |
| `/agents` | Documentation for connecting an external agent to this workspace. Reference material, not a place to carry out a user's task. |
| `/chat` | The chat surface this agent already answers on. Never navigate here to do work — it is where the conversation is, not a screen with controls for a task. |
| `/chat/[id]` | One saved chat conversation. Never a destination for carrying out a task. |
| `/cli` | Documentation for the OpenStatus command-line tool. Reference material only. |
| `/contact` | Contact |
| `/home` | Home |
| `/invite` | Accepts a workspace invitation carried in the link. Useless without that link — never a destination. |
| `/monitors` | The list of every monitor, with a name/url/type filter box and columns for status, uptime and last check. Use it to find or open an existing monitor. Creating one does NOT require coming here first. |
| `/monitors/[id]` | One monitor. Redirects to its Overview tab; use the tab routes directly. |
| `/monitors/[id]/edit` | One monitor's settings, and the only place to change or delete it. NOT one form: a stack of independent cards, each with its own Submit — Monitor Configuration, Scheduling & Regions, Notifications, Retry Policy, Follow Redirects, Response Time Thresholds, Status Pages, Tags, Visibility, OpenTelemetry, and a Danger Zone that holds Delete. Submitting one card saves only that card. The monitoring type is fixed once created and its control is disabled here. |
| `/monitors/[id]/incidents` | Downtime incidents recorded for this monitor, with start, duration and acknowledgement. Not the same as a status page's Status Reports, which are the public write-up. |
| `/monitors/[id]/logs` | Every individual check this monitor has run, with status code, timing and region. Where to look when the user asks why a monitor failed or when it last ran. |
| `/monitors/[id]/overview` | One monitor's charts: uptime, latency percentiles and request counts over time. Read-only — nothing here changes the monitor. |
| `/monitors/create` | Create a monitor. The only place a monitor is created. Pick the Monitoring Type first (HTTP, TCP or DNS) — until then the form shows no address field at all — then fill Name plus that type's own address field and submit. |
| `/notifications` | Alert channels — Slack, Discord, Email, Webhook, Opsgenie, ntfy, PagerDuty, Telegram — and where a new one is created. The create form opens as a side sheet over this page, not as a separate route. Every channel needs a Name and which monitors it covers; the rest depends on the provider. |
| `/onboarding` | Optional first-run setup for a status page. NOT the way to get started — a 'help me get started' request means creating a monitor at /monitors/create. Only come here if the user names onboarding. |
| `/overview` | Workspace home. Uptime summary, monitors that are failing right now, scheduled maintenance and recent activity. Answers 'how are things?'. Also carries Create Monitor, Create Status Page and Create Status Report, so most create tasks start here without a detour. |
| `/pricing` | Pricing |
| `/privacy` | Privacy |
| `/sandbox` | Sandbox |
| `/settings` | Redirects into the settings tabs; use a specific settings route. |
| `/settings/account` | The signed-in user's own profile, and the Appearance card that switches the theme between Light, Dark and System. |
| `/settings/audit-logs` | Who changed what, and when, across the workspace. Read-only; the place to answer 'who deleted this?'. |
| `/settings/billing` | Plan, usage and add-ons. Free-plan limits are enforced elsewhere in the UI as disabled controls — a greyed-out choice is the plan, not a fault. |
| `/settings/general` | Workspace name, URL slug, team members, and API keys. API keys are HERE, not under Integrations. |
| `/settings/integrations` | Third-party app connections, currently the Slack app. Does NOT hold API keys — those are under Settings → General. |
| `/settings/private-locations` | Self-hosted probe locations, for checking things that are not reachable from the public internet. |
| `/status-pages` | The list of status pages — the public pages that publish monitor results. Use it to find or open one. |
| `/status-pages/[id]` | One status page. Redirects to a tab; use the tab routes directly. |
| `/status-pages/[id]/components` | The groups a status page shows its monitors under, and their order. Page components, not UI components — unrelated to the component IDs used to drive the screen. |
| `/status-pages/[id]/edit` | One status page's settings, and the only place to delete it. Like a monitor's settings this is a stack of independent cards each with its own Submit: General, Appearance, Components Configuration, Custom Domain, Custom Theme, Links, Locales, Monitors, Page Access, Danger Zone. |
| `/status-pages/[id]/history` | The past uptime this status page publishes. Read-only. |
| `/status-pages/[id]/maintenances` | Planned maintenance windows announced on this status page. Needs Title, Start Date, End Date, Message, the affected page components, and whether to notify subscribers. |
| `/status-pages/[id]/status-reports` | Incident write-ups published on this status page, and where a new one is created. A report carries Title, Status (investigating → identified → monitoring → resolved), Date, Message, the page components it affects, their impact, and whether to notify subscribers. |
| `/status-pages/[id]/status-reports/[reportId]` | One published status report. Progress is added here as an update appended to this report — do not create a second report for the same incident. |
| `/status-pages/[id]/subscribers` | People subscribed to this status page's updates. Subscribers are a paid-plan feature and may be unavailable on the free plan. |
| `/status-pages/create` | Create a status page. Needs a Title and a Slug; the slug becomes the public URL and must be unique. |

## Live widgets

| Component | Resource | Show tool | Read tool | Action tools | Clicks |
| --- | --- | --- | --- | --- | --- |
| Api Key Routers (live) | `api-key-router` | `show_mcp_ui_c9524b95df27470a` | `apiKeyRouter_getAll` | `apiKeyRouter_create`, `apiKeyRouter_revoke` | `act` |
| Audit Logs (live) | `audit-log` | `show_mcp_ui_108201beddb06ec8` | `auditLog_list` |  | `act` |
| Chat Sessions (live) | `chat-session` | `show_mcp_ui_fa0095aa0b8f8e0b` | `chatSession_list` | `chatSession_delete` | `act` |
| Domain | none | `show_mcp_ui_f2ff83860a4dc203` | none |  | `act` |
| External Service | none | `show_mcp_ui_09b8522d60684485` | none | `externalService_report` | `act` |
| Incidents (live) | `incident` | `show_mcp_ui_d4191834714542dc` | `incident_list` | `incident_acknowledge`, `incident_delete`, `incident_resolve` | `act` |
| Integration Routers (live) | `integration-router` | `show_mcp_ui_5e9ba307c18f7d5b` | `integrationRouter_list` | `integrationRouter_deleteIntegration`, `integrationRouter_generateInstallToken` | `act` |
| Invitations (live) | `invitation` | `show_mcp_ui_a3013c082c75edc9` | `invitation_list` | `invitation_accept`, `invitation_create`, `invitation_delete` | `act` |
| Maintenances (live) | `maintenance` | `show_mcp_ui_8589c63b0943a62b` | `maintenance_list` | `maintenance_delete`, `maintenance_new`, `maintenance_update` | `act` |
| Members (live) | `member` | `show_mcp_ui_e31ab643c44f7a0e` | `member_list` | `member_delete` | `act` |
| Monitor Availability | none | `show_mcp_ui_ef1f2c6938e45c11` | none |  | `act` |
| Monitor Tags (live) | `monitor-tag` | `show_mcp_ui_3ce1389fa9bbb68e` | `monitorTag_list` | `monitorTag_syncTags` | `act` |
| Monitors | none | `show_mcp_ui_bd1e23fba69cb8cf` | none | `monitor_delete` | `act` |
| Monitors (live) | `monitor` | `show_mcp_ui_7de97367c9cdc3c6` | `monitor_list` | `monitor_clone`, `monitor_delete`, `monitor_deleteMonitors`, `monitor_new`, `monitor_updateFollowRedirects`, `monitor_updateGeneral`, `monitor_updateMonitors`, `monitor_updateNotifiers`, `monitor_updateOtel`, `monitor_updatePublic`, `monitor_updateResponseTime`, `monitor_updateRetry`, `monitor_updateSchedulingRegions`, `monitor_updateTags` | `act` |
| Monitors (read only) | none | `show_mcp_ui_95e45f9640bdedc6` | none |  | `act` |
| Monitors list (read only) | none | `show_mcp_ui_794ce3755ee65911` | none |  | `act` |
| Notifications | none | `show_mcp_ui_3e7adb6c636e3f87` | none |  | `act` |
| Notifications (live) | `notification` | `show_mcp_ui_1242ab99f6773a84` | `notification_list` | `notification_delete`, `notification_new`, `notification_sendTest`, `notification_updateNotifier` | `act` |
| Page Components (live) | `page-component` | `show_mcp_ui_5e831d171c3296b8` | `pageComponent_list` | `pageComponent_delete`, `pageComponent_updateOrder` | `act` |
| Page Subscriber | none | `show_mcp_ui_ffd9727944269444` | none | `pageSubscriber_createSubscription`, `pageSubscriber_delete`, `pageSubscriber_sendTestWebhook`, `pageSubscriber_unsubscribe`, `pageSubscriber_updateChannel`, `pageSubscriber_updateScope`, `pageSubscriber_upsert`, `pageSubscriber_verify` | `act` |
| Pages (live) | `page` | `show_mcp_ui_3660315a9af3df25` | `page_list` | `page_create`, `page_delete`, `page_new`, `page_updateAppearance`, `page_updateCustomDomain`, `page_updateCustomTheme`, `page_updateGeneral`, `page_updateLinks`, `page_updateLocales`, `page_updatePageConfiguration`, `page_updatePasswordProtection` | `act` |
| Private Locations (live) | `private-location` | `show_mcp_ui_0e74365217f67868` | `privateLocation_list` | `privateLocation_delete`, `privateLocation_new`, `privateLocation_update` | `act` |
| Status Page | none | `show_mcp_ui_040d34e0c4c61066` | none | `statusPage_subscribe`, `statusPage_unsubscribe`, `statusPage_updateSubscription`, `statusPage_verifyEmail`, `statusPage_verifyPassword` | `act` |
| Status Pages | none | `show_mcp_ui_d33ad7dfb6537a8c` | none |  | `act` |
| Status Reports (live) | `status-report` | `show_mcp_ui_f301b7e9b6a0ee8d` | `statusReport_list` | `statusReport_create`, `statusReport_createStatusReportUpdate`, `statusReport_delete`, `statusReport_deleteUpdate`, `statusReport_updateStatus`, `statusReport_updateStatusReportUpdate` | `act` |
| Tinybird | none | `show_mcp_ui_4bb388b057f58301` | none |  | `act` |
| User | none | `show_mcp_ui_04f8996da763b7a9` | none | `user_deleteAccount` | `act` |
| Workspaces (live) | `workspace` | `show_mcp_ui_21a3230e03772a58` | `workspace_list` | `workspace_updateName` | `act` |

The user acts in these widgets too. On an `act` widget a click runs its action; on a `record` widget it only records, and what they send is what they want done. The footer's **Send** button sends you a sentence, then a fenced `neutral-state` block whose `userActions` names the widget, its resource and what they did.

1. **Ask before guessing.** For a vague target ("this", "these", a count with no names, "between", "the row"), ask the user to click it in the widget, then press **Send**: the first and last item of a count or range; one item of a row, column or group. For a question about one item, ask them to type it. Open the widget with its Show tool if needed, then wait for their answer.
2. **A `neutral-state` block with `userActions` is the user's own actions,** sent by them or by your `_sendWhen`, answering your open question. Read its `activity` first; call its `history` only if `more` is above 0 or you need older history. An `intent.outcome` of `done`, `pending` or `waiting for approval` is handled: never redo it; `rejected (<error>)` did not run: tell the user why, and retry only if they ask; `outcome unknown` may have run, so read before redoing. Act on each block once, joining those that answer one question. On `waiting for approval`, never retry: tell the user to approve at its `review` link.
3. **Several items, fewest calls.** Take them in the app's order (the read tool's result). If two readings of a range differ, use the one the user's count fits; with no count, or no single fit, ask. Send them as ONE `op: "batch"`, `mode: "each"` call to the group listing the action tool, at most 10 calls per batch. Report every outcome; if any failed, ask before going further.
4. **No `userActions` block** (the host can't send one): read `getRecentActivity({"lanes":["widget"],"sent":false})`, or ask the user to type the items.
5. **To hear the moment the user has done something in a live widget:** when that widget is already open in this conversation (you have its `widgetSession`), set the rule on it with `updateLiveWidget({widgetSession, sendWhen})` and never open it again; otherwise pass `_sendWhen` to its Show tool: `{"say": "<what you asked, in their words>", "when": [<clauses>], "times"?: n}`.
   - `{"match": <part of an activity row>, "count"?: n}` counts this widget's activity rows that match. The fields are those the blocks carry: `event`, `componentId`, `what`, `value`, `entity` `{key, label}`, and `intent` `{tool, outcome, args}`. A composed widget's rows carry `slot`; add it to `match` to watch one side. `intent.tool` may list up to 8, any of them: to watch each edit or each delete, list every Action tool that does it, with `"outcome": "done"`; for any change, omit `tool`.
   - `{"rows": {<field>: <value>}, "count"?: n}` counts live rows. It stays true while they match: add `"times": 1` unless every later action should send.

   Every clause must hold, counted over actions since the last send. It fires each time it holds, up to `times` (default: no limit).

   A generated live widget's component ids (`<key>`: a row's key):
   - `op.<tool>`: an operation's button; `op.more`, `op.reads`: More and Other reads;
   - `form.<tool>.<field>` and `form.<tool>.submit`: a form's field and its submit;
   - `row.<tool>.<key>`: a row's button; `row.show.<key>`: its details toggle.

   Examples:
   - a component clicked: `{"match": {"componentId": "row.<tool>.<key>"}}`, with `"times": 1`;
   - every two calls of a tool: `{"match": {"intent": {"tool": "<tool>"}}, "count": 2}`;
   - every two clones done: `{"match": {"intent": {"tool": "<clone tool>", "outcome": "done"}}, "count": 2}`.

   A live Show's answer `sendWhen` lists the widget's `widgetSession` and `tools`; a native widget's `tools` are its own buttons' calls: name those in `_sendWhen`. The table's Action tools already name them: no catalog read is needed. `updateLiveWidget({widgetSession})` lists the `componentIds` the open widget renders (`componentIdsSeen: false`: not published yet; ask again a moment later or build them from the ids above). Think, then set or change the rule on the open widget with `updateLiveWidget({widgetSession, sendWhen})`; `null` removes it.

   The block arrives with `sendWhen`: continue the task from it. A check outside the app (does a page load?) is yours to run with your own fetch or browser tool; with none, say you could not check it. The setting is off unless the user or the developer turned it on; if an answer says `off_in_settings`, ask the user to press Send. Sending on its own is the owner's setting: for any ask about how clicks reach you in general or from now on ("always", "stop sending automatically", "only when I press Send"), file `mcpUi.interaction.set` (`references/agent-settings.md`), never just a reply or `updateLiveWidget`. A widget whose Resource is none has no rows: use `match`, never `rows`; `send_off` means its owner turned sending off (no Send, no rule): follow rule 4.
