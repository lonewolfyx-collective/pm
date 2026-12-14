import type { ResolveConfig, ResolveTemplate } from '@/types.ts'
import { cancel, isCancel, outro, text } from '@clack/prompts'
import { ProjectBuilder } from '@/create/index.ts'

export async function createFromTemplate(config: ResolveConfig, { name, templates }: ResolveTemplate): Promise<void> {
  const template = templates[name]!
  const { defaultDir } = template
  const dir = await text({
    message: 'Where would you like to create your project?',
    placeholder: `./${defaultDir}`,
    defaultValue: defaultDir,
  })

  if (isCancel(dir)) {
    cancel('Operation cancelled.')
    process.exit(1)
  }

  await new ProjectBuilder(config)
    .withTemplate(name, template)
    .withDirectory(dir)
    .initialProject()

  outro('✨ Happy building!')
}
