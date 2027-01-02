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
const setupScript = path.join(repositoryRoot, 'skills', 'setup-lean-coding-agent', 'scripts', 'setup-lean-coding-agent.mjs');

async function setupFixture(t) {
  const sandbox = await fs.mkdtemp(path.join(os.tmpdir(), 'lean-coding-agent-setup-'));
  t.after(() => fs.rm(sandbox, { recursive: true, force: true }));
  const project = path.join(sandbox, 'project');
  const binDirectory = path.join(sandbox, 'bin');
  const commandLog = path.join(sandbox, 'commands.jsonl');
  await fs.mkdir(project);
  await fs.mkdir(binDirectory);

  const shimPath = path.join(binDirectory, 'command-shim.cjs');
  await fs.writeFile(shimPath, [
    "const fs = require('node:fs');",
    "fs.appendFileSync(process.env.SETUP_COMMAND_LOG, JSON.stringify({ command: process.argv[2], args: process.argv.slice(3), cwd: process.cwd() }) + '\\n');",
    'if (process.env.SETUP_FAIL_COMMAND === process.argv[2]) process.exit(7);',
    '',
  ].join('\n'));

  for (const command of ['npm', 'pnpm', 'npx']) {
    const executable = path.join(binDirectory, process.platform === 'win32' ? `${command}.cmd` : command);
    const wrapper = process.platform === 'win32'
      ? `@echo off\r\n"${process.execPath}" "${shimPath}" "${command}" %*\r\n`
      : `#!/bin/sh\nexec "${process.execPath}" "${shimPath}" "${command}" "$@"\n`;
    await fs.writeFile(executable, wrapper, { mode: 0o755 });
  }

  const env = { ...process.env, SETUP_COMMAND_LOG: commandLog };
  const pathKey = Object.keys(env).find((key) => key.toLowerCase() === 'path') ?? 'PATH';
  env[pathKey] = binDirectory;
  return { project, commandLog, env };
}

async function loggedCommands(commandLog) {
  return (await fs.readFile(commandLog, 'utf8')).trim().split('\n').map((line) => JSON.parse(line));
}

async function assertBaselinesMatchBundledReferences(project) {
  for (const filename of ['AGENTS.md', 'CLAUDE.md']) {
    const installed = await fs.readFile(path.join(project, filename), 'utf8');
    const bundled = await fs.readFile(
      path.join(repositoryRoot, 'skills', 'setup-lean-coding-agent', 'references', 'baseline', filename),
      'utf8',
    );
    assert.equal(installed, bundled, `${filename} matches the bundled baseline`);
    assert.doesNotMatch(installed, /Do Not Edit This Baseline File|Under no circumstances edit/);
  }
}

