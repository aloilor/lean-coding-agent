import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const runFile = promisify(execFile);
const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scriptPath = path.join(repositoryRoot, 'scripts', 'sync-upstream-forks.mjs');

async function tempDirectory(t, prefix) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  return directory;
}

async function writeFiles(root, files) {
  for (const [file, content] of Object.entries(files)) {
    const target = path.join(root, file);
    if (content === null) {
      await fs.rm(target, { force: true });
      continue;
    }
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, content);
  }
}

// Builds an upstream git repository with one commit per entry and returns each commit's hash.
async function upstreamRepository(t, commits) {
  const directory = await tempDirectory(t, 'upstream-forks-upstream-');
  const git = (...args) => runFile('git', args, { cwd: directory });
  await git('init', '--quiet', '--initial-branch=main');
  await git('config', 'user.name', 'Test');
  await git('config', 'user.email', 'test@example.com');
  await git('config', 'core.autocrlf', 'false');
  const hashes = [];
  for (const [index, files] of commits.entries()) {
    await writeFiles(directory, files);
    await git('add', '--all');
    await git('commit', '--quiet', '--allow-empty', '-m', `commit ${index}`);
    hashes.push((await git('rev-parse', 'HEAD')).stdout.trim());
  }
  return { url: directory, hashes };
}

async function projectWith(t, forks, files) {
  const root = await tempDirectory(t, 'upstream-forks-project-');
  await writeFiles(root, { ...files, 'scripts/upstream-forks.json': `${JSON.stringify({ forks }, null, 2)}\n` });
  const read = (file) => fs.readFile(path.join(root, file), 'utf8');
  const manifest = async () => JSON.parse(await read('scripts/upstream-forks.json'));
  return { root, read, manifest };
}

async function sync(root, ...flags) {
  try {
    const { stdout } = await runFile(process.execPath, [scriptPath, '--root', root, ...flags]);
    return { code: 0, stdout };
  } catch (error) {
    if (typeof error.code !== 'number') throw error;
    return { code: error.code, stdout: error.stdout, stderr: error.stderr };
  }
}

function filesFork(upstream, base, overrides = {}) {
  return {
    name: 'demo-fork',
    kind: 'files',
    upstream,
    upstreamPath: 'skills/demo',
    localPath: 'skills/demo-fork',
    base,
    files: ['SKILL.md'],
    ...overrides,
  };
}

const baseSkill = 'name: demo\nline one\nline two\nline three\n';
const forkedSkill = 'name: demo-fork\nline one\nline two\nline three\n';

test('a clean upstream change merges into the fork, keeps our edits and line endings, and advances the base', async (t) => {
  const upstream = await upstreamRepository(t, [
    { 'skills/demo/SKILL.md': baseSkill },
    { 'skills/demo/SKILL.md': 'name: demo\nline one\nline two\nline three, revised\n' },
  ]);
  const project = await projectWith(t, [filesFork(upstream.url, upstream.hashes[0])], {
    'skills/demo-fork/SKILL.md': forkedSkill.replaceAll('\n', '\r\n'),
  });

  const result = await sync(project.root);

  assert.equal(result.code, 0, result.stdout);
  assert.equal(
    await project.read('skills/demo-fork/SKILL.md'),
    'name: demo-fork\r\nline one\r\nline two\r\nline three, revised\r\n',
  );
  assert.equal((await project.manifest()).forks[0].base, upstream.hashes[1]);
  assert.match(result.stdout, /demo-fork: merged/);
  const [oldBase, newBase] = upstream.hashes.map((hash) => hash.slice(0, 7));
  assert.ok(result.stdout.includes(`\`${oldBase}\`..\`${newBase}\``), result.stdout);
});

test('a conflicting upstream change leaves the fork untouched, reports the lines, and keeps the base', async (t) => {
  const upstream = await upstreamRepository(t, [
    { 'skills/demo/SKILL.md': baseSkill },
    { 'skills/demo/SKILL.md': 'name: demo-renamed\nline one\nline two\nline three\n' },
  ]);
  const project = await projectWith(t, [filesFork(upstream.url, upstream.hashes[0])], {
    'skills/demo-fork/SKILL.md': forkedSkill,
  });

  const result = await sync(project.root);

  assert.equal(result.code, 1, result.stdout);
  assert.equal(await project.read('skills/demo-fork/SKILL.md'), forkedSkill);
  assert.equal((await project.manifest()).forks[0].base, upstream.hashes[0]);
  assert.match(result.stdout, /demo-fork: conflict/);
  assert.match(result.stdout, /`SKILL\.md`: conflict at line 1/);
  assert.match(result.stdout, /name: demo-fork/);
  assert.match(result.stdout, /name: demo-renamed/);
});

