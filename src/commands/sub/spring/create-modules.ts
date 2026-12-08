import { defineCommand } from 'citty'
import { x } from 'tinyexec'
import { defaultArgs } from '@/args/default.ts'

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
    const repositoryPath = await x('mvn', [
      'help:evaluate',
      '-Dexpression=settings.localRepository',
      '-q',
      '-DforceStdout',
    ], {
      nodeOptions: {
        stdio: 'pipe',
        cwd: args.cwd,
      },
    }).then(r => r.stdout)

    console.log(repositoryPath)

    // step 2.
    // 根据第一步得到的 repositoryPath 地址检查是否拥有 com/lonewolfyx/springboot-service-archetype 这个文件夹？
    // 如果有 则 step 3. 否则使用 giget downloadTemplate 函数，downloadTemplate('github:lonewolfyx-template/springboot-service-archetype') 到一个临时文件夹
    // 然后去这个 springboot-service-archetype 项目里面执行 mvn -B clean install 执行完毕以后将当前这个 springboot-service-archetype 克隆的文件夹删除

    // step 3.
    // 根据用户运行的目录即 args.cwd 下执行 mvn -B -N archetype:generate -DarchetypeCatalog=local -DarchetypeGroupId=com.lonewolfyx -DarchetypeArtifactId=springboot-service-archetype -DarchetypeVersion=1.0.0-SNAPSHOT -DgroupId=com.example -DartifactId=order-service -Dversion=1.0.0-SNAPSHOT -Dpackage=com.example.order
  },
})
