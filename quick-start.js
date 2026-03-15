#!/usr/bin/env node

/**
 * VOPRA - Visual DevOps Infrastructure - Quick Start
 * Run without building: node quick-start.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

// ============================================
// CONFIG
// ============================================
const PORT = process.env.PORT || 8080;

// ============================================
// STATE
// ============================================
const state = {
  services: new Map(),
  relations: new Map(),
  groups: new Map(),
  alerts: new Map(),
  config: {
    theme: 'dark',
    refreshInterval: 2000,
    showMetrics: true,
    showLabels: true,
    animateConnections: true,
    gridSize: 20,
    zoomLevel: 1,
    panOffset: { x: 0, y: 0 },
    thresholds: {
      responseTimeWarning: 200,
      responseTimeCritical: 500,
      errorRateWarning: 1,
      errorRateCritical: 5,
    },
  },
};

// ============================================
// DEMO DATA
// ============================================
function initDemoData() {
  const now = Date.now();

  const services = [
    { id: 'api-gateway', name: 'API Gateway', type: 'api', host: 'localhost', port: 8080, protocol: 'http', position: { x: 400, y: 50 }, color: '#3b82f6' },
    { id: 'auth-service', name: 'Auth Service', type: 'service', host: 'localhost', port: 3001, protocol: 'http', position: { x: 150, y: 200 }, color: '#22c55e' },
    { id: 'user-service', name: 'User Service', type: 'service', host: 'localhost', port: 3002, protocol: 'http', position: { x: 400, y: 200 }, color: '#f59e0b' },
    { id: 'order-service', name: 'Order Service', type: 'service', host: 'localhost', port: 3003, protocol: 'http', position: { x: 650, y: 200 }, color: '#22c55e' },
    { id: 'postgres-db', name: 'PostgreSQL', type: 'database', host: 'localhost', port: 5432, protocol: 'postgres', position: { x: 250, y: 400 }, color: '#336791' },
    { id: 'redis-cache', name: 'Redis Cache', type: 'cache', host: 'localhost', port: 6379, protocol: 'redis', position: { x: 550, y: 400 }, color: '#dc382d' },
    { id: 'rabbitmq', name: 'RabbitMQ', type: 'queue', host: 'localhost', port: 5672, protocol: 'amqp', position: { x: 400, y: 550 }, color: '#ff6600' },
  ];

  services.forEach((s) => {
    state.services.set(s.id, {
      ...s,
      status: 'healthy',
      metrics: {
        responseTime: 20 + Math.random() * 30,
        errorRate: Math.random() * 0.5,
        uptime: 99 + Math.random(),
        responseTimeHistory: [],
        errorRateHistory: [],
      },
      lastCheck: now,
      lastSeen: now,
      discoveredAt: now,
    });
  });

  const relations = [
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

  relations.forEach((r) => state.relations.set(r.id, r));

  const groups = [
    { id: 'g1', name: 'API Layer', color: '#3b82f6', services: ['api-gateway'] },
    { id: 'g2', name: 'Business Services', color: '#22c55e', services: ['auth-service', 'user-service', 'order-service'] },
    { id: 'g3', name: 'Data Layer', color: '#8b5cf6', services: ['postgres-db', 'redis-cache', 'rabbitmq'] },
  ];

  groups.forEach((g) => state.groups.set(g.id, g));
}

// ============================================
// METRICS SIMULATION
// ============================================
function simulateMetrics() {
  state.services.forEach((service) => {
    const rtChange = (Math.random() - 0.5) * 20;
    const errChange = (Math.random() - 0.5) * 0.2;

    service.metrics.responseTime = Math.max(1, service.metrics.responseTime + rtChange);
    service.metrics.errorRate = Math.max(0, Math.min(10, service.metrics.errorRate + errChange));

    service.metrics.responseTimeHistory = [...service.metrics.responseTimeHistory.slice(-59), service.metrics.responseTime];
    service.metrics.errorRateHistory = [...service.metrics.errorRateHistory.slice(-59), service.metrics.errorRate];

    // Update status
    if (service.metrics.responseTime > 500 || service.metrics.errorRate > 5) {
      service.status = 'critical';
    } else if (service.metrics.responseTime > 200 || service.metrics.errorRate > 1) {
      service.status = 'warning';
    } else {
      service.status = 'healthy';
    }

    service.lastCheck = Date.now();

    // Check for alerts
    checkAlerts(service);
  });
}

function checkAlerts(service) {
  const existingAlert = Array.from(state.alerts.values()).find(
    (a) => a.serviceId === service.id && !a.acknowledged
  );

  if (service.status === 'critical' && !existingAlert) {
    const alert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).slice(2)}`,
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
    broadcast({ type: 'alert_new', timestamp: Date.now(), data: alert });
  } else if (service.status === 'warning' && !existingAlert) {
    const alert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).slice(2)}`,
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
    broadcast({ type: 'alert_new', timestamp: Date.now(), data: alert });
  } else if (service.status === 'healthy' && existingAlert) {
    state.alerts.delete(existingAlert.id);
    broadcast({ type: 'alert_resolved', timestamp: Date.now(), data: existingAlert.id });
  }
}

// ============================================
// HTTP SERVER
// ============================================
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API Routes
  if (url.pathname.startsWith('/api/')) {
    res.setHeader('Content-Type', 'application/json');

    if (url.pathname === '/api/services' && req.method === 'GET') {
      res.end(JSON.stringify(Array.from(state.services.values())));
      return;
    }

    if (url.pathname === '/api/relations' && req.method === 'GET') {
      res.end(JSON.stringify(Array.from(state.relations.values())));
      return;
    }

    if (url.pathname === '/api/groups' && req.method === 'GET') {
      res.end(JSON.stringify(Array.from(state.groups.values())));
      return;
    }

    if (url.pathname === '/api/alerts' && req.method === 'GET') {
      res.end(JSON.stringify(Array.from(state.alerts.values())));
      return;
    }

    if (url.pathname.match(/^\/api\/alerts\/[\w-]+\/acknowledge$/) && req.method === 'POST') {
      const alertId = url.pathname.split('/')[3];
      const alert = state.alerts.get(alertId);
      if (alert) {
        alert.acknowledged = true;
        alert.acknowledgedAt = Date.now();
        res.end(JSON.stringify(alert));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Alert not found' }));
      }
      return;
    }

    if (url.pathname === '/api/config' && req.method === 'GET') {
      res.end(JSON.stringify(state.config));
      return;
    }

    if (url.pathname === '/api/health' && req.method === 'GET') {
      const services = Array.from(state.services.values());
      res.end(JSON.stringify({
        status: services.some((s) => s.status === 'critical') ? 'critical' :
                services.some((s) => s.status === 'warning') ? 'warning' : 'healthy',
        total: services.length,
        healthy: services.filter((s) => s.status === 'healthy').length,
        warning: services.filter((s) => s.status === 'warning').length,
        critical: services.filter((s) => s.status === 'critical').length,
        alerts: state.alerts.size,
      }));
      return;
    }

    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Not found' }));
    return;
  }

  // Serve static files
  let filePath = path.join(__dirname, 'packages/server/public', url.pathname === '/' ? 'index.html' : url.pathname);

  const ext = path.extname(filePath);
  const contentTypes = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
  };

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        // SPA fallback
        fs.readFile(path.join(__dirname, 'packages/server/public/index.html'), (err, content) => {
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(content);
        });
      } else {
        res.writeHead(500);
        res.end('Server error');
      }
      return;
    }

    res.writeHead(200, { 'Content-Type': contentTypes[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

// ============================================
// WEBSOCKET
// ============================================
const wss = new WebSocketServer({ server });
const clients = new Set();

function broadcast(message) {
  const data = JSON.stringify(message);
  clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(data);
    }
  });
}

wss.on('connection', (ws) => {
  clients.add(ws);
  console.log(`Client connected (${clients.size} total)`);

  // Send initial state
  ws.send(JSON.stringify({
    type: 'init',
    timestamp: Date.now(),
    data: {
      services: Array.from(state.services.values()),
      relations: Array.from(state.relations.values()),
      groups: Array.from(state.groups.values()),
      alerts: Array.from(state.alerts.values()),
      config: state.config,
    },
  }));

  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString());
      if (message.type === 'ping') {
        ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
      } else if (message.type === 'position_update') {
        const service = state.services.get(message.data.id);
        if (service) {
          service.position = message.data.position;
          broadcast(message);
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

// Broadcast updates
setInterval(() => {
  simulateMetrics();
  broadcast({
    type: 'services_update',
    timestamp: Date.now(),
    data: { services: Array.from(state.services.values()) },
  });
}, 2000);

// ============================================
// START
// ============================================
initDemoData();

server.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════════════════════╗
  ║      🔍 VOPRA v2 - Visual DevOps Infrastructure 🔍          ║
  ║      dbdiagram.io-style + Grafana Monitoring              ║
  ╚═══════════════════════════════════════════════════════════╝

  ✨ Dashboard: http://localhost:${PORT}
  📊 API: http://localhost:${PORT}/api

  Features:
  • Drag-and-drop service nodes
  • Real-time metrics via WebSocket
  • dbdiagram-style relationship lines
  • Alert notifications

  Press Ctrl+C to stop
  `);
});
