# System Visualizer v2 - CLI & SDK Experience Guidelines

> Designing command-line and programmatic interfaces for all skill levels
> Last updated: January 2026

---

## CLI Design Philosophy

### The Three Laws of Good CLI

1. **No command should require reading docs first**
   - Default behavior is helpful
   - `--help` is always comprehensive
   - Examples are provided

2. **Every command should have a memorable name**
   - Verbs over nouns: `start`, `add`, `check` not `service-manager`
   - Short over long: `ls` not `list-all-services`
   - Consistent patterns: same verbs across the tool

3. **Errors should be teachers, not punishers**
   - Every error includes "how to fix"
   - Suggest similar commands for typos
   - Link to docs for complex issues

---

## Command Structure

### Primary Commands

```
systemviz                    # Start with demo mode
systemviz start              # Start server (same as no args)
systemviz init               # Create config file (wizard)
systemviz add                # Add a service (wizard)
systemviz check              # Validate config and test connections
systemviz discover           # Auto-discover services
systemviz status             # Check if server is running
systemviz stop               # Stop the server
systemviz help               # Show all commands
```

### Command Hierarchy

```
systemviz
├── start [options]          # Start the server
│   ├── --port, -p           # Custom port
│   ├── --config, -c         # Config file path
│   ├── --demo               # Use demo data
│   ├── --docker             # Auto-discover Docker containers
│   └── --no-open            # Don't auto-open browser
│
├── init [options]           # Initialize configuration
│   ├── --template           # Use template (basic, microservices, monolith)
│   └── --format             # Output format (yaml, json)
│
├── add <type>               # Add components
│   ├── service              # Add a service
│   ├── relation             # Add a relationship
│   └── alert                # Add an alert rule
│
├── check [options]          # Validate and test
│   ├── --config-only        # Only validate config syntax
│   └── --verbose            # Show detailed results
│
├── discover [options]       # Auto-discovery
│   ├── --docker             # Scan Docker containers
│   ├── --ports              # Scan common ports
│   └── --network            # Scan local network
│
├── export [format]          # Export data
│   ├── svg                  # Export diagram as SVG
│   ├── png                  # Export diagram as PNG
│   └── config               # Export current config
│
└── version                  # Show version info
```

---

## Interaction Patterns

### Pattern 1: Zero-Argument Start

**Command:**
```bash
systemviz
```

**What Happens:**
1. Checks if config exists
2. If no config: starts in demo mode
3. If config exists: uses it
4. Auto-opens browser
5. Shows helpful next steps

**Output:**
```
  🔍 System Visualizer v2.0.0

  No config found. Starting in demo mode...

  ✓ Server running on http://localhost:8080
  ✓ Opening browser...

  Demo mode shows example services.
  To add your own: systemviz init

  Press Ctrl+C to stop
```

---

### Pattern 2: Interactive Wizard

**Command:**
```bash
systemviz init
```

**Interaction:**
```
  🔍 System Visualizer Setup

  Let's create your configuration!

  ? What template do you want to start with?
    ❯ Basic (1-3 services)
      Microservices (5-10 services)
      Empty (start from scratch)

  ? What's your first service called?
  › my-api

  ? Where is it running?
    Host: › localhost
    Port: › 3000

  ? Does it have a health endpoint?
    ❯ Yes, at /health
      Yes, at a different path
      No health endpoint

  ✓ Configuration saved to systemviz.yaml

  Next steps:
    1. Edit systemviz.yaml to add more services
    2. Run: systemviz start
```

---

### Pattern 3: Quick Add

**Command:**
```bash
systemviz add service
```

**Interaction:**
```
  Adding a new service...

  ? Service name: › order-service
  ? Host: › localhost
  ? Port: › 3002
  ? Health path (optional): › /health

  ✓ Added order-service to systemviz.yaml

  To add a relationship to this service:
    systemviz add relation
```

**One-liner Alternative:**
```bash
systemviz add service --name order-service --host localhost --port 3002 --health /health
```

---

### Pattern 4: Validation

