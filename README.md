# Mirvio MCP Connector (VS Code & Cursor)

Published by **Media Atlas** (`contact@mediaatl.as`).

1-click hosted MCP installer connecting VS Code and Cursor to **Mirvio Cloud Video & Audio Tools** (`https://mirvio.ai/api/mcp`) — 7 live MCP tools powering 9 cloud video/audio operations (Creative Mesh, Metadata Replacer, Audio Mesh, Reframe, Compress, Thumbnails, Audio Split, Video Join, and Audio Join).

## Features

- **Zero runtime dependencies** — lightweight thin installer only.
- **Command:** `Mirvio: Connect Hosted MCP Server` (`mirvio.connectMcp`).
- Supports direct Bearer token entry via masked password prompt OR secure `${input:mirvio-token}` (VS Code) / `${env:MIRVIO_MCP_TOKEN}` (Cursor) placeholder mode.
- **Safe JSON merge with confirmation:** Updates only the `mirvio` entry in `.vscode/mcp.json` and/or `~/.cursor/mcp.json`, strictly preserving all unrelated servers and failing closed if existing JSON is invalid.
- Quick links to [Mirvio Hosted MCP Docs](https://mirvio.ai/mcp) and [Mirvio Account Token Settings](https://mirvio.ai/account).

## Publisher

Media Atlas — `contact@mediaatl.as`
