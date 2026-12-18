#!/usr/bin/env node
// Checks the portable packages of this repository: every directory under plugins/ with an Agent
// Plugins manifest (a plugin.json at its root, https://agent-plugins.org, version 1.0.0), and the
// Grok Build / Cursor marketplace file that lists them (.cursor-plugin/marketplace.json). It also
// checks the Claude marketplace submitted to Anthropic's directory (.claude-plugin/marketplace.json):
// it lists only plugins under plugins/, and each reaches one fixed MCP address, asks nothing at
// install and carries no hooks or commands. The self-hosted plugin and the hooks live in the
// memku-extras marketplace under extras/, which this check does not read.
//
//   node scripts/check-portable.mjs
//
// A portable package sits beside a Claude plugin in the same directory and shares its skills/, so
// it must agree with the Claude manifest there: same name, same version, same MCP addresses. It
// carries no hooks, since OpenAI's plugin directory refuses plugins with hooks. The skills are not
// listed anywhere: like every client of the format, this check finds them under skills/, so a skill
// the sync script adds is picked up without a change here. Needs Node 22 or later; reads only.
import { readFile, readdir, stat } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SPEC_VERSION = '1.0.0'
const PLUGIN_SCHEMA = `https://agent-plugins.org/schemas/${SPEC_VERSION}/plugin.schema.json`
const MCP_SCHEMA = `https://agent-plugins.org/schemas/${SPEC_VERSION}/mcp.schema.json`
const PLUGIN_FIELDS = new Set([
  '$schema',
  'name',
  'version',
  'description',
  'author',
  'homepage',
  'repository',
  'license',
  'keywords',
  'extensions',
])
const AUTHOR_FIELDS = new Set(['name', 'email', 'url'])
const PLUGIN_NAME = /^(?!.*(?:--|\.\.))[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/
const SKILL_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const NAMESPACE = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/
const SERVER_FIELDS = {
  stdio: new Set(['type', 'command', 'args', 'env', 'cwd']),
  'streamable-http': new Set(['type', 'url', 'headers']),
  sse: new Set(['type', 'url', 'headers']),
}
const RAW_MAIN = 'https://raw.githubusercontent.com/stackbone/memku-claude-plugin/main/'
// Claude Code's name for a transport, by the Agent Plugins name for it.
const CLAUDE_TYPE = { 'streamable-http': 'http', sse: 'sse', stdio: 'stdio' }

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const problems = []
const report = (where, message) => problems.push(`${where}: ${message}`)
const rel = (path) => relative(repoRoot, path)

const exists = (path) =>
  stat(path).then(
    () => true,
    () => false,
  )
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)
const isString = (value) => typeof value === 'string'

async function readJson(path) {
  try {
    return JSON.parse(await readFile(path, 'utf8'))
  } catch (error) {
    report(
      rel(path),
      error.code === 'ENOENT' ? 'is missing' : `is not valid JSON (${error.message})`,
    )
    return undefined
  }
}

