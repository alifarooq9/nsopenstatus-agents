#!/usr/bin/env node
// The CLI of this agent kit, and the MCP package's server: sign in by code through the app's auth.md, call its tools,
// read its pages, ask its public questions, or (`mcp`) serve the app's MCP endpoint to a local client over STDIO.
// Copied unchanged into every app's kit by neutral-state; the app's own values are in app.json and tools.js.
// Output is JSON on stdout (`read`: the page's markdown). Exit codes: 0 ok, 1 the app refused (a problem's code and
// detail), 2 usage, 3 not signed in.
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import * as readline from "node:readline";
import { createClient, NeutralApiError, TOOLS } from "./client.js";

const APP = JSON.parse(fs.readFileSync(new URL("./app.json", import.meta.url), "utf8"));
// The CLI and the MCP package keep one sign-in: both name the same store (the CLI's command).
const STORE = APP.store ?? APP.bin;
const ENV = STORE.toUpperCase().replace(/[^A-Z0-9]+/g, "_");
const API = "/api/neutral-state";
const CLAIM_GRANT = "urn:workos:agent-auth:grant-type:claim";
const LOCK_STALE_MS = 30_000;
const USAGE = `Usage: ${APP.bin} ${APP.start === "mcp" ? "[command]" : "<command>"} [--base-url <origin>]

Commands:
  login --email <you@example.com>   sign in by code: open the link printed on stderr, type the code; the token is kept
  logout                            forget this origin's token
  tools                             the tools you may call (signed in), else the published ones: [{name, description}]
  call <tool> [--json '{...}' | key=value ...] [--idempotency-key <key>]
                                    call one tool (signed in); prints its result (content, structuredContent)
  read <path>                       a public page of the app as markdown (read / for the home page)
  ask "<question>"                  ${APP.ask ? "the app's public answers, no sign-in" : "(not served by this app)"}
  mcp                               serve the app's MCP server to a local client over STDIO, with the kept sign-in${APP.start === "mcp" ? " (the default)" : ""}

Exit codes: 0 ok; 1 the app refused (JSON with code, detail and next on stdout); 2 usage; 3 not signed in (run login).
Environment: ${ENV}_TOKEN overrides the kept token; ${ENV}_URL or --base-url names the origin (default ${APP.baseUrl ?? "none"}).
Examples:
  ${APP.bin} tools
  ${APP.bin} call <tool> key=value
  ${APP.bin} read /`;

class Exit extends Error {
  constructor(code, body) { super(typeof body === "string" ? body : JSON.stringify(body)); this.exitCode = code; this.body = body; }
}
const usage = (why) => new Exit(2, `${why}\n\n${USAGE}`);

function parseArgs(argv) {
  const flags = {}, rest = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "-h" || arg === "--help") flags.help = true;
    else if (arg.startsWith("--")) {
      const [name, inline] = arg.slice(2).split(/=(.*)/s, 2);
      const value = inline ?? argv[index + 1];
      if (value === undefined) throw usage(`--${name} needs a value.`);
      if (inline === undefined) index += 1;
      flags[name] = value;
    } else rest.push(arg);
  }
  return { flags, rest };
}

const baseUrlOf = (flags) => {
  const origin = String(flags["base-url"] ?? process.env[`${ENV}_URL`] ?? APP.baseUrl ?? "").replace(/\/+$/, "");
  if (!/^https?:\/\/[^/]+$/.test(origin)) throw usage(`Name the app's origin: --base-url https://… or ${ENV}_URL.`);
  return origin;
};

// Credentials: $XDG_CONFIG_HOME/<bin>/credentials.json (else ~/.config/<bin>/), mode 0600, one entry per origin.
const configDir = () => path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config"), STORE);
const credentialsFile = () => path.join(configDir(), "credentials.json");
const readAll = () => { try { return JSON.parse(fs.readFileSync(credentialsFile(), "utf8")); } catch { return {}; } };
function writeAll(all) {
  fs.mkdirSync(configDir(), { recursive: true, mode: 0o700 });
  const temp = `${credentialsFile()}.${process.pid}.tmp`;
  fs.writeFileSync(temp, `${JSON.stringify(all, null, 2)}\n`, { mode: 0o600 });
  fs.renameSync(temp, credentialsFile());
}

