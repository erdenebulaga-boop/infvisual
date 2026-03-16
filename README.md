# VOPRA v2

> **dbdiagram.io-style visualization** + **Grafana-style health monitoring** for your microservices

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED.svg)

## Overview

VOPRA v2 provides a real-time dashboard for visualizing and monitoring your microservices architecture. It combines the clean visual style of dbdiagram.io (boxes with relationship lines) with Grafana-style health monitoring (metrics, alerts, and real-time updates).

### Key Features

- **dbdiagram.io-style Graph** - Clean boxes representing services with curved relationship lines
- **Observer Agent** - Health checker that pings your services and reports status
- **Real-time Updates** - WebSocket-based live metrics (no refresh needed)
- **Alert System** - Configurable thresholds with notifications
- **Service Discovery** - Auto-discover Docker containers and open ports
- **Drag-and-Drop** - Reposition nodes to organize your architecture
- **YAML/JSON Config** - Define services and relationships in config files

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Express.js + Node.js (TypeScript) |
| Frontend | React 18 + Vite + Tailwind CSS |
| Real-time | WebSockets (ws) |
| Service Discovery | Docker (dockerode) |
| Configuration | YAML / JSON |
| CLI | Node.js CLI (TypeScript) |
| Container | Docker + Docker Compose |
| Runtime | Node.js >= 18 |

## Quick Start

### Option 1: Zero-Build Demo

Run immediately without building (uses standalone server):

```bash
node quick-start.js
```

Then open: **http://localhost:8080**

### Option 2: Full Build

```bash
# Install dependencies
npm install

# Build all packages
npm run build

# Start server
npm start
```

### Option 3: Docker

```bash
# Production
docker compose up vopra

# Development (hot reload)
docker compose --profile dev up vopra-dev
```

## Usage

### Demo Mode

View the dashboard with simulated services:

```bash
node quick-start.js
# or
npx vopra demo
```

### With Configuration

1. Create a config file (`vopra.yaml` or `vopra.json`):

```yaml
version: "1.0"
name: "My System"

services:
  - id: api-gateway
    name: "API Gateway"
    type: gateway
    host: localhost
    port: 8080
    healthCheck:
      path: /health

  - id: user-service
    name: "User Service"
    type: service
    host: localhost
    port: 3001
    healthCheck:
      path: /health

  - id: postgres
    name: "PostgreSQL"
    type: database
    host: localhost
    port: 5432

relations:
  - from: api-gateway
    to: user-service
    type: http
  - from: user-service
    to: postgres
    type: database
```

2. Start with your config:

```bash
node quick-start.js --config vopra.yaml
# or
npx vopra start -c vopra.yaml
```

## Configuration Reference

### Services

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique identifier |
| `name` | string | Yes | Display name |
| `type` | enum | Yes | `api`, `service`, `database`, `cache`, `queue`, `storage`, `gateway` |
| `host` | string | Yes | Hostname or IP |
| `port` | number | Yes | Port number |
| `protocol` | string | | `http`, `https`, `tcp`, `postgres`, `redis`, `amqp` |
| `healthCheck.path` | string | | Health endpoint path (default: `/health`) |
| `healthCheck.interval` | number | | Check interval in seconds (default: 30) |
| `position` | object | | `{x, y}` coordinates for positioning |
| `color` | string | | Custom color (hex code) |

### Relations

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `from` | string | Yes | Source service ID |
| `to` | string | Yes | Target service ID |
| `type` | enum | | `http`, `grpc`, `database`, `cache`, `queue`, `tcp` |
| `label` | string | | Custom label for the connection |

### Groups

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Group name |
| `color` | string | | Group color |
| `services` | array | Yes | Array of service IDs |

### Alerts

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Alert name |
| `severity` | enum | Yes | `info`, `warning`, `critical` |
| `condition.metric` | enum | Yes | `responseTime`, `errorRate`, `uptime` |
| `condition.operator` | enum | Yes | `gt`, `lt`, `eq`, `gte`, `lte` |
| `condition.value` | number | Yes | Threshold value |