test('setup initializes project files and preserves project-owned content on rerun', async (t) => {
  const { project, commandLog, env } = await setupFixture(t);
  await fs.writeFile(path.join(project, 'AGENTS.override.md'), 'Private notes\n');
  await fs.writeFile(path.join(project, '.gitignore'), '# Existing rules\nnode_modules/\n');
  const overrideDirectory = path.join(project, '.agents', 'skill-overrides');
  await fs.mkdir(overrideDirectory, { recursive: true });
  await fs.writeFile(path.join(overrideDirectory, 'INDEX.md'), '# Skill Overrides\n\n- [custom](custom.md) - project rule.\n');

  const options = [
    setupScript,
    project,
    '--tools', 'both',
    '--bug-diagnostician-model', 'gpt-6-sol',
    '--implementer-model', 'gpt-6-astra',
    '--code-reviewer-model', 'gpt-6-sol',
    '--claude-code-reviewer-model', 'sonnet',
    '--explorer-model', 'gpt-6-sol',
    '--claude-explorer-model', 'sonnet',
    '--task-lead-model', 'gpt-6-astra',
    '--claude-task-lead-model', 'fable',
  ];
  await runFile(process.execPath, options, { env });

  await assertBaselinesMatchBundledReferences(project);
  await assert.rejects(fs.stat(path.join(project, '.agents', 'lessons')), { code: 'ENOENT' });

  for (const relativePath of [
    'AGENTS.md',
    'CLAUDE.md',
    'AGENTS.override.md',
    '.agents/skill-overrides/grilling.md',
    '.agents/skill-overrides/tdd.md',
    '.codex/config.toml',
    '.codex/agents/bug-diagnostician.toml',
    '.codex/agents/implementer.toml',
    '.codex/agents/code-reviewer.toml',
    '.codex/agents/explorer.toml',
    '.codex/agents/task-lead.toml',
    '.claude/agents/bug-diagnostician.md',
    '.claude/agents/implementer.md',
    '.claude/agents/code-reviewer.md',
    '.claude/agents/explorer.md',
    '.claude/agents/task-lead.md',
    '.claude/statusline.mjs',
    '.claude/settings.json',
    'docs/incidents/README.md',
  ]) {
    assert.ok((await fs.stat(path.join(project, relativePath))).isFile(), relativePath);
  }
  await assert.rejects(fs.access(path.join(project, '.agents', 'skills')), { code: 'ENOENT' });

  const reviewer = await fs.readFile(path.join(project, '.codex', 'agents', 'code-reviewer.toml'), 'utf8');
  const implementer = await fs.readFile(path.join(project, '.codex', 'agents', 'implementer.toml'), 'utf8');
  assert.match(reviewer, /^model = "gpt-6-sol"$/m);
  assert.match(reviewer, /^model_reasoning_effort = "medium"$/m);
  assert.match(implementer, /^model = "gpt-6-astra"$/m);
  assert.match(implementer, /^model_reasoning_effort = "low"$/m);
  const claudeReviewer = await fs.readFile(path.join(project, '.claude', 'agents', 'code-reviewer.md'), 'utf8');
  const claudeImplementer = await fs.readFile(path.join(project, '.claude', 'agents', 'implementer.md'), 'utf8');
  assert.match(claudeReviewer, /^model: sonnet$/m);
  assert.match(claudeImplementer, /^model: opus$/m);
  assert.match(claudeImplementer, /^effort: low$/m);
  const explorer = await fs.readFile(path.join(project, '.codex', 'agents', 'explorer.toml'), 'utf8');
  const claudeExplorer = await fs.readFile(path.join(project, '.claude', 'agents', 'explorer.md'), 'utf8');
  assert.match(explorer, /^model = "gpt-6-sol"$/m);
  assert.match(claudeExplorer, /^model: sonnet$/m);
  const taskLead = await fs.readFile(path.join(project, '.codex', 'agents', 'task-lead.toml'), 'utf8');
  const claudeTaskLead = await fs.readFile(path.join(project, '.claude', 'agents', 'task-lead.md'), 'utf8');
  assert.match(taskLead, /^model = "gpt-6-astra"$/m);
  assert.match(claudeTaskLead, /^model: fable$/m);
  assert.equal(
    await fs.readFile(path.join(project, '.codex', 'config.toml'), 'utf8'),
    await fs.readFile(path.join(repositoryRoot, 'skills', 'setup-lean-coding-agent', 'references', 'config.toml'), 'utf8'),
  );

  assert.equal(
    await fs.readFile(path.join(project, '.claude', 'statusline.mjs'), 'utf8'),
    await fs.readFile(path.join(repositoryRoot, 'skills', 'setup-lean-coding-agent', 'references', 'statusline.mjs'), 'utf8'),
  );
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(project, '.claude', 'settings.json'), 'utf8')), {
    modelSettings: {
      'claude-opus-5-5': { autoCompactWindow: 450000 },
      'claude-haiku-5-5': { autoCompactWindow: 250000 },
      'claude-sonnet-5-5': { autoCompactWindow: 350000 },
      'claude-opus-5-6': { autoCompactWindow: 450000 },
      'claude-sonnet-5-6': { autoCompactWindow: 350000 },
    },
    statusLine: { type: 'command', command: 'node "$CLAUDE_PROJECT_DIR/.claude/statusline.mjs"' },
    permissions: { deny: ['Artifact', 'PowerShell'] },
  });

  const firstCommands = await loggedCommands(commandLog);
  assert.deepEqual(firstCommands.map(({ command }) => command), ['npx', 'npx', 'npx', 'npx', 'npx']);
  assert.deepEqual(firstCommands.map(({ args }) => args), [
    ['skills', 'add', 'https://github.com/mattpocock/skills', '--skill', 'grilling', 'grill-me', 'handoff', 'tdd', '--agent', 'codex', 'claude-code', '--symlink', '-y'],
    ['skills', 'add', 'https://github.com/anthropics/claude-plugins-community', '--skill', 'eli5', '--agent', 'codex', 'claude-code', '--symlink', '-y'],
    ['skills', 'add', 'https://github.com/anthropics/skills', '--skill', 'skill-creator', '--agent', 'codex', 'claude-code', '--symlink', '-y'],
    ['skills', 'add', 'https://github.com/backnotprop/pstack', '--skill', 'bro', 'how', 'why', 'teach', 'principle-laziness-protocol', 'principle-redesign-from-first-principles', 'principle-attack-the-premise', 'principle-subtract-before-you-add', 'principle-minimize-reader-load', 'principle-make-operations-idempotent', 'principle-separate-before-serializing-shared-state', 'principle-prove-it-works', 'principle-fix-root-causes', 'principle-sequence-verifiable-units', 'principle-test-behavior-not-implementation', 'principle-guard-the-context-window', 'principle-encode-lessons-in-structure', '--agent', 'codex', 'claude-code', '--symlink', '-y'],
    ['skills', 'add', 'https://github.com/aloilor/lean-coding-agent', '--skill', 'plan', 'diagnose', 'implement', 'no-mercy-review', 'no-mercy-refactor', 'principles', 'unslop-fork', 'technical-writing-fork', 'split-into-tasks', 'work-through-tasks', 'lead-task', '--agent', 'codex', 'claude-code', '--symlink', '-y'],
  ]);
  assert.ok(firstCommands.every(({ cwd }) => cwd === project));

  await fs.writeFile(path.join(project, 'AGENTS.md'), 'Outdated managed baseline\n');
  await fs.writeFile(path.join(project, 'CLAUDE.md'), 'Outdated managed baseline\n');
  await fs.writeFile(path.join(project, '.codex', 'config.toml'), 'model = "project-choice"\n');
  await fs.writeFile(path.join(project, '.claude', 'statusline.mjs'), '// project choice\n');
  await fs.writeFile(path.join(project, '.claude', 'settings.json'), '{"statusLine":{"type":"command","command":"custom"},"modelSettings":{"claude-opus-5-5":{"autoCompactWindow":1}}}\n');
  await fs.writeFile(path.join(overrideDirectory, 'tdd.md'), 'Outdated managed override\n');
  await runFile(process.execPath, options, { env });
  await assert.rejects(fs.stat(path.join(project, 'docs', 'conventions')), { code: 'ENOENT' });

  await assertBaselinesMatchBundledReferences(project);
  assert.equal(await fs.readFile(path.join(project, 'AGENTS.override.md'), 'utf8'), 'Private notes\n');
  assert.equal(await fs.readFile(path.join(project, '.codex', 'config.toml'), 'utf8'), 'model = "project-choice"\n');
  assert.equal(await fs.readFile(path.join(project, '.claude', 'statusline.mjs'), 'utf8'), '// project choice\n');
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(project, '.claude', 'settings.json'), 'utf8')), {
    statusLine: { type: 'command', command: 'custom' },
    modelSettings: {
      'claude-opus-5-5': { autoCompactWindow: 1 },
      'claude-haiku-5-5': { autoCompactWindow: 250000 },
      'claude-sonnet-5-5': { autoCompactWindow: 350000 },
      'claude-opus-5-6': { autoCompactWindow: 450000 },
      'claude-sonnet-5-6': { autoCompactWindow: 350000 },
    },
    permissions: { deny: ['Artifact', 'PowerShell'] },
  });
  const overrideIndex = await fs.readFile(path.join(overrideDirectory, 'INDEX.md'), 'utf8');
  assert.match(overrideIndex, /- \[custom\]\(custom\.md\)/);
  assert.equal((overrideIndex.match(/- \[tdd\]\(tdd\.md\)/g) ?? []).length, 1);
  assert.equal(
    await fs.readFile(path.join(overrideDirectory, 'tdd.md'), 'utf8'),
    await fs.readFile(path.join(repositoryRoot, 'skills', 'setup-lean-coding-agent', 'references', 'skill-overrides', 'tdd.md'), 'utf8'),
  );
  const ignoreRules = await fs.readFile(path.join(project, '.gitignore'), 'utf8');
  assert.match(ignoreRules, /^AGENTS\.override\.md$/m);
  assert.match(ignoreRules, /^\.agents\/swarm-reports\/$/m);
  assert.equal((ignoreRules.match(/^\.worktrees\/$/gm) ?? []).length, 1);
  assert.equal((await loggedCommands(commandLog)).length, 10);
});

