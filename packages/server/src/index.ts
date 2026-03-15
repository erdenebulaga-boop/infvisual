// ============================================
// VOPRA - Visual DevOps Infrastructure
// Express + WebSocket for real-time updates
// ============================================

import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import fs from 'fs';
import {
  ServiceNode,
  ServiceRelation,
  ServiceGroup,
  Alert,
  WSMessage,
  WSInitData,
  DashboardConfig,
  DEFAULT_DASHBOARD_CONFIG,
  DEFAULT_METRICS,
  generateId,
  getStatusFromMetrics,
  SEEDS,
  SEED_NAMES,
  GatewayService,
  registerGatewayRoutes,
} from '@vopra/shared';
import type { SeedData } from '@vopra/shared';

// ============================================
// STATE
// ============================================

const state = {
  services: new Map<string, ServiceNode>(),
  relations: new Map<string, ServiceRelation>(),
  groups: new Map<string, ServiceGroup>(),
  alerts: new Map<string, Alert>(),
  config: { ...DEFAULT_DASHBOARD_CONFIG } as DashboardConfig,
};

// ============================================
// DEMO DATA
// ============================================

function initDemoData() {
  const services: ServiceNode[] = [
    {
      id: 'api-gateway',
      name: 'API Gateway',
      type: 'gateway',
      status: 'healthy',
      host: 'localhost',
      port: 8080,
      protocol: 'http',
      description: '3 domains',
      metrics: { ...DEFAULT_METRICS, responseTime: 24, errorRate: 0.1, uptime: 99.9, responseTimeHistory: [], errorRateHistory: [] },
      position: { x: 400, y: 50 },
      color: '#f38020',
      tags: ['cloudflare', 'cdn', 'waf'],
      lastCheck: Date.now(),
      lastSeen: Date.now(),
      discoveredAt: Date.now(),
    },
    {
      id: 'auth-service',
      name: 'Auth Service',
      type: 'service',
      status: 'healthy',
      host: 'localhost',
      port: 3001,
      protocol: 'http',
      metrics: { ...DEFAULT_METRICS, responseTime: 38, errorRate: 0.2, uptime: 99.8, responseTimeHistory: [], errorRateHistory: [] },
      position: { x: 150, y: 200 },
      color: '#22c55e',
      lastCheck: Date.now(),
      lastSeen: Date.now(),
      discoveredAt: Date.now(),
    },
    {
      id: 'user-service',
      name: 'User Service',
      type: 'service',
      status: 'warning',
      host: 'localhost',
      port: 3002,
      protocol: 'http',
      metrics: { ...DEFAULT_METRICS, responseTime: 245, errorRate: 0.8, uptime: 98.5, responseTimeHistory: [], errorRateHistory: [] },
      position: { x: 400, y: 200 },
      color: '#f59e0b',
      lastCheck: Date.now(),
      lastSeen: Date.now(),
      discoveredAt: Date.now(),
    },
    {
      id: 'order-service',
      name: 'Order Service',
      type: 'service',
      status: 'healthy',
      host: 'localhost',
      port: 3003,
      protocol: 'http',
      metrics: { ...DEFAULT_METRICS, responseTime: 56, errorRate: 0.1, uptime: 99.9, responseTimeHistory: [], errorRateHistory: [] },
      position: { x: 650, y: 200 },
      color: '#22c55e',
      lastCheck: Date.now(),
      lastSeen: Date.now(),
      discoveredAt: Date.now(),
    },
    {
      id: 'postgres-db',
      name: 'PostgreSQL',
      type: 'database',
      status: 'healthy',
      host: 'localhost',
      port: 5432,
      protocol: 'postgres',
      metrics: { ...DEFAULT_METRICS, responseTime: 12, errorRate: 0, uptime: 100, responseTimeHistory: [], errorRateHistory: [] },
      position: { x: 250, y: 400 },
      color: '#336791',
      lastCheck: Date.now(),
      lastSeen: Date.now(),
      discoveredAt: Date.now(),
    },
    {
      id: 'redis-cache',
      name: 'Redis Cache',
      type: 'cache',
      status: 'healthy',
      host: 'localhost',
      port: 6379,
      protocol: 'redis',
      metrics: { ...DEFAULT_METRICS, responseTime: 2, errorRate: 0, uptime: 100, responseTimeHistory: [], errorRateHistory: [] },
      position: { x: 550, y: 400 },
      color: '#dc382d',
      lastCheck: Date.now(),
      lastSeen: Date.now(),
      discoveredAt: Date.now(),
    },
    {
      id: 'rabbitmq',
      name: 'RabbitMQ',
      type: 'queue',
      status: 'healthy',
      host: 'localhost',
      port: 5672,
      protocol: 'amqp',
      metrics: { ...DEFAULT_METRICS, responseTime: 8, errorRate: 0, uptime: 100, responseTimeHistory: [], errorRateHistory: [] },
      position: { x: 400, y: 550 },
      color: '#ff6600',
      lastCheck: Date.now(),
      lastSeen: Date.now(),
      discoveredAt: Date.now(),
    },
  ];

  const relations: ServiceRelation[] = [
    { id: 'r1', from: 'api-gateway', to: 'auth-service', type: 'http', requestsPerMinute: 120, avgLatency: 35, errorRate: 0.1 },
    { id: 'r2', from: 'api-gateway', to: 'user-service', type: 'http', requestsPerMinute: 200, avgLatency: 95, errorRate: 0.5 },
    { id: 'r3', from: 'api-gateway', to: 'order-service', type: 'http', requestsPerMinute: 80, avgLatency: 50, errorRate: 0.1 },
    { id: 'r4', from: 'auth-service', to: 'postgres-db', type: 'database', requestsPerMinute: 150, avgLatency: 10, errorRate: 0 },
    { id: 'r5', from: 'user-service', to: 'postgres-db', type: 'database', requestsPerMinute: 300, avgLatency: 12, errorRate: 0 },
    { id: 'r6', from: 'user-service', to: 'redis-cache', type: 'cache', requestsPerMinute: 500, avgLatency: 2, errorRate: 0 },
    { id: 'r7', from: 'order-service', to: 'postgres-db', type: 'database', requestsPerMinute: 100, avgLatency: 15, errorRate: 0 },
    { id: 'r8', from: 'order-service', to: 'redis-cache', type: 'cache', requestsPerMinute: 200, avgLatency: 2, errorRate: 0 },
    { id: 'r9', from: 'order-service', to: 'rabbitmq', type: 'queue', requestsPerMinute: 50, avgLatency: 5, errorRate: 0 },
  ];

  const groups: ServiceGroup[] = [
    { id: 'g1', name: 'API Layer', color: '#3b82f6', services: ['api-gateway'] },
    { id: 'g2', name: 'Business Services', color: '#22c55e', services: ['auth-service', 'user-service', 'order-service'] },
    { id: 'g3', name: 'Data Layer', color: '#8b5cf6', services: ['postgres-db', 'redis-cache', 'rabbitmq'] },
  ];

  services.forEach(s => state.services.set(s.id, s));
  relations.forEach(r => state.relations.set(r.id, r));
  groups.forEach(g => state.groups.set(g.id, g));
}

