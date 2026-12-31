import type { ResolveConfig } from '@/types.ts'
import { statSync } from 'node:fs'
import { resolve } from 'node:path'
import { group, text } from '@clack/prompts'
import { cancelCreate, dockerCommand, dockerPort, elasticVersion, runDocker } from '@/create/utils.ts'

export async function createLogstash(config: ResolveConfig): Promise<void> {
  const options = await group({
    port: () => dockerPort('logstash', '5044'),
    pipeline: () => text({
      message: '请输入 Logstash pipeline 配置文件路径（回车使用默认配置）:',
      validate: (value) => {
        if (value && !statSync(resolve(config.cwd, value), { throwIfNoEntry: false })?.isFile())
          return '请输入有效的配置文件路径'
      },
    }),
    dockerCommand,
  }, { onCancel: cancelCreate })

  const args = [
    'run',
    '-d',
    '--name',
    'logstash',
    '-p',
    `127.0.0.1:${Number(options.port)}:5044`,
    '--restart',
    'unless-stopped',
  ]

  if (options.pipeline) {
    const path = resolve(config.cwd, options.pipeline)
    args.push('-v', `${path}:/usr/share/logstash/pipeline/logstash.conf:ro`)
  }

  await runDocker(config, [
    ...args,
    `docker.elastic.co/logstash/logstash:${elasticVersion}`,
  ], options.dockerCommand)
}