test('setup preserves installed skills and the CLI lock on rerun', async (t) => {
  const { project, env } = await setupFixture(t);
  const skillsDirectory = path.join(project, '.agents', 'skills');
  const skillContents = {
    'setup-lean-coding-agent': 'CLI-installed baseline skill\n',
    'retired-skill': 'Previously copied skill\n',
    'project-skill': 'Project-owned skill\n',
  };
  for (const [name, contents] of Object.entries(skillContents)) {
    await fs.mkdir(path.join(skillsDirectory, name), { recursive: true });
    await fs.writeFile(path.join(skillsDirectory, name, 'SKILL.md'), contents);
  }
  const lockPath = path.join(project, 'skills-lock.json');
  const lock = '{"version":1,"skills":{}}\n';
  await fs.writeFile(lockPath, lock);

  for (let pass = 0; pass < 2; pass += 1) {
    await runFile(process.execPath, [setupScript, project], { env });
    for (const [name, contents] of Object.entries(skillContents)) {
      assert.equal(await fs.readFile(path.join(skillsDirectory, name, 'SKILL.md'), 'utf8'), contents);
    }
    assert.equal(await fs.readFile(lockPath, 'utf8'), lock);
  }
  for (const agentName of ['bug-diagnostician', 'implementer', 'code-reviewer', 'explorer', 'task-lead']) {
    const installed = await fs.readFile(path.join(project, '.codex', 'agents', `${agentName}.toml`), 'utf8');
    const expectedModel = agentName === 'explorer' ? 'gpt-6-luna' : 'gpt-6.2-sol';
    assert.ok(installed.includes(`model = "${expectedModel}"`), agentName);
  }
});

