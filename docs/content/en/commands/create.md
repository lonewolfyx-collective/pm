# create: Create a Project or Start a Docker Service

Run `create` and select a project template to download its files, or select a service to print a Docker command or start a container.

## Usage

```bash
create
create --cwd ./apps
```

The command fetches template definitions from the `templates` directory in `lonewolfyx-template/starter`, so network access is required. Available templates depend on the fetched definitions.

## Run Services with Docker

To start a container directly, install Docker and start the Docker daemon first.

The menu shows a service once its JSON file appears in the remote template list. For example, `elasticsearch.json` adds `elasticsearch`. Kafka accepts both `kafka` and `kafaka` as template names.

The four services below print a command by default. Select No at the final prompt to run `docker run` in the background. Each container uses the service name and binds its host port to `127.0.0.1`. Press Enter for the default port or enter an integer from 1 to 65535.

| Option | Default host port | Container port | Image version |
| --- | --- | --- | --- |
| `elasticsearch` | 9200 | 9200 | 8.19.26 |
| `kibana` | 5601 | 5601 | 8.19.26 |
| `kafka` | 9092 | 19092 | 4.1.1 |
| `logstash` | 5044 | 5044 | 8.19.26 |

### Elasticsearch and Kibana

1. Select `elasticsearch` first. Secure login is off by default. Enter the host port and, if you enabled secure login, set a password of at least six characters for `elastic`. Elasticsearch runs as a single node and stores data in the `elasticsearch` Docker volume.
2. Once Elasticsearch is ready, run `create` again and select `kibana`. Match the Elasticsearch security setting. Enter the Kibana port and, for secure login, the same `elastic` password.
3. Enter the Elasticsearch URL. The default is `http://localhost:9200`. For example, use `http://localhost:19200` if you published Elasticsearch on port 19200. The Kibana container accesses local services through `host.docker.internal`, which your Docker environment must support.
4. Open `http://localhost:5601` or replace 5601 with your chosen port. For secure login, sign in as `elastic` with the password you set.

With secure login enabled, Kibana requests a service token from Elasticsearch before starting. If you print the command, the token request runs when you execute it and requires `curl` and Node.js.

::: warning Local development
Elasticsearch uses HTTP. The password prompt masks your input, but the generated command includes the password in plain text. Replace it before sharing the command.
:::

### Kafka

Select `kafka` and enter the host port. Kafka runs as a single KRaft node. Local clients connect to `localhost:9092` or the custom host port you entered. Kafka tools inside the container connect to `localhost:9092`.

### Logstash

Select `logstash`, enter the host port, and provide a pipeline configuration file. Press Enter to use the default pipeline, which receives Beats events and writes them to standard output.

Docker mounts the custom file read-only. Relative paths resolve from `--cwd` or the current directory by default. For example, enter `pipeline.conf` after running `create --cwd ./apps` to mount `./apps/pipeline.conf`. Set the input port in the file to the container port `5044`.

## Run Redis with Docker

Run `create` and select `redis`.

1. **Set a Redis password?** The default is No. Choose Yes to enter a password. Empty or whitespace-only passwords are rejected.
2. **Enter the Redis port.** Press Enter for host port `6379` or enter an integer from `1` to `65535`. Redis listens on port `6379` inside the container.
3. **Print the Docker command?** The default is Yes, which prints the command only. Choose No to run `docker run` immediately and start the container in the background.

::: warning Passwords are visible
The terminal displays the password as you type. The printed command includes it after `--requirepass`. Replace the password with a placeholder before sharing the command.
:::

For example, skip the password, enter `6380`, and choose to print the command. After running the command below, you can connect to Redis at `127.0.0.1:6380`.

```bash
docker run -d --name redis -p 127.0.0.1:6380:6379 -v redis:/data --restart unless-stopped redis:latest
```

The container is always named `redis` and the host port binds only to the loopback address. Docker mounts the named volume `redis` at `/data` and applies the `unless-stopped` restart policy.

## Create a Project from a Template

1. Fetch the template list and display template names and descriptions.
2. Ask for a target directory, defaulting to the selected template's `defaultDir`.
3. Resolve the target relative to the working directory and download the template.

For example, running `create --cwd ./apps` and entering `web` creates the project in `./apps/web`. Cancelling either prompt exits with a non-zero status.

::: danger Existing target directory contents are deleted
If the target already exists, the command deletes everything in it except `.git` before downloading the template, without an overwrite confirmation. Choosing `.` clears the working directory. Choose a new directory or back up the target first.
:::

## Comparison with init

This table compares the two commands when creating a project from a template.

| Behavior | `create` | `init <name>` |
| --- | --- | --- |
| Interactive template and directory selection | Supported | Supported |
| Default target directory | The template's `defaultDir` | The positional `<name>` |
| Project description prompt | Not provided | Provided |
| `pkg-placeholder` and `_description_` | Preserved as downloaded | Replaced in `package.json` and `README.md` |
| Git initialization | Not provided | Available with `--git` |
| Automatic dependency installation | Not performed | Not performed |

`create` declares only the shared `-c, --cwd <dir>` option; enter the target directory at the prompt. Use [`init <name>`](./init#create-a-project-from-a-template) for description entry and placeholder replacement. After generation, enter the target directory and install dependencies as required by the template.
