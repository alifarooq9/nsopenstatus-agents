// The SDK's types. Copied unchanged into every app's kit by neutral-state; the app's own tool names are in tools.d.ts.
import type { ToolMethods, ToolName, ToolEntry } from "./tools.js";

export type { ToolMethods, ToolName, ToolEntry };

/** One item of a tool's answer (MCP `ContentBlock`): text, or another kind the tool returned. */
export interface ContentItem {
  type: string;
  text?: string;
  mimeType?: string;
  data?: string;
  resource?: unknown;
}

/** A tool's answer (MCP `CallToolResult`). `structuredContent` is the tool's typed output when it declares one. */
export interface CallToolResult {
  content: ContentItem[];
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
  _meta?: Record<string, unknown>;
}

/** Every answer that is not a success (RFC 9457 problem+json, the API's one error shape). */
export interface Problem {
  type: string;
  title: string;
  status: number;
  detail: string;
  /** An UPPER_SNAKE reason code to branch on (`RATE_LIMITED`, `UNKNOWN_TOOL`, `INVALID_INPUT`, …). */
  code: string;
  retryable: boolean;
  next?: string;
  paths?: string[];
  retryAfterMs?: number;
  limit?: string;
  backendStatus?: number;
  result?: CallToolResult;
  authMd?: string;
}

/** The `RateLimit` field of the last answer: the bucket's name, the calls left now, and the seconds until it refills. */
export interface RateLimitInfo {
  policy: string;
  remaining: number | undefined;
  resetSeconds: number | undefined;
}

export declare function parseRateLimit(value: string | null | undefined): RateLimitInfo | null;

export declare class NeutralApiError extends Error {
  /** The HTTP status; `0` when the request never reached the app. */
  readonly status: number;
  /** The problem's `code`, `NETWORK_ERROR`, or `HTTP_<status>` when the answer was not a problem. */
  readonly code: string;
  readonly detail: string;
  readonly retryable: boolean;
  readonly next: string | undefined;
  readonly paths: string[] | undefined;
  /** `Retry-After`, in seconds. */
  readonly retryAfter: number | undefined;
  readonly rateLimit: RateLimitInfo | null;
  readonly problem: Problem | null;
}

export interface ClientOptions {
  /** The app's origin (`https://app.example`). Defaults to the origin the kit was generated for. */
  baseUrl?: string;
  /** An OAuth access token (from `/auth.md`'s sign-in by code, or any OAuth client of the app). */
  token?: string;
  /** Called before every request; for a token you refresh yourself. */
  getToken?: () => string | undefined | Promise<string | undefined>;
  fetch?: typeof globalThis.fetch;
}

export interface CallOptions {
  /** Your `Idempotency-Key`; `false` sends none (and turns off the one retry). Default: a random UUID per call. */
  idempotencyKey?: string | false;
  signal?: AbortSignal;
}

/** A tool as `GET /api/neutral-state/tools` lists it (the MCP `Tool`). */
export interface ListedTool {
  name: string;
  title?: string;
  description?: string;
  inputSchema: Record<string, unknown>;
  outputSchema?: Record<string, unknown>;
  annotations?: Record<string, unknown>;
}

export interface Client {
  readonly baseUrl: string;
  /** The `RateLimit` of the last answer that carried one. */
  readonly rateLimit: RateLimitInfo | null;
  /** Calls a tool by name. A published tool's name autocompletes; any other name your token may call works too. */
  call(name: ToolName | (string & {}), input?: Record<string, unknown>, options?: CallOptions): Promise<CallToolResult>;
  /** The tools this token may call. */
  listTools(options?: { signal?: AbortSignal }): Promise<ListedTool[]>;
  /** One method per published tool whose name makes an identifier. */
  readonly tools: ToolMethods;
}

export declare function createClient(options?: ClientOptions): Client;

export declare const DEFAULT_BASE_URL: string | null;
export declare const TOOLS: readonly ToolEntry[];
