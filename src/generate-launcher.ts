#!/usr/bin/env node

/**
 * Instance Launcher Generator
 *
 * Generates shell functions for launching Claude instances with:
 * - cd <instance-directory>
 * - claude-code-router + claude-trace + claude-<instance>
 * - Support for default arguments
 * - YOLO mode variants
 */

import { readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname } from "node:path";
import { mkdirSync } from "node:fs";

interface InstanceConfig {
  directory: string;
  assistantName?: string;
  assistantColor?: string;
  router?: boolean;
  trace?: boolean;
  pai?: boolean;
  defaultArgs?: string[];
  yolo?: boolean;
  env?: Record<string, string>;
}

interface InstancesConfig {
  instances: Record<string, InstanceConfig>;
}

interface LauncherContext {
  instancesConfig: InstancesConfig;
  claudePath: string;
  ccrPath?: string;
  tracePath?: string;
}

/**
 * Load instances configuration
 */
async function loadInstancesConfig(configPath: string): Promise<InstancesConfig> {
  const content = await readFile(configPath, "utf-8");
  return JSON.parse(content);
}

/**
 * Expand ~ in path
 */
function expandTilde(path: string): string {
  return path.replace(/^~/, homedir());
}

/**
 * Generate shell function for an instance
 */
function generateInstanceFunction(
  name: string,
  config: InstanceConfig,
  ctx: LauncherContext
): string {
  const {
    directory,
    assistantName = name.toUpperCase(),
    router = false,
    trace = false,
    defaultArgs = [],
    env = {},
  } = config;

  const expandedDir = expandTilde(directory);
  const traceBin = ctx.tracePath || "/opt/homebrew/bin/claude-trace";

  // Build the command chain
  // Pattern: cd <dir> && claude-trace -- ccr code <args>
  let cmdChain = "";

  if (trace) {
    cmdChain = `${traceBin} -- ccr code`;
  } else if (router) {
    cmdChain = `ccr code`;
  } else {
    cmdChain = `claude`;
  }

  // Add default arguments
  if (defaultArgs.length > 0) {
    cmdChain += ` ${defaultArgs.join(" ")}`;
  }

  // Build environment variable exports
  const envExports: string[] = [];

  // Always set CLAUDE_CONFIG_DIR
  envExports.push(`  export CLAUDE_CONFIG_DIR="${expandedDir}"`);

  // PAI environment variables
  if (config.pai || env.PAI_DIR) {
    const paiDir = expandTilde(env.PAI_DIR || expandedDir);
    envExports.push(`  export PAI_DIR="${paiDir}"`);
    envExports.push(`  export DA="${assistantName}"`);
    envExports.push(`  export DA_COLOR="${config.assistantColor || "cyan"}"`);
    if (env.ENGINEER_NAME) {
      envExports.push(`  export ENGINEER_NAME="${env.ENGINEER_NAME}"`);
    }
    if (env.TIME_ZONE) {
      envExports.push(`  export TIME_ZONE="${env.TIME_ZONE}"`);
    }
  }

  // Router environment (set via CCR activate)
  if (router) {
    envExports.push(`  # CCR environment (activated below)`);
  }

  // Build the function
  return `
# Instance launcher: ${name}
# Directory: ${directory}
# Features: ${[router && "router", trace && "trace", config.pai && "pai"].filter(Boolean).join(", ") || "standard"}
${name}() {
  # Change to instance directory
  cd "${expandedDir}" || {
    echo "❌ Failed to change to directory: ${expandedDir}"
    return 1
  }

  # Set environment variables
${envExports.length > 0 ? envExports.join("\n") : "  # No custom environment variables"}

  # Activate CCR if router is enabled
  ${router ? `  if command -v ccr &> /dev/null; then
    eval "$(ccr activate 2>/dev/null)" || true
  fi
` : "  # Router not enabled"}

  # Visual feedback for PAI instances
  ${config.pai || env.PAI_DIR ? `  echo ""
  echo "🤖 Activating PAI Node: ${assistantName}"
  echo "   Context: ${expandedDir}"
  echo ""` : "# No PAI feedback"}

  # Launch with command chain
  exec ${cmdChain} "$@"
}

# YOLO mode launcher: ${name} (bypass security hooks)
${name}-yolo() {
  # Change to instance directory
  cd "${expandedDir}" || {
    echo "❌ Failed to change to directory: ${expandedDir}"
    return 1
  }

  # Set environment variables
${envExports.length > 0 ? envExports.join("\n") : "  # No custom environment variables"}

  # YOLO mode: bypass security validation
  export PAI_YOLO_MODE="1"

  # Visual feedback
  echo ""
  echo "🔓 YOLO MODE: Security validation bypassed"
  echo ""

  # Activate CCR if router is enabled
  ${router ? `  if command -v ccr &> /dev/null; then
    eval "$(ccr activate 2>/dev/null)" || true
  fi
` : "  # Router not enabled"}

  # Launch with command chain
  exec ${cmdChain} "$@"
}
`;
}

/**
 * Generate main launcher script
 */
