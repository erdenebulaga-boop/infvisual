/**
 * Embedded Server
 * Runs the VOPRA server with bundled dashboard
 */

import express from 'express';
import cors from 'cors';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer, Server } from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  DEMO_SERVICES,
  DEMO_RELATIONS,
  DEMO_GROUPS,
  simulateMetrics,
  DemoService,
} from './demo-data.js';
import { GatewayService, registerGatewayRoutes } from '@vopra/shared';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface ServerConfig {
  port: number;
  demoMode?: boolean;
  configPath?: string;
  cloudflareToken?: string;
}

export interface ServerInstance {
  url: string;
  port: number;
  server: Server;
  close: () => Promise<void>;
}

/**
 * Start the embedded server
 */
export async function startServer(config: ServerConfig): Promise<ServerInstance> {
  const app = express();
  const server = createServer(app);
  const wss = new WebSocketServer({ server });

  // State
  let services = [...DEMO_SERVICES];
  let relations = [...DEMO_RELATIONS];
  let groups = [...DEMO_GROUPS];
  let alerts: any[] = [];

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Serve dashboard
  const publicPath = path.join(__dirname, '..', '..', 'public');
  app.use(express.static(publicPath));

  // ============================================
  // REST API
  // ============================================

  // Health check
  app.get('/api/health', (_req, res) => {
    const healthy = services.filter((s) => s.status === 'healthy').length;
    const warning = services.filter((s) => s.status === 'warning').length;
    const critical = services.filter((s) => s.status === 'critical').length;

    let status = 'healthy';
    if (critical > 0) status = 'critical';
    else if (warning > 0) status = 'warning';

    res.json({
      status,
      total: services.length,
      healthy,
      warning,
      critical,
      alerts: alerts.length,
    });
  });

  // Services
  app.get('/api/services', (_req, res) => {
    res.json(services);
  });

  app.get('/api/services/:id', (req, res) => {
    const service = services.find((s) => s.id === req.params.id);
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }
    res.json(service);
  });

  // Relations
  app.get('/api/relations', (_req, res) => {
    res.json(relations);
  });

  // Groups
  app.get('/api/groups', (_req, res) => {
    res.json(groups);
  });

  // Alerts
  app.get('/api/alerts', (_req, res) => {
    res.json(alerts);
  });

  app.post('/api/alerts/:id/acknowledge', (req, res) => {
    const alert = alerts.find((a) => a.id === req.params.id);
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }
    alert.acknowledged = true;
    alert.acknowledgedAt = Date.now();
    res.json(alert);
  });

  // Config
  app.get('/api/config', (_req, res) => {
    res.json({
      demoMode: config.demoMode ?? true,
      refreshInterval: 2000,
      showMetrics: true,
      showLabels: true,
      animateConnections: true,
    });
  });

  // ============================================
  // WebSocket
  // ============================================

  const clients = new Set<WebSocket>();

  wss.on('connection', (ws) => {
    clients.add(ws);

    // Send initial state
    ws.send(
      JSON.stringify({
        type: 'init',
        data: {
          services,
          relations,
          groups,
          alerts,
          config: {
            demoMode: config.demoMode ?? true,
            refreshInterval: 2000,
          },
          demoMode: config.demoMode ?? true,
        },
      })
    );

    // Handle messages
    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());

        if (message.type === 'position_update') {
          const service = services.find((s) => s.id === message.serviceId);
          if (service && message.position) {
            service.position = message.position;
            broadcast({ type: 'position_update', serviceId: message.serviceId, position: message.position });
          }
        }

        if (message.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }));
        }
      } catch {
        // Ignore invalid messages
      }
    });

    ws.on('close', () => {
      clients.delete(ws);
    });
  });

  function broadcast(message: any): void {
    const data = JSON.stringify(message);
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    }
  }

  // ============================================
  // Demo Mode Updates
  // ============================================

  if (config.demoMode !== false) {
    // Simulate metrics every 2 seconds
    const updateInterval = setInterval(() => {
      services = simulateMetrics(services as DemoService[]);

      broadcast({
        type: 'services_update',
        data: { services },
      });

      // Occasionally trigger alerts
      const criticalServices = services.filter((s) => s.status === 'critical');
      for (const service of criticalServices) {
        const existingAlert = alerts.find(
          (a) => a.serviceId === service.id && !a.resolved
        );

        if (!existingAlert) {
          const alert = {
            id: `alert-${Date.now()}`,
            serviceId: service.id,
            serviceName: service.name,
            type: 'high_response_time',
            severity: 'critical',
            message: `${service.name} response time is ${Math.round(service.metrics.responseTime)}ms`,
            timestamp: Date.now(),
            acknowledged: false,
            resolved: false,
          };
          alerts.push(alert);
          broadcast({ type: 'alert_new', data: alert });
        }
      }

      // Resolve alerts for healthy services
      for (const alert of alerts) {
        if (!alert.resolved) {
          const service = services.find((s) => s.id === alert.serviceId);
          if (service && service.status === 'healthy') {
            alert.resolved = true;
            alert.resolvedAt = Date.now();
            broadcast({ type: 'alert_resolved', data: alert.id });
          }
        }
      }
    }, 2000);

    // Clean up on close
    server.on('close', () => {
      clearInterval(updateInterval);
    });
  }

  // ============================================
  // Gateway API (Cloudflare)
  // ============================================

  const gatewayService = new GatewayService(config.cloudflareToken);
  registerGatewayRoutes(app, gatewayService);

  // ============================================
  // Fallback to index.html for SPA routing
  // ============================================

  app.get('*', (_req, res) => {
    res.sendFile(path.join(publicPath, 'index.html'));
  });

  // ============================================
  // Start Server
  // ============================================

  return new Promise((resolve, reject) => {
    server.listen(config.port, () => {
      resolve({
        url: `http://localhost:${config.port}`,
        port: config.port,
        server,
        close: async () => {
          for (const client of clients) {
            client.close();
          }
          return new Promise((res) => server.close(() => res()));
        },
      });
    });

    server.on('error', (error: NodeJS.ErrnoException) => {
      reject(error);
    });
  });
}
