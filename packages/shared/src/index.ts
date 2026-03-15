// ============================================
// VOPRA - Visual DevOps Infrastructure - Shared Types
// dbdiagram.io-style + Grafana-like monitoring
// ============================================

// ============================================
// SERVICE TYPES (like dbdiagram Tables)
// ============================================

export type ServiceStatus = 'healthy' | 'warning' | 'critical' | 'unknown' | 'offline';

export type ServiceType =
  | 'api'            // API Gateway, REST endpoints
  | 'service'        // Backend microservice
  | 'database'       // PostgreSQL, MySQL, MongoDB
  | 'cache'          // Redis, Memcached
  | 'queue'          // RabbitMQ, Kafka
  | 'storage'        // S3, MinIO
  | 'external'       // Third-party APIs
  | 'frontend'       // Web apps, SPAs
  | 'worker'         // Background workers
  | 'proxy'          // Nginx, HAProxy
  | 'loadbalancer'   // Load balancers
  | 'gateway';       // API gateways

export type ProtocolType = 'http' | 'https' | 'tcp' | 'grpc' | 'ws' | 'wss' | 'amqp' | 'redis' | 'postgres' | 'mysql' | 'mongodb';

// Service node (like a Table in dbdiagram)
export interface ServiceNode {
  id: string;
  name: string;
  type: ServiceType;
  status: ServiceStatus;

  // Connection info
  host: string;
  port: number;
  protocol: ProtocolType;

  // Health metrics
  metrics: ServiceMetrics;

  // Position on canvas (like dbdiagram table positions)
  position: Position;

  // Visual customization
  color?: string;
  icon?: string;

  // Metadata
  description?: string;
  version?: string;
  environment?: string;
  tags?: string[];

  // Timestamps
  lastCheck: number;
  lastSeen: number;
  discoveredAt: number;
}

export interface Position {
  x: number;
  y: number;
}

export interface ServiceMetrics {
  responseTime: number;      // ms
  errorRate: number;         // percentage 0-100
  uptime: number;            // percentage 0-100
  requestsPerSecond?: number;
  activeConnections?: number;
  cpuUsage?: number;         // percentage
  memoryUsage?: number;      // percentage

  // History for sparklines
  responseTimeHistory: number[];
  errorRateHistory: number[];
}

// ============================================
// RELATIONSHIPS (like dbdiagram Refs)
// ============================================

export type RelationType =
  | 'http'         // HTTP/REST calls
  | 'grpc'         // gRPC calls
  | 'tcp'          // Raw TCP
  | 'database'     // DB connection
  | 'cache'        // Cache read/write
  | 'queue'        // Message queue
  | 'event'        // Event-driven
  | 'websocket'    // WebSocket
  | 'file'         // File-based communication
  | 'dependency';  // Service dependency

export interface ServiceRelation {
  id: string;
  from: string;        // Source service ID
  to: string;          // Target service ID
  type: RelationType;

  // Metrics
  requestsPerMinute: number;
  avgLatency: number;
  errorRate: number;

  // Visual
  label?: string;
  color?: string;
  animated?: boolean;

  // Line path control points (like dbdiagram's checkPoints)
  controlPoints?: Position[];
}

// ============================================
// GROUPS (like dbdiagram TableGroups)
// ============================================

export interface ServiceGroup {
  id: string;
  name: string;
  color: string;
  services: string[];  // Service IDs
  collapsed?: boolean;
  position?: Position;
  description?: string;
}

// ============================================
// ALERTS (Grafana-style)
// ============================================

export type AlertSeverity = 'info' | 'warning' | 'critical';
export type AlertType = 'response_time' | 'error_rate' | 'offline' | 'cpu' | 'memory' | 'custom';

export interface Alert {
  id: string;
  serviceId: string;
  serviceName: string;
  severity: AlertSeverity;
  type: AlertType;
  message: string;
  value: number;
  threshold: number;
  timestamp: number;
  acknowledged?: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: number;
}

export interface AlertRule {
  id: string;
  name: string;
  serviceId?: string;      // If null, applies to all
  type: AlertType;
  condition: 'gt' | 'lt' | 'eq' | 'gte' | 'lte';
  threshold: number;
  severity: AlertSeverity;
  duration: number;        // seconds before alerting
  enabled: boolean;

  // Notification channels
  notifySlack?: string;
  notifyDiscord?: string;
  notifyWebhook?: string;
  notifyEmail?: string;
}

// ============================================
// OBSERVER CONFIG (Health Check Agent)
// ============================================

export interface ObserverConfig {
  // Check intervals
  healthCheckInterval: number;    // seconds
  metricsCollectInterval: number; // seconds
  discoveryInterval: number;      // seconds

  // Discovery settings
  discovery: {
    enabled: boolean;
    docker: boolean;
    kubernetes: boolean;
    ports: number[];
    networks: string[];
  };

  // HTTP check settings
  httpCheck: {
    timeout: number;           // ms
    retries: number;
    healthEndpoint: string;    // e.g., "/health"
    expectedStatus: number[];  // e.g., [200, 201]
  };

  // TCP check settings
  tcpCheck: {
    timeout: number;           // ms
    retries: number;
  };
}

// ============================================
// WEBSOCKET MESSAGES
// ============================================

