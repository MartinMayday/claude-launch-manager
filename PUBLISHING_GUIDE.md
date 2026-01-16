# Publishing Guide for Claude Launch Manager

## Package Structure

```
launch-manager-package/
├── src/
│   └── generate-launcher.ts    # Main generator script
├── instances.json               # Example instance configuration
├── package.json                 # NPM package configuration
├── README.md                    # Main documentation
├── LAUNCHER_GUIDE.md            # Detailed user guide
├── LICENSE                      # MIT License
├── .gitignore                   # Git ignore rules
└── bun.lockb                    # Lock file (auto-generated)
```

## Files to Commit to GitHub

All files in the package should be committed, including:
- ✅ `src/generate-launcher.ts`
- ✅ `instances.json` (example configuration)
- ✅ `package.json`
- ✅ `README.md`
- ✅ `LAUNCHER_GUIDE.md`
- ✅ `LICENSE`
- ✅ `.gitignore`

## Files NOT to Commit

These are excluded by `.gitignore`:
- ❌ `node_modules/` (dependencies)
- ❌ `launch.sh` (generated launcher - users generate their own)
- ❌ `dist/` (build output)
- ❌ `bun.lockb` (optional, but recommended to commit)

## Steps to Publish to GitHub

### 1. Create a New Repository

```bash
# Go to the package directory
cd launch-manager-package

# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Claude Launch Manager v1.0.0"
```

### 2. Create Repository on GitHub

1. Go to https://github.com/new
2. Repository name: `claude-launch-manager`
3. Description: `Config-driven launcher for multiple Claude Code instances`
4. Visibility: Public (or Private)
5. Don't initialize with README (we already have one)
6. Click "Create repository"

### 3. Push to GitHub

```bash
# Add remote
git remote add origin https://github.com/YOUR_USERNAME/claude-launch-manager.git

# Push
git push -u origin main
```

### 4. Update package.json Repository URL

Edit `package.json` and update the repository URL:

```json
{
  "repository": {
    "type": "git",
    "url": "https://github.com/YOUR_USERNAME/claude-launch-manager.git"
  }
}
```

## Optional: Publish to npm

### 1. Login to npm

```bash
npm login
```

### 2. Publish

```bash
npm publish
```

## Testing Before Publishing

### Test Installation

```bash
# Install from local directory
npm install ./launch-manager-package

# Or using bun
bun install ./launch-manager-package
```

### Test Generation

```bash
# Generate launcher
bun run src/generate-launcher.ts instances.json launch.sh

# Source and test
source launch.sh
list-instances
```

## Post-Publishing

After publishing to GitHub:

1. **Add badges to README** (optional):
   ```markdown
   ![npm version](https://badge.fury.io/js/claude-launch-manager.svg)
   ![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
   ```

2. **Create a release** on GitHub:
   - Go to "Releases" → "Draft a new release"
   - Tag: `v1.0.0`
   - Release title: `v1.0.0 - Initial Release`

3. **Add topics/tags** to repository:
   - `claude`
   - `claude-code`
   - `launcher`
   - `bash`
   - `automation`

4. **Enable GitHub Actions** (optional):
   - Add CI/CD workflow
   - Run tests on push

## Maintenance

### Updating Version

```bash
# Update version in package.json
npm version patch  # or minor, or major

# Commit and push
git add package.json
git commit -m "Bump version to x.x.x"
git push

# Create new release
```

### Updating Documentation

```bash
# Edit README.md or LAUNCHER_GUIDE.md
git add README.md
git commit -m "Update documentation"
git push
```

## User Installation

After publishing, users can install via:

```bash
# From npm (if published)
npm install -g claude-launch-manager

# Or from GitHub
git clone https://github.com/YOUR_USERNAME/claude-launch-manager.git
cd claude-launch-manager
bun install
```

## Notes

- The `instances.json` file is an example. Users should create their own configuration.
- The generated `launch.sh` is not tracked in git (users generate their own).
- The package has zero runtime dependencies - only dev dependencies for TypeScript types.