**Command:**
```bash
systemviz check
```

**Output (Success):**
```
  Checking configuration...

  ✓ Config syntax valid
  ✓ 5 services defined
  ✓ 8 relations defined
  ✓ No circular dependencies

  Testing connections...

  ✓ api-gateway (localhost:8080) - 200 OK, 23ms
  ✓ user-service (localhost:3001) - 200 OK, 45ms
  ✓ order-service (localhost:3002) - 200 OK, 38ms
  ⚠ payment-service (localhost:3003) - Timeout after 5s
  ✓ postgres (localhost:5432) - Connection OK

  Summary: 4/5 services healthy, 1 warning

  To see details: systemviz check --verbose
```

**Output (Errors):**
```
  Checking configuration...

  ✗ Config syntax error at line 12

    services:
      - id: my-api
        port: "3000"    ← Port should be a number, not a string
                          Change to: port: 3000

  Fix the error and run again: systemviz check
```

---

### Pattern 5: Auto-Discovery

**Command:**
```bash
systemviz discover --docker
```

**Output:**
```
  🐳 Scanning Docker containers...

  Found 6 containers:

    ✓ my-api (my-api:latest)
      Port: 3000
      Status: running

    ✓ postgres (postgres:15)
      Port: 5432
      Status: running

    ✓ redis (redis:7)
      Port: 6379
      Status: running

    ✓ rabbitmq (rabbitmq:3)
      Port: 5672
      Status: running

    ⚠ nginx (nginx:latest)
      Port: 80
      Status: running (no health endpoint found)

    ✗ worker (my-worker:latest)
      No exposed ports

  ? Add these to your config? (Use arrow keys)
    ❯ Yes, add all (5 services)
      Let me select which ones
      No, cancel
```

---

## Error Message Guidelines

### Anatomy of a Good Error

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  ✗ [SHORT DESCRIPTION]                                         │  ← What happened
│                                                                 │
│  [EXPLANATION - optional]                                       │  ← Why
│                                                                 │
│  To fix this:                                                   │  ← How to fix
│    1. [Step one]                                                │
│    2. [Step two]                                                │
│                                                                 │
│  More info: https://systemviz.dev/errors/[CODE]                 │  ← Link for details
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Error Examples

**Missing Dependency:**
```
✗ Node.js 18+ required (you have 16.14.0)

System Visualizer requires Node.js version 18 or higher.

To fix this:
  1. Update Node.js: https://nodejs.org/
  2. Or use nvm: nvm install 18 && nvm use 18
  3. Then try again: npx systemviz
```

**Command Typo:**
```
✗ Unknown command: star

Did you mean?
  • systemviz start    ← Start the server

Run 'systemviz help' for all commands.
```

**Config Error:**
```
✗ Invalid configuration in systemviz.yaml

  Line 8: Unknown property 'healtCheck'
          ↑
          Did you mean 'healthCheck'?

  services:
    - id: my-api
      healtCheck:      ← Change to: healthCheck:
        path: /health

To validate: systemviz check
```

**Connection Error:**
```
✗ Cannot connect to user-service at localhost:3001

Possible causes:
  • The service isn't running
  • Wrong host or port
  • Firewall blocking the connection

To debug:
  1. Check if service is running:
     curl http://localhost:3001/health

  2. If using Docker, check port mapping:
     docker ps | grep user-service

  3. Verify your config:
     systemviz check --verbose
```

---

## Output Formatting

### Color Scheme

| Color | Meaning | Usage |
|-------|---------|-------|
| Green ✓ | Success | Completed actions, healthy services |
| Yellow ⚠ | Warning | Non-critical issues, degraded services |
| Red ✗ | Error | Failed actions, critical issues |
| Blue → | Action | URLs, commands to run |
| Gray | Info | Secondary information, hints |

### Loading Indicators

**Spinner for Active Tasks:**
```
  ⠋ Starting server...
  ⠙ Starting server...
  ⠹ Starting server...
  ✓ Server started
```

