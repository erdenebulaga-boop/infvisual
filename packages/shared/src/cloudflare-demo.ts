// ============================================
// Demo data for Cloudflare Gateway (when no API token)
// ============================================

import type {
  CloudflareZone,
  CloudflareDnsRecord,
  CloudflareSslSettings,
} from './cloudflare-types.js';

const DEMO_ZONES: CloudflareZone[] = [
  {
    id: 'zone-demo-1',
    name: 'acme-corp.com',
    status: 'active',
    paused: false,
    plan: { name: 'Pro', price: 20, currency: 'USD' },
    nameServers: ['aria.ns.cloudflare.com', 'bob.ns.cloudflare.com'],
    originalNameServers: ['ns1.registrar.com', 'ns2.registrar.com'],
    createdOn: '2024-01-15T10:00:00Z',
    modifiedOn: '2026-03-01T08:30:00Z',
    dnsRecordCount: 12,
    sslStatus: 'active',
  },
  {
    id: 'zone-demo-2',
    name: 'api.staging-env.dev',
    status: 'active',
    paused: false,
    plan: { name: 'Free', price: 0, currency: 'USD' },
    nameServers: ['carter.ns.cloudflare.com', 'dana.ns.cloudflare.com'],
    originalNameServers: ['ns1.registrar.com', 'ns2.registrar.com'],
    createdOn: '2025-06-20T14:00:00Z',
    modifiedOn: '2026-02-28T16:45:00Z',
    dnsRecordCount: 6,
    sslStatus: 'active',
  },
  {
    id: 'zone-demo-3',
    name: 'dashboard.internal.io',
    status: 'pending',
    paused: false,
    plan: { name: 'Free', price: 0, currency: 'USD' },
    nameServers: ['emma.ns.cloudflare.com', 'frank.ns.cloudflare.com'],
    originalNameServers: ['ns1.old-dns.com', 'ns2.old-dns.com'],
    createdOn: '2026-03-10T09:00:00Z',
    modifiedOn: '2026-03-10T09:00:00Z',
    dnsRecordCount: 3,
    sslStatus: 'pending',
  },
];

const DEMO_DNS_RECORDS: Record<string, CloudflareDnsRecord[]> = {
  'zone-demo-1': [
    { id: 'dns-1', zoneId: 'zone-demo-1', type: 'A', name: 'acme-corp.com', content: '104.21.56.78', proxied: true, ttl: 1, createdOn: '2024-01-15T10:00:00Z', modifiedOn: '2026-01-10T12:00:00Z' },
    { id: 'dns-2', zoneId: 'zone-demo-1', type: 'A', name: 'acme-corp.com', content: '172.67.182.45', proxied: true, ttl: 1, createdOn: '2024-01-15T10:00:00Z', modifiedOn: '2026-01-10T12:00:00Z' },
    { id: 'dns-3', zoneId: 'zone-demo-1', type: 'CNAME', name: 'www.acme-corp.com', content: 'acme-corp.com', proxied: true, ttl: 1, createdOn: '2024-01-15T10:05:00Z', modifiedOn: '2024-01-15T10:05:00Z' },
    { id: 'dns-4', zoneId: 'zone-demo-1', type: 'CNAME', name: 'api.acme-corp.com', content: 'api-gateway.k8s.acme-corp.com', proxied: true, ttl: 1, createdOn: '2024-03-20T08:00:00Z', modifiedOn: '2025-11-15T09:30:00Z' },
    { id: 'dns-5', zoneId: 'zone-demo-1', type: 'MX', name: 'acme-corp.com', content: 'mx1.emailprovider.com', proxied: false, ttl: 3600, priority: 10, createdOn: '2024-01-15T10:10:00Z', modifiedOn: '2024-01-15T10:10:00Z' },
    { id: 'dns-6', zoneId: 'zone-demo-1', type: 'MX', name: 'acme-corp.com', content: 'mx2.emailprovider.com', proxied: false, ttl: 3600, priority: 20, createdOn: '2024-01-15T10:10:00Z', modifiedOn: '2024-01-15T10:10:00Z' },
    { id: 'dns-7', zoneId: 'zone-demo-1', type: 'TXT', name: 'acme-corp.com', content: 'v=spf1 include:emailprovider.com ~all', proxied: false, ttl: 3600, createdOn: '2024-02-01T11:00:00Z', modifiedOn: '2024-02-01T11:00:00Z' },
    { id: 'dns-8', zoneId: 'zone-demo-1', type: 'TXT', name: '_dmarc.acme-corp.com', content: 'v=DMARC1; p=quarantine; rua=mailto:dmarc@acme-corp.com', proxied: false, ttl: 3600, createdOn: '2024-02-01T11:05:00Z', modifiedOn: '2024-02-01T11:05:00Z' },
    { id: 'dns-9', zoneId: 'zone-demo-1', type: 'A', name: 'staging.acme-corp.com', content: '10.0.1.50', proxied: false, ttl: 300, createdOn: '2025-06-15T14:00:00Z', modifiedOn: '2025-06-15T14:00:00Z' },
    { id: 'dns-10', zoneId: 'zone-demo-1', type: 'CNAME', name: 'grafana.acme-corp.com', content: 'monitoring.k8s.acme-corp.com', proxied: true, ttl: 1, createdOn: '2025-08-10T10:00:00Z', modifiedOn: '2025-08-10T10:00:00Z' },
    { id: 'dns-11', zoneId: 'zone-demo-1', type: 'CNAME', name: 'argocd.acme-corp.com', content: 'argocd.k8s.acme-corp.com', proxied: true, ttl: 1, createdOn: '2025-09-01T08:00:00Z', modifiedOn: '2025-09-01T08:00:00Z' },
    { id: 'dns-12', zoneId: 'zone-demo-1', type: 'AAAA', name: 'acme-corp.com', content: '2606:4700:3031::6815:384e', proxied: true, ttl: 1, createdOn: '2024-01-15T10:00:00Z', modifiedOn: '2024-01-15T10:00:00Z' },
  ],
  'zone-demo-2': [
    { id: 'dns-20', zoneId: 'zone-demo-2', type: 'A', name: 'api.staging-env.dev', content: '34.120.55.10', proxied: true, ttl: 1, createdOn: '2025-06-20T14:00:00Z', modifiedOn: '2025-06-20T14:00:00Z' },
    { id: 'dns-21', zoneId: 'zone-demo-2', type: 'CNAME', name: 'www.api.staging-env.dev', content: 'api.staging-env.dev', proxied: true, ttl: 1, createdOn: '2025-06-20T14:05:00Z', modifiedOn: '2025-06-20T14:05:00Z' },
    { id: 'dns-22', zoneId: 'zone-demo-2', type: 'CNAME', name: 'v2.api.staging-env.dev', content: 'staging-v2.k8s.internal', proxied: false, ttl: 300, createdOn: '2026-01-10T09:00:00Z', modifiedOn: '2026-01-10T09:00:00Z' },
    { id: 'dns-23', zoneId: 'zone-demo-2', type: 'TXT', name: 'api.staging-env.dev', content: 'v=spf1 -all', proxied: false, ttl: 3600, createdOn: '2025-06-20T14:10:00Z', modifiedOn: '2025-06-20T14:10:00Z' },
    { id: 'dns-24', zoneId: 'zone-demo-2', type: 'A', name: 'webhook.api.staging-env.dev', content: '34.120.55.11', proxied: true, ttl: 1, createdOn: '2025-09-05T16:00:00Z', modifiedOn: '2025-09-05T16:00:00Z' },
    { id: 'dns-25', zoneId: 'zone-demo-2', type: 'CNAME', name: 'docs.api.staging-env.dev', content: 'vopra-docs.pages.dev', proxied: true, ttl: 1, createdOn: '2026-02-01T10:00:00Z', modifiedOn: '2026-02-01T10:00:00Z' },
  ],
  'zone-demo-3': [
    { id: 'dns-30', zoneId: 'zone-demo-3', type: 'A', name: 'dashboard.internal.io', content: '192.168.1.100', proxied: false, ttl: 300, createdOn: '2026-03-10T09:00:00Z', modifiedOn: '2026-03-10T09:00:00Z' },
    { id: 'dns-31', zoneId: 'zone-demo-3', type: 'CNAME', name: 'www.dashboard.internal.io', content: 'dashboard.internal.io', proxied: false, ttl: 300, createdOn: '2026-03-10T09:05:00Z', modifiedOn: '2026-03-10T09:05:00Z' },
    { id: 'dns-32', zoneId: 'zone-demo-3', type: 'TXT', name: 'dashboard.internal.io', content: 'v=spf1 -all', proxied: false, ttl: 3600, createdOn: '2026-03-10T09:10:00Z', modifiedOn: '2026-03-10T09:10:00Z' },
  ],
};

