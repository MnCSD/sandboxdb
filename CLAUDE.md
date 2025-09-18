# 🧪 SandboxDB - Development Guide

This document contains development information and commands for working with SandboxDB.

## 🚀 Quick Start Commands

### Development Setup
```bash
# Install dependencies and build all packages
npm run setup

# Start both web app and API server
npm run dev

# Start individual services
npm run dev:web    # Web app on http://localhost:3000
npm run dev:server # API server on http://localhost:3001
```

### CLI Usage
```bash
# Use CLI directly (recommended for development)
npm run cli
npm run cli --help
npm run cli login
npm run cli source list

# Or use globally installed version
sandboxdb
sandboxdb --help
sandboxdb login
```

### Building and Installing CLI Globally
```bash
cd packages/cli
npm run build
npm pack
npm install -g sandboxdb-cli-0.1.0.tgz
```

## 🛠 Development Commands

### Linting and Type Checking
```bash
# Run linting across all packages
npm run lint

# Run type checking across all packages
npm run type-check
```

### Building
```bash
# Build all packages
npm run build

# Build specific package
cd packages/cli && npm run build
cd packages/web && npm run build
cd apps/server && npm run build
```

### Testing
```bash
# Test CLI functionality
npm run test-cli

# Test individual commands
sandboxdb source list
sandboxdb source add test --url "postgres://user:pass@localhost:5432/test" --type postgres
sandboxdb source test production
```

## 📁 Project Structure

```
sandboxdb/
├── packages/
│   ├── cli/                 # Commander.js CLI tool
│   ├── web/                 # Next.js dashboard with shadcn/ui
│   ├── core/                # Business logic (extraction, masking, etc.)
│   └── types/               # Shared TypeScript definitions
├── apps/
│   └── server/              # Fastify API server
└── docs/                    # Documentation
```

## 🔧 API Server Details

- **Port**: http://localhost:3001
- **Health Check**: GET /health
- **API Base**: http://localhost:3001/api

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user info

### Source Management Endpoints
- `GET /api/sources` - List all sources
- `POST /api/sources` - Add new source
- `POST /api/sources/:sourceId/test` - Test source connection
- `DELETE /api/sources/:sourceId` - Delete source

## 🎨 CLI Features

### Authentication Commands
```bash
sandboxdb login          # Login to account
sandboxdb register       # Register new account
sandboxdb logout         # Logout from session
sandboxdb whoami         # Show current user
```

### Source Management Commands
```bash
sandboxdb source list                    # List all sources
sandboxdb source add <name>              # Add new source (interactive)
sandboxdb source add <name> --url <url> --type <type>  # Add with flags
sandboxdb source test <name>             # Test connection
sandboxdb source remove <name>          # Remove source
```

### ASCII Banner
- Displays when running `sandboxdb` without arguments
- Shows authentication status, sources count, and helpful hints
- Colorful gradient ASCII art with project status

## 🗃️ Data Storage

**Current Implementation**: In-memory mock data
- Sources stored in `apps/server/src/routes/sources.ts`
- Data lost on server restart
- Single default "production" source

**Mock Source Structure**:
```typescript
interface DatabaseSource {
  id: string;
  name: string;
  type: 'postgres' | 'mysql';
  connectionUrl: string;
  isReadOnly: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

## 🔍 Troubleshooting

### Server Issues
- If server won't start: Check port 3001 isn't in use
- If esbuild errors: Run `npm install` in `apps/server`
- If API calls fail: Ensure server is running and accessible

### CLI Issues
- If commands not found: Reinstall globally with instructions above
- If colors not showing: Use `FORCE_COLOR=1 sandboxdb` command
- If login fails: Check server is running on localhost:3001

### Build Issues
- If TypeScript errors: Run `npm run type-check` to see details
- If dependencies issue: Run `npm install` in root and package directories
- If CLI outdated: Rebuild and reinstall globally

## 📊 Current Status

✅ **Implemented Features:**
- Authentication system (login, register, logout, whoami)
- Source management (CRUD operations)
- Beautiful CLI with colors and ASCII banner
- API server with mock data
- Interactive prompts and confirmations

🚧 **Next Planned Features:**
- Database extraction (`sandboxdb plan`, `sandboxdb extract`)
- Sharing functionality (`sandboxdb share`)
- Web dashboard integration
- Real database connectivity
- Persistent storage

## 🔐 Configuration

### CLI Configuration
- **Location**: `~/.sandboxdb/config.json`
- **Credentials**: `~/.sandboxdb/credentials.json` (JWT tokens)
- **Default API URL**: `http://localhost:3001/api`

### Project Configuration
- **File**: `.sandboxdbrc` (per-project settings)
- **Purpose**: Default sources, tables, masking profiles

## 📝 Development Notes

- **Node Version**: Requires Node.js 18+
- **Package Manager**: Uses npm workspaces for monorepo
- **TypeScript**: Strict mode enabled across all packages
- **CLI Framework**: Commander.js with enquirer for prompts
- **API Framework**: Fastify with JWT authentication
- **Web Framework**: Next.js 14 with App Router and shadcn/ui

---

*This file is maintained to help with SandboxDB development and deployment.*