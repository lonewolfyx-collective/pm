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

export interface MavenArchetype {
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
      plugins: MavenArchetype[]
    }
  }
}

export interface createSpringBootOptions {
  cwd: string
  repository: string
  archetype: {
    groupId: string
    artifactId: string
    version: string
  }
  groupId: string
  artifactId: string
}

export interface resolveTemplateCreateOptions {
  cwd: string
  repository: string
  archetype: Required<MavenArchetype>
  source: string
}

export interface templateItem {
  label: string
  source: string
  archetype: Required<MavenArchetype>
  create: (options: resolveTemplateCreateOptions) => Promise<void>
}
