# System Visualizer v2 - Integration Guides

> Copy-paste ready guides for common platforms and use cases
> Last updated: January 2026

---

## Guide Philosophy

Every integration guide follows this structure:
1. **One-liner summary** - What you'll get
2. **Prerequisites** - What you need (with commands to check)
3. **Steps** - Numbered, copy-paste ready
4. **Verify** - How to confirm it worked
5. **Troubleshooting** - Common issues and fixes

---

## Platform Integrations

### 1. Vercel

**What You'll Get:** System Visualizer dashboard for your Vercel project

**Prerequisites:**
```bash
# Check you have Node.js
node --version  # Should be 18+

# Check you have Vercel CLI
vercel --version
```

**Steps:**

```bash
# 1. Clone the template
git clone https://github.com/systemviz/vercel-template systemviz
cd systemviz

# 2. Deploy to Vercel
vercel

# 3. Open your dashboard
# Vercel will give you a URL like: https://systemviz-xxx.vercel.app
```

**Configure Your Services:**

Create or edit `systemviz.yaml`:
```yaml
# systemviz.yaml
version: "1.0"
services:
  - id: my-app
    name: My Vercel App
    host: my-app.vercel.app
    port: 443
    protocol: https
    healthCheck:
      path: /api/health

  - id: database
    name: Supabase
    host: xxx.supabase.co
    port: 443
    protocol: https
```

**Verify:**
```bash
# Open your Vercel dashboard URL
# You should see your services on the graph
```

**Troubleshooting:**

| Issue | Solution |
|-------|----------|
| "Service unreachable" | Add your Vercel domain to service config |
| "CORS error" | Add `Access-Control-Allow-Origin` to your API |
| Slow dashboard | Your serverless function might be cold starting |

---

### 2. Railway

**What You'll Get:** System Visualizer running on Railway with auto-discovery

**Prerequisites:**
```bash
# Check you have Railway CLI
railway --version
```

**Steps:**

```bash
# 1. Create from template (one click!)
# Go to: https://railway.app/template/systemviz
# Click "Deploy Now"

# OR from CLI:
railway init --template systemviz

# 2. Link your existing project
railway link

# 3. Set environment variable to discover your services
railway variables set RAILWAY_DISCOVER=true
```

**Auto-Discovery:**

Railway services are automatically discovered! Just deploy System Visualizer to the same Railway project and it will find your other services.

**Manual Config (if needed):**
```yaml
# systemviz.yaml
services:
  - id: api
    name: API Server
    host: api-production-xxxx.railway.app
    port: 443
    protocol: https

  - id: worker
    name: Background Worker
    host: worker-production-xxxx.railway.app
    port: 443
    protocol: https
```

**Verify:**
```bash
railway open  # Opens your dashboard
```

---

### 3. Render

**What You'll Get:** System Visualizer on Render with Blueprint deployment

**Steps:**

```yaml
# 1. Create render.yaml in your repo:
# render.yaml
services:
  - type: web
    name: systemviz
    env: node
    buildCommand: npm install
    startCommand: npx systemviz start --port $PORT
    envVars:
      - key: CONFIG_URL
        value: https://raw.githubusercontent.com/you/repo/main/systemviz.yaml
```

```bash
# 2. Connect your repo to Render
# Go to: https://dashboard.render.com/blueprints

# 3. Render will auto-deploy from render.yaml
```

**Verify:**
```bash
# Open your Render URL
# Dashboard should be running
```

---

### 4. Docker Compose

**What You'll Get:** System Visualizer with automatic Docker container discovery

**Steps:**

```yaml
# 1. Add to your docker-compose.yml:

services:
  # Your existing services...
  api:
    image: your-api:latest
    ports:
      - "3000:3000"

  postgres:
    image: postgres:15
    ports:
      - "5432:5432"

  # Add System Visualizer
  systemviz:
    image: systemviz/systemviz:latest
    ports:
      - "8080:8080"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock  # For auto-discovery
    environment:
      - DOCKER_DISCOVER=true
```

```bash
# 2. Start everything
docker-compose up -d

# 3. Open dashboard
open http://localhost:8080
```