async function postForm(origin, form) {
  const response = await fetch(`${origin}${API}/oauth/token`, {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" }, body: new URLSearchParams(form),
  });
  const body = await response.json().catch(() => ({}));
  return { ok: response.ok, body };
}

const keep = (origin, body, registrationId) => {
  const all = readAll();
  all[origin] = { access_token: body.access_token, refresh_token: body.refresh_token, registration_id: registrationId,
    expires_at: Date.now() + (Number(body.expires_in) || 900) * 1000 };
  writeAll(all);
};

// A refresh token used twice revokes the session, so one process at a time rotates it: an O_EXCL lock, stale after 30 s.
async function withLock(run) {
  const lock = path.join(configDir(), "refresh.lock");
  fs.mkdirSync(configDir(), { recursive: true, mode: 0o700 });
  for (const started = Date.now(); ;) {
    try { fs.closeSync(fs.openSync(lock, "wx", 0o600)); break; } catch (error) {
      if (error.code !== "EEXIST") throw error;
      const age = Date.now() - (fs.statSync(lock, { throwIfNoEntry: false })?.mtimeMs ?? 0);
      if (age > LOCK_STALE_MS) { fs.rmSync(lock, { force: true }); continue; }
      if (Date.now() - started > LOCK_STALE_MS + 5_000) throw new Exit(1, { code: "LOCKED", detail: `Another ${APP.bin} is refreshing the token (${lock}).` });
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  try { return await run(); } finally { fs.rmSync(lock, { force: true }); }
}

async function tokenFor(origin) {
  if (process.env[`${ENV}_TOKEN`]) return process.env[`${ENV}_TOKEN`];
  const kept = readAll()[origin];
  if (!kept?.access_token) return undefined;
  if (kept.expires_at - Date.now() > 30_000) return kept.access_token;
  return withLock(async () => {
    const current = readAll()[origin];
    // Another process may have rotated it while this one waited for the lock.
    if (current && current.refresh_token !== kept.refresh_token && current.expires_at - Date.now() > 30_000) return current.access_token;
    const { ok, body } = await postForm(origin, { grant_type: "refresh_token", refresh_token: kept.refresh_token, client_id: kept.registration_id });
    if (!ok || !body.access_token) throw new Exit(3, { code: "NOT_SIGNED_IN", detail: `The session ended (${body.error ?? "refused"}). Run: ${APP.bin} login --email <you@example.com>` });
    keep(origin, body, kept.registration_id);
    return body.access_token;
  });
}

async function login(origin, flags) {
  if (!flags.email) throw usage("login needs --email, the account you sign in with.");
  const response = await fetch(`${origin}${API}/agent/identity`, {
    method: "POST", headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ type: "service_auth", login_hint: flags.email }),
  });
  const opened = await response.json().catch(() => ({}));
  if (!response.ok || !opened.claim_token) throw new Exit(1, { code: opened.error ?? `HTTP_${response.status}`, detail: "The app did not open a sign-in. Is auth.md on?" });
  process.stderr.write(`Open ${opened.claim.verification_uri}\nand type the code ${opened.claim.user_code} (valid ${Math.round(opened.claim.expires_in / 60)} minutes).\n`);
  let interval = Number(opened.claim.interval) || 5;
  for (const deadline = Date.now() + opened.claim.expires_in * 1000; Date.now() < deadline;) {
    await new Promise((resolve) => setTimeout(resolve, interval * 1000));
    const { ok, body } = await postForm(origin, { grant_type: CLAIM_GRANT, claim_token: opened.claim_token });
    if (ok && body.access_token) { keep(origin, body, body.registration_id ?? opened.registration_id); return { signedIn: true, origin, scope: body.scope }; }
    if (body.error === "slow_down") interval += 5;
    else if (body.error !== "authorization_pending") throw new Exit(3, { code: body.error ?? "NOT_SIGNED_IN", detail: "The sign-in ended. Run login again." });
  }
  throw new Exit(3, { code: "expired_token", detail: "Nobody typed the code in time. Run login again." });
}

