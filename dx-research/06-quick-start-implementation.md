# System Visualizer v2 - Quick Start Implementation Spec

> Transforming research into actual implementation requirements
> Last updated: January 2026

---

## Current State vs Target State

### Current Quick Start
```bash
cd system-visualizer-v2
npm install ws
node quick-start.js
# Open http://localhost:8080
```
**Problems:**
- Requires cloning repo
- Manual npm install
- No npx support
- No interactive setup
- Error messages not helpful

### Target Quick Start
```bash
npx systemviz
# Auto-opens http://localhost:8080 with demo
```
**Or with AI assistance:**
> "Just run `npx systemviz` - that's it!"

---

## Implementation Requirements

### Phase 1: npx Support (Critical)

**Goal:** `npx systemviz` works with zero setup

**Files to Create/Modify:**

```
packages/
├── cli/
│   ├── package.json          # Publishable to npm
│   ├── bin/
│   │   └── systemviz.js      # Entry point
│   └── src/
│       ├── index.ts          # Main CLI
│       ├── commands/
│       │   ├── start.ts      # Start server
│       │   ├── init.ts       # Create config
│       │   ├── add.ts        # Add service/relation
│       │   ├── check.ts      # Validate config
│       │   └── discover.ts   # Auto-discovery
│       ├── ui/
│       │   ├── spinner.ts    # Loading indicators
│       │   ├── wizard.ts     # Interactive prompts
│       │   └── colors.ts     # Output formatting
│       └── errors/
│           └── handler.ts    # Error formatting
```

**package.json for npm publishing:**
```json
{
  "name": "systemviz",
  "version": "2.0.0",
  "description": "See your microservices. Find problems fast.",
  "bin": {
    "systemviz": "./bin/systemviz.js"
  },
  "files": [
    "bin",
    "dist",
    "templates",
    "public"
  ],
  "keywords": [
    "monitoring",
    "microservices",
    "visualization",
    "health-check",
    "devops"
  ]
}
```

---

### Phase 2: Intelligent Start Command

**Requirements:**

1. **Zero-arg works:**
```bash
npx systemviz
# No config? → Start demo mode
# Config exists? → Use it
```

2. **Prerequisite checking:**
```typescript
async function checkPrerequisites(): Promise<PrereqResult> {
  const nodeVersion = process.version;
  const majorVersion = parseInt(nodeVersion.slice(1));

  if (majorVersion < 18) {
    return {
      ok: false,
      error: {
        type: 'NODE_VERSION',
        message: `Node.js 18+ required (you have ${nodeVersion})`,
        fix: [
          'Update Node.js: https://nodejs.org/',
          'Or use nvm: nvm install 18 && nvm use 18'
        ]
      }
    };
  }

  return { ok: true };
}
```

3. **Port finding:**
```typescript
async function findAvailablePort(preferred: number = 8080): Promise<number> {
  for (let port = preferred; port < preferred + 100; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new PortError('No available ports found');
}
```

4. **Auto-open browser:**
```typescript
import open from 'open';

async function openBrowser(url: string): Promise<void> {
  try {
    await open(url);
    log.success(`Opened ${url} in your browser`);
  } catch {
    log.info(`Open in your browser: ${url}`);
  }
}
```

---

### Phase 3: Interactive Wizards

**Init Wizard:**
```typescript
// commands/init.ts
import inquirer from 'inquirer';

async function runInitWizard(): Promise<void> {
  console.log('\n  🔍 System Visualizer Setup\n');

  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'template',
      message: 'What template do you want to start with?',
      choices: [
        { name: 'Basic (1-3 services)', value: 'basic' },
        { name: 'Microservices (5-10 services)', value: 'microservices' },
        { name: 'Empty (start from scratch)', value: 'empty' }
      ]
    },
    {
      type: 'input',
      name: 'serviceName',
      message: "What's your first service called?",
      default: 'my-api',
      when: (answers) => answers.template !== 'empty'
    },
    {
      type: 'input',
      name: 'host',
      message: 'What host is it running on?',
      default: 'localhost',
      when: (answers) => answers.template !== 'empty'
    },
    {
      type: 'number',
      name: 'port',
      message: 'What port?',
      default: 3000,
      when: (answers) => answers.template !== 'empty'
    },
    {
      type: 'input',
      name: 'healthPath',
      message: 'Health endpoint path (optional):',
      default: '/health',
      when: (answers) => answers.template !== 'empty'
    }
  ]);

  // Generate config
  const config = generateConfig(answers);

  // Write file
  await writeConfig('systemviz.yaml', config);

  console.log('\n  ✓ Created systemviz.yaml\n');
  console.log('  Next steps:');
  console.log('    1. Edit systemviz.yaml to add more services');
  console.log('    2. Run: systemviz start\n');
}
```

