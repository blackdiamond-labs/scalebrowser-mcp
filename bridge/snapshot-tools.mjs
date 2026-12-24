#!/usr/bin/env node
// Refreshes bridge/tools.json, the tool list the bridge serves while the app is
// not running, from the public tool reference, and the same list in the MCPB
// manifest. The desktop app serves all five profiles, so the snapshot shows what
// a customer's agent can get.
//
//   node bridge/snapshot-tools.mjs          rewrite bridge/tools.json and manifest.json
//   node bridge/snapshot-tools.mjs --check  exit 1 when either is out of date
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const REFERENCE_URL = 'https://scalebrowser.net/docs/agents/tools.md';
export const PROFILES = ['core', 'extended', 'management', 'workflows', 'credentials'];
const TARGET = new URL('./tools.json', import.meta.url);
const MANIFEST = new URL('../manifest.json', import.meta.url);

// The reference states its own total; a tool the script did not pick up is a missing profile.
export function completeSnapshot(markdown, profiles) {
  const total = Number(markdown.match(/^All (\d+) of them\./m)?.[1]);
  if (!total) throw new Error('The public tool reference no longer says how many tools there are.');
  const tools = toolsFromReference(markdown, profiles);
  if (tools.length !== total) {
    throw new Error(`Found ${tools.length} of the ${total} tools in the public reference. Is a profile missing from PROFILES?`);
  }
  return tools;
}

export function toolsFromReference(markdown, profiles) {
  const tools = [];
  let current = null;
  for (const line of markdown.split('\n')) {
    const heading = line.match(/^## `([a-z]+)`\s*$/);
    if (heading) {
      current = heading[1];
      continue;
    }
    if (line.startsWith('## ')) {
      current = null;
      continue;
    }
    const row = line.match(/^\|\s*`([a-z_.]+)`\s*\|\s*(.+?)\s*\|?\s*$/);
    if (row && profiles.includes(current)) tools.push({ name: row[1], description: row[2] });
  }
  return tools;
}

async function main() {
  const response = await fetch(REFERENCE_URL, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`${REFERENCE_URL} answered HTTP ${response.status}`);
  const tools = completeSnapshot(await response.text(), PROFILES);
  const snapshot = `${JSON.stringify(tools, null, 2)}\n`;
  const manifest = JSON.parse(await readFile(MANIFEST, 'utf8'));
  const manifestText = `${JSON.stringify({ ...manifest, tools }, null, 2)}\n`;
  if (process.argv.includes('--check')) {
    const current = await readFile(TARGET, 'utf8').catch(() => '');
    const currentManifest = await readFile(MANIFEST, 'utf8');
    if (current !== snapshot || currentManifest !== manifestText) {
      console.error('bridge/tools.json or manifest.json differs from the public tool reference. Run: node bridge/snapshot-tools.mjs');
      process.exit(1);
    }
    console.error('bridge/tools.json and manifest.json match the public tool reference.');
    return;
  }
  await writeFile(TARGET, snapshot);
  await writeFile(MANIFEST, manifestText);
  console.error(`bridge/tools.json and manifest.json: ${tools.length} tools`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