/** An absolute http(s) URL without userinfo or fragment; HTTPS unless the host is loopback. */
function checkUrl(where, value) {
  let url
  try {
    url = new URL(value)
  } catch {
    return report(where, `"${value}" is not an absolute URL`)
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:')
    report(where, `"${value}" is not http(s)`)
  if (url.username || url.password) report(where, `"${value}" carries credentials`)
  if (url.hash) report(where, `"${value}" has a fragment`)
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if (url.protocol === 'http:' && !loopback) report(where, `"${value}" must use HTTPS`)
  if (value.includes('${')) report(where, `"${value}" uses a placeholder, which is not expanded`)
}

function checkManifest(where, manifest) {
  if (!isObject(manifest)) return report(where, 'must be a JSON object')
  for (const key of Object.keys(manifest)) {
    if (!PLUGIN_FIELDS.has(key))
      report(where, `"${key}" is not an Agent Plugins ${SPEC_VERSION} field`)
  }
  if (manifest.$schema !== PLUGIN_SCHEMA) report(where, `"$schema" must be ${PLUGIN_SCHEMA}`)
  const { name } = manifest
  if (!isString(name) || name.length === 0 || name.length > 64 || !PLUGIN_NAME.test(name))
    report(where, `"name" must be 1 to 64 lowercase letters, digits, "-" or "."`)
  // The format leaves these optional; a listed package needs them.
  for (const key of ['version', 'description', 'homepage', 'repository', 'license']) {
    if (!isString(manifest[key]) || manifest[key].trim() === '')
      report(where, `"${key}" must be a non-empty string`)
  }
  if (isString(manifest.version) && !SEMVER.test(manifest.version))
    report(where, `"version" must be a semantic version`)
  for (const key of ['homepage', 'repository']) {
    if (isString(manifest[key])) checkUrl(`${where} "${key}"`, manifest[key])
  }
  if (!isObject(manifest.author) || !isString(manifest.author.name)) {
    report(where, '"author" must be an object with a "name"')
  } else {
    for (const [key, value] of Object.entries(manifest.author)) {
      if (!AUTHOR_FIELDS.has(key)) report(where, `"author.${key}" is not allowed`)
      else if (!isString(value)) report(where, `"author.${key}" must be a string`)
    }
  }
  if (
    'keywords' in manifest &&
    (!Array.isArray(manifest.keywords) || !manifest.keywords.every(isString))
  )
    report(where, '"keywords" must be an array of strings')
  if ('extensions' in manifest) {
    if (!isObject(manifest.extensions)) report(where, '"extensions" must be an object')
    else {
      for (const [namespace, value] of Object.entries(manifest.extensions)) {
        if (!NAMESPACE.test(namespace))
          report(where, `extension "${namespace}" is not a reverse-domain namespace`)
        if (!isObject(value)) report(where, `extension "${namespace}" must be an object`)
        else if ('hooks' in value) report(where, `extension "${namespace}" declares hooks`)
      }
    }
  }
}

function checkMcp(where, mcp) {
  if (!isObject(mcp)) return report(where, 'must be a JSON object')
  for (const key of Object.keys(mcp)) {
    if (key !== '$schema' && key !== 'mcpServers') report(where, `"${key}" is not allowed`)
  }
  if (mcp.$schema !== MCP_SCHEMA) report(where, `"$schema" must be ${MCP_SCHEMA}`)
  if (!isObject(mcp.mcpServers)) return report(where, '"mcpServers" must be an object')
  for (const [name, server] of Object.entries(mcp.mcpServers)) {
    const at = `${where} server "${name}"`
    if (!isObject(server)) {
      report(at, 'must be an object')
      continue
    }
    const fields = SERVER_FIELDS[server.type]
    if (!fields) {
      report(at, `"type" must be one of ${Object.keys(SERVER_FIELDS).join(', ')}`)
      continue
    }
    for (const key of Object.keys(server)) {
      if (!fields.has(key)) report(at, `"${key}" is not allowed for ${server.type}`)
    }
    if (server.type === 'stdio') {
      report(at, 'a stdio server cannot be listed for a remote client; use a remote address')
      continue
    }
    if (!isString(server.url)) report(at, '"url" is required')
    else checkUrl(at, server.url)
    if ('headers' in server) {
      // OpenAI's public submission rejects non-empty headers, and the format forbids secrets.
      report(at, 'declares headers; a listed package connects by OAuth sign-in only')
    }
  }
}

/** The frontmatter fields of a SKILL.md, read as plain "key: value" lines. */
function frontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text)
  if (!match) return null
  const fields = {}
  for (const line of match[1].split(/\r?\n/)) {
    const separator = line.indexOf(':')
    if (separator > 0 && !/^\s/.test(line))
      fields[line.slice(0, separator).trim()] = line.slice(separator + 1).trim()
  }
  return fields
}

