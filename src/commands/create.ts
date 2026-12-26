import type { CreateStrategy } from '@/types.ts'
import { cancel, isCancel } from '@clack/prompts'
import { createMysql } from '@/create/mysql.ts'
import { createRedis } from '@/create/redis.ts'
import { createFromTemplate } from '@/create/template.ts'
import { runCommand } from '@/run.ts'
import { choicesTemplate } from '@/template.ts'

const strategies: CreateStrategy[] = [
  {
    matches: name => name === 'mysql',
    run: createMysql,
  },
  {
    matches: name => name === 'redis',
    run: createRedis,
  },
]

runCommand('create', async (config) => {
  const selection = await choicesTemplate()

  if (isCancel(selection.name)) {
    cancel('Operation cancelled.')
    process.exit(1)
  }

  const create = strategies.find(strategy => strategy.matches(selection.name))?.run ?? createFromTemplate
  await create(config, selection)
})
