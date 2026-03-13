// Types for the web dashboard

export type ServiceStatus = 'healthy' | 'warning' | 'critical' | 'unknown' | 'offline';

export type ServiceType =
  | 'api'
  | 'service'
  | 'database'
  | 'cache'
  | 'queue'
  | 'storage'
  | 'external'
  | 'frontend'
  | 'worker'
  | 'proxy';

export type RelationType =
  | 'http'
  | 'grpc'
  | 'tcp'
  | 'database'
  | 'cache'
  | 'queue'
  | 'event'
  | 'websocket';

export interface Position {
  x: number;
  y: number;
}

export interface ServiceMetrics {
  responseTime: number;
  errorRate: number;
  uptime: number;
  requestsPerSecond?: number;
  responseTimeHistory: number[];
  errorRateHistory: number[];
}

export interface ServiceNode {
  id: string;
  name: string;
  type: ServiceType;
  status: ServiceStatus;
  host: string;
  port: number;
  protocol: string;
  metrics: ServiceMetrics;
  position: Position;
  color?: string;
  description?: string;
  tags?: string[];
  lastCheck: number;
  lastSeen: number;
  discoveredAt: number;
}

export interface ServiceRelation {
  id: string;
  from: string;
  to: string;
  type: RelationType;
  requestsPerMinute: number;
  avgLatency: number;
  errorRate: number;
  label?: string;
  color?: string;
}

export interface ServiceGroup {
  id: string;
  name: string;
  color: string;
  services: string[];
  collapsed?: boolean;
}

export interface Alert {
  id: string;
  serviceId: string;
  serviceName: string;
  severity: 'info' | 'warning' | 'critical';
  type: string;
  message: string;
  value: number;
  threshold: number;
  timestamp: number;
  acknowledged?: boolean;
}

export interface DashboardConfig {
  theme: 'dark' | 'light' | 'system';
  refreshInterval: number;
  showMetrics: boolean;
  showLabels: boolean;
  animateConnections: boolean;
  gridSize: number;
  zoomLevel: number;
  panOffset: Position;
  thresholds: {
    responseTimeWarning: number;
    responseTimeCritical: number;
    errorRateWarning: number;
    errorRateCritical: number;
  };
}

export interface AppState {
  services: ServiceNode[];
  relations: ServiceRelation[];
  groups: ServiceGroup[];
  alerts: Alert[];
  config: DashboardConfig;
  selectedService: string | null;
  isConnected: boolean;
}

// Utility functions
export function getServiceIcon(type: ServiceType): string {
  const icons: Record<ServiceType, string> = {
    api: '🌐',
    service: '⚙️',
    database: '🗄️',
    cache: '⚡',
    queue: '📬',
    storage: '💾',
    external: '🔗',
    frontend: '🖥️',
    worker: '👷',
    proxy: '🔀',
  };
  return icons[type] || '⚙️';
}

export function getStatusColor(status: ServiceStatus): string {
  const colors: Record<ServiceStatus, string> = {
    healthy: '#22c55e',
    warning: '#f59e0b',
    critical: '#ef4444',
    unknown: '#6b7280',
    offline: '#374151',
  };
  return colors[status];
}

export function getRelationColor(type: RelationType): string {
  const colors: Record<RelationType, string> = {
    http: '#3b82f6',
    grpc: '#8b5cf6',
    tcp: '#6b7280',
    database: '#f59e0b',
    cache: '#ef4444',
    queue: '#22c55e',
    event: '#ec4899',
    websocket: '#06b6d4',
  };
  return colors[type];
}

export function formatResponseTime(ms: number): string {
  if (ms < 1) return '<1ms';
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function formatErrorRate(rate: number): string {
  if (rate < 0.01) return '0%';
  if (rate < 1) return `${rate.toFixed(2)}%`;
  return `${rate.toFixed(1)}%`;
}
