# create: Create a Project or Start a Database

Run `create` and choose a project template to download its files. Choose `redis` or `mysql` to print a Docker command or start a container.

## Usage

```bash
create
create --cwd ./apps
```

The command fetches template definitions from the `templates` directory in `lonewolfyx-template/starter`, so network access is required. Available templates depend on the fetched definitions.

## Run Redis with Docker

Run `create` and select `redis`. To start the container directly, install Docker and start the Docker daemon first.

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
