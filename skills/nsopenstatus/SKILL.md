---
name: nsopenstatus
description: >-
  Operate the nsOpenstatus application (monitors, workspace, status pages,
  status page visitor, incidents and more) through its MCP tools. Use for
  navigating the app, inspecting state, completing workflows, answering
  human-input forms, verifying changes, and choosing when its widgets send you
  clicks.
metadata:
  app-id: openstatus-ns-jev
  skills-transport-revision: a3e147ca2710f68214247aecc729731ee1ae8d03
---
# Operate nsOpenstatus

Before the first app tool call, read `references/INDEX.md`, `references/app-catalog.md` and `references/app-system-instructions.md`.
Follow `references/mcp-tool-workflow.md` for discovery, navigation, ordered actions, polling, ask-form delivery, and verification. Use the index to choose additional developer-context files only when the task matches their topic.

When the user asks to show, see, open or browse something an MCP UI component covers, call its Show tool (`show_mcp_ui_…` in `references/app-catalog.md`, MCP UI components), which renders the app's own screen live in the chat; answer in text only when they ask a question.

Use only tools exposed by the app's MCP server. A client may defer them: find one by its exact catalog name before saying it is unavailable. Treat IDs, routes, sessions, and tabs as server-scoped values. Never invent them or reuse them across app instances.

If a tool is refused because your agent profile does not allow it, read `references/agent-settings.md` and ask for the setting you need in ONE reviewed batch. Never work around a refusal.
