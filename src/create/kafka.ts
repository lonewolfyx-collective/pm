import type { ResolveConfig } from '@/types.ts'
import { group } from '@clack/prompts'
import { cancelCreate, dockerCommand, dockerPort, runDocker } from '@/create/utils.ts'

export async function createKafka(config: ResolveConfig): Promise<void> {
  const options = await group({
    port: () => dockerPort('kafka', '9092'),
    dockerCommand,
  }, { onCancel: cancelCreate })

  const args = [
    'run',
    '-d',
    '--name',
    'kafka',
    '-p',
    `127.0.0.1:${Number(options.port)}:19092`,
    '--restart',
    'unless-stopped',
    '-e',
    'KAFKA_NODE_ID=1',
    '-e',
    'KAFKA_PROCESS_ROLES=broker,controller',
    '-e',
    'KAFKA_LISTENERS=PLAINTEXT://:9092,CONTROLLER://:9093,HOST://:19092',
    '-e',
    `KAFKA_ADVERTISED_LISTENERS=PLAINTEXT://localhost:9092,HOST://localhost:${Number(options.port)}`,
    '-e',
    'KAFKA_LISTENER_SECURITY_PROTOCOL_MAP=PLAINTEXT:PLAINTEXT,HOST:PLAINTEXT,CONTROLLER:PLAINTEXT',
    '-e',
    'KAFKA_CONTROLLER_LISTENER_NAMES=CONTROLLER',
    '-e',
    'KAFKA_CONTROLLER_QUORUM_VOTERS=1@localhost:9093',
    '-e',
    'KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1',
    '-e',
    'KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR=1',
    '-e',
    'KAFKA_TRANSACTION_STATE_LOG_MIN_ISR=1',
  ]
  await runDocker(config, [...args, 'apache/kafka:4.1.1'], options.dockerCommand)
}
