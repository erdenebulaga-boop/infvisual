// ============================================
// Cloudflare API v4 Client
// ============================================

import type {
  CloudflareZone,
  CloudflareDnsRecord,
  CloudflareDnsRecordInput,
  CloudflareEdgeCertificate,
  SslMode,
} from './cloudflare-types.js';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

export class CloudflareClient {
  private baseUrl = 'https://api.cloudflare.com/client/v4';
  private token: string;
  private cache = new Map<string, CacheEntry<unknown>>();
  private cacheTtl = 60_000; // 60 seconds

  constructor(token: string) {
    this.token = token;
  }

  // ============================================
  // HTTP helpers
  // ============================================

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const res = await fetch(url, {
      method,
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const json = await res.json() as { success: boolean; result: T; errors: Array<{ message: string }> };

    if (!json.success) {
      const msg = json.errors?.map(e => e.message).join(', ') || `Cloudflare API error: ${res.status}`;
      throw new Error(msg);
    }

    return json.result;
  }

  private getCached<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (entry && entry.expiresAt > Date.now()) {
      return entry.data as T;
    }
    this.cache.delete(key);
    return null;
  }

  private setCache<T>(key: string, data: T): void {
    this.cache.set(key, { data, expiresAt: Date.now() + this.cacheTtl });
  }

  invalidateCache(pattern?: string): void {
    if (!pattern) {
      this.cache.clear();
      return;
    }
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) this.cache.delete(key);
    }
  }

  // ============================================
  // Zones
  // ============================================

  async listZones(): Promise<CloudflareZone[]> {
    const cacheKey = 'zones';
    const cached = this.getCached<CloudflareZone[]>(cacheKey);
    if (cached) return cached;

    const result = await this.request<any[]>('GET', '/zones?per_page=50');
    const zones: CloudflareZone[] = result.map(z => ({
      id: z.id,
      name: z.name,
      status: z.status,
      paused: z.paused,
      plan: { name: z.plan?.name || 'Free', price: z.plan?.price || 0, currency: z.plan?.currency || 'USD' },
      nameServers: z.name_servers || [],
      originalNameServers: z.original_name_servers || [],
      createdOn: z.created_on,
      modifiedOn: z.modified_on,
    }));

    this.setCache(cacheKey, zones);
    return zones;
  }

  async getZone(zoneId: string): Promise<CloudflareZone> {
    const z = await this.request<any>('GET', `/zones/${zoneId}`);
    return {
      id: z.id,
      name: z.name,
      status: z.status,
      paused: z.paused,
      plan: { name: z.plan?.name || 'Free', price: z.plan?.price || 0, currency: z.plan?.currency || 'USD' },
      nameServers: z.name_servers || [],
      originalNameServers: z.original_name_servers || [],
      createdOn: z.created_on,
      modifiedOn: z.modified_on,
    };
  }

  // ============================================
  // DNS Records
  // ============================================

  async listDnsRecords(zoneId: string): Promise<CloudflareDnsRecord[]> {
    const cacheKey = `dns:${zoneId}`;
    const cached = this.getCached<CloudflareDnsRecord[]>(cacheKey);
    if (cached) return cached;

    const result = await this.request<any[]>('GET', `/zones/${zoneId}/dns_records?per_page=100`);
    const records: CloudflareDnsRecord[] = result.map(r => ({
      id: r.id,
      zoneId,
      type: r.type,
      name: r.name,
      content: r.content,
      proxied: r.proxied ?? false,
      ttl: r.ttl,
      priority: r.priority,
      comment: r.comment,
      createdOn: r.created_on,
      modifiedOn: r.modified_on,
    }));

    this.setCache(cacheKey, records);
    return records;
  }

  async createDnsRecord(zoneId: string, input: CloudflareDnsRecordInput): Promise<CloudflareDnsRecord> {
    const r = await this.request<any>('POST', `/zones/${zoneId}/dns_records`, {
      type: input.type,
      name: input.name,
      content: input.content,
      proxied: input.proxied ?? false,
      ttl: input.ttl ?? 1,
      priority: input.priority,
      comment: input.comment,
    });

    this.invalidateCache(`dns:${zoneId}`);

    return {
      id: r.id,
      zoneId,
      type: r.type,
      name: r.name,
      content: r.content,
      proxied: r.proxied ?? false,
      ttl: r.ttl,
      priority: r.priority,
      comment: r.comment,
      createdOn: r.created_on,
      modifiedOn: r.modified_on,
    };
  }

  async updateDnsRecord(zoneId: string, recordId: string, input: CloudflareDnsRecordInput): Promise<CloudflareDnsRecord> {
    const r = await this.request<any>('PUT', `/zones/${zoneId}/dns_records/${recordId}`, {
      type: input.type,
      name: input.name,
      content: input.content,
      proxied: input.proxied ?? false,
      ttl: input.ttl ?? 1,
      priority: input.priority,
      comment: input.comment,
    });

    this.invalidateCache(`dns:${zoneId}`);

    return {
      id: r.id,
      zoneId,
      type: r.type,
      name: r.name,
      content: r.content,
      proxied: r.proxied ?? false,
      ttl: r.ttl,
      priority: r.priority,
      comment: r.comment,
      createdOn: r.created_on,
      modifiedOn: r.modified_on,
    };
  }

  async deleteDnsRecord(zoneId: string, recordId: string): Promise<void> {
    await this.request('DELETE', `/zones/${zoneId}/dns_records/${recordId}`);
    this.invalidateCache(`dns:${zoneId}`);
  }

  // ============================================
  // SSL
  // ============================================

  async getSslMode(zoneId: string): Promise<SslMode> {
    const cacheKey = `ssl:${zoneId}`;
    const cached = this.getCached<SslMode>(cacheKey);
    if (cached) return cached;

    const result = await this.request<{ value: string }>('GET', `/zones/${zoneId}/settings/ssl`);
    const mode = (result.value === 'full' ? 'full' : result.value) as SslMode;
    this.setCache(cacheKey, mode);
    return mode;
  }

  async setSslMode(zoneId: string, mode: SslMode): Promise<void> {
    const value = mode === 'strict' ? 'strict' : mode;
    await this.request('PATCH', `/zones/${zoneId}/settings/ssl`, { value });
    this.invalidateCache(`ssl:${zoneId}`);
  }

  async listEdgeCertificates(zoneId: string): Promise<CloudflareEdgeCertificate[]> {
    const cacheKey = `certs:${zoneId}`;
    const cached = this.getCached<CloudflareEdgeCertificate[]>(cacheKey);
    if (cached) return cached;

    const result = await this.request<any[]>('GET', `/zones/${zoneId}/ssl/certificate_packs`);
    const certs: CloudflareEdgeCertificate[] = result.map(c => ({
      id: c.id,
      hosts: c.hosts || [],
      issuer: c.certificate_authority || 'Cloudflare',
      status: c.status === 'active' ? 'active' : c.status === 'expired' ? 'expired' : 'pending_validation',
      expiresOn: c.certificates?.[0]?.expires_on || '',
      type: c.type === 'advanced' ? 'advanced' : 'universal',
    }));

    this.setCache(cacheKey, certs);
    return certs;
  }
}
