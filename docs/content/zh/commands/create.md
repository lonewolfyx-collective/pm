# create：创建项目或启动 Docker 服务

运行 `create`，选择项目模板下载文件，或选择服务生成 Docker 命令或直接启动容器。

## 用法

```bash
create
create --cwd ./apps
```

命令从 `lonewolfyx-template/starter` 仓库的 `templates` 目录获取模板定义，因此需要网络连接。模板列表以实际获取的内容为准。

## 用 Docker 创建服务

直接启动容器前，请确认本机已安装 Docker 并启动 Docker 服务。

服务选项取决于远程模板列表。对应的 JSON 文件加入远程仓库后，才会在菜单中出现。例如，`elasticsearch.json` 对应 `elasticsearch`。Kafka 支持 `kafka` 和 `kafaka` 两种模板名。

以下四个服务默认只打印命令。最后一步选择「否」会执行 `docker run`，在后台启动容器。容器名使用服务名，端口绑定到 `127.0.0.1`。直接回车使用默认端口，也可以输入 1 到 65535 之间的整数。

| 选项 | 默认本机端口 | 容器端口 | 镜像版本 |
| --- | --- | --- | --- |
| `elasticsearch` | 9200 | 9200 | 8.19.26 |
| `kibana` | 5601 | 5601 | 8.19.26 |
| `kafka` | 9092 | 19092 | 4.1.1 |
| `logstash` | 5044 | 5044 | 8.19.26 |

### Elasticsearch 和 Kibana

1. 先选择 `elasticsearch`。安全登录默认关闭。输入对外端口后，如果启用了安全登录，设置至少 6 个字符的 `elastic` 密码。Elasticsearch 以单节点运行，数据保存在名为 `elasticsearch` 的 Docker 卷中。
2. 等 Elasticsearch 就绪后，再运行 `create` 并选择 `kibana`。安全登录选项应与 Elasticsearch 一致。输入 Kibana 端口，启用安全登录时填写同一个 `elastic` 密码。
3. 输入 Elasticsearch 对外地址，默认是 `http://localhost:9200`。例如，Elasticsearch 使用本机端口 19200 时，填写 `http://localhost:19200`。Kibana 容器通过 `host.docker.internal` 访问本机服务，Docker 环境需要支持这个地址。
4. 打开 `http://localhost:5601`，或将 5601 换成你选择的端口。启用安全登录时，用 `elastic` 和设置的密码登录。

安全模式下，Kibana 启动前会向 Elasticsearch 申请服务令牌。选择只打印命令时，执行输出的命令才会申请令牌，这一步需要 `curl` 和 Node.js。

::: warning 本地开发配置
Elasticsearch 使用 HTTP。密码输入时会隐藏，但生成的命令包含明文密码。分享命令前请替换密码。
:::

### Kafka

选择 `kafka`，输入对外端口。单节点 Kafka 使用 KRaft 模式。本机客户端连接 `localhost:9092`，自定义端口时使用实际填写的端口。容器内的 Kafka 工具连接 `localhost:9092`。

### Logstash

选择 `logstash`，输入对外端口后填写 pipeline 配置文件路径。回车使用默认配置，接收 Beats 事件并输出到标准输出。

自定义配置文件以只读方式挂载。相对路径以 `--cwd` 指定的目录为基准，默认是当前目录。例如，运行 `create --cwd ./apps` 并输入 `pipeline.conf`，会挂载 `./apps/pipeline.conf`。配置中的输入端口应为容器端口 `5044`。

## 用 Docker 创建 Redis

运行 `create` 并选择 `redis`。

1. **是否设置 Redis 密码** 默认选「否」。选「是」后输入密码，不能留空或只输入空白字符。
2. **请输入 Redis 端口** 直接回车使用本机端口 `6379`，也可输入 `1` 到 `65535` 之间的整数。容器内端口固定为 `6379`。
3. **是否返回 Docker 命令** 默认选「是」，只打印命令。选「否」会立即执行 `docker run`，在后台启动容器。

::: warning 密码以明文显示
输入时终端会显示密码。生成的命令也会在 `--requirepass` 后包含密码，分享前请用占位符替换密码。
:::

例如，跳过密码、输入端口 `6380` 并选择输出命令，会得到以下结果。复制执行后，可通过 `127.0.0.1:6380` 连接 Redis。

```bash
docker run -d --name redis -p 127.0.0.1:6380:6379 -v redis:/data --restart unless-stopped redis:latest
```

容器名固定为 `redis`，端口仅绑定本机回环地址。Docker 将命名卷 `redis` 挂载到 `/data`，并按 `unless-stopped` 策略重启容器。

## 从模板创建项目

1. 获取模板列表，显示模板名称和描述供选择；
2. 输入目标目录，默认值来自所选模板的 `defaultDir`；
3. 将目标目录相对于工作目录解析，再下载模板。

例如，执行 `create --cwd ./apps` 后输入 `web`，会在 `./apps/web` 中创建项目。取消模板或目录选择会以非零退出码结束。

::: danger 会清空已有目标目录
如果目标目录已存在，命令会直接删除其中除 `.git` 外的所有内容，再下载模板，不会询问是否覆盖。选择 `.` 会清空工作目录。请使用新目录，或先备份目标目录中的内容。
:::

## 与 init 的区别

下表比较两条命令创建模板项目时的行为。

| 行为 | `create` | `init <name>` |
| --- | --- | --- |
| 交互选择模板和目录 | 支持 | 支持 |
| 默认目标目录 | 模板的 `defaultDir` | 位置参数 `<name>` |
| 填写项目描述 | 不提供 | 提供 |
| 替换 `pkg-placeholder`、`_description_` | 保留模板原文 | 替换 `package.json` 和 `README.md` 中的占位符 |
| 初始化 Git | 不提供 | 可使用 `--git` |
| 自动安装依赖 | 不执行 | 不执行 |

`create` 只声明公共选项 `-c, --cwd <dir>`，目标目录在交互提示中输入。需要描述和占位符替换时，使用 [`init <name>`](./init#从模板创建项目)。生成后进入目标目录，按模板要求安装依赖。
