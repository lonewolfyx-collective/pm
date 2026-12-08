import { createMain, defineCommand, showUsage } from 'citty'
import { defaultArgs } from '@/args/default.ts'
import { version } from '../../package.json' with { type: 'json' }

createMain(defineCommand({
  meta: {
    name: 'spring',
    version,
    description: 'Manage Spring Boot modules',
  },
  args: defaultArgs,
  subCommands: {
    'create-modules': () => import('@/commands/sub/spring/create-modules.ts').then(r => r.default),
  },
  run(ctx) {
    if (!ctx.args._.length) {
      return showUsage(ctx.cmd)
    }
  },
}))()
