'use strict';

const fs = require('node:fs');
const path = require('node:path');

const MIRVIO_MCP_URL = 'https://mirvio.ai/api/mcp';
const MIRVIO_DOCS_URL = 'https://mirvio.ai/mcp';
const MIRVIO_ACCOUNT_URL = 'https://mirvio.ai/account';
const SERVER_KEY = 'mirvio';
const VSCODE_INPUT_ID = 'mirvio-token';

function parseExistingJsonObject(existingText, filePath) {
  if (existingText === null || existingText === undefined || existingText.trim() === '') {
    return {};
  }
  let parsed;
  try {
    parsed = JSON.parse(existingText);
  } catch (err) {
    throw new Error(
      `Refusing to overwrite invalid JSON in ${filePath}: ${err.message}. Fix the JSON syntax manually first.`,
    );
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(
      `Refusing to overwrite ${filePath}: top-level JSON value must be an object.`,
    );
  }
  return parsed;
}

function mergeVsCodeMcpConfig(existingText, { token = '', filePath = '.vscode/mcp.json' } = {}) {
  const root = parseExistingJsonObject(existingText, filePath);
  if (
    root.servers !== undefined &&
    (root.servers === null || typeof root.servers !== 'object' || Array.isArray(root.servers))
  ) {
    throw new Error(`Refusing to overwrite ${filePath}: "servers" must be a JSON object.`);
  }
  if (root.inputs !== undefined && !Array.isArray(root.inputs)) {
    throw new Error(`Refusing to overwrite ${filePath}: "inputs" must be a JSON array.`);
  }

  const cleanToken = typeof token === 'string' ? token.trim() : '';
  const authHeader = cleanToken ? `Bearer ${cleanToken}` : `Bearer \${input:${VSCODE_INPUT_ID}}`;

  const merged = { ...root };
  if (!cleanToken) {
    const existingInputs = Array.isArray(root.inputs) ? [...root.inputs] : [];
    const hasMirvioInput = existingInputs.some(
      (item) => item && typeof item === 'object' && item.id === VSCODE_INPUT_ID,
    );
    if (!hasMirvioInput) {
      existingInputs.push({
        type: 'promptString',
        id: VSCODE_INPUT_ID,
        description: 'Mirvio MCP Bearer Token (https://mirvio.ai/account)',
        password: true,
      });
    }
    merged.inputs = existingInputs;
  }

  merged.servers = {
    ...(root.servers || {}),
    [SERVER_KEY]: {
      type: 'http',
      url: MIRVIO_MCP_URL,
      headers: {
        Authorization: authHeader,
      },
    },
  };

  return `${JSON.stringify(merged, null, 2)}\n`;
}

function mergeCursorMcpConfig(existingText, { token = '', filePath = '~/.cursor/mcp.json' } = {}) {
  const root = parseExistingJsonObject(existingText, filePath);
  if (
    root.mcpServers !== undefined &&
    (root.mcpServers === null || typeof root.mcpServers !== 'object' || Array.isArray(root.mcpServers))
  ) {
    throw new Error(`Refusing to overwrite ${filePath}: "mcpServers" must be a JSON object.`);
  }

  const cleanToken = typeof token === 'string' ? token.trim() : '';
  const authHeader = cleanToken ? `Bearer ${cleanToken}` : 'Bearer ${env:MIRVIO_MCP_TOKEN}';

  const merged = {
    ...root,
    mcpServers: {
      ...(root.mcpServers || {}),
      [SERVER_KEY]: {
        url: MIRVIO_MCP_URL,
        headers: {
          Authorization: authHeader,
        },
      },
    },
  };
  return `${JSON.stringify(merged, null, 2)}\n`;
}

function safelyWriteMergedConfig(filePath, targetKind, token) {
  const existingText = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : null;
  const nextContent =
    targetKind === 'cursor'
      ? mergeCursorMcpConfig(existingText, { token, filePath })
      : mergeVsCodeMcpConfig(existingText, { token, filePath });

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, nextContent, 'utf8');
  return nextContent;
}

module.exports = {
  MIRVIO_ACCOUNT_URL,
  MIRVIO_DOCS_URL,
  MIRVIO_MCP_URL,
  SERVER_KEY,
  VSCODE_INPUT_ID,
  mergeCursorMcpConfig,
  mergeVsCodeMcpConfig,
  safelyWriteMergedConfig,
};
