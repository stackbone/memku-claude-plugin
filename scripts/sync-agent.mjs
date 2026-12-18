#!/usr/bin/env node
// Builds the Memku CLI's person-only bundle (memku-agent.mjs, the program the plugins' hooks and
// commands run) from one released product version, and writes it with its license notices into
// the agent/ directory of every plugin of this repository that declares hooks, or checks that the
// copies here are identical to that build. Plugins live under plugins/ (the marketplace submitted
// to Anthropic's directory, which carries no hooks) and under extras/plugins/ (the memku-extras
// marketplace, added by hand); only the latter carry hooks today.
//
//   node scripts/sync-agent.mjs <path to a memku checkout> <version tag>           write the bundle
//   node scripts/sync-agent.mjs <path to a memku checkout> <version tag> --check   fail when it differs
//
// The version tag is a product release, such as v0.10.0. The checkout is only read: the tag is
// cloned from it into a temporary directory, where the product's dependencies are installed from
// its lockfile (pnpm, install scripts off) and the CLI's own build writes the bundle and checks
// what it holds. The build is reproducible, so --check builds again and compares byte for byte.
// Needs Node 22 or later, git, and the pnpm version the product names (corepack provides it).
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

/** The files of the product's build that every plugin with hooks carries under agent/. */
const FILES = ['memku-agent.mjs', 'memku-agent.licenses.txt']
const DIST = 'apps/cli/dist'
const VERSION_TAG = /^v\d+\.\d+\.\d+$/
/** The directories that hold plugins, one per marketplace of this repository. */
const PLUGIN_ROOTS = ['plugins', join('extras', 'plugins')]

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

function run(command, args, cwd) {
  try {
    execFileSync(command, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' })
  } catch (error) {
    fail(`${command} ${args.join(' ')} failed:\n${error.stdout ?? ''}${error.stderr ?? ''}`)
  }
}

/** Builds the bundle of one release in a temporary clone, and answers its files by name. */
async function build(checkout, tag) {
  if (!(await exists(join(checkout, 'apps', 'cli')))) fail(`Not a Memku checkout: ${checkout}`)
  const work = await mkdtemp(join(tmpdir(), 'memku-agent-'))
  try {
    const clone = join(work, 'memku')
    const source = pathToFileURL(checkout).href
    run('git', ['clone', '--quiet', '--depth', '1', '--branch', tag, source, clone], work)
    const { version } = JSON.parse(await readFile(join(clone, 'apps/cli/package.json'), 'utf8'))
    if (`v${version}` !== tag) fail(`${tag} holds @memku/cli ${version}: is it a release tag?`)
    run('pnpm', ['install', '--frozen-lockfile', '--ignore-scripts', '--reporter=silent'], clone)
    run('pnpm', ['--filter', '@memku/cli', 'build'], clone)
    const files = {}
    for (const name of FILES) files[name] = await readFile(join(clone, DIST, name))
    const banner = `// Memku CLI ${version},`
    if (!files['memku-agent.mjs'].toString('utf8', 0, banner.length).startsWith(banner))
      fail(`The bundle built from ${tag} does not start with "${banner}".`)
    return files
  } finally {
    await rm(work, { recursive: true, force: true })
  }
}

/** Every plugin whose Claude manifest declares hooks: those run the bundle. */
async function pluginDirs() {
  const dirs = []
  for (const root of PLUGIN_ROOTS.map((path) => join(repoRoot, path))) {
    if (!(await exists(root))) continue
    for (const name of (await readdir(root)).sort()) {
      const manifestPath = join(root, name, '.claude-plugin', 'plugin.json')
      if (!(await exists(manifestPath))) continue
      const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
      if (manifest.hooks) dirs.push(join(root, name))
    }
  }
  if (dirs.length === 0) fail(`No plugin with hooks found under ${PLUGIN_ROOTS.join(' or ')}.`)
  return dirs
}

const [checkoutArg, tag, ...flags] = process.argv.slice(2)
const unknown = flags.filter((flag) => flag !== '--check')
if (!checkoutArg || checkoutArg.startsWith('--') || !tag || unknown.length > 0)
  fail('Usage: node scripts/sync-agent.mjs <path to a memku checkout> <version tag> [--check]')
if (!VERSION_TAG.test(tag)) fail(`"${tag}" is not a version tag such as v0.10.0.`)
const check = flags.includes('--check')

const files = await build(resolve(checkoutArg), tag)
const problems = []
for (const plugin of await pluginDirs()) {
  const agentDir = join(plugin, 'agent')
  const label = relative(repoRoot, agentDir)
  for (const [name, content] of Object.entries(files)) {
    const target = join(agentDir, name)
    const current = (await exists(target)) ? await readFile(target) : null
    if (current?.equals(content)) continue
    if (check) {
      problems.push(`${label}/${name} ${current ? `differs from ${tag}'s build` : 'is missing'}`)
    } else {
      await mkdir(agentDir, { recursive: true })
      await writeFile(target, content)
      console.log(`wrote ${label}/${name}`)
    }
  }
}

if (problems.length > 0)
  fail([...problems, 'Run the script without --check to write the bundle.'].join('\n'))
console.log(check ? `The bundle is identical to ${tag}'s build.` : `The bundle is ${tag}'s build.`)
