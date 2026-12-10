import { mkdtemp, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { stripVTControlCharacters } from 'node:util'
import { defineCommand } from 'citty'
import { downloadTemplate } from 'giget'
import { x } from 'tinyexec'
import { defaultArgs } from '@/args/default.ts'
import { parsePom, updatePom } from '@/utils.ts'

const archetype = {
  groupId: 'com.lonewolfyx',
  artifactId: 'springboot-service-archetype',
  version: '1.0.0-SNAPSHOT',
}

async function isArchetypeInstalled(repository: string): Promise<boolean> {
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

export default defineCommand({
  meta: {
    name: 'create-modules',
    description: 'Create a Spring Boot service in a Maven project',
  },
  args: {
    ...defaultArgs,
    'sync-only': {
      type: 'boolean',
      description: 'Sync an existing Maven module in IntelliJ IDEA',
      default: false,
    },
  },
  async run({ args }) {
    // step 1. 检测 mvn repository 地址@
    // mvn help:evaluate -Dexpression=settings.localRepository -q -DforceStdout && echo ""
    const { stdout } = await x('mvn', [
      '-B',
      '-N',
      '-q',
      '-Dstyle.color=never',
      'org.apache.maven.plugins:maven-help-plugin:3.6.0:evaluate',
      '-Dexpression=session.repositorySession.localRepository.basedir',
      '-DforceStdout',
    ], {
      nodeOptions: { cwd: args.cwd },
      throwOnError: true,
    })
    const repository = stripVTControlCharacters(stdout).trim()
    console.log(repository)

    // step 2.
    // 根据第一步得到的 repositoryPath 地址检查是否拥有 com/lonewolfyx/springboot-service-archetype 这个文件夹？
    // 如果有 则 step 3. 否则使用 giget downloadTemplate 函数，downloadTemplate('github:lonewolfyx-template/springboot-service-archetype') 到一个临时文件夹
    // 然后去这个 springboot-service-archetype 项目里面执行 mvn -B clean install 执行完毕以后将当前这个 springboot-service-archetype 克隆的文件夹删除
    const repositoryArg = `-Dmaven.repo.local=${repository}`
    if (!(await isArchetypeInstalled(repository))) {
      const temporaryDirectory = await mkdtemp(join(tmpdir(), 'springboot-archetype-'))
      try {
        const { dir } = await downloadTemplate('github:lonewolfyx-template/springboot-service-archetype', {
          dir: join(temporaryDirectory, 'source'),
        })
        await x('mvn', ['-B', repositoryArg, 'clean', 'install'], {
          nodeOptions: { cwd: dir, stdio: 'inherit' },
          throwOnError: true,
        })

        if (!(await isArchetypeInstalled(repository))) {
          throw new Error(`Maven did not install ${archetype.artifactId}:${archetype.version} in ${repository}.`)
        }
      }
      finally {
        await rm(temporaryDirectory, { recursive: true, force: true })
      }
    }

    // step 3.
    // 根据用户运行的目录即 args.cwd 下执行 mvn -B -N archetype:generate -DarchetypeCatalog=local -DarchetypeGroupId=com.lonewolfyx -DarchetypeArtifactId=springboot-service-archetype -DarchetypeVersion=1.0.0-SNAPSHOT -DgroupId=com.example -DartifactId=order-service -Dversion=1.0.0-SNAPSHOT -Dpackage=com.example.order
    const artifactId = 'order-service'
    await x('mvn', [
      '-B',
      '-N',
      repositoryArg,
      'archetype:generate',
      '-DarchetypeCatalog=local',
      `-DarchetypeGroupId=${archetype.groupId}`,
      `-DarchetypeArtifactId=${archetype.artifactId}`,
      `-DarchetypeVersion=${archetype.version}`,
      '-DgroupId=com.example',
      `-DartifactId=${artifactId}`,
      '-Dversion=1.0.0-SNAPSHOT',
      '-Dpackage=com.example.order',
    ], {
      nodeOptions: {
        cwd: args.cwd,
        stdio: 'pipe',
      },
      throwOnError: true,
    })

    const pomFile = join(args.cwd, artifactId, 'pom.xml')
    const pom = await parsePom(pomFile)
    console.log(pom)
    const { project } = pom
    const { parent } = project

    project.name = `\${project.artifactId}`
    parent!.relativePath = '../pom.xml'
    delete project.groupId
    delete project.version
    delete project.properties
    delete project.dependencyManagement
    project.dependencies = [
      {
        dependency: [
          {
            groupId: 'com.lonewolfyx',
            artifactId: 'common',
            version: `\${revision}`,
          },
          {
            groupId: 'org.springframework.boot',
            artifactId: 'spring-boot-starter-web',
          },
          {
            groupId: 'com.alibaba.cloud',
            artifactId: 'spring-cloud-starter-alibaba-nacos-discovery',
          },
          {
            groupId: 'com.alibaba.cloud',
            artifactId: 'spring-cloud-starter-alibaba-nacos-config',
          },
          {
            groupId: 'org.springframework.cloud',
            artifactId: 'spring-cloud-starter-openfeign',
          },
          {
            groupId: 'org.springframework.cloud',
            artifactId: 'spring-cloud-starter-loadbalancer',
          },
          {
            groupId: 'com.alibaba.cloud',
            artifactId: 'spring-cloud-starter-alibaba-sentinel',
          },
        ],
      },
    ]
    await updatePom(pomFile, pom)

    // await replaceInFile({
    //   files: '.idea/misc.xml',
    //   from: /(?:^[\t ]*)?<option\s+name="ignoredFiles"\s*(?:\/>|>.*?<\/option>)(?:[\t ]*\r?\n)?/gms,
    //   to: '',
    //   allowEmptyPaths: true,
    //   glob: { cwd: args.cwd, absolute: true },
    // })

    console.log('请刷新 Maven 项目')
  },
})
