import type { ResolveConfig } from '@/types.ts'
import { cancel, confirm, group, outro, text } from '@clack/prompts'
import { x } from 'tinyexec'

export async function createRedis(config: ResolveConfig): Promise<void> {
  const redis = await group<{
    setPassword: boolean | symbol
    password: string | symbol | undefined
    port: string | symbol
    dockerCommand: boolean | symbol
  }>({

    setPassword: () => confirm({
      message: '是否设置 Redis 密码:',
      initialValue: false,
    }),
    password: ({ results }) => results.setPassword
      ? text({
          message: '请输入 Redis 密码:',
          validate: value => value?.trim() ? undefined : '请输入非空密码',
        })
      : undefined,
    port: () => text({
      message: '请输入 Redis 端口:',
      placeholder: '6379',
      defaultValue: '6379',
      validate: (value) => {
        if (value && (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 65535)) {
          return '请输入 1 到 65535 之间的端口号'
        }
      },
    }),
    dockerCommand: () => confirm({
      message: '是否返回 Docker 命令:',
      initialValue: true,
    }),
  }, {
    onCancel: () => {
      cancel('Operation cancelled.')
      process.exit(1)
    },
  })

  const dockerParams = [
    'run',
    '-d',
    '--name',
    'redis',
    '-p',
    `127.0.0.1:${redis.port}:6379`,
    '-v',
    'redis:/data',
    '--restart',
    'unless-stopped',
    'redis:latest',
  ]
  if (redis.password) {
    dockerParams.push('redis-server', '--requirepass', redis.password)
  }

  if (redis.dockerCommand) {
    const command = ['docker', ...dockerParams]
    if (redis.password) {
      command[command.length - 1] = `'${redis.password.replaceAll('\'', '\'\\\'\'')}'`
    }
    outro(command.join(' '))
    return
  }

  await x('docker', dockerParams, {
    nodeOptions: {
      cwd: config.cwd,
      stdio: 'inherit',
    },
    throwOnError: true,
  })
  outro('✨ Happy building!')
}