test('setup for Claude Code only installs Claude Code agents and skills without Codex files', async (t) => {
  const { project, commandLog, env } = await setupFixture(t);

  await runFile(process.execPath, [setupScript, project, '--tools', 'claude-code'], { env });

  for (const agentName of ['bug-diagnostician', 'implementer', 'code-reviewer', 'explorer', 'task-lead']) {
    const installed = await fs.readFile(path.join(project, '.claude', 'agents', `${agentName}.md`), 'utf8');
    const expectedModel = agentName === 'explorer' ? 'haiku' : 'opus';
    assert.match(installed, new RegExp(`^model: ${expectedModel}$`, 'm'));
  }
  await assert.rejects(fs.access(path.join(project, '.codex')), { code: 'ENOENT' });
  const skillCommands = (await loggedCommands(commandLog)).filter(({ command }) => command === 'npx');
  assert.equal(skillCommands.length, 5);
  for (const { args } of skillCommands) {
    assert.deepEqual(args.slice(args.indexOf('--agent')), ['--agent', 'claude-code', '--symlink', '-y']);
  }
});

test('setup runs when the skill directory is a symlink', async (t) => {
  const { project, env } = await setupFixture(t);
  const linkedSkill = path.join(project, '.claude', 'skills', 'setup-lean-coding-agent');
  await fs.mkdir(path.dirname(linkedSkill), { recursive: true });
  await fs.symlink(path.join(repositoryRoot, 'skills', 'setup-lean-coding-agent'), linkedSkill, 'junction');

  await runFile(
    process.execPath,
    [path.join(linkedSkill, 'scripts', 'setup-lean-coding-agent.mjs'), project, '--tools', 'claude-code'],
    { env },
  );

  await assertBaselinesMatchBundledReferences(project);
});

