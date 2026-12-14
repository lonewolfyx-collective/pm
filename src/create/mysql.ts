import type { ResolveConfig } from '@/types.ts'
import { confirm, group, outro, text } from '@clack/prompts'
import { x } from 'tinyexec'

export async function createMysql(config: ResolveConfig): Promise<void> {
  const mysql = await group({
    database: () => text({
      message: '请输入数据库名称:',
      placeholder: 'database',
      defaultValue: 'database',
    }),
    root_password: () => text({
      message: '请输入 Root 密码:',
      placeholder: '123456789',
      defaultValue: '123456789',
    }),
    database_user: () => text({
      message: '请输入数据库用户名:',
      placeholder: 'user',
      defaultValue: 'user',
    }),
    database_password: () => text({
      message: '请输入数据库密码:',
      placeholder: '123456789',
      defaultValue: '123456789',
    }),
    port: () => text({
      message: '请输入数据库端口:',
      placeholder: '3306',
      defaultValue: '3306',
    }),
    docker_command: () => confirm({
      message: '是否返回 Docker 命令:',
      initialValue: true,
    }),
  })
  const dockerParams = [
    'run',
    '-d',
    '--name',
    mysql.database,
    '-e',
    `MYSQL_ROOT_PASSWORD=${mysql.root_password}`,
    '-e',
    `MYSQL_DATABASE=${mysql.database}`,
    '-e',
    `MYSQL_USER=${mysql.database_user}`,
    '-e',
    `MYSQL_PASSWORD=${mysql.database_password}`,
    '-p',
    `${mysql.port}:3306`,
    '-v',
    'mysql:/var/lib/mysql',
    '--restart',
    'unless-stopped',
    'mysql:latest',
    '--character-set-server=utf8mb4',
    '--collation-server=utf8mb4_unicode_520_ci',
  ]
  if (mysql.docker_command) {
    outro([
      'docker',
      ...dockerParams,
    ].join(' '))
    process.exit(1)
  }

  await x('docker', dockerParams, {
    nodeOptions: {
      cwd: config.cwd,
      stdio: 'inherit',
    },
  })

  outro('✨ Happy building!')
  process.exit(1)
}
