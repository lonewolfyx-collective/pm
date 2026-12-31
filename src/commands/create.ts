import type { CreateStrategy } from '@/types.ts'
import { cancel, isCancel } from '@clack/prompts'
import { createElasticsearch } from '@/create/elasticsearch.ts'
import { createKafka } from '@/create/kafka.ts'
import { createKibana } from '@/create/kibana.ts'
import { createLogstash } from '@/create/logstash.ts'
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
  {
    matches: name => name === 'elasticsearch',
    run: createElasticsearch,
  },
  {
    matches: name => name === 'kafka' || name === 'kafaka',
    run: createKafka,
  },
  {
    matches: name => name === 'kibana',
    run: createKibana,
  },
  {
    matches: name => name === 'logstash',
    run: createLogstash,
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