// ============================================
// METRICS SIMULATION
// ============================================

function simulateMetrics() {
  state.services.forEach((service) => {
    // Random fluctuation
    const rtChange = (Math.random() - 0.5) * 20;
    const errChange = (Math.random() - 0.5) * 0.2;

    service.metrics.responseTime = Math.max(1, service.metrics.responseTime + rtChange);
    service.metrics.errorRate = Math.max(0, Math.min(10, service.metrics.errorRate + errChange));

    // Update history
    service.metrics.responseTimeHistory = [
      ...service.metrics.responseTimeHistory.slice(-59),
      service.metrics.responseTime,
    ];
    service.metrics.errorRateHistory = [
      ...service.metrics.errorRateHistory.slice(-59),
      service.metrics.errorRate,
    ];

    // Update status
    service.status = getStatusFromMetrics(service.metrics);
    service.lastCheck = Date.now();

    // Check for alerts
    checkAndCreateAlerts(service);
  });
}

function checkAndCreateAlerts(service: ServiceNode) {
  const existingAlert = Array.from(state.alerts.values()).find(
    a => a.serviceId === service.id && !a.acknowledged
  );

  if (service.status === 'critical' && !existingAlert) {
    const alert: Alert = {
      id: generateId(),
      serviceId: service.id,
      serviceName: service.name,
      severity: 'critical',
      type: service.metrics.responseTime > 500 ? 'response_time' : 'error_rate',
      message: service.metrics.responseTime > 500
        ? `Response time critical: ${Math.round(service.metrics.responseTime)}ms`
        : `Error rate critical: ${service.metrics.errorRate.toFixed(1)}%`,
      value: service.metrics.responseTime > 500 ? service.metrics.responseTime : service.metrics.errorRate,
      threshold: service.metrics.responseTime > 500 ? 500 : 5,
      timestamp: Date.now(),
    };
    state.alerts.set(alert.id, alert);
    broadcastMessage({ type: 'alert_new', timestamp: Date.now(), data: alert });
  } else if (service.status === 'warning' && !existingAlert) {
    const alert: Alert = {
      id: generateId(),
      serviceId: service.id,
      serviceName: service.name,
      severity: 'warning',
      type: service.metrics.responseTime > 200 ? 'response_time' : 'error_rate',
      message: service.metrics.responseTime > 200
        ? `Response time elevated: ${Math.round(service.metrics.responseTime)}ms`
        : `Error rate elevated: ${service.metrics.errorRate.toFixed(1)}%`,
      value: service.metrics.responseTime > 200 ? service.metrics.responseTime : service.metrics.errorRate,
      threshold: service.metrics.responseTime > 200 ? 200 : 1,
      timestamp: Date.now(),
    };
    state.alerts.set(alert.id, alert);
    broadcastMessage({ type: 'alert_new', timestamp: Date.now(), data: alert });
  } else if (service.status === 'healthy' && existingAlert) {
    state.alerts.delete(existingAlert.id);
    broadcastMessage({ type: 'alert_resolved', timestamp: Date.now(), data: existingAlert.id });
  }
}

