// ============================================
// Cloudflare API Gateway Types
// ============================================

export interface CloudflareZone {
  id: string;
  name: string;
  status: 'active' | 'pending' | 'initializing' | 'moved' | 'deleted' | 'deactivated';
  paused: boolean;
  plan: { name: string; price: number; currency: string };
  nameServers: string[];
  originalNameServers: string[];
  createdOn: string;
  modifiedOn: string;
  dnsRecordCount?: number;
  sslStatus?: string;
}

export type DnsRecordType = 'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT' | 'NS' | 'SRV' | 'CAA' | 'PTR';

export interface CloudflareDnsRecord {
  id: string;
  zoneId: string;
  type: DnsRecordType;
  name: string;
  content: string;
  proxied: boolean;
  ttl: number;
  priority?: number;
  comment?: string;
  createdOn: string;
  modifiedOn: string;
}

export interface CloudflareDnsRecordInput {
  type: DnsRecordType;
  name: string;
  content: string;
  proxied?: boolean;
  ttl?: number;
  priority?: number;
  comment?: string;
}

export type SslMode = 'off' | 'flexible' | 'full' | 'strict';

export interface CloudflareSslSettings {
  zoneId: string;
  zoneName: string;
  mode: SslMode;
  certificateStatus: 'active' | 'pending' | 'expired' | 'none';
  edgeCertificates: CloudflareEdgeCertificate[];
  originCertificates: CloudflareOriginCertificate[];
}

export interface CloudflareEdgeCertificate {
  id: string;
  hosts: string[];
  issuer: string;
  status: 'active' | 'pending_validation' | 'expired';
  expiresOn: string;
  type: 'universal' | 'advanced';
}

export interface CloudflareOriginCertificate {
  id: string;
  hosts: string[];
  expiresOn: string;
  requestType: 'origin-rsa' | 'origin-ecc';
}

export interface GatewayData {
  isLive: boolean;
  zones: CloudflareZone[];
}
