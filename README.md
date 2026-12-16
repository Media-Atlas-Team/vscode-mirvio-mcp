# Mirvio MCP Connector (VS Code & Cursor)

Published by **Media Atlas** (`contact@mediaatl.as`).

1-click hosted MCP installer connecting VS Code and Cursor to **Mirvio Cloud Video & Audio Tools MCP `v1.2.0`** (`https://mirvio.ai/api/mcp`) — **8 live MCP tools** powering **9 cloud video/audio operations** (Creative Mesh, Metadata Replacer, Audio Mesh, Reframe, Compress, Thumbnails, Audio Split, Video Join, and Audio Join) plus `prepare_swipeharbor_remake_plan` backed by Mirvio's **12-network** `/ad-specs.json` and **59 zero-upload browser tools** (including [Meta Ad Preview & Safe Zone](https://mirvio.ai/tools/meta-ad-preview-and-safe-zone) and [Social-to-Native Ad Adapter](https://mirvio.ai/tools/social-to-native-ad-adapter)).

## Features

- **Zero runtime dependencies** — lightweight thin installer only.
- **Command:** `Mirvio: Connect Hosted MCP Server` (`mirvio.connectMcp`).
- Supports direct Bearer token entry via masked password prompt OR secure `${input:mirvio-token}` (VS Code) / `${env:MIRVIO_MCP_TOKEN}` (Cursor) placeholder mode.
- **Safe JSON merge with confirmation:** Updates only the `mirvio` entry in `.vscode/mcp.json` and/or `~/.cursor/mcp.json`, strictly preserving all unrelated servers and failing closed if existing JSON is invalid.
- Quick links to [Mirvio Hosted MCP Docs (`v1.2.0`)](https://mirvio.ai/mcp), [Mirvio Downloader Chrome Extension (`v1.7.0`)](https://chromewebstore.google.com/detail/mirvio-downloader/dehkebdjcfhiflbbefoffldchgkfinne), [12-Network Ad Specs (`/specs`)](https://mirvio.ai/specs), [Live `/ad-specs.json`](https://mirvio.ai/ad-specs.json), [59 Free Browser Tools](https://mirvio.ai/tools), [Switch Playbooks (`/switch`)](https://mirvio.ai/switch), and [Mirvio Account Token Settings](https://mirvio.ai/account).

## Publisher

Media Atlas — `contact@mediaatl.as`
