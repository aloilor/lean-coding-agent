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

async function markdownFiles(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true, recursive: true });
  return entries.filter((entry) => entry.isFile() && entry.name.endsWith('.md')).map((entry) => path.join(entry.parentPath, entry.name));
}

test('every principle leaf the skills, workflow docs, and AGENTS.md name is one setup installs', async () => {
  const installed = new Set(await pstackSkillsInstalledBySetup());
  const files = [
    ...(await markdownFiles(path.join(repositoryRoot, 'skills'))),
    ...(await markdownFiles(path.join(repositoryRoot, 'docs', 'workflows'))),
    path.join(repositoryRoot, 'AGENTS.md'),
  ];

  const missing = [];
  for (const file of files) {
    for (const [name] of (await fs.readFile(file, 'utf8')).matchAll(/(?<![<\w-])principle-[a-z0-9]+(?:-[a-z0-9]+)*/g)) {
      if (!installed.has(name)) missing.push(`${path.relative(repositoryRoot, file)}: ${name}`);
    }
  }
  assert.deepEqual(missing, []);
});
