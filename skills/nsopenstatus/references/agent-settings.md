# Requesting your own settings

Your connection is bound to one **agent profile**: the account owner's standing answer for what you
may do on your own, what asks them first, and what is refused. You cannot edit it. You describe what
you need, they decide.

Five tools, present when this app ships agent profiles:

| Tool | Use |
| --- | --- |
| `agent_settings_describe` | Read your own profile: scopes, every operation with its current setting and source, developer locks, the proposal policies this account has enabled, limits, and the `versions` you must echo back. Start here. |
| `agent_settings_preview` | Dry-run a change set. Returns canonical before/after values, conflicts and server risk. Writes nothing. |
| `agent_settings_request` | Submit one change set for human review. Returns a `reviewUrl` and a receipt. Nothing changes yet. |
| `agent_settings_status` | Read one of your requests: pending, applied, partially_decided, rejected, cancelled, expired or needs_refresh, with per-group outcomes. |
| `agent_settings_cancel` | Withdraw the groups of your own request that the human has not decided. Applied groups are never reverted. |

## The request

```json
{
  "schemaVersion": 1,
  "target": { "kind": "current-profile", "profileId": "<from describe>" },
  "expectedVersions": { "profileRevision": 0, "developerRevision": "", "inventoryRevision": "", "connectionRevision": 0 },
  "idempotencyKey": "<stable, 16-128 chars, one per attempt>",
  "title": "short",
  "summary": "one or two sentences",
  "tiers": [
    { "label": "Irreversible", "rank": 1, "blurb": "Cannot be undone once it runs." },
    { "label": "Routine", "rank": 2, "blurb": "Ordinary day-to-day work." }
  ],
  "items": [
    {
      "id": "unique-within-the-request",
      "atomicGroup": "changes that only make sense together",
      "operation": { "kind": "permission.set", "target": { "kind": "tool", "id": "<id>", "action": "invoke" }, "scope": "app.write", "mode": "approve" },
      "note": { "explanation": "why you need it", "benefit": "what it unblocks", "tradeoffs": ["what it costs them"], "suggestedRisk": "medium", "tier": "Irreversible" }
    }
  ]
}
```

- `expectedVersions` is whatever `describe` returned, unchanged. A mismatch is `PROFILE_REVISION_CONFLICT`: call `describe` again, do not guess.
- Operations: `permission.set`, `permission.reset`, `proposal.set`, `proposal.reset`, `profile.scopes.set`, `profile.metadata.set`, `profile.pause.set`, `profile.create`, `profile.archive`, `connection.revoke`, `mcpUi.interaction.set`.
- `mcpUi.interaction.set` changes how a live MCP UI sends: `uiId` is `"*"` (every UI, from now on) or one UI's id, `field` is `live`, `click`, `send` or `agentSend`. For "only when I press Send": `{"kind":"mcpUi.interaction.set","uiId":"*","field":"agentSend","value":"off"}`.
- `atomicGroup` is the unit the human approves or refuses. Items that are useless apart share one; everything else gets its own, so one doubt does not sink the batch.
- `note` is yours and is shown as yours. `before` and `after` are the server's and are never taken from you.
- A new profile uses `target: { "kind": "new-profile", "draftKey": "…" }` with `expectedVersions.profileRevision: 0`.

## You name the tiers

The batch is read under tiers you declare. The labels, their order and what they mean are yours — you know what these changes do, and a fixed scale flattens that:

- 2 to 5 tiers (6 maximum). `label` up to 24 characters, `blurb` up to 120, `rank` a unique positive integer with 1 the most consequential. Labels are unique case-insensitively. `agent_settings_describe` returns these limits.
- A change earns a tier of its own when it is irreversible, spends money, changes what is publicly visible, touches credentials, or reads private data. A read can be your top tier: only reading is not what makes something safe.
- The `blurb` says in one sentence what landing in that tier means for the human.
- Every item names one of your tiers in `note.tier`. Naming one you did not declare is `INVALID_REQUEST`, not a silent drop into "no tier".
- The tiers are part of the payload hash — they are what the human approves the batch under. Your notes are not, so rewording an explanation never invalidates a pending approval.

## Risk underneath is the server's

Independently of your tiers, the server derives a level per item — `low`, `medium`, `high`, `critical` — and your `suggestedRisk` can only RAISE it. Roughly: an allow-always on a write, adding a scope, or removing human review before something executes is high or critical; restricting a setting, switching a proposal policy, or pausing is medium; read-only metadata is low. A `critical` is shown on the row whatever you labelled it: your tiers set the order and the headings, never the gate.

## Rules

- **One batch.** Applying one request moves the profile revision, which flips every other pending request of that profile to `needs_refresh`. Several small requests therefore cost the human more reviews and cost you a resubmission. Send one, with every item in it.
- **Share the `reviewUrl`; never open it.** It is the owner's page, on their signed-in session. Fetching it yourself gets you nothing and looks like an attempt to approve your own request.
- **Pending is not permission.** Nothing changed until `status` says `applied` for that group.
- **Denied means denied.** If the human rejects an item, do not ask for it again in another shape. Say what you cannot do and carry on with what you can.
- **Ask for the minimum.** Anything you cannot justify in one sentence should not be in the request.
