/** Perform one HTTP request and return a text rendering of the response. */

export type CurlOptions = {
  url: string;
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  basicAuth?: string;
  bearerToken?: string;
  insecure?: boolean;
  timeoutMs?: number;
  followRedirects?: boolean;
  includeResponseHeaders?: boolean;
  maxBytes?: number;
};

const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_MAX_BYTES = 100 * 1024;

export async function curl(options: CurlOptions): Promise<string> {
  const {
    method = "GET",
    headers = {},
    body,
    basicAuth,
    bearerToken,
    insecure = false,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    followRedirects = true,
    includeResponseHeaders = false,
    maxBytes = DEFAULT_MAX_BYTES,
  } = options;

  const url = normalizeUrl(options.url);
  const requestHeaders = new Headers(headers);

  if (basicAuth) {
    requestHeaders.set("Authorization", "Basic " + btoa(basicAuth));
  }
  if (bearerToken) {
    requestHeaders.set("Authorization", `Bearer ${bearerToken}`);
  }

  const signal = AbortSignal.timeout(timeoutMs);

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body,
      redirect: followRedirects ? "follow" : "manual",
      signal,
      // Bun-only: allow self-signed certs on internal hosts.
      tls: insecure ? { rejectUnauthorized: false } : undefined,
    } as RequestInit);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${method} ${url} failed: ${message}`);
  }

  const text = truncate(await response.text(), maxBytes);
  const statusLine = `HTTP ${response.status} ${response.statusText}`.trim();

  if (!includeResponseHeaders) {
    return `${statusLine}\n\n${text}`;
  }

  const headerLines = [...response.headers]
    .map(([name, value]) => `${name}: ${value}`)
    .join("\n");

  return `${statusLine}\n${headerLines}\n\n${text}`;
}

function normalizeUrl(input: string): string {
  const url = /^https?:\/\//i.test(input) ? input : `http://${input}`;
  // Throws on garbage input before we hand it to fetch.
  return new URL(url).toString();
}

function truncate(text: string, maxBytes: number): string {
  if (text.length <= maxBytes) return text;
  return (
    text.slice(0, maxBytes) +
    `\n\n... truncated at ${maxBytes} bytes (full size: ${text.length} bytes)`
  );
}
