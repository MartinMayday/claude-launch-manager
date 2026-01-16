# Claude Multi-Instance Launcher Guide

## Overview

The launcher generator creates a bash script with shell functions for launching Claude instances. Each instance can be launched by typing its name directly in the terminal.

## Quick Start

### 1. Generate the Launcher

```bash
bun run src/generate-launcher.ts instances.json launch.sh
```

### 2. Source the Launcher

```bash
source launch.sh
```

### 3. Launch Instances

```bash
# Launch an instance
roboto

# Launch with arguments
kai --help

# Launch in YOLO mode (bypass security hooks)
lucy-yolo
```

## Configuration

Edit `instances.json` to define your instances:

```json
{
  "instances": {
    "instance-name": {
      "directory": "~/path/to/instance",
      "assistantName": "ASSISTANT",
      "assistantColor": "cyan",
      "router": true,
      "trace": true,
      "pai": true,
      "yolo": false,
      "defaultArgs": ["--dangerously-skip-permissions"],
      "env": {
        "PAI_DIR": "~/path/to/pai",
        "DA": "ASSISTANT",
        "DA_COLOR": "cyan",
        "ENGINEER_NAME": "Your Name",
        "TIME_ZONE": "Your/Timezone"
      }
    }
  }
}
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

## How It Works

### Command Chain

The launcher uses the following command chain:

```
cd <instance-directory>
export environment variables
eval "$(ccr activate)"  # if router enabled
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

## Example Instances

The included `instances.json` defines 4 example instances:

1. **roboto** - Router + Trace + PAI with default args
2. **kai** - Router + Trace + PAI with YOLO mode
3. **lucy** - Router + Trace only
4. **jarvis** - Router + Trace only

## Adding the Launcher to Your Shell

To automatically load the launcher when opening a terminal, add this to your `~/.zshrc`:

```bash
# Source claude-multi launcher
source ~/path/to/launch.sh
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

### Instance directory doesn't exist

Create the directory:
```bash
mkdir -p ~/path/to/instance
```

### Router not running

Start the router:
```bash
ccr start
```

## File Structure

```
.
├── instances.json              # Instance configuration
├── launch.sh                   # Generated launcher script
└── src/
    └── generate-launcher.ts    # Launcher generator
```

## Design Principles

1. **Shell Functions** - Uses bash functions instead of Node.js wrappers for simplicity
2. **Config-Driven** - All instances defined in a single JSON file
3. **Tilde Expansion** - Properly expands `~` to home directory
4. **Environment Isolation** - Each instance has its own environment
5. **Command Chaining** - Uses `exec` to replace shell process
6. **Feature Detection** - Shows warnings for missing tools

## Implementation Notes

- The launcher checks for `claude-trace` and `ccr` on load and shows warnings if missing
- Router instances will fail with a helpful error if the router is not running
- YOLO mode sets `PAI_YOLO_MODE=1` to bypass security hooks
- PAI instances show visual feedback when launched
- All paths with `~` are expanded to full paths
