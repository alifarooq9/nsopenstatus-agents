// The SDK of this agent kit: a small client over the app's per-tool HTTPS API (`POST /api/neutral-state/tools/<name>`).
// Copied unchanged into every app's kit by neutral-state; the app's own values are in tools.js. No dependencies.
//
// - A success is the tool's MCP CallToolResult. Anything else throws NeutralApiError, read from the RFC 9457 problem the
//   API answers (code, detail, retryable, next, paths) and its Retry-After.
// - Every call sends an Idempotency-Key (draft-ietf-httpapi-idempotency-key-header): a random one unless you pass yours,
//   or `idempotencyKey: false` for none. A read ignores it; a write sent twice with one key runs once.
// - A network failure or a retryable 409/5xx is retried once, with the same key, after Retry-After (at most 10 s).
//   A 429 is never retried: it throws, with `retryAfter` in seconds.
import { DEFAULT_BASE_URL, TOOLS } from "./tools.js";

const API = "/api/neutral-state";
const MAX_WAIT_MS = 10_000;

/** `Retry-After` in seconds (RFC 9110 §10.2.3: seconds or an HTTP date), or undefined. */
function retryAfterSeconds(headers) {
  const value = headers?.get?.("retry-after");
  if (!value) return undefined;
  if (/^\d+$/.test(value.trim())) return Number(value.trim());
  const at = Date.parse(value);
  return Number.isNaN(at) ? undefined : Math.max(0, Math.ceil((at - Date.now()) / 1000));
}

/** The `RateLimit` field (draft-ietf-httpapi-ratelimit-headers): `<policy>;a=<left>;w=<seconds>`, or null. */
export function parseRateLimit(value) {
  if (!value) return null;
  const [policy, ...params] = value.split(",")[0].split(";").map((part) => part.trim());
  const read = (name) => {
    const param = params.find((part) => part.startsWith(`${name}=`));
    return param === undefined ? undefined : Number(param.slice(name.length + 1));
  };
  return { policy: policy.replace(/^"|"$/g, ""), remaining: read("a"), resetSeconds: read("w") };
}

export class NeutralApiError extends Error {
  constructor(status, problem, headers, cause) {
    const detail = typeof problem?.detail === "string" ? problem.detail : status === 0 ? "The request did not reach the app." : `HTTP ${status}`;
    super(detail, cause === undefined ? undefined : { cause });
    this.name = "NeutralApiError";
    this.status = status;
    this.code = typeof problem?.code === "string" ? problem.code : status === 0 ? "NETWORK_ERROR" : `HTTP_${status}`;
    this.detail = detail;
    this.retryable = typeof problem?.retryable === "boolean" ? problem.retryable : status === 0 || status >= 500;
    this.next = typeof problem?.next === "string" ? problem.next : undefined;
    this.paths = Array.isArray(problem?.paths) ? problem.paths : undefined;
    this.retryAfter = retryAfterSeconds(headers);
    this.rateLimit = parseRateLimit(headers?.get?.("ratelimit"));
    this.problem = problem && typeof problem === "object" ? problem : null;
  }
}

/** An sf-string (RFC 8941 §3.3.3): the key quoted, `"` and `\` escaped. */
const sfString = (key) => `"${String(key).replace(/[\\"]/g, "\\$&")}"`;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const shouldRetry = (error) => error.status !== 429 && (error.status === 0 || (error.retryable && (error.status === 409 || error.status >= 500)));

export function createClient(options = {}) {
  const baseUrl = String(options.baseUrl ?? DEFAULT_BASE_URL ?? "").replace(/\/+$/, "");
  if (!/^https?:\/\/[^/]+$/.test(baseUrl)) throw new TypeError("createClient: pass baseUrl, the app's origin (https://…, no path).");
  const fetchImpl = options.fetch ?? globalThis.fetch;
  const tokenOf = async () => (options.getToken ? await options.getToken() : options.token);
  const client = { baseUrl, rateLimit: null, call, listTools, tools: {} };

  async function send(method, path, body, headers, signal) {
    const token = await tokenOf();
    let response;
    try {
      response = await fetchImpl(`${baseUrl}${API}${path}`, {
        method,
        headers: { accept: "application/json", ...(body === undefined ? {} : { "content-type": "application/json" }), ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        signal,
      });
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new NeutralApiError(0, null, null, error);
    }
    client.rateLimit = parseRateLimit(response.headers.get("ratelimit")) ?? client.rateLimit;
    const text = await response.text();
    let parsed = null;
    try { parsed = text === "" ? null : JSON.parse(text); } catch { parsed = null; }
    if (!response.ok) throw new NeutralApiError(response.status, parsed, response.headers);
    return parsed;
  }

  /** Calls one tool. `options.idempotencyKey`: your key, or `false` for none (no key also means no retry). */
  async function call(name, input = {}, callOptions = {}) {
    if (typeof name !== "string" || name === "") throw new TypeError("call: name the tool.");
    const key = callOptions.idempotencyKey === false ? null : callOptions.idempotencyKey ?? globalThis.crypto.randomUUID();
    const headers = key === null ? {} : { "idempotency-key": sfString(key) };
    const path = `/tools/${encodeURIComponent(name)}`;
    try {
      return await send("POST", path, input, headers, callOptions.signal);
    } catch (error) {
      if (!(error instanceof NeutralApiError) || key === null || !shouldRetry(error)) throw error;
      await sleep(Math.min(MAX_WAIT_MS, (error.retryAfter ?? 1) * 1000));
      return send("POST", path, input, headers, callOptions.signal);
    }
  }

  /** The tools this token may call (`GET /api/neutral-state/tools`), as the MCP `tools/list` names them. */
  async function listTools(callOptions = {}) {
    const answer = await send("GET", "/tools", undefined, {}, callOptions.signal);
    return Array.isArray(answer?.tools) ? answer.tools : [];
  }

  for (const tool of TOOLS) {
    if (tool.method) client.tools[tool.method] = (input, callOptions) => call(tool.name, input, callOptions);
  }
  return client;
}

export { DEFAULT_BASE_URL, TOOLS };
