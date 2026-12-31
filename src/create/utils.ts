import type { ResolveConfig } from '@/types.ts'
import { cancel, confirm, outro, text } from '@clack/prompts'
import { x } from 'tinyexec'

export const elasticVersion = '8.19.26'

export function cancelCreate(): never {
  cancel('Operation cancelled.')
  process.exit(1)
}

export function dockerPort(name: string, port: string): Promise<string | symbol> {
  return text({
    message: `请输入 ${name} 对外端口:`,
    placeholder: port,
    defaultValue: port,
    validate: (value) => {
      if (value && (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 65535))
        return '请输入 1 到 65535 之间的端口号'
    },
  })
}

export function dockerCommand(): Promise<boolean | symbol> {
  return confirm({ message: '是否返回 Docker 命令:', initialValue: true })
}

export function quote(value: string): string {
  return /^[\w./:=@-]+$/.test(value) ? value : `'${value.replaceAll('\'', '\'\\\'\'')}'`
}

export async function runDocker(config: ResolveConfig, args: string[], print: boolean): Promise<void> {
  if (print) {
    outro(['docker', ...args.map(quote)].join(' '))
    return
  }

  await x('docker', args, {
    nodeOptions: { cwd: config.cwd, stdio: 'inherit' },
    throwOnError: true,
  })
  outro('✨ Happy building!')
}