**Progress for Known Steps:**
```
  [1/4] Checking requirements... ✓
  [2/4] Loading configuration... ✓
  [3/4] Starting server... ✓
  [4/4] Opening browser...
```

---

## Help Text Guidelines

### Command Help (`--help`)

```
systemviz start --help

Start the System Visualizer server

USAGE
  systemviz start [options]

OPTIONS
  -p, --port <port>     Port to run on (default: 8080)
  -c, --config <path>   Path to config file (default: ./systemviz.yaml)
  --demo                Start with demo data
  --docker              Auto-discover Docker containers
  --no-open             Don't open browser automatically
  -h, --help            Show this help

EXAMPLES
  systemviz start                     # Start with default config
  systemviz start --port 3000         # Use custom port
  systemviz start --docker            # Auto-discover containers
  systemviz start -c ./prod.yaml      # Use specific config

LEARN MORE
  Documentation: https://systemviz.dev/docs/cli/start
```

### Global Help (`systemviz help`)

```
  🔍 System Visualizer v2.0.0

  Microservice visualization and health monitoring

USAGE
  systemviz [command] [options]

COMMANDS
  start       Start the server (default command)
  init        Create a new configuration
  add         Add services, relations, or alerts
  check       Validate configuration and test connections
  discover    Auto-discover services
  status      Check server status
  export      Export diagram or configuration
  help        Show this help

EXAMPLES
  systemviz                           # Quick start with demo
  systemviz init                      # Create config interactively
  systemviz start --docker            # Start with Docker discovery

DOCUMENTATION
  https://systemviz.dev/docs

ISSUES
  https://github.com/systemviz/systemviz/issues
```

---

## SDK Design (TypeScript)

### Philosophy

1. **Types are Documentation** - Full TypeScript support
2. **Batteries Included** - Common use cases work out of the box
3. **Escape Hatches** - Advanced users can customize everything
4. **Isomorphic** - Works in Node.js, browser, and edge

---

### Installation

```bash
npm install @systemviz/sdk
```

### Basic Usage

```typescript
import { SystemViz } from '@systemviz/sdk';

// Simplest usage
const viz = new SystemViz();
await viz.start();

// With configuration
const viz = new SystemViz({
  port: 8080,
  services: [
    { id: 'my-api', host: 'localhost', port: 3000 }
  ]
});
await viz.start();

// Get dashboard URL
console.log(viz.url); // http://localhost:8080
```

### Service Management

```typescript
// Add service programmatically
await viz.addService({
  id: 'user-service',
  name: 'User Service',
  host: 'localhost',
  port: 3001,
  healthCheck: { path: '/health' }
});

// Add relationship
await viz.addRelation({
  from: 'api-gateway',
  to: 'user-service',
  type: 'http'
});

// Get current state
const services = await viz.getServices();
const health = await viz.getHealth();
```

### Event Handling

```typescript
// Listen for service status changes
viz.on('service:status', (event) => {
  console.log(`${event.service} is now ${event.status}`);
});

// Listen for alerts
viz.on('alert', (alert) => {
  console.log(`Alert: ${alert.message}`);
  // Send to Slack, PagerDuty, etc.
});

// Listen for all events
viz.on('*', (event) => {
  console.log(event);
});
```

### React Integration

```tsx
import { SystemVizProvider, useServices, ServiceGraph } from '@systemviz/react';

function App() {
  return (
    <SystemVizProvider url="http://localhost:8080">
      <Dashboard />
    </SystemVizProvider>
  );
}

function Dashboard() {
  const { services, loading, error } = useServices();

  if (loading) return <Spinner />;
  if (error) return <Error message={error} />;

  return <ServiceGraph services={services} />;
}
```

### Embeddable Components

```tsx
import { ServiceGraph, ServiceCard, AlertPanel } from '@systemviz/react';

// Full graph
<ServiceGraph
  url="http://localhost:8080"
  height={600}
  showLabels={true}
  onServiceClick={(service) => console.log(service)}
/>

// Single service card
<ServiceCard
  service={service}
  showMetrics={true}
/>

// Alert panel
<AlertPanel
  url="http://localhost:8080"
  onAcknowledge={(alert) => console.log('Acked:', alert)}
/>
```

