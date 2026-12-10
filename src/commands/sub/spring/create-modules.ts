import { cancel, isCancel, select } from '@clack/prompts'
import { defineCommand } from 'citty'
import { defaultArgs } from '@/args/default.ts'
import { resolveMvnRepositoryPath, verifyMavenArtifactInRepo } from '@/spring/_utils.ts'
import { templates } from '@/spring/templates.ts'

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
    const template = await select({
      message: 'Select a Spring module template',
      options: templates.map(item => ({
        value: item,
        label: item.label,
        hint: item.source,
      })),
    })

    if (isCancel(template)) {
      cancel('Operation cancelled.')
      process.exitCode = 1
      return
    }

    const repository = await resolveMvnRepositoryPath(args.cwd)
    console.log(repository)

    await verifyMavenArtifactInRepo(repository, template.source, template.archetype)

    await template.create({
      cwd: args.cwd,
      repository,
      archetype: template.archetype,
      source: template.source,
    })
  },
})
