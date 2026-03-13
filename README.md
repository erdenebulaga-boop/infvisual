# System Visualizer v2

> **dbdiagram.io-style visualization** + **Grafana-style health monitoring** for your microservices

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18-green.svg)

## Overview

System Visualizer v2 provides a real-time dashboard for visualizing and monitoring your microservices architecture. It combines the clean visual style of dbdiagram.io (boxes with relationship lines) with Grafana-style health monitoring (metrics, alerts, and real-time updates).

### Key Features

- **📊 dbdiagram.io-style Graph** - Clean boxes representing services with curved relationship lines
- **🔍 Observer Agent** - Health checker that pings your services and reports status
- **⚡ Real-time Updates** - WebSocket-based live metrics (no refresh needed)
- **🚨 Alert System** - Configurable thresholds with notifications
- **🐳 Service Discovery** - Auto-discover Docker containers and open ports
- **🖱️ Drag-and-Drop** - Reposition nodes to organize your architecture
- **📁 YAML/JSON Config** - Define services and relationships in config files

## Quick Start

### Option 1: Zero-Build Demo

Run immediately without building (uses standalone server):

```bash
cd system-visualizer-v2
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

## Usage

### Demo Mode

View the dashboard with simulated services:

```bash
node quick-start.js
# or
npx systemviz demo
```

### With Configuration

1. Create a config file (`systemviz.yaml` or `systemviz.json`):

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
node quick-start.js --config systemviz.yaml
# or
npx systemviz start -c systemviz.yaml
```

## Configuration Reference

### Services

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | ✓ | Unique identifier |
| `name` | string | ✓ | Display name |
| `type` | enum | ✓ | `api`, `service`, `database`, `cache`, `queue`, `storage`, `gateway` |
| `host` | string | ✓ | Hostname or IP |
| `port` | number | ✓ | Port number |
| `protocol` | string | | `http`, `https`, `tcp`, `postgres`, `redis`, `amqp` |
| `healthCheck.path` | string | | Health endpoint path (default: `/health`) |
| `healthCheck.interval` | number | | Check interval in seconds (default: 30) |
| `position` | object | | `{x, y}` coordinates for positioning |
| `color` | string | | Custom color (hex code) |

### Relations

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `from` | string | ✓ | Source service ID |
| `to` | string | ✓ | Target service ID |
| `type` | enum | | `http`, `grpc`, `database`, `cache`, `queue`, `tcp` |
| `label` | string | | Custom label for the connection |

### Groups

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | ✓ | Group name |
| `color` | string | | Group color |
| `services` | array | ✓ | Array of service IDs |

### Alerts

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | ✓ | Alert name |
| `severity` | enum | ✓ | `info`, `warning`, `critical` |
| `condition.metric` | enum | ✓ | `responseTime`, `errorRate`, `uptime` |
| `condition.operator` | enum | ✓ | `gt`, `lt`, `eq`, `gte`, `lte` |
| `condition.value` | number | ✓ | Threshold value |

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
| `init` | Server→Client | Initial state on connect |
| `services_update` | Server→Client | Service metrics update |
| `alert_new` | Server→Client | New alert triggered |
| `alert_resolved` | Server→Client | Alert resolved |
| `position_update` | Bidirectional | Node position change |
| `ping`/`pong` | Bidirectional | Keep-alive |

## Project Structure

```
system-visualizer-v2/
├── quick-start.js          # Zero-build standalone server
├── package.json            # Root package (workspaces)
├── examples/               # Example configurations
│   ├── systemviz.json
│   └── systemviz.yaml
└── packages/
    ├── shared/             # Shared types & config
    ├── observer/           # Health check agent
    ├── server/             # Express + WebSocket server
    ├── web/                # React dashboard
    └── cli/                # Command-line interface
```

## CLI Commands

```bash
# Start the dashboard
systemviz start [-p PORT] [-c CONFIG]

# Run demo mode
systemviz demo

# Initialize a new config file
systemviz init [--format yaml|json]

# Validate configuration
systemviz validate <config-file>

# Check status of running system
systemviz status

# Export current layout
systemviz export [-o output.json]
```

## Dashboard Features

### Service Nodes

- **Drag to reposition** - Click and drag any service node
- **Click for details** - See full metrics, connection info, and history
- **Color-coded status**:
  - 🟢 Green = Healthy
  - 🟡 Yellow = Warning (response time > 200ms or error rate > 1%)
  - 🔴 Red = Critical (response time > 500ms or error rate > 5%)
  - ⚫ Gray = Unknown/Offline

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

## Development

### Build All Packages

```bash
npm run build
```

### Development Mode

```bash
# Watch mode for all packages
npm run dev
```

### Build Specific Package

```bash
cd packages/web
npm run build
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 8080 | Server port |
| `CONFIG_FILE` | | Path to config file |
| `DEMO_MODE` | false | Run with simulated data |

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

MIT

## Credits

Inspired by:
- [dbdiagram.io](https://dbdiagram.io) - Clean diagram visualization style
- [Grafana](https://grafana.com) - Health monitoring and alerting patterns