function generateLauncherScript(instancesConfig: InstancesConfig, ctx: LauncherContext): string {
  const instanceNames = Object.keys(instancesConfig.instances);

  // Generate each instance function
  const instanceFunctions = instanceNames.map(name => {
    const instanceConfig = instancesConfig.instances[name];
    if (!instanceConfig) {
      throw new Error(`Instance config not found for: ${name}`);
    }
    return generateInstanceFunction(name, instanceConfig, ctx);
  }).join("\n");

  return `#!/bin/bash
# Generated by claude-multi launcher generator
# ${new Date().toISOString()}

set -e

# =============================================================================
# CLAUDE MULTI-INSTANCE LAUNCHER
# =============================================================================
# This script provides shell functions for launching Claude instances
# Usage: source this file, then run instance names directly
#
# Examples:
#   source launch.sh
#   roboto                    # Launch roboto instance
#   kai --help               # Launch kai instance with --help
#   lucy-yolo                # Launch lucy in YOLO mode
# =============================================================================

# Check if claude-trace is installed
if ! command -v claude-trace &> /dev/null; then
  echo "⚠️  Warning: claude-trace not found in PATH"
  echo "   Install with: npm install -g @mariozecner/claude-trace"
  echo ""
fi

# Check if claude-code-router (ccr) is installed
if ! command -v ccr &> /dev/null; then
  echo "⚠️  Warning: claude-code-router (ccr) not found in PATH"
  echo "   Install with: npm install -g @musistudio/claude-code-router"
  echo ""
fi

# =============================================================================
# INSTANCE LAUNCHERS
# =============================================================================

${instanceFunctions}

# =============================================================================
# UTILITY FUNCTIONS
# =============================================================================

# List all available instances
list-instances() {
  echo ""
  echo "Available Claude instances:"
  echo ""
${instanceNames.map(name => {
    const config = instancesConfig.instances[name];
    if (!config) return `  echo "  ${name}  # (config error)"`;
    const features = [
      config.router && "🔄 router",
      config.trace && "📊 trace",
      (config.pai || config.env?.PAI_DIR) && "🤖 pai",
      config.yolo && "🔓 yolo",
    ].filter(Boolean).join(" ");

    return `  echo "  ${name}"${features ? `  # ${features}` : ""}`;
  }).join("\n")}
  echo ""
  echo "Usage: <instance-name> [args...]"
  echo "       <instance-name>-yolo [args...]"
  echo ""
}

# Show instance status
instance-status() {
  local instance="$1"

  if [ -z "$instance" ]; then
    echo "Usage: instance-status <instance-name>"
    return 1
  fi

  # Check if instance exists
  if ! declare -f "$instance" &> /dev/null; then
    echo "❌ Unknown instance: $instance"
    echo ""
    echo "Available instances:"
    list-instances
    return 1
  fi

  # Get instance config
  # Note: Instance directory is shown when instance is launched

  echo ""
  echo "Instance: $instance"
  echo "  Config: $CLAUDE_CONFIG_DIR"

  if [ -n "$PAI_DIR" ]; then
    echo "  PAI: $PAI_DIR"
    echo "  Assistant: $DA"
  fi

  if [ -n "$ANTHROPIC_BASE_URL" ]; then
    echo "  Router: $ANTHROPIC_BASE_URL"
  fi

  echo ""
}

# =============================================================================
# INITIALIZATION
# =============================================================================

# Auto-list instances on load
echo ""
echo "🚀 Claude Multi-Instance Launcher loaded"
echo ""
echo "Available instances: ${instanceNames.join(", ")}"
echo ""
echo "Usage:"
echo "  <instance-name>      Launch an instance"
echo "  <instance-name>-yolo  Launch in YOLO mode"
echo "  list-instances       List all instances"
echo ""
`;
}

/**
 * Detect Claude binary path
 */
function detectClaudePath(): string {
  const { execSync } = require('child_process');
  const { existsSync } = require('fs');
  const { homedir } = require('os');
  const { join } = require('path');
  
  // Try to find claude in PATH first
  try {
    const claudePath = execSync('which claude', { encoding: 'utf-8' }).trim();
    if (claudePath) {
      return claudePath;
    }
  } catch {
    // which failed, try common paths
  }
  
  // Check common installation paths
  const homeDir = homedir();
  const possiblePaths = [
    '/opt/homebrew/bin/claude', // Apple Silicon Homebrew
    '/usr/local/bin/claude',    // Intel Homebrew / standard
    join(homeDir, '.local', 'bin', 'claude'), // Local install
  ];
  
  for (const path of possiblePaths) {
    if (existsSync(path)) {
      return path;
    }
  }
  
  // Fall back to PATH
  return 'claude';
}

/**
 * Main generation function
 */
async function generateLauncher(configPath: string, outputPath: string): Promise<void> {
  // Load configuration
  const instancesConfig = await loadInstancesConfig(configPath);

  // Detect Claude binary path
  const claudePath = detectClaudePath();
  const tracePath = claudePath.replace('/claude', '/claude-trace');

  // Build context
  const ctx: LauncherContext = {
    instancesConfig,
    claudePath,
    tracePath,
  };

  // Generate launcher script
  const launcherScript = generateLauncherScript(instancesConfig, ctx);

  // Ensure output directory exists
  const outputDir = dirname(outputPath);
  mkdirSync(outputDir, { recursive: true });

  // Write launcher script
  await writeFile(outputPath, launcherScript, { mode: 0o755 });

  console.log(`✅ Generated launcher: ${outputPath}`);
  console.log("");
  console.log("To use:");
  console.log(`  source ${outputPath}`);
  console.log("");
  console.log("Then launch instances:");
  Object.keys(instancesConfig.instances).forEach(name => {
    console.log(`  ${name}      # or ${name}-yolo for YOLO mode`);
  });
}

// CLI interface
if (import.meta.url === `file://${process.argv[1]}`) {
  const configPath = process.argv[2] || "./instances.json";
  const outputPath = process.argv[3] || "./launch.sh";

  generateLauncher(configPath, outputPath)
    .then(() => {
      console.log("");
      console.log("✅ Done!");
      process.exit(0);
    })
    .catch((err) => {
      console.error("❌ Error:", err.message);
      process.exit(1);
    });
}

export { generateLauncher, loadInstancesConfig, generateInstanceFunction };