**Verify:**
```bash
# Should see all your Docker services automatically
curl http://localhost:8080/api/services
```

---

### 5. Kubernetes / Helm

**What You'll Get:** System Visualizer in your K8s cluster with service discovery

**Steps:**

```bash
# 1. Add the Helm repo
helm repo add systemviz https://charts.systemviz.dev
helm repo update

# 2. Install
helm install systemviz systemviz/systemviz \
  --namespace monitoring \
  --create-namespace \
  --set discovery.kubernetes=true \
  --set ingress.enabled=true \
  --set ingress.host=systemviz.your-domain.com

# 3. Check it's running
kubectl get pods -n monitoring
```

**values.yaml for customization:**
```yaml
# values.yaml
replicaCount: 1

discovery:
  kubernetes: true
  namespaces:
    - default
    - production
    - staging

ingress:
  enabled: true
  host: systemviz.your-domain.com
  tls:
    enabled: true
    secretName: systemviz-tls

config:
  alerting:
    slack:
      webhookUrl: https://hooks.slack.com/services/xxx

resources:
  requests:
    memory: "128Mi"
    cpu: "100m"
  limits:
    memory: "256Mi"
    cpu: "200m"
```

**Verify:**
```bash
# Port forward to test locally
kubectl port-forward svc/systemviz 8080:80 -n monitoring
open http://localhost:8080
```

---

## Framework Integrations

### 6. Next.js

**What You'll Get:** Health endpoint + System Visualizer integration

**Steps:**

```typescript
// 1. Create health endpoint
// pages/api/health.ts (or app/api/health/route.ts for App Router)

export default function handler(req, res) {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version
  });
}

// For App Router (Next.js 13+):
// app/api/health/route.ts
export async function GET() {
  return Response.json({
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
}
```

```yaml
# 2. Configure System Visualizer
# systemviz.yaml
services:
  - id: nextjs-app
    name: My Next.js App
    host: localhost
    port: 3000
    healthCheck:
      path: /api/health
```

**Verify:**
```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Start System Visualizer
npx systemviz start
```

---

### 7. Express.js

**What You'll Get:** Health endpoint with detailed metrics

**Steps:**

```typescript
// 1. Add health endpoint
// server.ts

import express from 'express';

const app = express();

// Track some metrics
let requestCount = 0;
app.use((req, res, next) => {
  requestCount++;
  next();
});

// Health endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    metrics: {
      requestCount,
      memoryUsage: process.memoryUsage().heapUsed
    }
  });
});

app.listen(3000);
```

```yaml
# 2. Configure
# systemviz.yaml
services:
  - id: express-api
    name: Express API
    host: localhost
    port: 3000
    healthCheck:
      path: /health
```

---

### 8. FastAPI (Python)

**What You'll Get:** Health endpoint for Python services

**Steps:**

```python
# 1. Add health endpoint
# main.py

from fastapi import FastAPI
from datetime import datetime
import psutil

app = FastAPI()

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "metrics": {
            "cpu_percent": psutil.cpu_percent(),
            "memory_percent": psutil.virtual_memory().percent
        }
    }
```

```yaml
# 2. Configure
# systemviz.yaml
services:
  - id: fastapi-service
    name: FastAPI Service
    host: localhost
    port: 8000
    healthCheck:
      path: /health
```

---

### 9. Go (Gin/Chi/Standard Library)

**What You'll Get:** Health endpoint for Go services

**Steps:**

```go
// 1. Add health endpoint
// main.go

package main

import (
    "encoding/json"
    "net/http"
    "runtime"
    "time"
)

type HealthResponse struct {
    Status    string    `json:"status"`
    Timestamp time.Time `json:"timestamp"`
    GoVersion string    `json:"goVersion"`
}

func healthHandler(w http.ResponseWriter, r *http.Request) {
    health := HealthResponse{
        Status:    "healthy",
        Timestamp: time.Now(),
        GoVersion: runtime.Version(),
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(health)
}

func main() {
    http.HandleFunc("/health", healthHandler)
    http.ListenAndServe(":8080", nil)
}
```

