---
topic: Create and verify an OpenStatus monitor
---

# Monitor creation

The form is conditional: until a monitoring type is selected there is **no address field on the page at all**, and each type then renders exactly one. Getting this order wrong is the usual failure.

1. Discover the current monitor-creation tools and controls with an explicit `routes: ["/monitors/create"]`, then reach that route. `Create Monitor` is also in the sidebar on every page.
2. Queue the whole flow as ONE ordered action group:
   1. click the type — **HTTP**, **TCP** or **DNS**;
   2. type the **Name** (required for every type);
   3. type that type's own address field — HTTP → **URL** with the scheme (`https://example.com`, never `example.com`); TCP → **Host:Port** (`127.0.0.1:8080`); DNS → **URI** (`openstatus.dev`, no scheme);
   4. click **Submit**.
3. Fill nothing else. Method, Body, Request Headers, Assertions and Active are optional and already defaulted; a plain request wants none of them. Never invent credentials, private endpoints, notification recipients, or workspace identifiers.
4. The address fields of the other two types are not rendered. If a submit error names them, re-check the selected type — do not fill them, and do not report a bug before confirming discovery used the exact route.
5. Poll asynchronous work until terminal, then read the monitor back and verify its name, endpoint and type. The `monitors` group reads (`monitor_list`, `monitor_get`) prove this against the database in one call; filled inputs prove nothing.
6. Close a headless session after verification or terminal failure.

The monitoring type cannot be changed after creation — a wrong type means delete and recreate, so step 2.1 is the one to get right.

Values above are shapes, not defaults; use the values from the current request.
