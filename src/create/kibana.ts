import type { ResolveConfig } from '@/types.ts'
import { Buffer } from 'node:buffer'
import { confirm, group, outro, password, text } from '@clack/prompts'
import { ofetch } from 'ofetch'
import { cancelCreate, dockerCommand, dockerPort, elasticVersion, quote, runDocker } from '@/create/utils.ts'

export async function createKibana(config: ResolveConfig): Promise<void> {
  const options = await group<{
    secure: boolean | symbol
    port: string | symbol
    password: string | symbol | undefined
    address: string | symbol
    dockerCommand: boolean | symbol
  }>({
    secure: () => confirm({ message: '是否开启 kibana 安全登录:', initialValue: false }),
    port: () => dockerPort('kibana', '5601'),
    password: ({ results }) => results.secure
      ? password({
          message: '请输入 Elasticsearch 的 elastic 登录密码:',
          validate: value => value?.trim() && value.length >= 6 ? undefined : '请输入至少 6 个字符的密码',
        })
      : undefined,
    address: () => text({
      message: '请输入 Elasticsearch 对外地址:',
      placeholder: 'http://localhost:9200',
      defaultValue: 'http://localhost:9200',
      validate: (value) => {
        if (!value)
          return
        const url = URL.parse(value)
        if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash)
          return '请输入不含账号、密码或查询参数的 HTTP 或 HTTPS 地址'
      },
    }),
    dockerCommand,
  }, { onCancel: cancelCreate })

  const args = [
    'run',
    '-d',
    '--name',
    'kibana',
    '-p',
    `127.0.0.1:${Number(options.port)}:5601`,
    '--restart',
    'unless-stopped',
  ]

  const image = `docker.elastic.co/kibana/kibana:${elasticVersion}`
  const url = new URL(options.address)
  const address = url.href.replace(/\/$/, '')

  if (['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    url.hostname = 'host.docker.internal'
    args.push('--add-host', 'host.docker.internal:host-gateway')
  }

  args.push('-e', `ELASTICSEARCH_HOSTS=${JSON.stringify([url.href])}`)

  if (options.secure) {
    const tokenUrl = `${address}/_security/service/elastic/kibana/credential/token`

    // Kibana uses a service token for its backend connection. The elastic account is for browser login.
    if (options.dockerCommand) {
      const parseToken = 'JSON.parse(require("node:fs").readFileSync(0, "utf8")).token.value'
      const tokenCommand = `token=$(curl -fsS -X POST -u ${quote(`elastic:${options.password}`)} ${quote(tokenUrl)} | node -p ${quote(parseToken)})`
      outro(`${tokenCommand} && docker ${args.map(quote).join(' ')} -e "ELASTICSEARCH_SERVICEACCOUNTTOKEN=$token" ${image}`)
      return
    }

    const { token } = await ofetch<{ token: { value: string } }>(tokenUrl, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`elastic:${options.password}`).toString('base64')}`,
      },
      redirect: 'error',
    })
    args.push('-e', `ELASTICSEARCH_SERVICEACCOUNTTOKEN=${token.value}`)
  }

  await runDocker(config, [...args, image], options.dockerCommand)
}