const roleSkills = [
  ['plan', 'plan.md'],
  ['diagnose', 'incident-report.md'],
  ['implement', null],
  ['no-mercy-review', 'review.md'],
  ['no-mercy-refactor', null],
  ['swarm', null],
  ['split-into-tasks', null],
  ['work-through-tasks', null],
  ['lead-task', null],
  ['workflow-feature-development', null],
  ['workflow-bug-fixing', null],
  ['workflow-refactor', null],
];

const subagentSkills = [
  ['bug-diagnostician', 'diagnose', 'incident-report.md'],
  ['implementer', 'implement', null],
  ['code-reviewer', 'no-mercy-review', 'review.md'],
  ['task-lead', 'lead-task', null],
];

test('role skills allow model invocation and bundle the artifact template they write', async () => {
  for (const [skill, artifact] of roleSkills) {
    const skillDirectory = path.join(repositoryRoot, 'skills', skill);
    const contents = await fs.readFile(path.join(skillDirectory, 'SKILL.md'), 'utf8');
    assert.match(contents, new RegExp(`^name: ${skill}$`, 'm'));
    assert.doesNotMatch(contents, /^disable-model-invocation:/m);
    if (artifact) {
      assert.ok(contents.includes(`references/${artifact}`), `${skill} points at its bundled template`);
      await fs.access(path.join(skillDirectory, 'references', artifact));
    }
    assert.doesNotMatch(await fs.readFile(path.join(skillDirectory, 'agents', 'openai.yaml'), 'utf8'), /allow_implicit_invocation/);
  }
});

test('workflows start only when asked for by name', async () => {
  for (const workflow of ['workflow-feature-development', 'workflow-bug-fixing', 'workflow-refactor']) {
    const contents = await fs.readFile(path.join(repositoryRoot, 'skills', workflow, 'SKILL.md'), 'utf8');
    assert.match(contents, /^description: .*Use only when asked by name\.$/m);
  }
});

test('setup installs thin agents that load their skill and no shared templates', async (t) => {
  for (const tools of ['codex', 'claude-code', 'both']) {
    const { project, env } = await setupFixture(t);
    await runFile(process.execPath, [setupScript, project, '--tools', tools], { env });
    await assertBaselinesMatchBundledReferences(project);
    await assert.rejects(fs.access(path.join(project, '.agents', 'templates')), { code: 'ENOENT' });

    const selectedTools = tools === 'both' ? ['codex', 'claude-code'] : [tools];
    for (const tool of selectedTools) {
      const directory = tool === 'codex' ? '.codex' : '.claude';
      const extension = tool === 'codex' ? '.toml' : '.md';
      const mention = (skill) => (tool === 'codex' ? `Use $${skill}.` : `Use the \`${skill}\` skill.`);
      for (const [agent, skill] of subagentSkills) {
        const contents = await fs.readFile(path.join(project, directory, 'agents', `${agent}${extension}`), 'utf8');
        assert.ok(contents.includes(mention(skill)), `${tool} ${agent} loads ${skill}`);
        assert.ok(contents.split('\n').length < 12, `${tool} ${agent} stays thin`);
      }
    }
  }
});

test('setup reports installer failures and stops before later commands', async (t) => {
  const { project, commandLog, env } = await setupFixture(t);
  env.SETUP_FAIL_COMMAND = 'npx';

  await assert.rejects(
    runFile(process.execPath, [setupScript, project], { env }),
    (error) => {
      assert.match(error.stderr, /Could not install upstream skills from https:\/\/github\.com\/mattpocock\/skills with npx \(exit code 7\)/);
      return true;
    },
  );
  assert.deepEqual((await loggedCommands(commandLog)).map(({ command }) => command), ['npx']);
  await assert.rejects(fs.access(path.join(project, '.codex', 'agents')), { code: 'ENOENT' });
});