// ============================================
// EXPRESS APP
// ============================================

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files - check for web build output first, then fallback to public
const webDistPath = path.join(__dirname, '../../web/dist');
const publicPath = path.join(__dirname, '../public');
const staticPath = fs.existsSync(webDistPath) ? webDistPath : publicPath;
app.use(express.static(staticPath));

// API Routes
app.get('/api/services', (req, res) => {
  res.json(Array.from(state.services.values()));
});

app.get('/api/services/:id', (req, res) => {
  const service = state.services.get(req.params.id);
  if (service) {
    res.json(service);
  } else {
    res.status(404).json({ error: 'Service not found' });
  }
});

app.put('/api/services/:id/position', (req, res) => {
  const service = state.services.get(req.params.id);
  if (service) {
    service.position = req.body;
    broadcastMessage({ type: 'position_update', timestamp: Date.now(), data: { id: req.params.id, position: req.body } });
    res.json(service);
  } else {
    res.status(404).json({ error: 'Service not found' });
  }
});

app.get('/api/relations', (req, res) => {
  res.json(Array.from(state.relations.values()));
});

app.get('/api/groups', (req, res) => {
  res.json(Array.from(state.groups.values()));
});

app.get('/api/alerts', (req, res) => {
  res.json(Array.from(state.alerts.values()));
});

app.post('/api/alerts/:id/acknowledge', (req, res) => {
  const alert = state.alerts.get(req.params.id);
  if (alert) {
    alert.acknowledged = true;
    alert.acknowledgedBy = req.body.by || 'user';
    alert.acknowledgedAt = Date.now();
    res.json(alert);
  } else {
    res.status(404).json({ error: 'Alert not found' });
  }
});

app.get('/api/config', (req, res) => {
  res.json(state.config);
});

app.put('/api/config', (req, res) => {
  state.config = { ...state.config, ...req.body };
  res.json(state.config);
});

app.get('/api/health', (req, res) => {
  const services = Array.from(state.services.values());
  const health = {
    status: services.some(s => s.status === 'critical') ? 'critical' :
            services.some(s => s.status === 'warning') ? 'warning' : 'healthy',
    total: services.length,
    healthy: services.filter(s => s.status === 'healthy').length,
    warning: services.filter(s => s.status === 'warning').length,
    critical: services.filter(s => s.status === 'critical').length,
    alerts: state.alerts.size,
    lastUpdated: Date.now(),
  };
  res.json(health);
});

// ============================================
// SEED API
// ============================================

