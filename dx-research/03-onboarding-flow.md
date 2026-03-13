# System Visualizer v2 - Developer Onboarding Flow

> Step-by-step experience design for each persona
> Last updated: January 2026

---

## Onboarding Philosophy

### Core Principles

1. **Time to Value < 60 seconds** - Working demo before any configuration
2. **Progressive Disclosure** - Start simple, unlock complexity
3. **Fail Forward** - Every error leads to a solution
4. **Multiple Paths** - Different routes for different personas
5. **AI-Compatible** - Works when copy-pasted from ChatGPT

---

## The Universal First 60 Seconds

**This must work for EVERYONE, regardless of skill level.**

```
┌──────────────────────────────────────────────────────────────┐
│  STEP 1: Run Command (0-5 seconds)                          │
│                                                              │
│  $ npx systemviz                                            │
│                                                              │
│  (That's it. No arguments needed. No flags. Just this.)    │
└──────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────┐
│  STEP 2: See Progress (5-30 seconds)                        │
│                                                              │
│  ✓ Installing...                                            │
│  ✓ Checking requirements...                                 │
│  ✓ Starting server...                                       │
│  ✓ Loading demo data...                                     │
│                                                              │
│  (Clear progress. No wall of npm warnings.)                 │
└──────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────┐
│  STEP 3: Open Browser (30-60 seconds)                       │
│                                                              │
│  🎉 Ready! Opening http://localhost:8080                    │
│                                                              │
│  (Auto-opens browser. Shows dashboard with demo services.)  │
└──────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────┐
│  STEP 4: Aha Moment (60-90 seconds)                         │
│                                                              │
│  Dashboard visible. 7 services. Relationships. Live status. │
│  User clicks a service. Sees dependencies. Says "Oh cool!"  │
│                                                              │
│  (Value demonstrated. Hook set.)                            │
└──────────────────────────────────────────────────────────────┘
```

---

## Onboarding Path A: Jamie the Junior Developer

### Optimized For:
- Zero prior knowledge assumed
- Copy-paste workflow
- Visual confirmation at each step
- Hand-holding without condescension

---

### Step 1: Discovery (Landing Page)

**What Jamie Sees:**
```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│     🔍 System Visualizer                                        │
│                                                                 │
│     See how your services connect.                              │
│     Find problems before your users do.                         │
│                                                                 │
│     [ANIMATED GIF: Dashboard with services and alert]           │
│                                                                 │
│     ┌─────────────────────────────────────────────┐            │
│     │  $ npx systemviz                            │ [Copy]     │
│     └─────────────────────────────────────────────┘            │
│                                                                 │
│     Works in 30 seconds. No config needed.                      │
│                                                                 │
│     ───────────────────────────────────────────────            │
│                                                                 │
│     📺 Watch the 2-minute setup video →                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Key Elements:**
- One command, prominently displayed
- Copy button (not just copyable text)
- Video option for visual learners
- "No config needed" reduces anxiety

---

### Step 2: First Run (Terminal)

**What Jamie Types:**
```bash
npx systemviz
```

**What Jamie Sees:**
```
  ╔═══════════════════════════════════════════════════════════╗
  ║      🔍 System Visualizer                                 ║
  ╚═══════════════════════════════════════════════════════════╝

  ⠋ Setting up...

  ✓ Node.js v20.0.0 detected
  ✓ Port 8080 is available
  ✓ Demo services loaded

  ════════════════════════════════════════════════════════════

  ✨ Success! Your dashboard is ready:

     http://localhost:8080

  ════════════════════════════════════════════════════════════

  [Opening browser automatically...]

  What's next?
  • Click any service to see its connections
  • Add your own services: npx systemviz init
  • Read the docs: https://systemviz.dev/docs

  Press Ctrl+C to stop the server
