# spring：创建 Spring Boot 模块

`spring create-modules` 在现有 Maven 项目中交互创建 Spring Boot 服务。目前可以选择 `Microservice Modules` 模板，每次生成一个名为 `order-service` 的子模块。

## 使用前准备

- 安装 JDK 和 Maven，并确认终端能运行 `mvn -v`。模板的安装说明要求 JDK 17 或更高版本和 Maven 3.9。详见 [模板仓库](https://github.com/lonewolfyx-template/springboot-service-archetype#readme)。
- 目标目录应包含可用的 `pom.xml`，且其中的 `<packaging>` 为 `pom`。在希望挂载子模块的聚合项目目录执行命令，或用 `--cwd` 指定该目录。
- 首次安装模板需要访问 GitHub。如果本地缺少 Maven 插件或依赖，也需要能访问相应的 Maven 仓库。

## 用法

```bash
# 在 Maven 聚合项目目录中执行
spring create-modules

# 从其他目录指定 Maven 项目
spring create-modules --cwd ./my-maven-project

# 查看帮助和版本
spring --help
spring create-modules --help
spring --version
```

看到 `Select a Spring module template` 时，选择 `Microservice Modules` 并按 Enter。取消选择时，命令以退出码 `1` 结束。

| 选项 | 说明 |
| --- | --- |
| `-c, --cwd <dir>` | 指定 Maven 工作目录，默认为当前终端目录。相对路径以当前终端目录为基准。 |
| `--sync-only` | 帮助中声明为同步 IntelliJ IDEA 里的现有模块，默认为 `false`。当前尚未实现同步，传入此选项仍会执行模块创建流程。 |

## 执行流程与生成结果

1. 查询并输出 Maven 实际使用的本地仓库路径。如果仓库中缺少 `com.lonewolfyx:springboot-service-archetype:1.0.0-SNAPSHOT` 的有效 JAR 或 POM，命令会从 GitHub 下载模板源码，并执行 `mvn clean install` 将模板安装到同一本地仓库。
2. 调用 Maven 的 `archetype:generate` 生成 `<dir>/order-service/`，并由 Maven 在聚合项目的 `pom.xml` 中登记 `<module>order-service</module>`。生成时传入的坐标是 `com.example:order-service:1.0.0-SNAPSHOT`，Java 包名是 `com.example.order`。这些值目前固定。详见 [Maven Archetype Plugin 文档](https://maven.apache.org/archetype/maven-archetype-plugin/specification/generate.html)。
3. 重写 `order-service/pom.xml`，将模块的 `name` 设为 `${project.artifactId}`，将父 POM 的相对路径设为 `../pom.xml`。随后移除子模块的 `groupId`、`version`、`properties` 和 `dependencyManagement`，并替换依赖列表。生成后的模块从父 POM 继承 `groupId` 和 `version`。

准备构建生成的模块时，父项目需要提供 Spring Boot Web、Nacos 服务发现和配置、OpenFeign、LoadBalancer 及 Sentinel 的依赖版本管理。模块还依赖 `com.lonewolfyx:common:${revision}`，因此需要定义 `revision` 属性，并确保 Maven 能解析对应版本的 `common`。如果要运行模板生成的测试，请补齐测试源码引用的依赖。

命令结束时会提示 `请刷新 Maven 项目`。如果在 IntelliJ IDEA 中打开了项目，请在 Maven 工具窗口重新加载项目，让 IDE 识别新模块。

::: warning 项目文件会被修改
请使用尚未包含 `order-service` 模块的项目目录。生成失败后，先检查目标目录和聚合项目的 `pom.xml` 是否留下了部分变更，再重试。
:::
