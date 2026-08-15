# curl-mcp

Local stdio MCP server exposing a single `curl` tool. Claude runs on your desktop,
so requests come from *inside* your network — LAN IPs, `.local` hostnames, and
services bound to `localhost` all work.

## Install

```sh
bun install
```

## Compile

```sh
bun compile
```

## Claude Desktop

Add to `~/.config/Claude/claude_desktop_config.json` (macOS:
`~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "curl": {
      "command": "/opt/curl-mcp/dist/curl-mcp"]
    }
  }
}
```

Use the absolute path to `bun` (`which bun`) if Claude Desktop can't find it.
Restart Claude Desktop after editing.

## Tool

`curl(url, ...)` — everything but `url` is optional.

| Argument | Default | Notes |
| --- | --- | --- |
| `url` | — | Bare hosts get `http://` prefixed |
| `method` | `GET` | |
| `headers` | `{}` | Name/value pairs |
| `body` | — | Raw string; set `Content-Type` yourself |
| `basicAuth` | — | `user:password` |
| `bearerToken` | — | Overrides `basicAuth` |
| `insecure` | `false` | Skip TLS checks for self-signed internal certs |
| `timeoutMs` | `30000` | |
| `followRedirects` | `true` | |
| `includeResponseHeaders` | `false` | Prepend response headers to the body |
| `maxBytes` | `102400` | Body truncated past this |

Output is the status line, optional headers, then the body as text.

## Security

No allowlist, no auth. The server will hit any URL Claude asks for, using this
machine's network position and any credentials passed in the call. Only run it
against networks you trust, and remember `insecure: true` disables cert
verification for that request.

## Layout

- `src/index.ts` — MCP server, stdio transport
- `src/tool.ts` — tool schema and argument handling
- `src/curl.ts` — the request itself
