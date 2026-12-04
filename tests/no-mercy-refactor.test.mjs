import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const skillsDirectory = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'skills');

// The smell bullets are the list items that pair a smell, defined in parentheses, with its fix after a colon.
async function smellBullets(skillName) {
  const contents = await fs.readFile(path.join(skillsDirectory, skillName, 'SKILL.md'), 'utf8');
  return contents.split(/\r?\n/).filter((line) => /^- [A-Z][^(]* \(.+\): .+/.test(line));
}

test('no-mercy-refactor and no-mercy-review share the same smell catalog', async () => {
  const review = await smellBullets('no-mercy-review');
  assert.equal(review.length, 12);
  assert.deepEqual(await smellBullets('no-mercy-refactor'), review);
});