async function checkSkills(packageDir) {
  const skillsDir = join(packageDir, 'skills')
  if (!(await exists(skillsDir))) return report(rel(skillsDir), 'is missing')
  const entries = await readdir(skillsDir, { withFileTypes: true })
  const skills = entries.filter((entry) => entry.isDirectory())
  if (skills.length === 0) report(rel(skillsDir), 'holds no skill')
  for (const entry of entries) {
    if (!entry.isDirectory()) report(rel(join(skillsDir, entry.name)), 'is not a skill directory')
  }
  for (const skill of skills) {
    const file = join(skillsDir, skill.name, 'SKILL.md')
    if (!(await exists(file))) {
      report(rel(join(skillsDir, skill.name)), 'has no SKILL.md')
      continue
    }
    const fields = frontmatter(await readFile(file, 'utf8'))
    if (!fields) {
      report(rel(file), 'has no frontmatter')
      continue
    }
    if (fields.name !== skill.name)
      report(rel(file), `"name" (${fields.name}) must equal its directory (${skill.name})`)
    if (!SKILL_NAME.test(skill.name) || skill.name.length > 64)
      report(rel(file), 'its name must be 1 to 64 lowercase letters, digits and single hyphens')
    if (!fields.description) report(rel(file), 'has no "description"')
    else if (fields.description.length > 1024)
      report(rel(file), '"description" is longer than 1024 characters')
  }
}

/** The portable package must say what the Claude plugin beside it says. */
async function checkAgainstClaude(packageDir, manifest, mcp) {
  const claudePath = join(packageDir, '.claude-plugin', 'plugin.json')
  if (!(await exists(claudePath))) return
  const claude = await readJson(claudePath)
  if (!isObject(claude)) return
  const where = rel(join(packageDir, 'plugin.json'))
  if (manifest.name !== claude.name)
    report(where, `"name" (${manifest.name}) differs from ${rel(claudePath)} (${claude.name})`)
  if (manifest.version !== claude.version)
    report(
      where,
      `"version" (${manifest.version}) differs from ${rel(claudePath)} (${claude.version}); bump both`,
    )
  const claudeServers = isObject(claude.mcpServers) ? claude.mcpServers : {}
  const portableServers = isObject(mcp?.mcpServers) ? mcp.mcpServers : {}
  const names = new Set([...Object.keys(claudeServers), ...Object.keys(portableServers)])
  for (const name of names) {
    const a = claudeServers[name]
    const b = portableServers[name]
    const mcpWhere = rel(join(packageDir, 'mcp.json'))
    if (!a) report(mcpWhere, `server "${name}" is not in ${rel(claudePath)}`)
    else if (!b) report(mcpWhere, `server "${name}" of ${rel(claudePath)} is missing`)
    else if (a.url !== b.url || a.type !== CLAUDE_TYPE[b.type])
      report(mcpWhere, `server "${name}" differs from ${rel(claudePath)}`)
  }
}

async function checkPackage(packageDir) {
  const manifestPath = join(packageDir, 'plugin.json')
  const manifest = await readJson(manifestPath)
  checkManifest(rel(manifestPath), manifest)
  const mcpPath = join(packageDir, 'mcp.json')
  const mcp = (await exists(mcpPath)) ? await readJson(mcpPath) : undefined
  if (mcp !== undefined) checkMcp(rel(mcpPath), mcp)
  for (const hooks of ['hooks', 'hooks.json']) {
    if (await exists(join(packageDir, hooks)))
      report(rel(join(packageDir, hooks)), 'hooks are not allowed in a portable package')
  }
  await checkSkills(packageDir)
  if (isObject(manifest)) await checkAgainstClaude(packageDir, manifest, mcp)
  return isObject(manifest) ? manifest : null
}