```

**Key Elements:**
- Clear success message (not buried in logs)
- Auto-opens browser (reduces friction)
- "What's next" guidance
- No scary warnings or deprecation messages

---

### Step 3: Dashboard Tour (First-Time Experience)

**What Jamie Sees on First Visit:**

```
┌─────────────────────────────────────────────────────────────────┐
│ System Visualizer                                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  👋 Welcome! Let's take a quick tour.                   │   │
│  │                                                         │   │
│  │  This is your system map. Each box is a service.       │   │
│  │  Lines show how they connect.                           │   │
│  │                                                         │   │
│  │  🟢 Green = Healthy                                     │   │
│  │  🟡 Yellow = Warning                                    │   │
│  │  🔴 Red = Problem                                       │   │
│  │                                                         │   │
│  │  [Try clicking a service!]              [Skip Tour]     │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│     ┌──────────┐         ┌──────────┐                          │
│     │API       │ ──────▶ │User      │                          │
│     │Gateway   │         │Service   │                          │
│     │    🟢    │         │    🟢    │                          │
│     └──────────┘         └──────────┘                          │
│                                │                                │
│                                ▼                                │
│                          ┌──────────┐                          │
│                          │PostgreSQL│                          │
│                          │    🟢    │                          │
│                          └──────────┘                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Tour Steps:**
1. "This is your system map" (highlight canvas)
2. "Click any service to see details" (pulse a service)
3. "Lines show connections" (animate a line)
4. "Colors show health" (point to status indicators)
5. "Ready to add your services?" (CTA to init)

---

### Step 4: Adding First Service (Guided)

**What Jamie Types:**
```bash
npx systemviz init
```

**Interactive Wizard:**
```
  Let's add your services!

  ? What's your first service called?
  › my-api

  ? What host is it running on?
  › localhost

  ? What port is it on?
  › 3000

  ? Does it have a health endpoint? (like /health or /ping)
  › /health

  ✓ Created systemviz.yaml

  Your config:
  ┌─────────────────────────────────────────────┐
  │ services:                                   │
  │   - id: my-api                              │
  │     name: my-api                            │
  │     host: localhost                         │
  │     port: 3000                              │
  │     healthCheck:                            │
  │       path: /health                         │
  └─────────────────────────────────────────────┘

  To start with your service:
    npx systemviz start

  To add more services:
    npx systemviz add
```

**Key Elements:**
- Questions in plain English
- Shows generated config (educational)
- Clear next step

---

### Step 5: Success Moment

**What Jamie Sees:**
```
  ✓ Connected to my-api on localhost:3000
  ✓ Health check passed: 200 OK (23ms)

  Your service is being monitored!
  Open http://localhost:8080 to see it.
```

**Dashboard Now Shows:**
- Demo services + Jamie's real service
- Jamie's service has real health data
- "This is actually MY service!" moment

---

## Onboarding Path B: Alex the Vibe Coder

### Optimized For:
- Works with AI assistants
- Minimal reading
- Cloud-native deployment
- Social proof

---

### Step 1: AI-Compatible Quick Start

**What Alex Asks Claude:**
> "How do I set up System Visualizer for my Next.js app?"

**Claude's Answer (because docs are AI-parseable):**
```
Run this single command:

npx systemviz

That's it! It will:
1. Start a dashboard on http://localhost:8080
2. Show demo services
3. Auto-detect any Docker containers you have running

To add your Next.js app, create a file called `systemviz.yaml`:

```yaml
services:
  - id: nextjs-app
    name: My Next.js App
    host: localhost
    port: 3000
```

Then run `npx systemviz start` again.
```

**Key Elements:**
- Single command (works when copy-pasted)
- Minimal config
- Works even if AI gets some details wrong

---

### Step 2: Railway One-Click Deploy

**Alex Sees on Landing Page:**
```
┌────────────────────────────────────────────────────────────┐
│                                                            │
│  Deploy Now                                                │
│                                                            │
│  [Deploy to Railway]  [Deploy to Render]  [Deploy to Fly] │
│                                                            │
│  Or run locally: npx systemviz                             │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

**Railway Template Experience:**
```
1. Click "Deploy to Railway"
2. Connect GitHub (one click)
3. Railway deploys in ~2 minutes
4. Dashboard URL provided
5. Done!