## API Reference

### REST Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/services` | GET | Get all services with metrics |
| `/api/relations` | GET | Get all relationships |
| `/api/groups` | GET | Get all groups |
| `/api/alerts` | GET | Get all alerts |
| `/api/alerts/:id/acknowledge` | POST | Acknowledge an alert |
| `/api/health` | GET | System health summary |
| `/api/config` | GET | Dashboard configuration |

### WebSocket Events

Connect to `ws://localhost:8080` for real-time updates:

| Event | Direction | Description |
|-------|-----------|-------------|
| `init` | Server → Client | Initial state on connect |
| `services_update` | Server → Client | Service metrics update |
| `alert_new` | Server → Client | New alert triggered |
| `alert_resolved` | Server → Client | Alert resolved |
| `position_update` | Bidirectional | Node position change |
| `ping`/`pong` | Bidirectional | Keep-alive |

## Project Structure

```
vopra/
├── packages/
│   ├── shared/             # Shared types & config loaders
│   ├── observer/           # Health check agent (Docker discovery + pings)
│   ├── server/             # Express + WebSocket server
│   ├── web/                # React dashboard (Vite + Tailwind)
│   └── cli/                # Command-line interface
├── examples/               # Example configurations (YAML & JSON)
├── dx-research/            # Developer experience research & guidelines
├── ux-research/            # User experience research & validation
├── quick-start.js          # Zero-build standalone server
├── Dockerfile              # Multi-stage production build
├── docker-compose.yml      # Production & dev compose configs
├── vopra.yaml              # Default configuration
└── package.json            # Root package (npm workspaces)
```

## CLI Commands

```bash
# Start the dashboard
vopra start [-p PORT] [-c CONFIG]

# Run demo mode
vopra demo

# Initialize a new config file
vopra init [--format yaml|json]

# Validate configuration
vopra validate <config-file>

# Check status of running system
vopra status

# Export current layout
vopra export [-o output.json]
```

## NPM Scripts

```bash
npm run dev            # Watch mode (server + web concurrently)
npm run dev:server     # Server only (watch mode)
npm run dev:web        # Web frontend only (watch mode)
npm run build          # Build all packages
npm start              # Start production server
npm run observe        # Run health check agent
npm run docker:build   # Build Docker image
npm run docker:up      # Start via Docker Compose
npm run docker:down    # Stop Docker Compose
npm run docker:dev     # Start dev mode with hot reload
```

## Dashboard Features

### Service Nodes

- **Drag to reposition** - Click and drag any service node
- **Click for details** - See full metrics, connection info, and history
- **Color-coded status**:
  - Green = Healthy
  - Yellow = Warning (response time > 200ms or error rate > 1%)
  - Red = Critical (response time > 500ms or error rate > 5%)
  - Gray = Unknown/Offline

### Relationship Lines

- Curved Bezier lines connecting services
- Arrow direction shows data flow
- Labels show connection type (HTTP, Database, etc.)
- Animated flow effect (optional)

### Alert Panel

- Real-time alert notifications
- Severity indicators (warning, critical)
- Acknowledge to dismiss
- Alert history

### Metrics Display

- Response time (with sparkline history)
- Error rate percentage
- Uptime percentage
- Last check timestamp

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8080` | Server port |
| `NODE_ENV` | | `production` or `development` |
| `CONFIG_FILE` | | Path to config file |
| `DEMO_MODE` | `false` | Run with simulated data |

## Development

### Prerequisites

- Node.js >= 18
- npm >= 9
- Docker (optional, for container discovery and Docker deployment)

### Build All Packages

```bash
npm run build
```

### Development Mode

```bash
# Watch mode for server + web
npm run dev
```

### Build Specific Package

```bash
cd packages/web
npm run build
```

## License

MIT

## Credits

Inspired by:
- [dbdiagram.io](https://dbdiagram.io) - Clean diagram visualization style
- [Grafana](https://grafana.com) - Health monitoring and alerting patterns