---

## API Design

### REST Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/services` | GET | List all services |
| `/api/services` | POST | Add a service |
| `/api/services/:id` | GET | Get service details |
| `/api/services/:id` | PUT | Update service |
| `/api/services/:id` | DELETE | Remove service |
| `/api/relations` | GET | List all relations |
| `/api/relations` | POST | Add a relation |
| `/api/health` | GET | System health summary |
| `/api/alerts` | GET | List active alerts |
| `/api/alerts/:id/acknowledge` | POST | Acknowledge alert |
| `/api/config` | GET | Get current config |
| `/api/openapi.json` | GET | OpenAPI specification |

### WebSocket Events

```typescript
// Connect
const ws = new WebSocket('ws://localhost:8080');

// Receive events
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);

  switch (data.type) {
    case 'init':
      // Initial state
      break;
    case 'service:update':
      // Service metrics updated
      break;
    case 'alert:new':
      // New alert triggered
      break;
    case 'alert:resolved':
      // Alert resolved
      break;
  }
};

// Send commands
ws.send(JSON.stringify({
  type: 'position:update',
  serviceId: 'my-api',
  position: { x: 100, y: 200 }
}));
```

### OpenAPI Specification

```yaml
openapi: 3.0.0
info:
  title: System Visualizer API
  version: 2.0.0
  description: API for service visualization and health monitoring

paths:
  /api/services:
    get:
      summary: List all services
      responses:
        200:
          description: List of services
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/Service'

components:
  schemas:
    Service:
      type: object
      required:
        - id
        - name
        - host
        - port
      properties:
        id:
          type: string
        name:
          type: string
        host:
          type: string
        port:
          type: integer
        status:
          type: string
          enum: [healthy, warning, critical, unknown]
        metrics:
          $ref: '#/components/schemas/Metrics'
```

---

## Error Codes Reference

| Code | Meaning | Common Fix |
|------|---------|------------|
| `PORT_IN_USE` | Port already occupied | Use `--port` flag |
| `NODE_VERSION` | Wrong Node.js version | Update Node.js |
| `CONFIG_NOT_FOUND` | No config file | Run `systemviz init` |
| `CONFIG_INVALID` | Syntax error in config | Check error message |
| `SERVICE_UNREACHABLE` | Can't connect to service | Verify service is running |
| `DOCKER_NOT_FOUND` | Docker not installed/running | Install/start Docker |
| `PERMISSION_DENIED` | Can't bind to port | Use higher port or sudo |
| `NETWORK_ERROR` | Network issue | Check connectivity |

---

## Accessibility Guidelines

### For Screen Readers
- All output must make sense when read aloud
- Avoid relying solely on color
- Use text prefixes: "Error:", "Warning:", "Success:"

### For Color Blindness
- Use symbols in addition to colors: ✓, ⚠, ✗
- Don't use red/green as the only differentiator

### For Slow Connections
- CLI works offline for local operations
- Graceful degradation for network features
- Cache where possible

---

## Summary: DX Checklist

### CLI Essentials
- [ ] Zero-arg start works (`npx systemviz`)
- [ ] Interactive wizards for complex commands
- [ ] Every error has a fix suggestion
- [ ] `--help` on all commands
- [ ] Examples in help text
- [ ] Color and symbols for status
- [ ] Typo suggestions
- [ ] Links to documentation

### SDK Essentials
- [ ] Full TypeScript types
- [ ] Works with common bundlers
- [ ] Tree-shakeable
- [ ] Clear async patterns
- [ ] Event system for real-time
- [ ] React components ready
- [ ] OpenAPI spec published

### API Essentials
- [ ] RESTful design
- [ ] WebSocket for real-time
- [ ] OpenAPI documentation
- [ ] Consistent error format
- [ ] Pagination for large responses
- [ ] Rate limiting with clear headers

---

*Document generated following CLI/SDK Design Guidelines v1.0*
