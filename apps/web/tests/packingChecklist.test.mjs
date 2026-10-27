import test from 'node:test';
import assert from 'node:assert/strict';
import { createPackingChecklist } from '../src/utils/packingChecklist.ts';

test('legacy trips start unpacked and independent trips do not share checklist state', () => {
  const first = createPackingChecklist();
  first[0].done = true;
  const second = createPackingChecklist();
  assert.ok(second.every(item => !item.done));
  assert.equal(new Set(second.map(item => item.id)).size, second.length);
  const restored = JSON.parse(JSON.stringify({ packingChecklist: first }));
  assert.equal(restored.packingChecklist[0].done, true);
});