```yaml
# 2. Configure
# systemviz.yaml
services:
  - id: go-service
    name: Go Service
    host: localhost
    port: 8080
    healthCheck:
      path: /health
```

---

## Alert Integrations

### 10. Slack

**What You'll Get:** Real-time alerts in Slack

**Steps:**

```yaml
# 1. Create Slack Incoming Webhook
# Go to: https://api.slack.com/apps → Create App → Incoming Webhooks

# 2. Configure System Visualizer
# systemviz.yaml
alerting:
  slack:
    webhookUrl: "<YOUR_SLACK_WEBHOOK_URL>"
    channel: "#alerts"  # Optional, uses webhook default

alerts:
  - name: Service Down
    condition:
      metric: status
      operator: eq
      value: critical
    severity: critical
    notify:
      - slack
```

**Alert Format in Slack:**
```
🔴 CRITICAL: Payment Service is down

Service: payment-service
Status: Critical
Time: 2026-01-30 14:23:45 UTC

Response Time: Timeout
Last Healthy: 5 minutes ago

[View Dashboard →]
```

---

### 11. PagerDuty

**What You'll Get:** Incident creation in PagerDuty

**Steps:**

```yaml
# 1. Get PagerDuty Integration Key
# Go to: Services → Your Service → Integrations → Add Events API v2

# 2. Configure
# systemviz.yaml
alerting:
  pagerduty:
    routingKey: your-integration-key-here

alerts:
  - name: Critical Service Down
    condition:
      metric: status
      operator: eq
      value: critical
    severity: critical
    notify:
      - pagerduty
```

---

### 12. Discord

**What You'll Get:** Alerts in your Discord server

**Steps:**

```yaml
# 1. Create Discord Webhook
# Server Settings → Integrations → Webhooks → New Webhook

# 2. Configure
# systemviz.yaml
alerting:
  discord:
    webhookUrl: https://discord.com/api/webhooks/xxx/yyy

alerts:
  - name: High Latency
    condition:
      metric: responseTime
      operator: gt
      value: 500
    severity: warning
    notify:
      - discord
```

---

### 13. Email (SMTP)

**What You'll Get:** Email alerts for incidents

**Steps:**

```yaml
# systemviz.yaml
alerting:
  email:
    smtp:
      host: smtp.gmail.com
      port: 587
      secure: true
      user: your-email@gmail.com
      password: ${SMTP_PASSWORD}  # Use environment variable!
    from: alerts@your-domain.com
    to:
      - oncall@your-domain.com
      - team@your-domain.com

alerts:
  - name: Service Critical
    condition:
      metric: status
      operator: eq
      value: critical
    severity: critical
    notify:
      - email
```

---

## CI/CD Integrations

### 14. GitHub Actions

**What You'll Get:** Deploy System Visualizer on push

**Steps:**

```yaml
# .github/workflows/systemviz.yml
name: Deploy System Visualizer

on:
  push:
    branches: [main]
    paths:
      - 'systemviz.yaml'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Deploy to Railway
        uses: railwayapp/railway-action@v1
        with:
          railway_token: ${{ secrets.RAILWAY_TOKEN }}
```

**Validate Config in PR:**
```yaml
# .github/workflows/validate.yml
name: Validate Config

on:
  pull_request:
    paths:
      - 'systemviz.yaml'

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Validate System Visualizer Config
        run: npx systemviz check --config-only
```

---

### 15. GitLab CI

**What You'll Get:** Validation and deployment pipeline

**Steps:**

```yaml
# .gitlab-ci.yml
stages:
  - validate
  - deploy

validate:
  stage: validate
  image: node:20
  script:
    - npx systemviz check --config-only
  only:
    changes:
      - systemviz.yaml

deploy:
  stage: deploy
  image: docker:latest
  services:
    - docker:dind
  script:
    - docker build -t systemviz .
    - docker push $CI_REGISTRY_IMAGE:latest
  only:
    - main
```

---

## Monitoring Integrations

### 16. Prometheus (Export Metrics)

**What You'll Get:** System Visualizer metrics in Prometheus format

**Steps:**

```yaml
# systemviz.yaml
prometheus:
  enabled: true
  path: /metrics
  port: 9090
```