test('a fork whose tracked files did not change upstream is current and nothing is written', async (t) => {
  const upstream = await upstreamRepository(t, [
    { 'skills/demo/SKILL.md': baseSkill },
    { 'README.md': 'unrelated upstream change\n' },
  ]);
  const project = await projectWith(t, [filesFork(upstream.url, upstream.hashes[0])], {
    'skills/demo-fork/SKILL.md': forkedSkill,
  });
  const manifestBefore = await project.read('scripts/upstream-forks.json');

  const result = await sync(project.root);

  assert.equal(result.code, 0, result.stdout);
  assert.equal(await project.read('scripts/upstream-forks.json'), manifestBefore);
  assert.equal(await project.read('skills/demo-fork/SKILL.md'), forkedSkill);
  assert.match(result.stdout, /All 1 forks are current/);
});

test('upstream files added to or deleted from the skill folder are reported but never copied or deleted', async (t) => {
  const upstream = await upstreamRepository(t, [
    { 'skills/demo/SKILL.md': baseSkill, 'skills/demo/OLD.md': 'old\n' },
    { 'skills/demo/OLD.md': null, 'skills/demo/NEW.md': 'new\n' },
  ]);
  const project = await projectWith(t, [filesFork(upstream.url, upstream.hashes[0])], {
    'skills/demo-fork/SKILL.md': forkedSkill,
    'skills/demo-fork/OLD.md': 'old\n',
  });

  const result = await sync(project.root);

  assert.match(result.stdout, /`NEW\.md` was added upstream/);
  assert.match(result.stdout, /`OLD\.md` was deleted upstream/);
  assert.equal(await project.read('skills/demo-fork/OLD.md'), 'old\n');
  await assert.rejects(fs.access(path.join(project.root, 'skills/demo-fork/NEW.md')), { code: 'ENOENT' });
});

test('a tracked file deleted upstream is a decision and keeps the base', async (t) => {
  const upstream = await upstreamRepository(t, [
    { 'skills/demo/SKILL.md': baseSkill },
    { 'skills/demo/SKILL.md': null, 'skills/demo/other.md': 'x\n' },
  ]);
  const project = await projectWith(t, [filesFork(upstream.url, upstream.hashes[0])], {
    'skills/demo-fork/SKILL.md': forkedSkill,
  });

  const result = await sync(project.root);

  assert.equal(result.code, 1, result.stdout);
  assert.match(result.stdout, /demo-fork: decision/);
  assert.match(result.stdout, /tracked file `SKILL\.md` was deleted upstream/);
  assert.equal(await project.read('skills/demo-fork/SKILL.md'), forkedSkill);
  assert.equal((await project.manifest()).forks[0].base, upstream.hashes[0]);
});

function potetoMode({ bundled = 'Bundled skills live at `../<name>/SKILL.md` from this file, so put this path in prompts.', lead = 'Read the leaf skill in full for any principle you apply.', core, verification }) {
  return [
    '# Poteto mode',
    '',
    bundled,
    '',
    '## Non-negotiables',
    '',
    '- Something we never copy.',
    '',
    '## Principles',
    '',
    lead,
    '',
    '**Core**',
    '',
    ...core,
    '',
    '**Verification**',
    '',
    ...verification,
    '',
    '## Autonomy',
    '',
    'Never copied.',
    '',
  ].join('\n');
}

const keptCore = '- **Laziness Protocol.** Bias to deletion.';
const skippedCore = '- **Experience First.** Choose user delight.';
const keptVerification = '- **Prove It Works.** Verify against the real artifact.';

function localPrinciples({ lead = 'Read the leaf skill in full for any principle you apply.', core = [keptCore], verification = [keptVerification] } = {}) {
  return [
    '---',
    'name: principles',
    '---',
    '',
    '# Principles',
    '',
    'Bundled skills live at `../<name>/SKILL.md` from this file.',
    '',
    'Our own sentence that upstream never had.',
    '',
    lead,
    '',
    '**Core**',
    '',
    ...core,
    '',
    '**Verification**',
    '',
    ...verification,
    '',
  ].join('\n');
}

function principlesFork(upstream, base) {
  return {
    name: 'principles',
    kind: 'principles-section',
    upstream,
    upstreamFile: 'skills/poteto-mode/SKILL.md',
    localFile: 'skills/principles/SKILL.md',
    base,
  };
}

