import type { PackageJson } from 'pkg-types'
import type { PomDocument, ResolveConfig } from '@/types.ts'
import { access, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import path, { resolve } from 'node:path'
import { x } from 'tinyexec'

export function normalizeDependencies(pkg: PackageJson): ResolveConfig['monorepo']['package'][number]['info'] {
  return {
    dependencies: pkg.dependencies ?? {},
    devDependencies: pkg.devDependencies ?? {},
    optionalDependencies: pkg.optionalDependencies ?? {},
    peerDependencies: pkg.peerDependencies ?? {},
  }
}

export async function getGithubRepo(cwd: string): Promise<{ owner: string, repo: string }> {
  const repo = {
    owner: '',
    repo: '',
  }

  try {
    if ((await stat(path.join(cwd, '.git'))).isDirectory()) {
      const { stdout } = await x('git', ['remote', 'get-url', 'origin'], {
        nodeOptions: { cwd },
        throwOnError: true,
      })
      const match = stdout.trim().match(/^(?:(?:https?|ssh):\/\/[^/]+\/|[^@\s]+@[^:\s]+:)([^/\s?#]+)\/([^/\s?#]+?)(?:\.git)?\/?$/)

      if (match) {
        return {
          owner: match[1]!,
          repo: match[2]!,
        }
      }
    }
  }
  catch {
    return repo
  }

  return repo
}

export async function isHasPackageJson(cwd: string): Promise<boolean> {
  const packageJsonPath = resolve(cwd, 'package.json')
  return await access(packageJsonPath)
    .then(() => true)
    .catch(() => false)
}

export async function clearDirectory(dirPath: string): Promise<void> {
  const entries = await readdir(dirPath)

  for (const entry of entries) {
    // 保留 .git 目录
    if (entry === '.git') {
      continue
    }

    await rm(path.join(dirPath, entry), { recursive: true, force: true })
  }
}

const pomXmlOptions = {
  ignoreAttributes: false,
  commentPropName: '#comment',
  cdataPropName: '#cdata',
}

export async function parsePom(file: string): Promise<PomDocument> {
  const xml = await readFile(file, 'utf8')
  const { SyntaxValidator } = await import('fast-xml-validator')
  SyntaxValidator.validate(xml)

  const { XMLParser } = await import('fast-xml-parser')
  const parser = new XMLParser({
    ...pomXmlOptions,
    parseTagValue: false,
    trimValues: false,
    tagValueProcessor: (_tag, value) => value.trim() ? value : '',
  })
  return parser.parse(xml)
}

export async function updatePom(file: string, pom: PomDocument): Promise<void> {
  const xml = await readFile(file, 'utf8')
  const { default: XMLBuilder } = await import('fast-xml-builder')
  const updated = new XMLBuilder({ ...pomXmlOptions, suppressEmptyNode: true, format: true }).build(pom)
  const output = xml.endsWith('\n') ? updated : updated.trimEnd()
  await writeFile(file, xml.includes('\r\n') ? output.replaceAll('\n', '\r\n') : output, 'utf8')
}

const TRAILING_DOT_RE = /\.$/
const IGNORED_BUILDS_RE = /Ignored build scripts:\s*([^\n│]+)/
// eslint-disable-next-line no-control-regex
const ANSI_RE = /\u001B\[[\d;]*[A-Z]/gi

export function getIgnoredBuilds(output: string): string[] {
  const match = output.replace(ANSI_RE, '').match(IGNORED_BUILDS_RE)
  if (!match?.[1]) {
    return []
  }
  return match[1]
    .split(',')
    .map(name => name.trim().replace(TRAILING_DOT_RE, ''))
    .filter(Boolean)
}