async function checkCursorMarketplace(packages) {
  const path = join(repoRoot, '.cursor-plugin', 'marketplace.json')
  if (!(await exists(path))) return report(rel(path), 'is missing')
  const where = rel(path)
  const marketplace = await readJson(path)
  if (!isObject(marketplace)) return
  if (!isString(marketplace.name) || !PLUGIN_NAME.test(marketplace.name))
    report(where, '"name" must be lowercase kebab-case')
  if (!isObject(marketplace.owner) || !isString(marketplace.owner.name))
    report(where, '"owner" must be an object with a "name"')
  if (!Array.isArray(marketplace.plugins) || marketplace.plugins.length === 0)
    return report(where, '"plugins" must be a non-empty array')
  const listed = new Set()
  for (const entry of marketplace.plugins) {
    const at = `${where} plugin "${entry?.name}"`
    if (!isObject(entry) || !isString(entry.name)) {
      report(where, 'every plugin needs a "name"')
      continue
    }
    if (listed.has(entry.name)) report(at, 'is listed twice')
    listed.add(entry.name)
    if (!isString(entry.source) || !entry.source.startsWith('./plugins/')) {
      report(at, '"source" must be a ./plugins/<name> path')
      continue
    }
    const dir = resolve(repoRoot, entry.source)
    const manifest = packages.get(dir)
    if (!manifest) {
      report(at, `"source" ${entry.source} is not a portable package`)
      continue
    }
    if (manifest.name !== entry.name)
      report(at, `"name" differs from ${rel(join(dir, 'plugin.json'))} (${manifest.name})`)
    if ('version' in entry && entry.version !== manifest.version)
      report(at, `"version" (${entry.version}) differs from the package (${manifest.version})`)
    if (!isString(entry.description) || entry.description.trim() === '')
      report(at, '"description" must be a non-empty string')
    if (isString(entry.logo)) {
      if (/^[a-z]+:/.test(entry.logo)) {
        checkUrl(`${at} "logo"`, entry.logo)
        // A logo served from this repository's main branch must be a file of the repository.
        if (entry.logo.startsWith(RAW_MAIN)) {
          const file = join(repoRoot, entry.logo.slice(RAW_MAIN.length))
          if (!(await exists(file))) report(at, `"logo" names ${rel(file)}, which does not exist`)
        }
      } else if (!(await exists(resolve(dir, entry.logo))))
        report(at, `"logo" ${entry.logo} does not exist`)
    } else report(at, '"logo" is required for a listing')
  }
}

/** The listed Claude marketplace: fixed addresses only, nothing asked at install, no hooks. */
async function checkListedMarketplace() {
  const path = join(repoRoot, '.claude-plugin', 'marketplace.json')
  const where = rel(path)
  const marketplace = await readJson(path)
  if (!isObject(marketplace)) return
  if (!Array.isArray(marketplace.plugins) || marketplace.plugins.length === 0)
    return report(where, '"plugins" must be a non-empty array')
  for (const entry of marketplace.plugins) {
    const at = `${where} plugin "${entry?.name}"`
    if (!isString(entry?.source) || !entry.source.startsWith('./plugins/')) {
      report(at, '"source" must be a ./plugins/<name> path')
      continue
    }
    const manifestPath = join(resolve(repoRoot, entry.source), '.claude-plugin', 'plugin.json')
    const manifest = await readJson(manifestPath)
    if (!isObject(manifest)) continue
    const mat = rel(manifestPath)
    for (const key of ['hooks', 'commands', 'userConfig', 'agents']) {
      if (key in manifest) report(mat, `"${key}" is not allowed in the listed marketplace`)
    }
    for (const dir of ['hooks', 'commands', 'agents', 'agent']) {
      if (await exists(join(resolve(repoRoot, entry.source), dir)))
        report(
          `${rel(resolve(repoRoot, entry.source))}/${dir}`,
          'is not allowed in the listed marketplace',
        )
    }
    const servers = isObject(manifest.mcpServers) ? Object.entries(manifest.mcpServers) : []
    if (servers.length === 0) report(mat, 'declares no MCP server')
    for (const [name, server] of servers) {
      if (!isString(server?.url)) report(`${mat} server "${name}"`, '"url" is required')
      else checkUrl(`${mat} server "${name}"`, server.url)
    }
  }
}

const pluginsRoot = join(repoRoot, 'plugins')
const packages = new Map()
for (const name of (await readdir(pluginsRoot)).sort()) {
  const dir = join(pluginsRoot, name)
  if (await exists(join(dir, 'plugin.json'))) packages.set(dir, await checkPackage(dir))
}
if (packages.size === 0) report(rel(pluginsRoot), 'holds no portable package (plugin.json)')
await checkCursorMarketplace(packages)
await checkListedMarketplace()

if (problems.length > 0) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(
  `The portable packages are valid: ${[...packages.keys()].map(rel).join(', ')}, .cursor-plugin/marketplace.json and .claude-plugin/marketplace.json.`,
)