**Add Service Wizard:**
```typescript
// commands/add.ts
async function addService(): Promise<void> {
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'id',
      message: 'Service ID (unique name):',
      validate: (input) => input.length > 0 || 'ID is required'
    },
    {
      type: 'input',
      name: 'name',
      message: 'Display name:',
      default: (answers) => answers.id
    },
    {
      type: 'input',
      name: 'host',
      message: 'Host:',
      default: 'localhost'
    },
    {
      type: 'number',
      name: 'port',
      message: 'Port:',
      validate: (input) => input > 0 && input < 65536 || 'Invalid port'
    },
    {
      type: 'list',
      name: 'type',
      message: 'Service type:',
      choices: [
        'api',
        'service',
        'database',
        'cache',
        'queue',
        'external'
      ]
    },
    {
      type: 'input',
      name: 'healthPath',
      message: 'Health check path (leave empty to skip):',
      default: ''
    }
  ]);

  // Load existing config
  const config = await loadConfig('systemviz.yaml');

  // Add service
  config.services.push({
    id: answers.id,
    name: answers.name,
    host: answers.host,
    port: answers.port,
    type: answers.type,
    ...(answers.healthPath && {
      healthCheck: { path: answers.healthPath }
    })
  });

  // Save
  await writeConfig('systemviz.yaml', config);

  console.log(`\n  ✓ Added ${answers.name} to systemviz.yaml\n`);
}
```

---

### Phase 4: Error Formatting

**Error Handler:**
```typescript
// errors/handler.ts
import chalk from 'chalk';

interface FormattedError {
  type: string;
  message: string;
  details?: string;
  fix?: string[];
  link?: string;
}

const ERROR_TEMPLATES: Record<string, FormattedError> = {
  PORT_IN_USE: {
    type: 'PORT_IN_USE',
    message: 'Port {port} is already in use',
    fix: [
      'Find what\'s using the port: lsof -i :{port}',
      'Use a different port: systemviz start --port 3001'
    ],
    link: 'https://systemviz.dev/docs/errors/PORT_IN_USE'
  },

  NODE_VERSION: {
    type: 'NODE_VERSION',
    message: 'Node.js 18+ required (you have {version})',
    fix: [
      'Update Node.js: https://nodejs.org/',
      'Or use nvm: nvm install 18 && nvm use 18'
    ],
    link: 'https://systemviz.dev/docs/errors/NODE_VERSION'
  },

  CONFIG_SYNTAX: {
    type: 'CONFIG_SYNTAX',
    message: 'Invalid YAML in {file}',
    details: 'Line {line}: {problem}',
    fix: [
      'Check indentation (use 2 spaces)',
      'Validate: systemviz check'
    ],
    link: 'https://systemviz.dev/docs/errors/CONFIG_SYNTAX'
  },

  SERVICE_UNREACHABLE: {
    type: 'SERVICE_UNREACHABLE',
    message: 'Cannot connect to {service} at {host}:{port}',
    fix: [
      'Make sure the service is running',
      'Check host and port are correct',
      'Test manually: curl http://{host}:{port}/health'
    ],
    link: 'https://systemviz.dev/docs/errors/SERVICE_UNREACHABLE'
  }
};

export function formatError(type: string, context: Record<string, any>): void {
  const template = ERROR_TEMPLATES[type] || {
    type: 'UNKNOWN',
    message: context.message || 'An unknown error occurred',
    link: 'https://systemviz.dev/docs/errors'
  };

  // Replace placeholders
  let message = template.message;
  for (const [key, value] of Object.entries(context)) {
    message = message.replace(`{${key}}`, String(value));
  }

  console.log();
  console.log(chalk.red(`  ✗ ${message}`));

  if (template.details) {
    let details = template.details;
    for (const [key, value] of Object.entries(context)) {
      details = details.replace(`{${key}}`, String(value));
    }
    console.log(chalk.dim(`    ${details}`));
  }

  if (template.fix && template.fix.length > 0) {
    console.log();
    console.log(chalk.white('  To fix this:'));
    template.fix.forEach((step, i) => {
      let fixStep = step;
      for (const [key, value] of Object.entries(context)) {
        fixStep = fixStep.replace(`{${key}}`, String(value));
      }
      console.log(chalk.dim(`    ${i + 1}. ${fixStep}`));
    });
  }

  if (template.link) {
    console.log();
    console.log(chalk.dim(`  More info: ${template.link}`));
  }

  console.log();
}
```