test('setup with --docs-dir points domain-modeling-fork at the chosen folder and updates it on rerun', async (t) => {
  const { project, env } = await setupFixture(t);
  const overrideDirectory = path.join(project, '.agents', 'skill-overrides');
  const overridePath = path.join(overrideDirectory, 'domain-modeling-fork.md');

  await runFile(process.execPath, [setupScript, project, '--docs-dir', 'docs\\domain/'], { env });

  const override = await fs.readFile(overridePath, 'utf8');
  assert.ok(override.includes('`docs/domain/GLOSSARY.md` replaces `docs/conventions/GLOSSARY.md`'));
  assert.ok(override.includes('`docs/domain/GLOSSARY-MAP.md` replaces `docs/conventions/GLOSSARY-MAP.md`'));
  assert.ok(override.includes('`docs/domain/adr/` replaces `docs/conventions/adr/`'));

  await runFile(process.execPath, [setupScript, project, '--docs-dir', 'knowledge'], { env });

  assert.ok((await fs.readFile(overridePath, 'utf8')).includes('`knowledge/adr/` replaces `docs/conventions/adr/`'));
  const index = await fs.readFile(path.join(overrideDirectory, 'INDEX.md'), 'utf8');
  assert.equal((index.match(/^- \[domain-modeling-fork\]\(domain-modeling-fork\.md\)/gm) ?? []).length, 1);
  assert.match(index, /^- \[tdd\]\(tdd\.md\)/m);

  await runFile(process.execPath, [setupScript, project], { env });
  assert.ok((await fs.readFile(overridePath, 'utf8')).includes('`knowledge/adr/`'), 'rerun without --docs-dir keeps the folder');

  await runFile(process.execPath, [setupScript, project, '--docs-dir', 'docs/conventions/'], { env });
  await assert.rejects(fs.access(overridePath), { code: 'ENOENT' });
  const restoredIndex = await fs.readFile(path.join(overrideDirectory, 'INDEX.md'), 'utf8');
  assert.doesNotMatch(restoredIndex, /domain-modeling-fork/);
  assert.match(restoredIndex, /^- \[tdd\]\(tdd\.md\)/m);
});