function callInput(flags, pairs) {
  if (flags.json !== undefined) {
    try { return JSON.parse(flags.json); } catch { throw usage("--json is not JSON."); }
  }
  const input = {};
  for (const pair of pairs) {
    const at = pair.indexOf("=");
    if (at < 1) throw usage(`Write arguments as key=value (got ${pair}).`);
    const raw = pair.slice(at + 1);
    try { input[pair.slice(0, at)] = JSON.parse(raw); } catch { input[pair.slice(0, at)] = raw; }
  }
  return input;
}

/** A page's text, printed as it is (every other answer is printed as JSON). */
class Page { constructor(text) { this.text = text; } }

// `read`: a public page as the app serves it to an agent (`Accept: text/markdown`, its markdown twin where it has one).
async function readPage(origin, pagePath) {
  if (!pagePath?.startsWith("/") || pagePath.startsWith("//")) throw usage("read needs a path on the app, starting with / (read / for the home page).");
  const response = await fetch(`${origin}${pagePath}`, { headers: { accept: "text/markdown, text/plain;q=0.9, text/html;q=0.5" }, redirect: "follow" });
  if (!response.ok) throw new Exit(1, { status: response.status, code: `HTTP_${response.status}`, detail: `${pagePath} answered ${response.status}.` });
  return new Page(await response.text());
}

// `mcp`: a STDIO server (one JSON-RPC message a line) that forwards every message to the app's streamable HTTP endpoint
// with the kept sign-in, and writes back what the endpoint answers: a JSON body, or each event of an SSE stream (which
// can carry the server's own requests, such as a question for the person; their answers are forwarded the same way).
// Nothing but JSON-RPC goes to stdout; notes go to stderr.
async function serveMcp(origin) {
  const endpoint = `${origin}${API}/mcp`;
  const signIn = `Sign in first, in a terminal: ${APP.bin} login --email <you@example.com> (or set ${ENV}_TOKEN).`;
  let session, protocol;
  const out = (message) => process.stdout.write(`${JSON.stringify(message)}\n`);
  const fail = (message, code, text) => {
    if (message.id !== undefined && message.id !== null && typeof message.method === "string") out({ jsonrpc: "2.0", id: message.id, error: { code, message: text } });
    else process.stderr.write(`${APP.bin}: ${text}\n`);
  };
  async function* events(body) {
    const decoder = new TextDecoder();
    let buffer = "";
    for await (const chunk of body) {
      buffer += decoder.decode(chunk, { stream: true }).replace(/\r\n?/g, "\n");
      for (let end = buffer.indexOf("\n\n"); end >= 0; end = buffer.indexOf("\n\n")) {
        const data = buffer.slice(0, end).split("\n").filter((line) => line.startsWith("data:")).map((line) => line.slice(5).replace(/^ /, "")).join("\n");
        buffer = buffer.slice(end + 2);
        if (data !== "") yield data;
      }
    }
  }
  async function forward(message) {
    let token;
    try { token = await tokenFor(origin); } catch (error) { token = undefined; process.stderr.write(`${APP.bin}: ${error.message}\n`); }
    let response;
    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "content-type": "application/json", accept: "application/json, text/event-stream",
          ...(token ? { authorization: `Bearer ${token}` } : {}),
          ...(session ? { "mcp-session-id": session } : {}),
          ...(protocol ? { "mcp-protocol-version": protocol } : {}),
        },
        body: JSON.stringify(message),
      });
    } catch (error) {
      return fail(message, -32000, `${endpoint} did not answer: ${error instanceof Error ? error.message : String(error)}`);
    }
    session = response.headers.get("mcp-session-id") ?? session;
    if (response.status === 401) return fail(message, -32001, `Not signed in to ${origin}. ${signIn}`);
    if (response.status === 202 || response.status === 204) return;
    // The version `initialize` agreed is sent on every later request (it is read before the client can send one).
    const emit = (one) => {
      if (message.method === "initialize" && one?.id === message.id && typeof one.result?.protocolVersion === "string") protocol = one.result.protocolVersion;
      out(one);
    };
    if ((response.headers.get("content-type") ?? "").includes("text/event-stream") && response.body) {
      for await (const data of events(response.body)) {
        let parsed;
        try { parsed = JSON.parse(data); } catch { continue; }
        emit(parsed);
      }
      return;
    }
    const text = await response.text();
    let parsed;
    try { parsed = JSON.parse(text); } catch { return fail(message, -32000, `${endpoint} answered ${response.status} without JSON.`); }
    for (const one of Array.isArray(parsed) ? parsed : [parsed]) emit(one);
  }
  const lines = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  const pending = new Set();
  for await (const line of lines) {
    if (line.trim() === "") continue;
    let message;
    try { message = JSON.parse(line); } catch { out({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }); continue; }
    // Each message is sent as it arrives: a held call (a question for the person) must not stop its own answer.
    const sent = forward(message).finally(() => pending.delete(sent));
    pending.add(sent);
  }
  await Promise.all(pending);
  return undefined;
}

