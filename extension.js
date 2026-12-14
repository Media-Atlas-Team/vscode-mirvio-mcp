'use strict';

const os = require('node:os');
const path = require('node:path');
const vscode = require('vscode');
const {
  MIRVIO_ACCOUNT_URL,
  MIRVIO_DOCS_URL,
  MIRVIO_MCP_URL,
  safelyWriteMergedConfig,
} = require('./mcpConfig');

function getWorkspaceMcpPath() {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders || folders.length === 0) {
    return null;
  }
  return path.join(folders[0].uri.fsPath, '.vscode', 'mcp.json');
}

function getCursorMcpPath() {
  return path.join(os.homedir(), '.cursor', 'mcp.json');
}

async function connectMcpCommand() {
  const workspacePath = getWorkspaceMcpPath();
  const cursorPath = getCursorMcpPath();

  const targetOptions = [];
  if (workspacePath) {
    targetOptions.push({
      label: 'VS Code Workspace (.vscode/mcp.json)',
      description: workspacePath,
      targets: [{ kind: 'vscode', filePath: workspacePath }],
    });
  }
  targetOptions.push({
    label: 'Cursor Global Config (~/.cursor/mcp.json)',
    description: cursorPath,
    targets: [{ kind: 'cursor', filePath: cursorPath }],
  });
  if (workspacePath) {
    targetOptions.push({
      label: 'Both VS Code Workspace & Cursor',
      description: '.vscode/mcp.json + ~/.cursor/mcp.json',
      targets: [
        { kind: 'vscode', filePath: workspacePath },
        { kind: 'cursor', filePath: cursorPath },
      ],
    });
  }

  const picked = await vscode.window.showQuickPick(targetOptions, {
    title: 'Mirvio: Connect Hosted MCP Server',
    placeHolder: 'Choose which MCP config file(s) to update safely',
  });
  if (!picked) {
    return;
  }

  const token = await vscode.window.showInputBox({
    title: 'Mirvio Personal MCP Bearer Token',
    prompt:
      'Paste your MIRVIO_MCP_TOKEN from https://mirvio.ai/account, or leave blank to wire a secure prompt/env placeholder.',
    placeHolder: 'Leave empty to use ${input:mirvio-token} / ${env:MIRVIO_MCP_TOKEN}',
    password: true,
    ignoreFocusOut: true,
  });
  if (token === undefined) {
    return;
  }

  const authLabel = token.trim()
    ? 'Bearer token written directly'
    : 'Secure prompt / MIRVIO_MCP_TOKEN env reference';
  const fileList = picked.targets.map((t) => t.filePath).join('\n');
  const confirm = await vscode.window.showInformationMessage(
    `Add or update the "mirvio" server (${MIRVIO_MCP_URL}, ${authLabel}) in:\n\n${fileList}\n\nAll unrelated MCP servers will be preserved.`,
    { modal: true },
    'Confirm & Write',
  );
  if (confirm !== 'Confirm & Write') {
    return;
  }

  try {
    for (const target of picked.targets) {
      safelyWriteMergedConfig(target.filePath, target.kind, token);
    }
  } catch (err) {
    vscode.window.showErrorMessage(`Mirvio MCP setup failed: ${err.message}`);
    return;
  }

  const action = await vscode.window.showInformationMessage(
    `Mirvio hosted MCP server connected (${authLabel}).`,
    'Open MCP Docs',
    'Create / Manage Token',
  );
  if (action === 'Open MCP Docs') {
    await vscode.env.openExternal(vscode.Uri.parse(MIRVIO_DOCS_URL));
  } else if (action === 'Create / Manage Token') {
    await vscode.env.openExternal(vscode.Uri.parse(MIRVIO_ACCOUNT_URL));
  }
}

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand('mirvio.connectMcp', connectMcpCommand),
    vscode.commands.registerCommand('mirvio.openDocs', () =>
      vscode.env.openExternal(vscode.Uri.parse(MIRVIO_DOCS_URL)),
    ),
    vscode.commands.registerCommand('mirvio.openAccount', () =>
      vscode.env.openExternal(vscode.Uri.parse(MIRVIO_ACCOUNT_URL)),
    ),
  );
}

function deactivate() {}

module.exports = {
  activate,
  deactivate,
};
