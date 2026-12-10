import type { PnpmWorkspaceSpecification } from '@schemastore/pnpm-workspace'
import type { ArgsDef, CommandContext, CommandMeta as CommandMetaData } from 'citty'
import type { TemplateInfo } from 'giget'
import type { DetectResult } from 'package-manager-detector'
import type { PackageJson } from 'pkg-types'
import type { Document, YAMLMap } from 'yaml'
import type { defaultArgs } from '@/args/default.ts'

export interface ResolveConfig {
  cwd: string
  detect: DetectResult
  packages: string[]
  monorepo: {
    status: boolean
    file: string
    workspaceConfig: PnpmWorkspaceSpecification
    workspace: {
      label: string
      path: string
    }[]
    package: {
      name: string
      file: string
      info: Required<Pick<PackageJson, 'dependencies' | 'devDependencies' | 'peerDependencies' | 'optionalDependencies'>>
    }[]
  }
}

export type commandMeta = Required<Pick<CommandMetaData, 'name' | 'description'>>

export type DefaultArgs = typeof defaultArgs

export type CommandArgs<T extends ArgsDef = DefaultArgs> = Omit<T, keyof DefaultArgs> & DefaultArgs

export type CommandHandler<T extends ArgsDef = CommandArgs> = (
  config: ResolveConfig,
  ctx: CommandContext<CommandArgs<T>>,
) => Promise<void>

export type commandOrMeta = string | commandMeta

export type PackageManageCommandParameters<T extends ArgsDef = ArgsDef>
  = | [commandOrMeta: commandOrMeta, fn: CommandHandler]
    | [commandOrMeta: commandOrMeta, args: T, fn: CommandHandler<T>]

export interface ResolvedCommand {
  command: string
  args: string[]
}

export interface CatalogWorkspace {
  file: string
  document: Document
  catalogs: {
    name: string
    path: string[]
    entries: YAMLMap
    used: Set<string>
  }[]
  manifests: {
    file: string
    original: string
    data: ResolveConfig['monorepo']['package'][number]['info']
  }[]
}

export interface CatalogOption {
  value: string
  label: string
  hint: string
  // Exact package names or prefixes ending in *, e.g. @eslint/*.
  packages?: string[]
}

export interface GithubTemplateData {
  name: string
  download_url: string
}

export type TemplateData = Exclude<TemplateInfo, ['tar']> & {
  tar: string
  description: string
}

export interface ResolveTemplate {
  templates: Record<string, TemplateData>
  name: string
}

export interface MavenParent {
  groupId: string
  artifactId: string
  version: string
  relativePath?: string
}

export interface MavenDependency {
  groupId: string
  artifactId: string
  version?: string
  type?: string
  scope?: string
}

export interface MavenDependencies {
  dependency: MavenDependency[]
}

export interface MavenPlugin {
  groupId: string
  artifactId: string
  version?: string
}

export interface PomDocument {
  project: {
    modelVersion: string
    parent?: MavenParent
    groupId?: string
    artifactId: string
    version?: string
    name?: string
    properties?: Record<string, string>
    dependencyManagement?: {
      dependencies: MavenDependencies[]
    }
    dependencies?: MavenDependencies[]
    build?: {
      plugins: MavenPlugin[]
    }
  }
}
