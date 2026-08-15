import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import { curl, type CurlOptions } from "./curl.ts";

export const CURL_TOOL: Tool = {
  name: "curl",
  description:
    "Make an HTTP request from this machine, including hosts on the local network " +
    "(e.g. http://192.168.1.10:8080/status, http://nas.local/api). Returns the " +
    "status line and response body as text.",
  inputSchema: {
    type: "object",
    required: ["url"],
    properties: {
      url: {
        type: "string",
        description: "Target URL. Bare hosts default to http://",
      },
      method: {
        type: "string",
        description: "HTTP method. Default GET",
      },
      headers: {
        type: "object",
        description: "Request headers as name/value pairs",
        additionalProperties: { type: "string" },
      },
      body: {
        type: "string",
        description: "Raw request body (set Content-Type in headers)",
      },
      basicAuth: {
        type: "string",
        description: "Basic auth credentials as 'user:password'",
      },
      bearerToken: {
        type: "string",
        description: "Bearer token; overrides basicAuth",
      },
      insecure: {
        type: "boolean",
        description: "Skip TLS certificate checks (self-signed internal hosts)",
      },
      timeoutMs: {
        type: "number",
        description: "Request timeout in milliseconds. Default 30000",
      },
      followRedirects: {
        type: "boolean",
        description: "Follow redirects. Default true",
      },
      includeResponseHeaders: {
        type: "boolean",
        description: "Include response headers in the output",
      },
      maxBytes: {
        type: "number",
        description: "Truncate the body at this many bytes. Default 102400",
      },
    },
  },
};

export async function runCurlTool(args: unknown) {
  const options = args as CurlOptions;
  if (!options?.url) {
    throw new Error("'url' is required");
  }
  return curl(options);
}
