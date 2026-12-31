---
layout: home

hero:
  name: '@lonewolfyx/pm'
  text: Node.js 与 Spring Boot 项目的 CLI
  tagline: 管理 Node.js 项目的依赖、pnpm catalog 和脚本，初始化或清理工作区，也能在现有 Maven 项目中创建 Spring Boot 模块。
  image:
    src: /hero-terminal.svg
    alt: 在终端中将 Vite 加入 pnpm catalog，并在 Maven 项目中生成 Spring Boot 模块。
    width: 520
    height: 400
    fetchpriority: high
  actions:
    - theme: brand
      text: 快速开始
      link: /guide/getting-started
    - theme: alt
      text: CLI 速查
      link: /reference/cli

features:
  - title: 包管理器感知
    details: 自动检测当前项目使用的包管理器，并将 ni、remove、run、dev、build、lint 和 fix 转换成对应命令。
  - title: pnpm Catalog 工作流
    details: 支持依赖分类、迁移、重命名、合并、删除与无用项清理，并同步 package.json 引用。
  - title: Monorepo 友好
    details: 根据 pnpm-workspace.yaml 发现工作区项目，支持跨包移除依赖和创建包清单。
  - title: Spring Boot 模块
    details: 在 Maven 聚合项目中选择模板，生成 Spring Boot 服务子模块并登记到聚合项目的 POM。
    link: /commands/spring
    linkText: 查看模块创建用法
---

## 命令一览

| 命令 | 用途 |
| --- | --- |
| [`ni`](/commands/ni) | 安装项目依赖，或添加生产、开发、可选、peer 依赖 |
| [`remove`](/commands/remove) | 从一个或多个项目移除依赖，并清理失去引用的 catalog 项 |
| [`catalog`](/commands/catalog) | 迁移、重命名、删除或清理 pnpm catalog |
| [`run`](/commands/scripts) | 交互选择项目脚本，支持传入关键词模糊匹配 |
| [`dev`](/commands/scripts) | 模糊查找并运行名称匹配 `dev` 的脚本 |
| [`build`](/commands/scripts) | 模糊查找并运行名称匹配 `build` 的脚本 |
| [`lint`](/commands/scripts) | 模糊查找并运行名称匹配 `lint` 的脚本 |
| [`fix`](/commands/scripts) | 模糊查找并运行名称匹配 `fix` 的脚本 |
| [`clearn`](/commands/clearn) | 递归删除依赖目录、构建产物和缓存 |
| [`create`](/commands/create) | 下载项目模板，或用 Docker 启动 MySQL、Redis、Elasticsearch、Kibana、Kafka 和 Logstash |
| [`init`](/commands/init) | 初始化包配置、项目模板、工作区包或 GitHub 工作流 |
| [`spring create-modules`](/commands/spring) | 在现有 Maven 项目中创建 Spring Boot 模块 |
