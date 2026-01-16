# Claude Launch Manager

> Config-driven launcher for multiple Claude Code instances with router, trace, and PAI integration

## Overview

Claude Launch Manager generates a bash script with shell functions for launching multiple Claude Code instances. Each instance can be launched by typing its name directly in the terminal, with support for:

- **claude-code-router** - Route requests through a local router
- **claude-trace** - Trace and debug Claude conversations
- **PAI integration** - Personal AI Infrastructure support
- **YOLO mode** - Bypass security hooks when needed
- **Custom arguments** - Default arguments per instance

## Quick Start

### 1. Install Dependencies

```bash
# Using bun (recommended)
bun install

# Or using npm
npm install
```

### 2. Configure Your Instances

Edit `instances.json` to define your instances:

```json
{
  "instances": {
    "my-instance": {
      "directory": "~/path/to/instance",
      "router": true,
      "trace": true,
      "pai": true,
      "defaultArgs": ["--dangerously-skip-permissions"],
      "env": {
        "PAI_DIR": "~/path/to/pai",
        "DA": "ASSISTANT_NAME",
        "DA_COLOR": "cyan"
      }
    }
  }
}
```

### 3. Generate the Launcher

```bash
bun run generate
```

This creates `launch.sh` with shell functions for each instance.

### 4. Source and Launch

```bash
source launch.sh

# Launch instances
my-instance              # Launch instance
my-instance --help       # Launch with arguments
my-instance-yolo         # Launch in YOLO mode
```

## Configuration Options

| Option | Type | Description |
|--------|------|-------------|
| `directory` | string | Instance directory path (supports `~`) |
| `assistantName` | string | PAI assistant name (default: uppercase instance name) |
| `assistantColor` | string | PAI terminal color (default: cyan) |
| `router` | boolean | Enable claude-code-router integration |
| `trace` | boolean | Enable claude-trace integration |
| `pai` | boolean | Enable PAI integration |
| `yolo` | boolean | Create YOLO mode wrapper |
| `defaultArgs` | string[] | Default arguments to pass to claude |
| `env` | object | Additional environment variables |

### Example Configuration

```json
{
  "instances": {
    "roboto": {
      "directory": "~/aos/ROBOTO",
      "assistantName": "ROBOTO",
      "assistantColor": "cyan",
      "router": true,
      "trace": true,
      "pai": true,
      "defaultArgs": ["--dangerously-skip-permissions"],
      "env": {
        "PAI_DIR": "~/aos/ROBOTO",
        "DA": "ROBOTO",
        "DA_COLOR": "cyan",
        "ENGINEER_NAME": "Your Name",
        "TIME_ZONE": "Your/Timezone"
      }
    }
  }
}
```

## How It Works

### Command Chain

The launcher uses this command chain for each instance:

```bash
cd <instance-directory>
export environment variables
eval "$(ccr activate)"        # if router enabled
exec claude-trace -- ccr code <default-args> <user-args>
```

### Environment Variables

The launcher sets these environment variables:

- `CLAUDE_CONFIG_DIR` - Instance configuration directory
- `PAI_DIR` - PAI directory (if PAI enabled)
- `DA` - Assistant name (if PAI enabled)
- `DA_COLOR` - Assistant color (if PAI enabled)
- `ENGINEER_NAME` - Engineer name (if specified)
- `TIME_ZONE` - Time zone (if specified)
- `ANTHROPIC_BASE_URL` - Router URL (set by `ccr activate`)
- `PAI_YOLO_MODE` - YOLO mode flag (for YOLO variants)

## Utility Functions

The generated launcher includes these utility functions:

### `list-instances`

List all available instances with their features:

```bash
list-instances
```

Output:
```
Available Claude instances:

  roboto  # 🔄 router 📊 trace 🤖 pai
  kai     # 🔄 router 📊 trace 🤖 pai 🔓 yolo

Usage: <instance-name> [args...]
       <instance-name>-yolo [args...]
```

### `instance-status`

Show status for a specific instance:

```bash
instance-status roboto
```

## Requirements

1. **Claude Code** - Base CLI installation
2. **claude-code-router** (optional, if using router)
   ```bash
   npm install -g @musistudio/claude-code-router
   ```
3. **claude-trace** (optional, if using trace)
   ```bash
   npm install -g @mariozecner/claude-trace
   ```

## Advanced Usage

### Custom Config File

Generate from a custom config file:

```bash
bun run generate:custom my-instances.json my-launcher.sh
```

### Auto-Source on Shell Start

Add to your `~/.zshrc` or `~/.bashrc`:

```bash
# Source claude-launch-manager
source ~/path/to/launch.sh
```

### Multiple Launcher Files

You can generate multiple launchers for different instance groups:

```bash
# Work instances
bun run generate:custom work-instances.json work-launch.sh

# Personal instances
bun run generate:custom personal-instances.json personal-launch.sh
```

## Troubleshooting

### "command not found: ccr"

Install claude-code-router:
```bash
npm install -g @musistudio/claude-code-router
```

### "command not found: claude-trace"

Install claude-trace:
```bash
npm install -g @mariozecner/claude-trace
```

### "Router not running"

Start the router:
```bash
ccr start
```

### Instance directory doesn't exist

Create the directory:
```bash
mkdir -p ~/path/to/instance
```

## Features

- ✅ **Config-Driven** - All instances defined in a single JSON file
- ✅ **Shell Functions** - Fast startup with bash functions
- ✅ **Router Integration** - Automatic CCR activation
- ✅ **Trace Integration** - Seamless claude-trace wrapping
- ✅ **PAI Support** - Full PAI environment setup
- ✅ **YOLO Mode** - Security bypass for trusted instances
- ✅ **Default Arguments** - Per-instance argument configuration
- ✅ **Tilde Expansion** - Proper home directory expansion
- ✅ **Visual Feedback** - Clear instance activation messages

## File Structure

```
claude-launch-manager/
├── src/
│   └── generate-launcher.ts    # Launcher generator
├── instances.json               # Example configuration
├── launch.sh                    # Generated launcher (after running generate)
├── package.json                 # Package config
├── README.md                    # This file
└── LICENSE                      # MIT License
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see LICENSE file for details

## Acknowledgments

- Built for [claude-multi](https://github.com/anthropics/claude-multi) ecosystem
- Integrates with [claude-code-router](https://github.com/musistudio/claude-code-router)
- Integrates with [claude-trace](https://github.com/mariozecner/claude-trace)

## Support

For issues and questions, please use the GitHub issue tracker.
