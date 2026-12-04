import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const principlesDirectory = path.join(repositoryRoot, 'skills', 'principles');
const setupScript = path.join(repositoryRoot, 'skills', 'setup-lean-coding-agent', 'scripts', 'setup-lean-coding-agent.mjs');

// Resolves an index entry to its leaf skill with poteto-mode's rule: the title in kebab case,
// hyphens kept and other punctuation dropped, unless the entry gives its name.
function leafNames(indexText) {
  return [...indexText.matchAll(/^- \*\*(.+?)\.?\*\*(?: \(\*\*(principle-[a-z-]+)\*\*\))?/gm)].map(([, title, explicitName]) =>
    explicitName ?? `principle-${title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-')}`,
  );
}

async function pstackSkillsInstalledBySetup() {
  const source = await fs.readFile(setupScript, 'utf8');
  const group = source.match(/source: 'https:\/\/github\.com\/backnotprop\/pstack',\s*skills: \[([^\]]*)\]/);
  assert.ok(group, 'setup has a pstack skill group');
  return [...group[1].matchAll(/'([^']+)'/g)].map(([, name]) => name);
}

test('principles is a model-invocable skill', async () => {
  const contents = await fs.readFile(path.join(principlesDirectory, 'SKILL.md'), 'utf8');
  assert.match(contents, /^name: principles$/m);
  assert.doesNotMatch(contents, /^disable-model-invocation:/m);
  assert.doesNotMatch(await fs.readFile(path.join(principlesDirectory, 'agents', 'openai.yaml'), 'utf8'), /allow_implicit_invocation/);
});

test('every principle the index lists is a pstack leaf that setup installs, and vice versa', async () => {
  const listed = leafNames(await fs.readFile(path.join(principlesDirectory, 'SKILL.md'), 'utf8'));
  assert.equal(listed.length, 13);
  assert.equal(new Set(listed).size, listed.length, 'no principle is listed twice');

  const installedLeaves = (await pstackSkillsInstalledBySetup()).filter((name) => name.startsWith('principle-'));
  assert.deepEqual([...listed].sort(), [...installedLeaves].sort());
});
