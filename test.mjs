import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pkg = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const {
  MIRVIO_MCP_URL,
  mergeCursorMcpConfig,
  mergeVsCodeMcpConfig,
  safelyWriteMergedConfig,
} = require('./mcpConfig.js');

test('package.json uses Media Atlas publisher, zero dependencies, and required commands', () => {
  assert.equal(pkg.publisher, 'media-atlas');
  assert.equal(pkg.name, 'mirvio-mcp');
  assert.equal(pkg.author.name, 'Media Atlas');
  assert.equal(pkg.author.email, 'contact@mediaatl.as');
  assert.deepEqual(pkg.dependencies, {});
  assert.ok(pkg.contributes.commands.some((c) => c.command === 'mirvio.connectMcp'));
  assert.ok(fs.existsSync(new URL('./media/icon.png', import.meta.url)));
});

test('mergeVsCodeMcpConfig preserves unrelated servers and writes Authorization Bearer token', () => {
  const existing = JSON.stringify({
    servers: {
      swipeharbor: { type: 'http', url: 'https://swipeharbor.com/mcp' },
    },
  });

  const merged = JSON.parse(mergeVsCodeMcpConfig(existing, { token: 'mv_tok_123' }));
  assert.equal(merged.servers.swipeharbor.url, 'https://swipeharbor.com/mcp');
  assert.deepEqual(merged.servers.mirvio, {
    type: 'http',
    url: MIRVIO_MCP_URL,
    headers: { Authorization: 'Bearer mv_tok_123' },
  });
});

test('mergeVsCodeMcpConfig uses promptString input placeholder when token left blank without duplicating inputs', () => {
  const first = mergeVsCodeMcpConfig(
    JSON.stringify({ inputs: [{ id: 'other', type: 'promptString', description: 'Other' }] }),
    { token: '' },
  );
  const second = mergeVsCodeMcpConfig(first, { token: '' });
  const parsed = JSON.parse(second);
  assert.equal(parsed.inputs.length, 2);
  assert.equal(parsed.servers.mirvio.headers.Authorization, 'Bearer ${input:mirvio-token}');
});

test('mergeCursorMcpConfig preserves unrelated mcpServers and supports env placeholder mode', () => {
  const existing = JSON.stringify({
    mcpServers: {
      other: { url: 'https://example.com/mcp' },
    },
  });

  const withEnv = JSON.parse(mergeCursorMcpConfig(existing, { token: '' }));
  assert.equal(withEnv.mcpServers.other.url, 'https://example.com/mcp');
  assert.deepEqual(withEnv.mcpServers.mirvio, {
    url: MIRVIO_MCP_URL,
    headers: { Authorization: 'Bearer ${env:MIRVIO_MCP_TOKEN}' },
  });

  const withDirect = JSON.parse(mergeCursorMcpConfig(existing, { token: 'mv_direct' }));
  assert.equal(withDirect.mcpServers.mirvio.headers.Authorization, 'Bearer mv_direct');
});

test('fails closed and refuses to overwrite corrupt JSON config files', () => {
  assert.throws(
    () => mergeVsCodeMcpConfig('{ invalid json', { token: 'mv_1' }),
    /Refusing to overwrite invalid JSON/,
  );
  assert.throws(
    () => mergeCursorMcpConfig('{"mcpServers": []}', { token: 'mv_1' }),
    /"mcpServers" must be a JSON object/,
  );
});

test('safelyWriteMergedConfig writes merged Cursor config to disk preserving existing servers', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mv-mcp-test-'));
  try {
    const target = path.join(tmpDir, '.cursor', 'mcp.json');
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(
      target,
      JSON.stringify({ mcpServers: { swipeharbor: { url: 'https://swipeharbor.com/mcp' } } }),
      'utf8',
    );
    safelyWriteMergedConfig(target, 'cursor', 'mv_disk_tok');
    const finalObj = JSON.parse(fs.readFileSync(target, 'utf8'));
    assert.equal(finalObj.mcpServers.swipeharbor.url, 'https://swipeharbor.com/mcp');
    assert.equal(finalObj.mcpServers.mirvio.headers.Authorization, 'Bearer mv_disk_tok');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