test('principles: rewording of kept entries and of the lead line is applied, skipped entries are ignored', async (t) => {
  const upstream = await upstreamRepository(t, [
    { 'skills/poteto-mode/SKILL.md': potetoMode({ core: [keptCore, skippedCore], verification: [keptVerification] }) },
    {
      'skills/poteto-mode/SKILL.md': potetoMode({
        lead: 'Read the leaf skill in full, every time, for any principle you apply.',
        core: [keptCore, '- **Experience First.** Choose user delight, always.'],
        verification: ['- **Prove It Works.** Verify against the real artifact, not a proxy.'],
      }),
    },
  ]);
  const project = await projectWith(t, [principlesFork(upstream.url, upstream.hashes[0])], {
    'skills/principles/SKILL.md': localPrinciples(),
  });

  const result = await sync(project.root);

  assert.equal(result.code, 0, result.stdout);
  assert.equal(
    await project.read('skills/principles/SKILL.md'),
    localPrinciples({
      lead: 'Read the leaf skill in full, every time, for any principle you apply.',
      verification: ['- **Prove It Works.** Verify against the real artifact, not a proxy.'],
    }),
  );
  assert.equal((await project.manifest()).forks[0].base, upstream.hashes[1]);
  assert.doesNotMatch(result.stdout, /Experience First/);
});

test('principles: added, removed, moved principles and a changed bundled line are decisions, not applied', async (t) => {
  const upstream = await upstreamRepository(t, [
    { 'skills/poteto-mode/SKILL.md': potetoMode({ core: [keptCore, skippedCore], verification: [keptVerification] }) },
    {
      'skills/poteto-mode/SKILL.md': potetoMode({
        bundled: 'Bundled skills live somewhere new.',
        core: [skippedCore, '- **Delete Dead Flags.** Remove flags nobody reads.', keptVerification],
        verification: [],
      }),
    },
  ]);
  const original = localPrinciples();
  const project = await projectWith(t, [principlesFork(upstream.url, upstream.hashes[0])], {
    'skills/principles/SKILL.md': original,
  });

  const result = await sync(project.root);

  assert.equal(result.code, 1, result.stdout);
  assert.match(result.stdout, /principles: decision/);
  assert.match(result.stdout, /new upstream principle "Delete Dead Flags"/);
  assert.match(result.stdout, /kept principle "Laziness Protocol" was removed or renamed upstream/);
  assert.match(result.stdout, /kept principle "Prove It Works" moved from "Verification" to "Core"/);
  assert.match(result.stdout, /"Bundled skills live at" line changed upstream/);
  assert.equal(await project.read('skills/principles/SKILL.md'), original);
  assert.equal((await project.manifest()).forks[0].base, upstream.hashes[0]);
});

test('--check writes nothing and exits 1 when upstream moved, 0 when current, 2 on error', async (t) => {
  const upstream = await upstreamRepository(t, [
    { 'skills/demo/SKILL.md': baseSkill },
    { 'skills/demo/SKILL.md': 'name: demo\nline one\nline two\nline three, revised\n' },
  ]);
  const moved = await projectWith(t, [filesFork(upstream.url, upstream.hashes[0])], {
    'skills/demo-fork/SKILL.md': forkedSkill,
  });
  const manifestBefore = await moved.read('scripts/upstream-forks.json');

  const movedResult = await sync(moved.root, '--check');
  assert.equal(movedResult.code, 1, movedResult.stdout);
  assert.match(movedResult.stdout, /demo-fork: merged/);
  assert.equal(await moved.read('skills/demo-fork/SKILL.md'), forkedSkill);
  assert.equal(await moved.read('scripts/upstream-forks.json'), manifestBefore);

  const current = await projectWith(t, [filesFork(upstream.url, upstream.hashes[1])], {
    'skills/demo-fork/SKILL.md': forkedSkill,
  });
  assert.equal((await sync(current.root, '--check')).code, 0);

  const empty = await tempDirectory(t, 'upstream-forks-empty-');
  assert.equal((await sync(empty, '--check')).code, 2);
});

test('the sync-upstream-forks skill is repo-only, identical in both harness folders, and unknown to setup', async () => {
  const claudeCopy = await fs.readFile(path.join(repositoryRoot, '.claude/skills/sync-upstream-forks/SKILL.md'), 'utf8');
  const agentsCopy = await fs.readFile(path.join(repositoryRoot, '.agents/skills/sync-upstream-forks/SKILL.md'), 'utf8');
  assert.equal(claudeCopy.replaceAll('\r\n', '\n'), agentsCopy.replaceAll('\r\n', '\n'));
  const frontmatter = claudeCopy.replaceAll('\r\n', '\n').split('---\n')[1];
  assert.match(frontmatter, /^name: sync-upstream-forks$/m);
  assert.match(frontmatter, /^disable-model-invocation: true$/m);
  assert.match(frontmatter, /^metadata:\n {2}internal: true$/m);

  const codexPolicy = await fs.readFile(path.join(repositoryRoot, '.agents/skills/sync-upstream-forks/agents/openai.yaml'), 'utf8');
  assert.match(codexPolicy, /allow_implicit_invocation: false/);

  for (const file of ['skills/setup-lean-coding-agent/scripts/setup-lean-coding-agent.mjs', 'skills/setup-lean-coding-agent/SKILL.md']) {
    assert.doesNotMatch(await fs.readFile(path.join(repositoryRoot, file), 'utf8'), /sync-upstream-forks/);
  }
});
