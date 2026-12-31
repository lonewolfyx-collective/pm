---
layout: home

hero:
  name: '@lonewolfyx/pm'
  text: CLI tools for Node.js and Spring Boot
  tagline: Manage Node.js dependencies, pnpm catalogs, and scripts, initialize or clean workspaces, and create Spring Boot modules in existing Maven projects.
  image:
    src: /hero-terminal.svg
    alt: Terminal examples showing Vite added to a pnpm catalog and a Spring Boot module generated in a Maven project.
    width: 520
    height: 400
    fetchpriority: high
  actions:
    - theme: brand
      text: Get Started
      link: /en/guide/getting-started
    - theme: alt
      text: CLI Cheat Sheet
      link: /en/reference/cli

features:
  - title: Package-manager aware
    details: Detects the package manager used by the current project and translates ni, remove, run, dev, build, lint, and fix into the appropriate commands.
  - title: pnpm Catalog workflows
    details: Classify, move, rename, merge, remove, and clean catalog entries while keeping package.json references aligned.
  - title: Monorepo friendly
    details: Discovers workspace projects from pnpm-workspace.yaml and supports cross-package dependency removal and package initialization.
  - title: Spring Boot modules
    details: Choose a template to generate a Spring Boot service module and register it in the Maven aggregator POM.
    link: /en/commands/spring
    linkText: See how to create a module
---

## Commands

| Command | Purpose |
| --- | --- |
| [`ni`](/en/commands/ni) | Install project dependencies or add production, development, optional, and peer dependencies |
| [`remove`](/en/commands/remove) | Remove dependencies from one or more projects and clean unreferenced catalog entries |
| [`catalog`](/en/commands/catalog) | Move, rename, remove, or clean pnpm catalogs |
| [`run`](/en/commands/scripts) | Select a package script, optionally filtering by keyword |
| [`dev`](/en/commands/scripts) | Fuzzy-find and run a script whose name matches `dev` |
| [`build`](/en/commands/scripts) | Fuzzy-find and run a script whose name matches `build` |
| [`lint`](/en/commands/scripts) | Fuzzy-find and run a script whose name matches `lint` |
| [`fix`](/en/commands/scripts) | Fuzzy-find and run a script whose name matches `fix` |
| [`clearn`](/en/commands/clearn) | Recursively delete dependency directories, build output, and caches |
| [`create`](/en/commands/create) | Download a project template or run MySQL, Redis, Elasticsearch, Kibana, Kafka, or Logstash in Docker |
| [`init`](/en/commands/init) | Initialize package configuration, project templates, workspace packages, or GitHub workflows |
| [`spring create-modules`](/en/commands/spring) | Create a Spring Boot module in an existing Maven project |

::: tip Command spelling
The published command is named `clearn`, including the letter `r`. Enter it exactly as shown.
:::