```yaml
# prometheus.yml
scrape_configs:
  - job_name: 'systemviz'
    static_configs:
      - targets: ['localhost:9090']
    scrape_interval: 30s
```

**Available Metrics:**
```
# Service health
systemviz_service_status{service="api-gateway"} 1
systemviz_service_response_time_ms{service="api-gateway"} 45
systemviz_service_error_rate{service="api-gateway"} 0.01

# Alerts
systemviz_alerts_active_total 2
systemviz_alerts_acknowledged_total 5
```

---

### 17. Grafana Dashboard

**What You'll Get:** Pre-built Grafana dashboard for System Visualizer

**Steps:**

```bash
# 1. Import dashboard
# Go to Grafana → Dashboards → Import
# Enter ID: 12345 (System Visualizer Dashboard)

# Or import JSON directly from:
# https://systemviz.dev/grafana-dashboard.json
```

**Dashboard Panels:**
- Service health grid
- Response time trends
- Error rate over time
- Alert timeline
- Dependency graph (embedded)

---

## Backstage Integration

### 18. Backstage Plugin

**What You'll Get:** System Visualizer embedded in your Backstage portal

**Steps:**

```bash
# 1. Install plugin
cd packages/app
yarn add @systemviz/backstage-plugin
```

```tsx
// 2. Add to App.tsx
// packages/app/src/App.tsx

import { SystemVizPage } from '@systemviz/backstage-plugin';

const routes = (
  <FlatRoutes>
    {/* ... other routes ... */}
    <Route path="/system-visualizer" element={<SystemVizPage />} />
  </FlatRoutes>
);
```

```tsx
// 3. Add to sidebar
// packages/app/src/components/Root/Root.tsx

import { SystemVizIcon } from '@systemviz/backstage-plugin';

<SidebarItem icon={SystemVizIcon} to="system-visualizer" text="System Map" />
```

```yaml
# 4. Configure
# app-config.yaml
systemViz:
  baseUrl: http://your-systemviz-instance:8080
```

---

## Quick Reference: Copy-Paste Configs

### Minimal Config
```yaml
version: "1.0"
services:
  - id: my-service
    name: My Service
    host: localhost
    port: 3000
```

### With Health Check
```yaml
version: "1.0"
services:
  - id: api
    name: API Server
    host: localhost
    port: 3000
    healthCheck:
      path: /health
      interval: 30
```

### With Relationships
```yaml
version: "1.0"
services:
  - id: api
    name: API
    host: localhost
    port: 3000

  - id: database
    name: PostgreSQL
    host: localhost
    port: 5432
    type: database

relations:
  - from: api
    to: database
    type: database
```

### Full Production Config
```yaml
version: "1.0"
name: My Production System

services:
  - id: api-gateway
    name: API Gateway
    host: api.example.com
    port: 443
    protocol: https
    healthCheck:
      path: /health
      interval: 30
      timeout: 5000

  - id: user-service
    name: User Service
    host: users.internal
    port: 3001
    healthCheck:
      path: /health

  - id: postgres
    name: PostgreSQL
    host: db.internal
    port: 5432
    type: database

relations:
  - from: api-gateway
    to: user-service
    type: http
  - from: user-service
    to: postgres
    type: database

alerts:
  - name: High Latency
    condition:
      metric: responseTime
      operator: gt
      value: 500
    severity: warning

  - name: Service Down
    condition:
      metric: status
      operator: eq
      value: critical
    severity: critical

alerting:
  slack:
    webhookUrl: ${SLACK_WEBHOOK_URL}
```

---

## Troubleshooting Reference

| Issue | Likely Cause | Solution |
|-------|--------------|----------|
| "Connection refused" | Service not running | Start the service first |
| "CORS error" | Missing headers | Add CORS headers to your API |
| "Timeout" | Slow service or network | Increase timeout in config |
| "Invalid YAML" | Syntax error | Use `systemviz check` to validate |
| "Permission denied" | Port < 1024 | Use higher port or run with sudo |
| "Docker not found" | Docker not running | Start Docker daemon |
| "No services found" | Empty config | Add services to systemviz.yaml |

---

*Document generated following Integration Guide Framework v1.0*
