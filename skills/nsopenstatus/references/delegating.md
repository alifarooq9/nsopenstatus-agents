# Handing a task to the app's assistant

`delegateTask` gives a whole task to this app's own assistant. It works inside the app as you, under this
connection's agent profile, so everything it does follows that profile's permissions.

- It needs the "Hand tasks to this app's assistant" permission: on the profile (Agent settings) and on this
  connection (ticked when you connected). Without it the tool is not listed.
- `{op:"send", message}` starts a task. Questions come back as `input-required`; answer with
  `{op:"send", taskId, answers}`.
- A write may wait for the account owner (`auth-required`). Share the link; only the owner decides, in the app.
- `{op:"get", taskId, waitMs}` reads it; `{op:"cancel", taskId}` stops it and withdraws its pending approvals.
- Each task costs model calls billed to this app; the result reports them under `cost`.