test('setup creates docs/tasks with a committable README and board and keeps project tasks on rerun', async (t) => {
  const { project, env } = await setupFixture(t);
  const tasksDirectory = path.join(project, 'docs', 'tasks');
  const readmePath = path.join(tasksDirectory, 'README.md');
  const boardPath = path.join(tasksDirectory, 'BOARD.md');

  await runFile(process.execPath, [setupScript, project], { env });

  const readme = await fs.readFile(readmePath, 'utf8');
  assert.match(readme, /TASK-NNN-<TYPE>-<kebab-case-name>\.md/);
  for (const field of ['type', 'direct', 'blocked_by']) {
    assert.match(readme, new RegExp(`^${field}: `, 'm'), `template has ${field}`);
  }
  assert.doesNotMatch(readme, /^(status|priority): /m, 'only the board records where a task stands');
  const board = await fs.readFile(boardPath, 'utf8');
  assert.deepEqual(board.match(/^## .+$/gm), ['## In progress', '## To do', '## Backlog', '## Done']);
  assert.doesNotMatch(await fs.readFile(path.join(project, '.gitignore'), 'utf8'), /docs\/tasks/);

  const openTask = path.join(tasksDirectory, 'TASK-002-FEAT-open.md');
  const doneTask = path.join(tasksDirectory, 'done', 'TASK-001-FIX-done.md');
  await fs.mkdir(path.dirname(doneTask));
  await fs.writeFile(readmePath, 'Project task rules\n');
  await fs.writeFile(boardPath, 'Project board\n');
  await fs.writeFile(openTask, 'Open task\n');
  await fs.writeFile(doneTask, 'Done task\n');

  await runFile(process.execPath, [setupScript, project], { env });

  assert.equal(await fs.readFile(readmePath, 'utf8'), 'Project task rules\n');
  assert.equal(await fs.readFile(boardPath, 'utf8'), 'Project board\n');
  assert.equal(await fs.readFile(openTask, 'utf8'), 'Open task\n');
  assert.equal(await fs.readFile(doneTask, 'utf8'), 'Done task\n');
});

test('setup without --docs-dir does not add a domain-modeling-fork override', async (t) => {
  const { project, env } = await setupFixture(t);

  await runFile(process.execPath, [setupScript, project], { env });

  const localInstructions = await fs.readFile(path.join(project, 'AGENTS.override.md'), 'utf8');
  assert.match(localInstructions, /Read `AGENTS\.md` in this directory/);
  await assert.rejects(fs.access(path.join(project, 'AGENTS.local.md')), { code: 'ENOENT' });

  const overrideDirectory = path.join(project, '.agents', 'skill-overrides');
  await assert.rejects(fs.access(path.join(overrideDirectory, 'domain-modeling-fork.md')), { code: 'ENOENT' });
  assert.doesNotMatch(await fs.readFile(path.join(overrideDirectory, 'INDEX.md'), 'utf8'), /domain-modeling-fork/);
});

test('setup with --docs-dir preserves a project-owned domain-modeling-fork override', async (t) => {
  const { project, env } = await setupFixture(t);
  const overrideDirectory = path.join(project, '.agents', 'skill-overrides');
  await fs.mkdir(overrideDirectory, { recursive: true });
  await fs.writeFile(path.join(overrideDirectory, 'domain-modeling-fork.md'), 'Project-owned override\n');

  await assert.rejects(
    runFile(process.execPath, [setupScript, project, '--docs-dir', 'docs/domain'], { env }),
    (error) => {
      assert.match(error.stderr, /domain-modeling-fork\.md is project-owned/);
      return true;
    },
  );
  assert.equal(await fs.readFile(path.join(overrideDirectory, 'domain-modeling-fork.md'), 'utf8'), 'Project-owned override\n');
});

test('setup rejects a --docs-dir outside the target project before changing it', async (t) => {
  for (const docsDirectory of ['../shared-docs', '/abs/docs', 'C:\\docs', '.', 'docs/../..']) {
    const { project, env } = await setupFixture(t);

    await assert.rejects(
      runFile(process.execPath, [setupScript, project, '--docs-dir', docsDirectory], { env }),
      (error) => {
        assert.match(error.stderr, /Invalid --docs-dir value/, docsDirectory);
        return true;
      },
    );
    assert.deepEqual(await fs.readdir(project), [], docsDirectory);
  }
});

test('setup adds the Claude Code status line to existing settings and skips it for Codex only', async (t) => {
  const { project, env } = await setupFixture(t);
  await runFile(process.execPath, [setupScript, project, '--tools', 'codex'], { env });
  await assert.rejects(fs.access(path.join(project, '.claude')), { code: 'ENOENT' });

  await fs.mkdir(path.join(project, '.claude'));
  await fs.writeFile(path.join(project, '.claude', 'settings.json'), '{"permissions":{"deny":["Bash"]}}\n');
  await runFile(process.execPath, [setupScript, project, '--tools', 'claude-code'], { env });
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(project, '.claude', 'settings.json'), 'utf8')), {
    permissions: { deny: ['Bash', 'Artifact', 'PowerShell'] },
    modelSettings: {
      'claude-opus-5-5': { autoCompactWindow: 450000 },
      'claude-haiku-5-5': { autoCompactWindow: 250000 },
      'claude-sonnet-5-5': { autoCompactWindow: 350000 },
      'claude-opus-5-6': { autoCompactWindow: 450000 },
      'claude-sonnet-5-6': { autoCompactWindow: 350000 },
    },
    statusLine: { type: 'command', command: 'node "$CLAUDE_PROJECT_DIR/.claude/statusline.mjs"' },
  });
  assert.ok((await fs.stat(path.join(project, '.claude', 'statusline.mjs'))).isFile());
});
