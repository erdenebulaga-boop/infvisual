// ============================================
// Shared Gateway API route registration
// Used by both packages/server and packages/cli embedded server
// ============================================

import { GatewayService } from './gateway-service.js';
import type { CloudflareDnsRecordInput, SslMode } from './cloudflare-types.js';

// Use a minimal app interface to avoid express dependency in shared
interface RouteApp {
  get(path: string, handler: (req: any, res: any) => void): void;
  post(path: string, handler: (req: any, res: any) => void): void;
  put(path: string, handler: (req: any, res: any) => void): void;
  delete(path: string, handler: (req: any, res: any) => void): void;
}

export function registerGatewayRoutes(app: RouteApp, gateway: GatewayService): void {
  // Set API token at runtime
  app.post('/api/gateway/token', async (req, res) => {
    try {
      const { token } = req.body as { token: string };
      if (!token || typeof token !== 'string' || token.trim().length === 0) {
        return res.status(400).json({ error: 'Token is required' });
      }
      gateway.setToken(token.trim());
      const data = await gateway.getGatewayData();
      res.json({ success: true, isLive: data.isLive, zones: data.zones.length });
    } catch (error: any) {
      res.status(401).json({ error: 'Invalid token: ' + error.message });
    }
  });

  // Gateway overview
  app.get('/api/gateway', async (_req, res) => {
    try {
      const data = await gateway.getGatewayData();
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // List zones
  app.get('/api/gateway/zones', async (_req, res) => {
    try {
      const zones = await gateway.getZones();
      res.json(zones);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // List DNS records for a zone
  app.get('/api/gateway/zones/:zoneId/dns', async (req, res) => {
    try {
      const records = await gateway.getDnsRecords(req.params.zoneId);
      res.json(records);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create DNS record
  app.post('/api/gateway/zones/:zoneId/dns', async (req, res) => {
    try {
      const input: CloudflareDnsRecordInput = req.body;
      const record = await gateway.createDnsRecord(req.params.zoneId, input);
      res.status(201).json(record);
    } catch (error: any) {
      const status = error.message.includes('requires Cloudflare API token') ? 403 : 500;
      res.status(status).json({ error: error.message });
    }
  });

  // Update DNS record
  app.put('/api/gateway/zones/:zoneId/dns/:recordId', async (req, res) => {
    try {
      const input: CloudflareDnsRecordInput = req.body;
      const record = await gateway.updateDnsRecord(req.params.zoneId, req.params.recordId, input);
      res.json(record);
    } catch (error: any) {
      const status = error.message.includes('requires Cloudflare API token') ? 403 : 500;
      res.status(status).json({ error: error.message });
    }
  });

  // Delete DNS record
  app.delete('/api/gateway/zones/:zoneId/dns/:recordId', async (req, res) => {
    try {
      await gateway.deleteDnsRecord(req.params.zoneId, req.params.recordId);
      res.json({ success: true });
    } catch (error: any) {
      const status = error.message.includes('requires Cloudflare API token') ? 403 : 500;
      res.status(status).json({ error: error.message });
    }
  });

  // Get SSL settings for a zone
  app.get('/api/gateway/zones/:zoneId/ssl', async (req, res) => {
    try {
      const ssl = await gateway.getSslSettings(req.params.zoneId);
      res.json(ssl);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Set SSL mode
  app.put('/api/gateway/zones/:zoneId/ssl/mode', async (req, res) => {
    try {
      const { mode } = req.body as { mode: SslMode };
      await gateway.setSslMode(req.params.zoneId, mode);
      res.json({ success: true, mode });
    } catch (error: any) {
      const status = error.message.includes('requires Cloudflare API token') ? 403 : 500;
      res.status(status).json({ error: error.message });
    }
  });
}
