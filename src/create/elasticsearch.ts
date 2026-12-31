import type { ResolveConfig } from '@/types.ts'
import { confirm, group, password } from '@clack/prompts'
import { cancelCreate, dockerCommand, dockerPort, elasticVersion, runDocker } from '@/create/utils.ts'

export async function createElasticsearch(config: ResolveConfig): Promise<void> {
  const options = await group<{
    secure: boolean | symbol
    port: string | symbol
    password: string | symbol | undefined
    dockerCommand: boolean | symbol
  }>({
    secure: () => confirm({ message: '是否开启 elasticsearch 安全登录:', initialValue: false }),
    port: () => dockerPort('elasticsearch', '9200'),
    password: ({ results }) => results.secure
      ? password({
          message: '请设置 elastic 登录密码:',
          validate: value => value?.trim() && value.length >= 6 ? undefined : '请输入至少 6 个字符的密码',
        })
      : undefined,
    dockerCommand,
  }, {
    onCancel: cancelCreate,
  })

  const args = [
    'run',
    '-d',
    '--name',
    'elasticsearch',
    '-p',
    `127.0.0.1:${Number(options.port)}:9200`,
    '--restart',
    'unless-stopped',
    '-v',
    'elasticsearch:/usr/share/elasticsearch/data',
    '-e',
    'discovery.type=single-node',
    '-e',
    `xpack.security.enabled=${options.secure}`,
    '-e',
    'xpack.security.http.ssl.enabled=false',
    '-e',
    'xpack.security.transport.ssl.enabled=false',
  ]
  if (options.secure)
    args.push('-e', `ELASTIC_PASSWORD=${options.password}`)
  await runDocker(config, [...args, `docker.elastic.co/elasticsearch/elasticsearch:${elasticVersion}`], options.dockerCommand)
}
