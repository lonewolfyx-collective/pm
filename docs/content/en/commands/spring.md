# spring: Create a Spring Boot Module

`spring create-modules` interactively scaffolds a Spring Boot service in an existing Maven project. The current `Microservice Modules` template generates one child module named `order-service` per run.

## Prerequisites

- Install a JDK and Maven, then verify that `mvn -v` works in your terminal. The template's installation instructions specify JDK 17 or later and Maven 3.9. See the [template repository](https://github.com/lonewolfyx-template/springboot-service-archetype#readme).
- The target directory should contain a valid `pom.xml` with `<packaging>` set to `pom`. Run the command in the Maven aggregator directory that should own the child module, or point to it with `--cwd`.
- Installing the template for the first time requires access to GitHub. Maven also needs access to the configured artifact repositories when plugins or dependencies are missing locally.

## Usage

```bash
# Run from the Maven aggregator directory
spring create-modules

# Target a Maven project from another directory
spring create-modules --cwd ./my-maven-project

# Show help and the installed version
spring --help
spring create-modules --help
spring --version
```

At the `Select a Spring module template` prompt, select `Microservice Modules` and press Enter. Cancelling the selection exits with status `1`.

| Option | Description |
| --- | --- |
| `-c, --cwd <dir>` | Set the Maven working directory. It defaults to the terminal's current directory, which also serves as the base for relative paths. |
| `--sync-only` | Listed in help for syncing an existing IntelliJ IDEA module. It defaults to `false`. Sync is unimplemented, so passing this flag still runs module creation. |

## What the Command Changes

1. Resolve and print the local repository Maven is using. If the repository is missing a valid JAR or POM for `com.lonewolfyx:springboot-service-archetype:1.0.0-SNAPSHOT`, download the template source from GitHub and run `mvn clean install` to install the archetype into that repository.
2. Run Maven's `archetype:generate` to create `<dir>/order-service/`. Maven registers `<module>order-service</module>` in the aggregator's `pom.xml`. The generation coordinates are fixed at `com.example:order-service:1.0.0-SNAPSHOT`, with `com.example.order` as the Java package. See the [Maven Archetype Plugin documentation](https://maven.apache.org/archetype/maven-archetype-plugin/specification/generate.html).
3. Rewrite `order-service/pom.xml` to set the module's `name` to `${project.artifactId}` and the parent POM path to `../pom.xml`. Remove the module's own `groupId`, `version`, `properties`, and `dependencyManagement`, and replace its dependency list. The resulting module inherits its `groupId` and `version` from the parent POM.

To build the generated module, the parent project needs to manage dependency versions for Spring Boot Web, Nacos discovery and configuration, OpenFeign, LoadBalancer, and Sentinel. The module also depends on `com.lonewolfyx:common:${revision}`, so define `revision` and make that version of `common` resolvable by Maven. To run the generated tests, supply any test dependencies imported by the generated sources.

On completion, the command prints `请刷新 Maven 项目` (refresh the Maven project). If the project is open in IntelliJ IDEA, reload it in the Maven tool window so the IDE picks up the new module.

::: warning The command changes project files
Use a target project that does not already contain `order-service`. If generation fails, check the module directory and the aggregator's `pom.xml` for partial changes before retrying.
:::