---

### Phase 5: Output Formatting

**Console UI Components:**
```typescript
// ui/components.ts
import chalk from 'chalk';
import ora from 'ora';

// Banner
export function showBanner(): void {
  console.log(`
  ${chalk.cyan('╔═══════════════════════════════════════════════════════════╗')}
  ${chalk.cyan('║')}      ${chalk.bold('🔍 System Visualizer')} v${VERSION}                        ${chalk.cyan('║')}
  ${chalk.cyan('╚═══════════════════════════════════════════════════════════╝')}
`);
}

// Success box
export function showSuccess(url: string): void {
  console.log(`
  ${chalk.green('════════════════════════════════════════════════════════════')}

  ${chalk.green('✨ Success!')} Your dashboard is ready:

     ${chalk.cyan.underline(url)}

  ${chalk.green('════════════════════════════════════════════════════════════')}
`);
}

// Spinner with phases
export function createProgress(): ProgressTracker {
  const spinner = ora();

  return {
    start(text: string) {
      spinner.start(text);
    },
    succeed(text?: string) {
      spinner.succeed(text);
    },
    fail(text?: string) {
      spinner.fail(text);
    },
    info(text: string) {
      spinner.info(text);
    }
  };
}

// Key-value display
export function showInfo(items: [string, string][]): void {
  const maxKeyLength = Math.max(...items.map(([key]) => key.length));

  for (const [key, value] of items) {
    console.log(`  ${chalk.dim(key.padEnd(maxKeyLength))}  ${value}`);
  }
}

// Tips/next steps
export function showNextSteps(steps: string[]): void {
  console.log();
  console.log(chalk.white('  What\'s next?'));
  steps.forEach((step, i) => {
    console.log(chalk.dim(`    ${i + 1}. ${step}`));
  });
  console.log();
}
```

---

### Phase 6: First-Time Dashboard Experience

**Welcome Modal (React Component):**
```tsx
// web/src/components/WelcomeTour.tsx
import React, { useState } from 'react';

interface TourStep {
  title: string;
  description: string;
  target?: string; // CSS selector to highlight
}

const TOUR_STEPS: TourStep[] = [
  {
    title: '👋 Welcome to System Visualizer!',
    description: 'This is your system map. Each box represents a service in your architecture.',
  },
  {
    title: '🔍 Click any service',
    description: 'Click a service to see its details: connections, metrics, and health status.',
    target: '.service-node',
  },
  {
    title: '↗️ Follow the lines',
    description: 'Lines show how services connect. Arrows show the direction of requests.',
    target: '.relation-line',
  },
  {
    title: '🚦 Watch the colors',
    description: '🟢 Green = healthy, 🟡 Yellow = warning, 🔴 Red = problem',
    target: '.status-indicator',
  },
  {
    title: '🖱️ Drag to organize',
    description: 'Drag services around to organize your map the way you like.',
  },
  {
    title: '✨ You\'re ready!',
    description: 'Run "systemviz init" to add your own services.',
  },
];

export function WelcomeTour() {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  const currentStep = TOUR_STEPS[step];
  const isLast = step === TOUR_STEPS.length - 1;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-dark-card p-6 rounded-lg max-w-md mx-4 shadow-xl">
        <h2 className="text-xl font-semibold mb-2">{currentStep.title}</h2>
        <p className="text-dark-muted mb-6">{currentStep.description}</p>

        <div className="flex justify-between items-center">
          <button
            onClick={() => setVisible(false)}
            className="text-dark-muted hover:text-white"
          >
            Skip Tour
          </button>

          <div className="flex gap-2">
            {step > 0 && (
              <button
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 bg-dark-elevated rounded"
              >
                Back
              </button>
            )}
            <button
              onClick={() => isLast ? setVisible(false) : setStep(step + 1)}
              className="px-4 py-2 bg-blue-600 rounded"
            >
              {isLast ? 'Get Started' : 'Next'}
            </button>
          </div>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 mt-4">
          {TOUR_STEPS.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full ${
                i === step ? 'bg-blue-500' : 'bg-dark-border'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
```

---

### Phase 7: Auto-Discovery

