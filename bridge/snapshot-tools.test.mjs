import { test } from 'node:test';
import assert from 'node:assert/strict';

import { PROFILES, completeSnapshot, toolsFromReference } from './snapshot-tools.mjs';

// An excerpt of https://scalebrowser.net/docs/agents/tools.md, kept verbatim.
const REFERENCE = `
All 4 of them. Which ones your daemon actually serves is decided by its configuration.

## \`core\`
The default set, on its own.

| Tool                   | What it does                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------ |
| \`lease_profile\`        | Reserve a free profile, start its browser, bind a tab, and return the handle.        |
| \`open_page\`            | Navigate to a public http or https address, and get the full page map back.          |

## \`workflows\`
| Tool               | What it does                                                    |
| ------------------ | --------------------------------------------------------------- |
| \`record_workflow\`  | Bracket a stretch of ordinary work so it can be replayed later.

## \`credentials\`
| Tool               | What it does                                                             |
| ------------------ | ------------------------------------------------------------------------ |
| \`read_inbox\`       | The profile's confirmation codes, by mail or by text.                    |

## The destructive ones
| Tool               | Profile       |
| ------------------ | ------------- |
| \`click\`            | \`core\`        |
`;

test('the snapshot takes the tools of the named profiles, in document order', () => {
  assert.deepEqual(toolsFromReference(REFERENCE, ['core', 'credentials']), [
    { name: 'lease_profile', description: 'Reserve a free profile, start its browser, bind a tab, and return the handle.' },
    { name: 'open_page', description: 'Navigate to a public http or https address, and get the full page map back.' },
    { name: 'read_inbox', description: "The profile's confirmation codes, by mail or by text." },
  ]);
});

// Until 2026-12 the script knew four profiles while the reference had five, and the
// ten tools of the fifth were missing from the list without anything saying so.
test('a profile the script does not know stops the snapshot', () => {
  assert.throws(
    () => completeSnapshot(REFERENCE, ['core', 'credentials']),
    /3 of the 4 tools/,
  );
  assert.equal(completeSnapshot(REFERENCE, PROFILES).length, 4);
});

test('a reference that no longer says how many tools there are stops the snapshot', () => {
  assert.throws(() => completeSnapshot(REFERENCE.replace('All 4 of them', 'All of them'), PROFILES), /how many tools/);
});