No CLI needed. No config needed. Just clicks.
```

---

### Step 3: Connecting Existing Project

**What Alex Does:**
1. Has existing Railway/Vercel project
2. Clicks "Connect External Service"
3. Pastes their project URL
4. System Visualizer pings it, adds to dashboard

**UI for Adding External Service:**
```
┌────────────────────────────────────────────────────────────┐
│                                                            │
│  Add a Service                                             │
│                                                            │
│  Service URL: [ https://my-app.railway.app_____________ ]  │
│                                                            │
│  [Check Connection]                                        │
│                                                            │
│  ✓ Connection successful! (156ms from our servers)        │
│  ✓ Health endpoint found at /health                       │
│                                                            │
│  [Add to Dashboard]                                        │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

---

## Onboarding Path C: Morgan the Experienced Dev

### Optimized For:
- Minimal hand-holding
- Quick access to API docs
- Local development setup
- Full control

---

### Step 1: Scan README in 10 Seconds

**What Morgan Wants to See:**
```markdown
# System Visualizer

Microservice dependency visualization and health monitoring.

## Quick Start

```bash
# Option 1: npx (instant, demo mode)
npx systemviz

# Option 2: Docker (production-ready)
docker run -p 8080:8080 systemviz/systemviz

# Option 3: From source
git clone ... && npm install && npm start
```

## API

- REST API: http://localhost:8080/api
- WebSocket: ws://localhost:8080/ws
- OpenAPI Spec: http://localhost:8080/api/openapi.json

## Configuration

See [config reference](./docs/config.md)
```

**Key Elements:**
- Multiple installation options
- API URLs immediately visible
- Link to detailed docs (not inline)

---

### Step 2: API-First Exploration

**Morgan's First Commands:**
```bash
# Start server
docker run -p 8080:8080 systemviz/systemviz

# Check API
curl http://localhost:8080/api/services | jq

# Download OpenAPI spec
curl http://localhost:8080/api/openapi.json > openapi.json

# Generate TypeScript client
npx openapi-typescript openapi.json --output types.ts
```

**What They Get Back:**
```json
{
  "services": [
    {
      "id": "api-gateway",
      "name": "API Gateway",
      "status": "healthy",
      "metrics": {
        "responseTime": 45,
        "errorRate": 0.1
      }
    }
  ]
}
```

---

### Step 3: Programmatic Configuration

**Morgan Writes:**
```typescript
// config.ts
import { SystemVizConfig } from 'systemviz';

export const config: SystemVizConfig = {
  services: [
    {
      id: 'user-service',
      name: 'User Service',
      host: process.env.USER_SERVICE_HOST,
      port: 3001,
      healthCheck: { path: '/health' }
    },
    // ... more services
  ],
  relations: [
    { from: 'api-gateway', to: 'user-service', type: 'http' }
  ]
};
```

---

## Onboarding Path D: Taylor the Ops Person

### Optimized For:
- No code editing
- GUI configuration
- Enterprise requirements
- Screenshots for documentation

---

### Step 1: Visual Installer

**Docker Desktop / GUI Approach:**
```
┌────────────────────────────────────────────────────────────┐
│                                                            │
│  System Visualizer Installer                               │
│                                                            │
│  Step 1 of 3: Choose Installation Method                   │
│                                                            │
│  ○ Docker (Recommended)                                    │
│    Run as a container, easy updates                        │
│                                                            │
│  ○ Windows Service                                         │
│    Run on Windows Server                                   │
│                                                            │
│  ○ Linux Service                                           │
│    Run as systemd service                                  │
│                                                            │
│                                           [Next →]         │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

---

### Step 2: Web-Based Configuration

**After Installation, Taylor Opens Dashboard:**
```
┌────────────────────────────────────────────────────────────┐
│                                                            │
│  Settings > Add Service                                    │
│                                                            │
│  Service Name:     [ __________________________ ]          │
│                                                            │
│  Host:             [ __________________________ ]          │
│                                                            │
│  Port:             [ ________ ]                            │
│                                                            │
│  Type:             [ API Server ▼ ]                        │
│                                                            │
│  Health Check:                                             │
│    ☑ Enable health monitoring                              │
│    Path:           [ /health_________________ ]            │
│    Interval:       [ 30 ] seconds                          │
│                                                            │
│  [Test Connection]                                         │
│                                                            │
│                              [Cancel]  [Add Service]       │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

**Key Elements:**
- No YAML editing required
- Form validation with clear errors
- "Test Connection" before saving
- Dropdown for service types

---

### Step 3: Alert Configuration (GUI)

```
┌────────────────────────────────────────────────────────────┐
│                                                            │
│  Settings > Alerts                                         │
│                                                            │
│  ┌─────────────────────────────────────────────────────┐  │
│  │ Alert: High Response Time                           │  │
│  │                                                     │  │
│  │ When: Response Time  [ is greater than ▼ ] [ 500 ]  │  │
│  │       milliseconds                                  │  │
│  │                                                     │  │
│  │ Notify via:                                         │  │
│  │   ☑ Email: [ ops@company.com______________ ]       │  │
│  │   ☑ Slack: [ #alerts______________________ ]       │  │
│  │   ☐ PagerDuty                                      │  │
│  │                                                     │  │
│  │                               [Test Alert] [Save]   │  │
│  └─────────────────────────────────────────────────────┘  │
│                                                            │
│  [+ Add New Alert Rule]                                    │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

---

## Error Handling: The Safety Net

### Every Error Must:

1. **Explain what happened** (in plain language)
2. **Explain why** (if helpful)
3. **Tell them how to fix it** (specific steps)
4. **Provide a link** (for more help)

---

### Error Message Templates

**Template:**
```
❌ [What went wrong]

[Why this happened - optional, if helpful]

To fix this:
  1. [First step]
  2. [Second step]
  3. [Third step]

Still stuck? https://systemviz.dev/docs/errors/[ERROR_CODE]
```

---

### Common Errors with Good Messages

**Port in Use:**
```
❌ Port 8080 is already in use

Another program is using this port.

To fix this:
  1. Find what's using port 8080:
     lsof -i :8080 (Mac/Linux)
     netstat -ano | findstr :8080 (Windows)

  2. Either stop that program, or use a different port:
     npx systemviz start --port 3001

Still stuck? https://systemviz.dev/docs/errors/PORT_IN_USE
```

**Node Version:**
```
❌ Node.js 16 detected, but 18+ is required

System Visualizer needs Node.js 18 or higher.

To fix this:
  1. Check your version: node --version
  2. Update Node.js: https://nodejs.org/
     Or use nvm: nvm install 18 && nvm use 18

  3. Try again: npx systemviz

Still stuck? https://systemviz.dev/docs/errors/NODE_VERSION
```

**Service Not Reachable:**
```
❌ Cannot connect to my-api at localhost:3000

The service didn't respond to our health check.

To fix this:
  1. Make sure the service is running
  2. Check the host and port are correct
  3. Verify the health endpoint exists:
     curl http://localhost:3000/health

  4. If using Docker, ensure ports are exposed

Still stuck? https://systemviz.dev/docs/errors/CONNECTION_FAILED
```

**Config Syntax Error:**
```
❌ Invalid YAML in systemviz.yaml (line 5)

There's a syntax error in your config file.

The problem:
  Line 5: `port: 3000  name: broken`
          ↑ Missing newline before 'name'

Should be:
  port: 3000
  name: my-service

To validate your config:
  npx systemviz validate

Still stuck? https://systemviz.dev/docs/errors/CONFIG_SYNTAX
```

---

## Onboarding Metrics

### What to Measure

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Time to dashboard | <60 sec | Timer from `npx` to page load |
| First run success rate | >85% | Error tracking |
| Tour completion rate | >70% | Analytics event |
| First real service added | <15 min | Time from install to config |
| Help requests | <10% | Support ticket rate |
| NPS at day 1 | >40 | In-app survey |

### Funnel Tracking

```
Event: onboarding_started
Event: install_completed
Event: dashboard_opened
Event: tour_started
Event: tour_completed
Event: first_click (service clicked)
Event: config_init_started
Event: config_created
Event: real_service_added
Event: onboarding_completed
```

---

## Summary: The Ideal First 15 Minutes

| Minute | Jamie (Junior) | Alex (Vibe) | Morgan (Exp) | Taylor (Ops) |
|--------|---------------|-------------|--------------|--------------|
| 0-1 | `npx systemviz` | Click deploy button | `docker run` | Download installer |
| 1-2 | Watch loading | Wait for deploy | Check API | Run installer |
| 2-3 | Dashboard opens | Dashboard opens | Generate types | Dashboard opens |
| 3-5 | Take tour | Add service URL | Read OpenAPI | Add service via GUI |
| 5-10 | Run `init` wizard | Tweet about it | Integrate in code | Configure alerts |
| 10-15 | Add first service | Done! | Write tests | Export dashboard |

**All paths lead to value in <15 minutes.**

---

*Document generated following Developer Onboarding Design Framework v1.0*
