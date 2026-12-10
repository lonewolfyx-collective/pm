import type { createSpringBootOptions, MavenArchetype, PomDocument } from '@/spring/_types'
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { stripVTControlCharacters } from 'node:util'
import { downloadTemplate } from 'giget'
import { x } from 'tinyexec'

/**
 * Resolve Maven repository path
 * @param cwd
 */
export async function resolveMvnRepositoryPath(cwd: string): Promise<string> {
  const { stdout } = await x('mvn', [
    '-B',
    '-N',
    '-q',
    '-Dstyle.color=never',
    'org.apache.maven.plugins:maven-help-plugin:3.6.0:evaluate',
    '-Dexpression=session.repositorySession.localRepository.basedir',
    '-DforceStdout',
  ], {
    nodeOptions: { cwd },
    throwOnError: true,
  })

  return stripVTControlCharacters(stdout).trim() || ''
}

const pomXmlOptions = {
  ignoreAttributes: false,
  commentPropName: '#comment',
  cdataPropName: '#cdata',
}

/**
 * Parse pom.xml
 * @param file
 */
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

/**
 * Update pom.xml
 * @param file
 * @param pom
 */
export async function updatePom(file: string, pom: PomDocument): Promise<void> {
  const xml = await readFile(file, 'utf8')
  const { default: XMLBuilder } = await import('fast-xml-builder')
  const updated = new XMLBuilder({ ...pomXmlOptions, suppressEmptyNode: true, format: true }).build(pom)
  const output = xml.endsWith('\n') ? updated : updated.trimEnd()
  await writeFile(file, xml.includes('\r\n') ? output.replaceAll('\n', '\r\n') : output, 'utf8')
}

export async function isArchetypeInstalled(repository: string, archetype: Required<MavenArchetype>): Promise<boolean> {
  const { groupId, artifactId, version } = archetype
  const directory = join(repository, ...groupId.split('.'), artifactId, version)
  const files = await Promise.all(['jar', 'pom'].map(async (extension) => {
    try {
      const file = await stat(join(directory, `${artifactId}-${version}.${extension}`))
      return file.isFile() && file.size > 0
    }
    catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
        return false
      }
      throw error
    }
  }))
  return files.every(Boolean)
}

/**
 * Verify Maven artifact in repository
 * @param repository Repository path
 * @param source Template source
 * @param archetype Maven archetype
 */
export async function verifyMavenArtifactInRepo(repository: string, source: string, archetype: Required<MavenArchetype>): Promise<void> {
  const repositoryArg = `-Dmaven.repo.local=${repository}`
  if (!(await isArchetypeInstalled(repository, archetype))) {
    const temporaryDirectory = await mkdtemp(join(tmpdir(), 'springboot-archetype-'))
    try {
      const { dir } = await downloadTemplate(source, {
        dir: join(temporaryDirectory, 'source'),
      })
      await x('mvn', ['-B', repositoryArg, 'clean', 'install'], {
        nodeOptions: {
          cwd: dir,
          stdio: 'inherit',
        },
        throwOnError: true,
      })

      if (!(await isArchetypeInstalled(repository, archetype))) {
        throw new Error(`Maven did not install ${archetype.artifactId}:${archetype.version} in ${repository}.`)
      }
    }
    finally {
      await rm(temporaryDirectory, { recursive: true, force: true })
    }
  }
}

/**
 * Create Spring Boot modules using Maven archetype
 * @param options
 */
export async function createSpringBootModules(options: createSpringBootOptions): Promise<void> {
  const repositoryArg = `-Dmaven.repo.local=${options.repository}`
  await x('mvn', [
    '-B',
    '-N',
    repositoryArg,
    'archetype:generate',
    '-DarchetypeCatalog=local',
    `-DarchetypeGroupId=${options.archetype.groupId}`,
    `-DarchetypeArtifactId=${options.archetype.artifactId}`,
    `-DarchetypeVersion=${options.archetype.version}`,
    `-DgroupId=${options.groupId}`,
    `-DartifactId=${options.artifactId}`,
    '-Dversion=1.0.0-SNAPSHOT',
    '-Dpackage=com.example.order',
  ], {
    nodeOptions: {
      cwd: options.cwd,
      stdio: 'pipe',
    },
    throwOnError: true,
  })
}