// List available seeds
app.get('/api/seeds', (req, res) => {
  const list = Object.entries(SEEDS).map(([key, seed]) => ({
    id: key,
    name: seed.name,
    description: seed.description,
    services: seed.services.length,
    relations: seed.relations.length,
    groups: seed.groups.length,
  }));
  res.json(list);
});

// Apply a seed (replaces current state)
app.post('/api/seed/:name', (req, res) => {
  const seedName = req.params.name;
  const seed = SEEDS[seedName];

  if (!seed) {
    return res.status(404).json({
      error: `Seed '${seedName}' not found`,
      available: SEED_NAMES,
    });
  }

  applySeed(seed);

  res.json({
    message: `Seed '${seed.name}' applied`,
    services: seed.services.length,
    relations: seed.relations.length,
    groups: seed.groups.length,
  });
});

// Apply custom seed data from request body
app.post('/api/seed', (req, res) => {
  const { services, relations, groups } = req.body;

  if (!services || !Array.isArray(services)) {
    return res.status(400).json({ error: 'services array is required' });
  }

  const seed: SeedData = {
    name: 'Custom',
    description: 'Custom seed data',
    services: services,
    relations: relations || [],
    groups: groups || [],
  };

  applySeed(seed);

  res.json({
    message: 'Custom seed applied',
    services: seed.services.length,
    relations: seed.relations.length,
    groups: seed.groups.length,
  });
});

function applySeed(seed: SeedData) {
  // Clear current state
  state.services.clear();
  state.relations.clear();
  state.groups.clear();
  state.alerts.clear();

  // Load seed data
  seed.services.forEach(s => state.services.set(s.id, { ...s, lastCheck: Date.now(), lastSeen: Date.now() }));
  seed.relations.forEach(r => state.relations.set(r.id, r));
  seed.groups.forEach(g => state.groups.set(g.id, g));

  // Broadcast new state to all connected clients
  const initData: WSInitData = {
    services: Array.from(state.services.values()),
    relations: Array.from(state.relations.values()),
    groups: Array.from(state.groups.values()),
    alerts: [],
    config: state.config,
  };

  broadcastMessage({ type: 'init', timestamp: Date.now(), data: initData });
}

// ============================================
// GATEWAY API (Cloudflare)
// ============================================

const gatewayService = new GatewayService();
registerGatewayRoutes(app, gatewayService);

// Fallback to index.html for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(staticPath, 'index.html'));
});

// ============================================
// WEBSOCKET SERVER
// ============================================

const server = createServer(app);
const wss = new WebSocketServer({ server });

const clients = new Set<WebSocket>();

function broadcastMessage(message: WSMessage) {
  const data = JSON.stringify(message);
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

wss.on('connection', (ws) => {
  clients.add(ws);
  console.log(`Client connected (${clients.size} total)`);

  // Send initial state
  const initData: WSInitData = {
    services: Array.from(state.services.values()),
    relations: Array.from(state.relations.values()),
    groups: Array.from(state.groups.values()),
    alerts: Array.from(state.alerts.values()),
    config: state.config,
  };

  ws.send(JSON.stringify({ type: 'init', timestamp: Date.now(), data: initData }));

  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString());
      if (message.type === 'ping') {
        ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
      } else if (message.type === 'position_update') {
        const service = state.services.get(message.data.id);
        if (service) {
          service.position = message.data.position;
          broadcastMessage(message);
        }
      }
    } catch (e) {
      console.error('Invalid message:', e);
    }
  });

  ws.on('close', () => {
    clients.delete(ws);
    console.log(`Client disconnected (${clients.size} total)`);
  });
});

// Broadcast updates every 2 seconds
setInterval(() => {
  simulateMetrics();
  broadcastMessage({
    type: 'services_update',
    timestamp: Date.now(),
    data: { services: Array.from(state.services.values()) },
  });
}, 2000);

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 8080;

initDemoData();

server.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════════════════╗
  ║     🔍 VOPRA v2 - Visual DevOps Infrastructure 🔍     ║
  ║     dbdiagram.io-style + Grafana Monitoring           ║
  ╚═══════════════════════════════════════════════════════╝

  ✨ Dashboard: http://localhost:${PORT}
  📊 API: http://localhost:${PORT}/api

  Press Ctrl+C to stop
  `);
});

export { app, server, wss };