**Docker Discovery:**
```typescript
// commands/discover.ts
import Docker from 'dockerode';

interface DiscoveredService {
  id: string;
  name: string;
  host: string;
  port: number;
  type: string;
  source: 'docker' | 'port-scan' | 'manual';
}

async function discoverDocker(): Promise<DiscoveredService[]> {
  const docker = new Docker();
  const containers = await docker.listContainers();

  return containers
    .filter(c => c.State === 'running')
    .map(c => {
      const name = c.Names[0]?.replace(/^\//, '') || c.Id.slice(0, 12);
      const port = c.Ports.find(p => p.PublicPort)?.PublicPort;

      if (!port) return null;

      return {
        id: name,
        name: name,
        host: 'localhost',
        port: port,
        type: inferServiceType(c.Image),
        source: 'docker' as const,
      };
    })
    .filter((s): s is DiscoveredService => s !== null);
}

function inferServiceType(image: string): string {
  const imageTypes: Record<string, string> = {
    'postgres': 'database',
    'mysql': 'database',
    'mongo': 'database',
    'redis': 'cache',
    'memcached': 'cache',
    'rabbitmq': 'queue',
    'kafka': 'queue',
    'nginx': 'loadbalancer',
    'traefik': 'loadbalancer',
  };

  for (const [keyword, type] of Object.entries(imageTypes)) {
    if (image.toLowerCase().includes(keyword)) {
      return type;
    }
  }

  return 'service';
}
```

**Port Scan Discovery:**
```typescript
async function discoverPorts(ports: number[] = COMMON_PORTS): Promise<DiscoveredService[]> {
  const discovered: DiscoveredService[] = [];

  for (const port of ports) {
    try {
      const isOpen = await checkPort('localhost', port, 500);
      if (isOpen) {
        discovered.push({
          id: `service-${port}`,
          name: `Service on ${port}`,
          host: 'localhost',
          port: port,
          type: inferTypeFromPort(port),
          source: 'port-scan',
        });
      }
    } catch {
      // Port not open, skip
    }
  }

  return discovered;
}

const COMMON_PORTS = [
  3000, 3001, 3002, 3003,  // Node.js apps
  4000, 4001,              // GraphQL, etc.
  5000, 5001,              // Flask, etc.
  8000, 8080, 8888,        // HTTP servers
  5432,                     // PostgreSQL
  3306,                     // MySQL
  27017,                    // MongoDB
  6379,                     // Redis
  5672,                     // RabbitMQ
  9092,                     // Kafka
];
```

---

## Implementation Checklist

### P0: Must Have for Launch

- [ ] `npx systemviz` works (package published to npm)
- [ ] Zero-config starts demo mode
- [ ] Auto-opens browser
- [ ] Error messages include fix instructions
- [ ] Basic welcome tour on first dashboard visit
- [ ] `systemviz init` interactive wizard

### P1: Should Have

- [ ] `systemviz add` interactive wizard
- [ ] `systemviz check` with helpful output
- [ ] `systemviz discover --docker`
- [ ] Port conflict auto-resolution
- [ ] Better progress indicators

### P2: Nice to Have

- [ ] `systemviz discover --ports`
- [ ] One-click deploy buttons (Railway, Render)
- [ ] Config templates
- [ ] Typo suggestions for commands

---

## Testing Checklist

### First Run Tests

| Scenario | Expected Result | Test |
|----------|-----------------|------|
| `npx systemviz` (no config) | Demo mode, opens browser | Manual |
| `npx systemviz` (with config) | Uses config, opens browser | Manual |
| Port 8080 in use | Finds next available port | Manual |
| Node < 18 | Helpful error with fix | Manual |
| First time user | Sees welcome tour | Manual |

### Error Handling Tests

| Error | Expected Message |
|-------|------------------|
| Port in use | "Port X in use. To fix: ..." |
| Bad YAML | Shows line number and fix |
| Service unreachable | "Cannot connect. To fix: ..." |
| Command typo | "Did you mean: ...?" |

### Persona Tests

| Persona | Success Criteria | Time Target |
|---------|------------------|-------------|
| Jamie (Junior) | Dashboard visible with demo | <60 sec |
| Alex (Vibe Coder) | Runs when pasted from ChatGPT | <60 sec |
| Morgan (Experienced) | API accessible | <30 sec |
| Taylor (Ops) | Docker containers discovered | <2 min |

---

## Metrics to Track

```typescript
// Analytics events to implement
trackEvent('cli_started', { command: 'start', hasConfig: false });
trackEvent('prereq_check', { success: true, nodeVersion: '20.0.0' });
trackEvent('server_started', { port: 8080, mode: 'demo' });
trackEvent('browser_opened', { success: true });
trackEvent('first_service_click', { timeFromLoad: 45 });
trackEvent('tour_completed', { steps: 6 });
trackEvent('config_created', { method: 'init', serviceCount: 1 });
trackEvent('error', { type: 'PORT_IN_USE', resolved: true });
```

---

*Document generated following DX Implementation Framework v1.0*
