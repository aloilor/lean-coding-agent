#!/usr/bin/env node
// Merges upstream changes into this repo's forks of upstream skills.
// Each fork in scripts/upstream-forks.json pins the upstream commit it was copied from (its base).
// A three-way merge of base, our fork, and upstream HEAD separates upstream changes from our edits.
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const defaultRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifestFile = "scripts/upstream-forks.json";
const usage = "Usage: node scripts/sync-upstream-forks.mjs [--check] [--root <repo-root>]";

function parseArguments(argv) {
  const options = { check: false, root: defaultRoot };
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === "--check") options.check = true;
    else if (argv[index] === "--root" && argv[index + 1]) options.root = path.resolve(argv[(index += 1)]);
    else throw new Error(usage);
  }
  return options;
}

function git(cwd, ...args) {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

const toLf = (text) => text.replaceAll("\r\n", "\n");
const eolOf = (text) => (text.includes("\r\n") ? "\r\n" : "\n");
const withEol = (text, eol) => (eol === "\n" ? text : text.replaceAll("\n", eol));
const short = (hash) => hash.slice(0, 7);

// Clones each distinct upstream once, without checking out files, and reads files at any commit.
class Upstreams {
  constructor() {
    this.workspace = fs.mkdtempSync(path.join(os.tmpdir(), "upstream-forks-"));
    this.clones = new Map();
  }

  clone(url) {
    if (!this.clones.has(url)) {
      const directory = path.join(this.workspace, String(this.clones.size));
      git(this.workspace, "clone", "--quiet", "--filter=blob:none", "--no-checkout", url, directory);
      this.clones.set(url, { directory, head: git(directory, "rev-parse", "HEAD").trim() });
    }
    return this.clones.get(url);
  }

  read(url, commit, file) {
    const result = spawnSync("git", ["show", `${commit}:${file}`], { cwd: this.clone(url).directory, encoding: "utf8" });
    return result.status === 0 ? toLf(result.stdout) : null;
  }

  list(url, commit, directory) {
    return git(this.clone(url).directory, "ls-tree", "-r", "--name-only", commit, "--", `${directory}/`)
      .split("\n")
      .filter(Boolean)
      .map((file) => file.slice(directory.length + 1));
  }

  scratch(name, content) {
    const file = path.join(this.workspace, name);
    fs.writeFileSync(file, content);
    return file;
  }

  dispose() {
    fs.rmSync(this.workspace, { recursive: true, force: true });
  }
}

// Returns { clean, text } for a clean merge, or { clean: false, conflicts } listing each conflict.
function mergeFile(upstreams, ours, base, theirs) {
  const result = spawnSync(
    "git",
    ["merge-file", "-p", "-L", "ours", "-L", "base", "-L", "upstream",
      upstreams.scratch("ours", ours), upstreams.scratch("base", base), upstreams.scratch("theirs", theirs)],
    { encoding: "utf8" },
  );
  if (result.status === 0) return { clean: true, text: result.stdout };
  if (result.status === null || result.status < 0 || result.status > 127) {
    throw new Error(`git merge-file failed: ${result.stderr}`);
  }
  const conflicts = [];
  let ourLine = 0;
  let current = null;
  for (const line of result.stdout.split("\n")) {
    if (line.startsWith("<<<<<<< ")) {
      current = { line: ourLine + 1, ours: [], upstream: [], side: "ours" };
    } else if (current && line === "=======") {
      current.side = "upstream";
    } else if (current && line.startsWith(">>>>>>> ")) {
      conflicts.push(current);
      current = null;
    } else if (current) {
      current[current.side].push(line);
      if (current.side === "ours") ourLine += 1;
    } else {
      ourLine += 1;
    }
  }
  return { clean: false, conflicts };
}

function syncFilesFork(fork, upstreams, root) {
  const { head } = upstreams.clone(fork.upstream);
  const outcome = { writes: [], merged: [], conflicts: [], decisions: [], notes: [] };
  for (const file of fork.files) {
    const upstreamFile = `${fork.upstreamPath}/${file}`;
    const base = upstreams.read(fork.upstream, fork.base, upstreamFile);
    const theirs = upstreams.read(fork.upstream, head, upstreamFile);
    if (base === theirs) continue;
    if (theirs === null) {
      outcome.decisions.push(`tracked file \`${file}\` was deleted upstream`);
      continue;
    }
    if (base === null) {
      outcome.decisions.push(`tracked file \`${file}\` is missing at the base commit`);
      continue;
    }
    const localPath = path.join(root, fork.localPath, file);
    const raw = fs.readFileSync(localPath, "utf8");
    const merge = mergeFile(upstreams, toLf(raw), base, theirs);
    if (!merge.clean) {
      outcome.conflicts.push(...merge.conflicts.map((conflict) => ({ file, ...conflict })));
      continue;
    }
    outcome.merged.push(`\`${file}\``);
    if (merge.text !== toLf(raw)) outcome.writes.push({ path: localPath, text: withEol(merge.text, eolOf(raw)) });
  }
  const tracked = new Set(fork.files);
  const before = new Set(upstreams.list(fork.upstream, fork.base, fork.upstreamPath));
  const after = new Set(upstreams.list(fork.upstream, head, fork.upstreamPath));
  for (const file of after) if (!before.has(file) && !tracked.has(file)) outcome.notes.push(`\`${file}\` was added upstream`);
  for (const file of before) if (!after.has(file) && !tracked.has(file)) outcome.notes.push(`\`${file}\` was deleted upstream`);
  return outcome;
}

const entryPattern = /^- \*\*(.+?)\*\*/;
const categoryPattern = /^\*\*([^*]+)\*\*$/;
const bundledPrefix = "Bundled skills live at";
const leadPrefix = "Read the leaf skill in full";

// Parses principle entries (keyed by bold title, trailing period dropped) and their categories.
function parseEntries(lines) {
  const entries = new Map();
  let category = null;
  for (const line of lines) {
    const categoryMatch = line.match(categoryPattern);
    if (categoryMatch) category = categoryMatch[1];
    const entryMatch = line.match(entryPattern);
    if (entryMatch) entries.set(entryMatch[1].replace(/\.$/, ""), { line, category });
  }
  return entries;
}

function principlesSection(text) {
  const lines = text.split("\n");
  const start = lines.indexOf("## Principles");
  if (start === -1) throw new Error("upstream file has no `## Principles` section");
  const end = lines.findIndex((line, index) => index > start && line.startsWith("## "));
  const section = lines.slice(start + 1, end === -1 ? undefined : end);
  return {
    bundled: lines.find((line) => line.startsWith(bundledPrefix)) ?? null,
    lead: section.find((line) => line.startsWith(leadPrefix)) ?? null,
    entries: parseEntries(section),
  };
}

function syncPrinciplesFork(fork, upstreams, root) {
  const { head } = upstreams.clone(fork.upstream);
  const outcome = { writes: [], merged: [], conflicts: [], decisions: [], notes: [] };
  const baseText = upstreams.read(fork.upstream, fork.base, fork.upstreamFile);
  const headText = upstreams.read(fork.upstream, head, fork.upstreamFile);
  if (headText === null) {
    outcome.decisions.push(`\`${fork.upstreamFile}\` was deleted upstream`);
    return outcome;
  }
  if (baseText === null) throw new Error(`${fork.name}: \`${fork.upstreamFile}\` is missing at the base commit`);
  if (baseText === headText) return outcome;

  const before = principlesSection(baseText);
  const after = principlesSection(headText);
  const localPath = path.join(root, fork.localFile);
  const raw = fs.readFileSync(localPath, "utf8");
  const lines = toLf(raw).split("\n");
  const replace = (oldLine, newLine, label) => {
    const index = lines.indexOf(oldLine);
    if (index === -1) {
      outcome.decisions.push(`${label} changed upstream, but our copy no longer matches the base text`);
      return;
    }
    lines[index] = newLine;
    outcome.merged.push(label);
  };

  if (before.bundled !== after.bundled) {
    outcome.decisions.push(`"${bundledPrefix}" line changed upstream to: ${after.bundled ?? "(removed)"}`);
  }
  if (before.lead !== after.lead) {
    if (after.lead === null) outcome.decisions.push(`"${leadPrefix}" line was removed upstream`);
    else replace(before.lead, after.lead, `"${leadPrefix}" line`);
  }
  for (const [title, kept] of parseEntries(lines)) {
    const old = before.entries.get(title);
    const current = after.entries.get(title);
    if (!current) {
      outcome.decisions.push(`kept principle "${title}" was removed or renamed upstream`);
      continue;
    }
    if (old && old.category !== current.category) {
      outcome.decisions.push(`kept principle "${title}" moved from "${old.category}" to "${current.category}"`);
      continue;
    }
    if (old && old.line !== current.line) {
      if (kept.line === old.line) replace(old.line, current.line, `principle "${title}"`);
      else outcome.decisions.push(`principle "${title}" changed upstream, but our copy no longer matches the base text`);
    }
  }
  for (const title of after.entries.keys()) {
    if (!before.entries.has(title)) outcome.decisions.push(`new upstream principle "${title}"`);
  }
  if (outcome.merged.length > 0) outcome.writes.push({ path: localPath, text: withEol(lines.join("\n"), eolOf(raw)) });
  return outcome;
}

const syncers = { files: syncFilesFork, "principles-section": syncPrinciplesFork };

function statusOf(outcome) {
  if (outcome.conflicts.length > 0) return "conflict";
  if (outcome.decisions.length > 0) return "decision";
  if (outcome.merged.length > 0 || outcome.notes.length > 0) return "merged";
  return "current";
}

function renderReport(results, check) {
  const changed = results.filter((result) => result.status !== "current");
  const lines = ["# Upstream fork sync", ""];
  if (changed.length === 0) {
    lines.push(`All ${results.length} forks are current.`);
    return `${lines.join("\n")}\n`;
  }
  lines.push(`${changed.length} of ${results.length} forks have upstream changes.${check ? " Report only, nothing was written." : ""}`);
  for (const { fork, head, status, outcome } of changed) {
    lines.push("", `## ${fork.name}: ${status}`, "", `Upstream: ${fork.upstream} \`${short(fork.base)}\`..\`${short(head)}\``, "");
    for (const item of outcome.merged) lines.push(`- ${check ? "Would merge" : "Merged"} cleanly: ${item}`);
    for (const item of outcome.decisions) lines.push(`- Decision: ${item}`);
    for (const item of outcome.notes) lines.push(`- Note: ${item}`);
    for (const conflict of outcome.conflicts) {
      lines.push(`- \`${conflict.file}\`: conflict at line ${conflict.line}`, "", "  ```diff");
      for (const line of conflict.ours) lines.push(`  - ${line}`);
      for (const line of conflict.upstream) lines.push(`  + ${line}`);
      lines.push("  ```");
    }
  }
  const current = results.filter((result) => result.status === "current").map((result) => result.fork.name);
  if (current.length > 0) lines.push("", `Current: ${current.join(", ")}.`);
  return `${lines.join("\n")}\n`;
}

function main(argv = process.argv.slice(2)) {
  const { check, root } = parseArguments(argv);
  const manifestPath = path.join(root, manifestFile);
  const manifestRaw = fs.readFileSync(manifestPath, "utf8");
  const manifest = JSON.parse(manifestRaw);
  const upstreams = new Upstreams();
  try {
    const results = manifest.forks.map((fork) => {
      const syncer = syncers[fork.kind];
      if (!syncer) throw new Error(`${fork.name}: unknown kind "${fork.kind}"`);
      const outcome = syncer(fork, upstreams, root);
      return { fork, head: upstreams.clone(fork.upstream).head, outcome, status: statusOf(outcome) };
    });
    // Render before the bases move, so the report shows the old base.
    const report = renderReport(results, check);
    if (!check) {
      for (const { outcome } of results) for (const write of outcome.writes) fs.writeFileSync(write.path, write.text);
      let advanced = false;
      for (const result of results) {
        if (result.status === "merged") {
          result.fork.base = result.head;
          advanced = true;
        }
      }
      if (advanced) fs.writeFileSync(manifestPath, withEol(`${JSON.stringify(manifest, null, 2)}\n`, eolOf(manifestRaw)));
    }
    process.stdout.write(report);
    if (check) return results.some((result) => result.status !== "current") ? 1 : 0;
    return results.some((result) => result.status === "conflict" || result.status === "decision") ? 1 : 0;
  } finally {
    upstreams.dispose();
  }
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`Upstream fork sync failed: ${error.message}`);
  process.exitCode = 2;
}
