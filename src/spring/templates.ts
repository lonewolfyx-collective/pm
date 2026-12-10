import type { templateItem } from '@/spring/_types.ts'
import { createSpringBootMicroserviceModules } from '@/spring/templates/microservice.ts'

export const templates: templateItem[] = [
  {
    label: 'Microservice Modules',
    source: 'github:lonewolfyx-template/springboot-service-archetype',
    archetype: {
      groupId: 'com.lonewolfyx',
      artifactId: 'springboot-service-archetype',
      version: '1.0.0-SNAPSHOT',
    },
    create: createSpringBootMicroserviceModules,
  },
]
