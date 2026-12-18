#!/usr/bin/env node
// Renders the skills Memku publishes (packages/mcp/src/skills.ts in a product checkout) into every
// plugin of this repository that connects to Memku, or checks that the copies here are identical
// to them. A plugin is a directory under plugins/ or extras/plugins/ with a Claude manifest
// (.claude-plugin/plugin.json), an Agent Plugins manifest (plugin.json), or both; when it has both,
// the two share one skills/ directory, so each skill is written once per directory. A plugin whose
// only manifest is Claude's and declares no MCP server (memku-session-notes: hooks only) carries no
// skills. Every skill the product publishes is written, so a new one reaches every plugin without a
// change here.
//
//   node scripts/sync-skill.mjs <path to a memku checkout>           write the skills
//   node scripts/sync-skill.mjs <path to a memku checkout> --check   fail when they differ
//
// Needs Node 22.18 or later, which runs TypeScript sources by stripping their types. The checkout
// is only read: its sources are copied to a temporary directory and imported from there.
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const SKILLS_SOURCE = 'packages/mcp/src/skills.ts'
/** The directories that hold plugins, one per marketplace of this repository. */
const PLUGIN_ROOTS = ['plugins', join('extras', 'plugins')]
const RELATIVE_IMPORT = /(\bfrom\s*|\bimport\s*)(['"])(\.{1,2}\/[^'"]+)\2/g

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')

function fail(message) {
  console.error(message)
  process.exit(1)
}

const exists = (path) =>
  stat(path).then(
    () => true,
    () => false,
  )

/** Copies a TypeScript module and the relative modules it imports, giving each import its extension. */
async function copyModule(sourceDir, targetDir, file, seen = new Set()) {
  if (seen.has(file)) return
  seen.add(file)
  const source = await readFile(join(sourceDir, file), 'utf8')
  const imported = []
  const rewritten = source.replace(RELATIVE_IMPORT, (_match, keyword, quote, specifier) => {
    const target = specifier.endsWith('.ts') ? specifier : `${specifier}.ts`
    imported.push(join(dirname(file), target))
    return `${keyword}${quote}${target}${quote}`
  })
  await mkdir(dirname(join(targetDir, file)), { recursive: true })
  await writeFile(join(targetDir, file), rewritten)
  for (const next of imported) await copyModule(sourceDir, targetDir, next, seen)
}

/** The skills the product publishes, as file contents by path under a skills root. */
async function renderSkills(checkout) {
  const sourceFile = join(checkout, SKILLS_SOURCE)
  if (!(await exists(sourceFile))) fail(`Not a Memku checkout: ${sourceFile} does not exist.`)
  const work = await mkdtemp(join(tmpdir(), 'memku-skill-'))
  try {
    await copyModule(dirname(sourceFile), work, 'skills.ts')
    const module = await import(pathToFileURL(join(work, 'skills.ts')).href)
    const files = module.MCP_SKILL_FILES
    if (!files || Object.keys(files).length === 0)
      fail(`${SKILLS_SOURCE} exports no MCP_SKILL_FILES.`)
    for (const path of Object.keys(files)) {
      if (path.startsWith('/') || path.split('/').includes('..')) fail(`Unsafe skill path: ${path}`)
    }
    return files
  } finally {
    await rm(work, { recursive: true, force: true })
  }
}

async function pluginDirs() {
  const dirs = []
  for (const root of PLUGIN_ROOTS.map((path) => join(repoRoot, path))) {
    if (!(await exists(root))) continue
    for (const name of (await readdir(root)).sort()) {
      const dir = join(root, name)
      if (await exists(join(dir, 'plugin.json'))) {
        dirs.push(dir)
        continue
      }
      const claudePath = join(dir, '.claude-plugin', 'plugin.json')
      if (!(await exists(claudePath))) continue
      const claude = JSON.parse(await readFile(claudePath, 'utf8'))
      if (claude.mcpServers) dirs.push(dir)
    }
  }
  if (dirs.length === 0) fail(`No plugin found under ${PLUGIN_ROOTS.join(' or ')}.`)
  return dirs
}

async function filesUnder(dir) {
  if (!(await exists(dir))) return []
  const entries = await readdir(dir, { recursive: true, withFileTypes: true })
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)).split(sep).join('/'))
}

const [checkoutArg, ...flags] = process.argv.slice(2)
const unknown = flags.filter((flag) => flag !== '--check')
if (!checkoutArg || checkoutArg.startsWith('--') || unknown.length > 0) {
  fail('Usage: node scripts/sync-skill.mjs <path to a memku checkout> [--check]')
}
const check = flags.includes('--check')
const skills = await renderSkills(resolve(checkoutArg))
const problems = []

for (const plugin of await pluginDirs()) {
  const skillsRoot = join(plugin, 'skills')
  const label = relative(repoRoot, skillsRoot)
  for (const [path, content] of Object.entries(skills)) {
    const target = join(skillsRoot, path)
    const current = (await exists(target)) ? await readFile(target, 'utf8') : null
    if (current === content) continue
    if (check) {
      problems.push(
        `${label}/${path} ${current === null ? 'is missing' : 'differs from the product'}`,
      )
    } else {
      await mkdir(dirname(target), { recursive: true })
      await writeFile(target, content)
      console.log(`wrote ${label}/${path}`)
    }
  }
  for (const path of await filesUnder(skillsRoot)) {
    if (!(path in skills)) problems.push(`${label}/${path} is not a skill the product publishes`)
  }
}

if (problems.length > 0) {
  fail(
    [
      ...problems,
      check
        ? 'Run the script without --check to regenerate the skills.'
        : 'Remove these files by hand.',
    ].join('\n'),
  )
}
console.log(check ? "The skills are identical to the product's." : 'The skills are up to date.')
