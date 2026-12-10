import type { resolveTemplateCreateOptions } from '@/spring/_types.ts'
import { join } from 'node:path'
import {
  createSpringBootModules,
  parsePom,
  updatePom,
} from '@/spring/_utils.ts'

// const archetype = {
//   groupId: 'com.lonewolfyx',
//   artifactId: 'springboot-service-archetype',
//   version: '1.0.0-SNAPSHOT',
// }

export async function createSpringBootMicroserviceModules(options: resolveTemplateCreateOptions): Promise<void> {
  const { cwd, repository, archetype } = options

  const artifactId = 'order-service'
  // TODO 后续此函数也可以移除
  await createSpringBootModules({
    cwd,
    repository,
    archetype,
    groupId: 'com.example',
    artifactId,
  })
  // await x('mvn', [
  //   '-B',
  //   '-N',
  //   repositoryArg,
  //   'archetype:generate',
  //   '-DarchetypeCatalog=local',
  //   `-DarchetypeGroupId=${archetype.groupId}`,
  //   `-DarchetypeArtifactId=${archetype.artifactId}`,
  //   `-DarchetypeVersion=${archetype.version}`,
  //   '-DgroupId=com.example',
  //   `-DartifactId=${artifactId}`,
  //   '-Dversion=1.0.0-SNAPSHOT',
  //   '-Dpackage=com.example.order',
  // ], {
  //   nodeOptions: {
  //     cwd,
  //     stdio: 'pipe',
  //   },
  //   throwOnError: true,
  // })

  const pomFile = join(cwd, artifactId, 'pom.xml')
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

  console.log('请刷新 Maven 项目')
}
