// ============================================
// Gateway Service - wraps Cloudflare client or demo data
// ============================================

import { CloudflareClient } from './cloudflare-client.js';
import { getDemoZones, getDemoDnsRecords, getDemoSslSettings } from './cloudflare-demo.js';
import type {
  CloudflareZone,
  CloudflareDnsRecord,
  CloudflareDnsRecordInput,
  CloudflareSslSettings,
  GatewayData,
  SslMode,
} from './cloudflare-types.js';

export class GatewayService {
  private client: CloudflareClient | null;
  isLive: boolean;

  constructor(token?: string) {
    this.isLive = !!token;
    this.client = token ? new CloudflareClient(token) : null;
  }

  setToken(token: string): void {
    this.client = new CloudflareClient(token);
    this.isLive = true;
  }

  async getGatewayData(): Promise<GatewayData> {
    const zones = await this.getZones();
    return { isLive: this.isLive, zones };
  }

  async getZones(): Promise<CloudflareZone[]> {
    if (this.client) {
      return this.client.listZones();
    }
    return getDemoZones();
  }

  async getDnsRecords(zoneId: string): Promise<CloudflareDnsRecord[]> {
    if (this.client) {
      return this.client.listDnsRecords(zoneId);
    }
    return getDemoDnsRecords(zoneId);
  }

  async createDnsRecord(zoneId: string, input: CloudflareDnsRecordInput): Promise<CloudflareDnsRecord> {
    if (!this.client) {
      throw new Error('DNS management requires Cloudflare API token. Start with --gateway flag.');
    }
    return this.client.createDnsRecord(zoneId, input);
  }

  async updateDnsRecord(zoneId: string, recordId: string, input: CloudflareDnsRecordInput): Promise<CloudflareDnsRecord> {
    if (!this.client) {
      throw new Error('DNS management requires Cloudflare API token. Start with --gateway flag.');
    }
    return this.client.updateDnsRecord(zoneId, recordId, input);
  }

  async deleteDnsRecord(zoneId: string, recordId: string): Promise<void> {
    if (!this.client) {
      throw new Error('DNS management requires Cloudflare API token. Start with --gateway flag.');
    }
    return this.client.deleteDnsRecord(zoneId, recordId);
  }

  async getSslSettings(zoneId: string): Promise<CloudflareSslSettings> {
    if (this.client) {
      const [mode, edgeCerts] = await Promise.all([
        this.client.getSslMode(zoneId),
        this.client.listEdgeCertificates(zoneId),
      ]);

      const zones = await this.getZones();
      const zone = zones.find(z => z.id === zoneId);

      return {
        zoneId,
        zoneName: zone?.name || zoneId,
        mode,
        certificateStatus: edgeCerts.some(c => c.status === 'active') ? 'active' :
                          edgeCerts.some(c => c.status === 'pending_validation') ? 'pending' : 'none',
        edgeCertificates: edgeCerts,
        originCertificates: [],
      };
    }

    const demo = getDemoSslSettings(zoneId);
    if (!demo) {
      return {
        zoneId,
        zoneName: zoneId,
        mode: 'off',
        certificateStatus: 'none',
        edgeCertificates: [],
        originCertificates: [],
      };
    }
    return demo;
  }

  async setSslMode(zoneId: string, mode: SslMode): Promise<void> {
    if (!this.client) {
      throw new Error('SSL management requires Cloudflare API token. Start with --gateway flag.');
    }
    return this.client.setSslMode(zoneId, mode);
  }
}