const DEMO_SSL: Record<string, CloudflareSslSettings> = {
  'zone-demo-1': {
    zoneId: 'zone-demo-1',
    zoneName: 'acme-corp.com',
    mode: 'full',
    certificateStatus: 'active',
    edgeCertificates: [
      {
        id: 'cert-1',
        hosts: ['acme-corp.com', '*.acme-corp.com'],
        issuer: "Let's Encrypt",
        status: 'active',
        expiresOn: '2026-06-15T00:00:00Z',
        type: 'universal',
      },
    ],
    originCertificates: [
      {
        id: 'origin-1',
        hosts: ['acme-corp.com', '*.acme-corp.com'],
        expiresOn: '2039-01-15T00:00:00Z',
        requestType: 'origin-rsa',
      },
    ],
  },
  'zone-demo-2': {
    zoneId: 'zone-demo-2',
    zoneName: 'api.staging-env.dev',
    mode: 'strict',
    certificateStatus: 'active',
    edgeCertificates: [
      {
        id: 'cert-2',
        hosts: ['api.staging-env.dev', '*.api.staging-env.dev'],
        issuer: 'Google Trust Services',
        status: 'active',
        expiresOn: '2026-09-20T00:00:00Z',
        type: 'advanced',
      },
    ],
    originCertificates: [],
  },
  'zone-demo-3': {
    zoneId: 'zone-demo-3',
    zoneName: 'dashboard.internal.io',
    mode: 'flexible',
    certificateStatus: 'pending',
    edgeCertificates: [
      {
        id: 'cert-3',
        hosts: ['dashboard.internal.io', '*.dashboard.internal.io'],
        issuer: "Let's Encrypt",
        status: 'pending_validation',
        expiresOn: '',
        type: 'universal',
      },
    ],
    originCertificates: [],
  },
};

export function getDemoZones(): CloudflareZone[] {
  return structuredClone(DEMO_ZONES);
}

export function getDemoDnsRecords(zoneId: string): CloudflareDnsRecord[] {
  return structuredClone(DEMO_DNS_RECORDS[zoneId] || []);
}

export function getDemoSslSettings(zoneId: string): CloudflareSslSettings | null {
  const ssl = DEMO_SSL[zoneId];
  return ssl ? structuredClone(ssl) : null;
}