async function main(argv) {
  const { flags, rest } = parseArgs(argv);
  const [command = APP.start, ...args] = rest;
  if (flags.help || command === undefined || command === "help") return USAGE;
  const origin = baseUrlOf(flags);
  const signedIn = async () => {
    const token = await tokenFor(origin);
    if (!token) throw new Exit(3, { code: "NOT_SIGNED_IN", detail: `Run: ${APP.bin} login --email <you@example.com>` });
    return createClient({ baseUrl: origin, token });
  };
  if (command === "login") return login(origin, flags);
  if (command === "logout") { const all = readAll(); delete all[origin]; writeAll(all); return { signedOut: true, origin }; }
  if (command === "tools") {
    const token = await tokenFor(origin);
    if (token) return { tools: (await createClient({ baseUrl: origin, token }).listTools()).map(({ name, description }) => ({ name, description })) };
    return { published: true, tools: TOOLS.map(({ name, description }) => ({ name, description })) };
  }
  if (command === "call") {
    if (!args[0]) throw usage("call needs a tool name.");
    const client = await signedIn();
    return client.call(args[0], callInput(flags, args.slice(1)), flags["idempotency-key"] ? { idempotencyKey: flags["idempotency-key"] } : {});
  }
  if (command === "read") return readPage(origin, args[0]);
  if (command === "mcp") return serveMcp(origin);
  if (command === "ask") {
    if (!APP.ask) throw usage("This app serves no public ask.");
    if (!args[0]) throw usage("ask needs a question.");
    const response = await fetch(`${origin}${API}/ask`, {
      method: "POST", headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ query: { text: args.join(" ") }, meta: { version: "0.55" } }),
    });
    return response.json();
  }
  throw usage(`Unknown command ${command}.`);
}

try {
  const result = await main(process.argv.slice(2));
  if (result instanceof Page) process.stdout.write(result.text.endsWith("\n") ? result.text : `${result.text}\n`);
  else if (result !== undefined) process.stdout.write(typeof result === "string" ? `${result}\n` : `${JSON.stringify(result, null, 2)}\n`);
} catch (error) {
  if (error instanceof NeutralApiError) {
    process.stdout.write(`${JSON.stringify({ status: error.status, code: error.code, detail: error.detail, ...(error.next ? { next: error.next } : {}), ...(error.retryAfter === undefined ? {} : { retryAfter: error.retryAfter }) }, null, 2)}\n`);
    process.exitCode = error.status === 401 ? 3 : 1;
  } else if (error instanceof Exit) {
    (error.exitCode === 2 ? process.stderr : process.stdout).write(typeof error.body === "string" ? `${error.body}\n` : `${JSON.stringify(error.body, null, 2)}\n`);
    process.exitCode = error.exitCode;
  } else {
    process.stdout.write(`${JSON.stringify({ code: "FAILED", detail: error instanceof Error ? error.message : String(error) })}\n`);
    process.exitCode = 1;
  }
}