export type WSMessageType =
  | 'init'              // Initial state
  | 'services_update'   // Service metrics update
  | 'service_added'     // New service discovered
  | 'service_removed'   // Service gone
  | 'relation_update'   // Relationship metrics
  | 'alert_new'         // New alert
  | 'alert_resolved'    // Alert resolved
  | 'position_update'   // Node position changed
  | 'ping'
  | 'pong';

export interface WSMessage<T = unknown> {
  type: WSMessageType;
  timestamp: number;
  data?: T;
}

export interface WSInitData {
  services: ServiceNode[];
  relations: ServiceRelation[];
  groups: ServiceGroup[];
  alerts: Alert[];
  config: DashboardConfig;
}

export interface WSServicesUpdate {
  services: Partial<ServiceNode>[];
}

// ============================================
// DASHBOARD CONFIG
// ============================================

export interface DashboardConfig {
  // Display
  theme: 'dark' | 'light' | 'system';
  refreshInterval: number;     // ms
  showMetrics: boolean;
  showLabels: boolean;
  animateConnections: boolean;

  // Layout
  gridSize: number;            // snap to grid
  zoomLevel: number;
  panOffset: Position;

  // Alert thresholds (global defaults)
  thresholds: {
    responseTimeWarning: number;
    responseTimeCritical: number;
    errorRateWarning: number;
    errorRateCritical: number;
  };
}

// ============================================
// SYSTEM CONFIG FILE (YAML/JSON)
// ============================================

export interface SystemConfig {
  version: string;

  server: {
    port: number;
    host: string;
  };

  observer: ObserverConfig;

  dashboard: DashboardConfig;

  // Manually defined services (when not using discovery)
  services?: ServiceDefinition[];

  // Manually defined relationships
  relations?: RelationDefinition[];

  // Service groups
  groups?: ServiceGroup[];

  // Alert rules
  alertRules?: AlertRule[];
}

// For config file (user-defined services)
export interface ServiceDefinition {
  id?: string;
  name: string;
  type: ServiceType;
  host: string;
  port: number;
  protocol?: ProtocolType;
  healthEndpoint?: string;
  description?: string;
  tags?: string[];
  position?: Position;
  color?: string;
}

export interface RelationDefinition {
  from: string;
  to: string;
  type?: RelationType;
  label?: string;
}

// ============================================
// DEFAULT VALUES
// ============================================

export const DEFAULT_OBSERVER_CONFIG: ObserverConfig = {
  healthCheckInterval: 10,
  metricsCollectInterval: 5,
  discoveryInterval: 30,
  discovery: {
    enabled: true,
    docker: true,
    kubernetes: false,
    ports: [3000, 3001, 4000, 5000, 5432, 6379, 8000, 8080, 9000, 27017],
    networks: ['bridge', 'host'],
  },
  httpCheck: {
    timeout: 5000,
    retries: 2,
    healthEndpoint: '/health',
    expectedStatus: [200, 201, 204],
  },
  tcpCheck: {
    timeout: 3000,
    retries: 2,
  },
};

export const DEFAULT_DASHBOARD_CONFIG: DashboardConfig = {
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
};

export const DEFAULT_METRICS: ServiceMetrics = {
  responseTime: 0,
  errorRate: 0,
  uptime: 100,
  responseTimeHistory: [],
  errorRateHistory: [],
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

export function getStatusFromMetrics(
  metrics: ServiceMetrics,
  thresholds = DEFAULT_DASHBOARD_CONFIG.thresholds
): ServiceStatus {
  if (metrics.uptime === 0) return 'offline';
  if (metrics.responseTime >= thresholds.responseTimeCritical ||
      metrics.errorRate >= thresholds.errorRateCritical) {
    return 'critical';
  }
  if (metrics.responseTime >= thresholds.responseTimeWarning ||
      metrics.errorRate >= thresholds.errorRateWarning) {
    return 'warning';
  }
  return 'healthy';
}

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
    loadbalancer: '⚖️',
    gateway: '🚪',
  };
  return icons[type] || '⚙️';
}

export function getStatusColor(status: ServiceStatus): string {
  const colors: Record<ServiceStatus, string> = {
    healthy: '#22c55e',   // green
    warning: '#f59e0b',   // amber
    critical: '#ef4444',  // red
    unknown: '#6b7280',   // gray
    offline: '#374151',   // dark gray
  };
  return colors[status];
}

export function getRelationColor(type: RelationType): string {
  const colors: Record<RelationType, string> = {
    http: '#3b82f6',      // blue
    grpc: '#8b5cf6',      // purple
    tcp: '#6b7280',       // gray
    database: '#f59e0b',  // amber
    cache: '#ef4444',     // red
    queue: '#22c55e',     // green
    event: '#ec4899',     // pink
    websocket: '#06b6d4', // cyan
    file: '#a855f7',      // violet
    dependency: '#64748b', // slate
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

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 9)}`;
}

// ============================================
// RE-EXPORT SEEDS
// ============================================

export { SEEDS, SEED_NAMES } from './seeds.js';
export type { SeedData } from './seeds.js';

// Cloudflare Gateway
export * from './cloudflare-types.js';
export { CloudflareClient } from './cloudflare-client.js';
export { GatewayService } from './gateway-service.js';
export { registerGatewayRoutes } from './gateway-routes.js';
export { getDemoZones, getDemoDnsRecords, getDemoSslSettings } from './cloudflare-demo.js';
