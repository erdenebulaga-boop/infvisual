// ============================================
// Configuration Types and Loaders
// ============================================

import { ServiceNode, ServiceRelation, ServiceGroup, AlertRule, ProtocolType } from './index.js';

/**
 * YAML/JSON Configuration Schema
 */
export interface SystemConfig {
  version: string;
  name?: string;
  description?: string;

  // Services to monitor
  services: ServiceConfig[];

  // Relationships between services
  relations?: RelationConfig[];

  // Logical groupings
  groups?: GroupConfig[];

  // Alert rules
  alerts?: AlertConfig[];

  // Observer settings
  observer?: ObserverSettings;

  // Dashboard settings
  dashboard?: DashboardSettings;
}

export interface ServiceConfig {
  id: string;
  name: string;
  type: 'api' | 'service' | 'database' | 'cache' | 'queue' | 'storage' | 'external' | 'loadbalancer' | 'gateway';
  host: string;
  port: number;
  protocol?: 'http' | 'https' | 'tcp' | 'grpc' | 'postgres' | 'mysql' | 'redis' | 'amqp' | 'mongodb';

  // Health check configuration
  healthCheck?: {
    enabled?: boolean;
    path?: string;           // For HTTP services
    interval?: number;       // Seconds
    timeout?: number;        // Milliseconds
    retries?: number;
  };

  // Visual settings
  position?: { x: number; y: number };
  color?: string;
  icon?: string;

  // Metadata
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface RelationConfig {
  id?: string;
  from: string;   // Service ID
  to: string;     // Service ID
  type?: 'http' | 'grpc' | 'tcp' | 'database' | 'cache' | 'queue' | 'file' | 'dependency';
  label?: string;
  bidirectional?: boolean;
}

export interface GroupConfig {
  id?: string;
  name: string;
  color?: string;
  services: string[];  // Service IDs
}

export interface AlertConfig {
  id?: string;
  name: string;
  condition: {
    metric: 'responseTime' | 'errorRate' | 'uptime' | 'status';
    operator: 'gt' | 'lt' | 'eq' | 'gte' | 'lte';
    value: number;
  };
  severity: 'info' | 'warning' | 'critical';
  services?: string[];  // Specific services, or all if empty
  actions?: AlertAction[];
}

export interface AlertAction {
  type: 'webhook' | 'email' | 'slack';
  url?: string;
  channel?: string;
  recipients?: string[];
}

export interface ObserverSettings {
  enabled?: boolean;
  healthCheckInterval?: number;  // Seconds
  discoveryInterval?: number;    // Seconds
  discovery?: {
    enabled?: boolean;
    docker?: boolean;
    kubernetes?: boolean;
    ports?: number[];
  };
  httpCheck?: {
    timeout?: number;
    followRedirects?: boolean;
    validateCertificates?: boolean;
  };
  tcpCheck?: {
    timeout?: number;
  };
}

export interface DashboardSettings {
  theme?: 'dark' | 'light';
  refreshInterval?: number;  // Milliseconds
  showMetrics?: boolean;
  showLabels?: boolean;
  animateConnections?: boolean;
  gridSize?: number;
}

// ============================================
// Config Validation
// ============================================

export interface ValidationError {
  path: string;
  message: string;
}

export function validateConfig(config: any): ValidationError[] {
  const errors: ValidationError[] = [];

  // Check version
  if (!config.version) {
    errors.push({ path: 'version', message: 'Version is required' });
  }

  // Check services
  if (!config.services || !Array.isArray(config.services)) {
    errors.push({ path: 'services', message: 'Services array is required' });
    return errors;
  }

  // Validate each service
  const serviceIds = new Set<string>();
  config.services.forEach((service: any, index: number) => {
    const path = `services[${index}]`;

    if (!service.id) {
      errors.push({ path: `${path}.id`, message: 'Service ID is required' });
    } else if (serviceIds.has(service.id)) {
      errors.push({ path: `${path}.id`, message: `Duplicate service ID: ${service.id}` });
    } else {
      serviceIds.add(service.id);
    }

    if (!service.name) {
      errors.push({ path: `${path}.name`, message: 'Service name is required' });
    }

    if (!service.type) {
      errors.push({ path: `${path}.type`, message: 'Service type is required' });
    }

    if (!service.host) {
      errors.push({ path: `${path}.host`, message: 'Service host is required' });
    }

    if (typeof service.port !== 'number' || service.port < 1 || service.port > 65535) {
      errors.push({ path: `${path}.port`, message: 'Valid port number (1-65535) is required' });
    }
  });

  // Validate relations
  if (config.relations) {
    config.relations.forEach((relation: any, index: number) => {
      const path = `relations[${index}]`;

      if (!relation.from) {
        errors.push({ path: `${path}.from`, message: 'Relation source is required' });
      } else if (!serviceIds.has(relation.from)) {
        errors.push({ path: `${path}.from`, message: `Unknown service: ${relation.from}` });
      }

      if (!relation.to) {
        errors.push({ path: `${path}.to`, message: 'Relation target is required' });
      } else if (!serviceIds.has(relation.to)) {
        errors.push({ path: `${path}.to`, message: `Unknown service: ${relation.to}` });
      }
    });
  }

  // Validate groups
  if (config.groups) {
    config.groups.forEach((group: any, index: number) => {
      const path = `groups[${index}]`;

      if (!group.name) {
        errors.push({ path: `${path}.name`, message: 'Group name is required' });
      }

      if (group.services) {
        group.services.forEach((serviceId: string, sIndex: number) => {
          if (!serviceIds.has(serviceId)) {
            errors.push({ path: `${path}.services[${sIndex}]`, message: `Unknown service: ${serviceId}` });
          }
        });
      }
    });
  }

  return errors;
}

// ============================================
// Config Transformation
// ============================================

export function configToServices(config: SystemConfig): ServiceNode[] {
  return config.services.map((s, index) => ({
    id: s.id,
    name: s.name,
    type: s.type,
    host: s.host,
    port: s.port,
    protocol: s.protocol || inferProtocol(s.type, s.port),
    status: 'unknown' as const,
    metrics: {
      responseTime: 0,
      errorRate: 0,
      uptime: 100,
      responseTimeHistory: [],
      errorRateHistory: [],
    },
    position: s.position || calculateDefaultPosition(index, config.services.length),
    color: s.color || getDefaultColor(s.type),
    icon: s.icon,
    tags: s.tags || [],
    metadata: s.metadata || {},
    healthCheck: s.healthCheck ? {
      enabled: s.healthCheck.enabled ?? true,
      path: s.healthCheck.path || '/health',
      interval: s.healthCheck.interval || 30,
      timeout: s.healthCheck.timeout || 5000,
      retries: s.healthCheck.retries || 3,
    } : undefined,
    lastCheck: 0,
    lastSeen: 0,
    discoveredAt: Date.now(),
  }));
}

export function configToRelations(config: SystemConfig): ServiceRelation[] {
  if (!config.relations) return [];

  return config.relations.map((r, index) => ({
    id: r.id || `rel-${index}`,
    from: r.from,
    to: r.to,
    type: r.type || 'http',
    label: r.label,
    bidirectional: r.bidirectional || false,
    requestsPerMinute: 0,
    avgLatency: 0,
    errorRate: 0,
  }));
}

export function configToGroups(config: SystemConfig): ServiceGroup[] {
  if (!config.groups) return [];

  return config.groups.map((g, index) => ({
    id: g.id || `group-${index}`,
    name: g.name,
    color: g.color || '#8b5cf6',
    services: g.services,
  }));
}

export function configToAlertRules(config: SystemConfig): AlertRule[] {
  if (!config.alerts) return [];

  return config.alerts.map((a, index) => ({
    id: a.id || `alert-${index}`,
    name: a.name,
    type: a.condition.metric as any,
    condition: a.condition.operator,
    threshold: a.condition.value,
    severity: a.severity,
    duration: 0,
    enabled: true,
  }));
}

// ============================================
// Helper Functions
// ============================================

function inferProtocol(type: string, port: number): ProtocolType {
  // Infer from type
  const typeProtocols: Record<string, ProtocolType> = {
    database: 'postgres',
    cache: 'redis',
    queue: 'amqp',
  };

  if (typeProtocols[type]) return typeProtocols[type];

  // Infer from port
  const portProtocols: Record<number, ProtocolType> = {
    80: 'http',
    443: 'https',
    5432: 'postgres',
    3306: 'mysql',
    6379: 'redis',
    27017: 'mongodb',
    5672: 'amqp',
    50051: 'grpc',
  };

  return portProtocols[port] || 'http';
}

function calculateDefaultPosition(index: number, total: number): { x: number; y: number } {
  // Arrange in a grid
  const cols = Math.ceil(Math.sqrt(total));
  const row = Math.floor(index / cols);
  const col = index % cols;

  return {
    x: 100 + col * 250,
    y: 100 + row * 200,
  };
}

function getDefaultColor(type: string): string {
  const colors: Record<string, string> = {
    api: '#3b82f6',        // Blue
    gateway: '#3b82f6',
    loadbalancer: '#3b82f6',
    service: '#22c55e',     // Green
    database: '#8b5cf6',    // Purple
    cache: '#dc382d',       // Red
    queue: '#ff6600',       // Orange
    storage: '#6b7280',     // Gray
    external: '#14b8a6',    // Teal
  };

  return colors[type] || '#6b7280';
}

// ============================================
// Example Configurations
// ============================================

export const EXAMPLE_CONFIG: SystemConfig = {
  version: '1.0',
  name: 'E-Commerce Platform',
  description: 'Microservices architecture for e-commerce',

  services: [
    {
      id: 'api-gateway',
      name: 'API Gateway',
      type: 'gateway',
      host: 'localhost',
      port: 8080,
      protocol: 'http',
      healthCheck: { path: '/health' },
      position: { x: 400, y: 50 },
    },
    {
      id: 'auth-service',
      name: 'Auth Service',
      type: 'service',
      host: 'localhost',
      port: 3001,
      protocol: 'http',
      healthCheck: { path: '/health' },
      position: { x: 150, y: 200 },
    },
    {
      id: 'user-service',
      name: 'User Service',
      type: 'service',
      host: 'localhost',
      port: 3002,
      protocol: 'http',
      healthCheck: { path: '/health' },
      position: { x: 400, y: 200 },
    },
    {
      id: 'order-service',
      name: 'Order Service',
      type: 'service',
      host: 'localhost',
      port: 3003,
      protocol: 'http',
      healthCheck: { path: '/health' },
      position: { x: 650, y: 200 },
    },
    {
      id: 'postgres-db',
      name: 'PostgreSQL',
      type: 'database',
      host: 'localhost',
      port: 5432,
      protocol: 'postgres',
      position: { x: 250, y: 400 },
    },
    {
      id: 'redis-cache',
      name: 'Redis Cache',
      type: 'cache',
      host: 'localhost',
      port: 6379,
      protocol: 'redis',
      position: { x: 550, y: 400 },
    },
    {
      id: 'rabbitmq',
      name: 'RabbitMQ',
      type: 'queue',
      host: 'localhost',
      port: 5672,
      protocol: 'amqp',
      position: { x: 400, y: 550 },
    },
  ],

  relations: [
    { from: 'api-gateway', to: 'auth-service', type: 'http' },
    { from: 'api-gateway', to: 'user-service', type: 'http' },
    { from: 'api-gateway', to: 'order-service', type: 'http' },
    { from: 'auth-service', to: 'postgres-db', type: 'database' },
    { from: 'user-service', to: 'postgres-db', type: 'database' },
    { from: 'user-service', to: 'redis-cache', type: 'cache' },
    { from: 'order-service', to: 'postgres-db', type: 'database' },
    { from: 'order-service', to: 'redis-cache', type: 'cache' },
    { from: 'order-service', to: 'rabbitmq', type: 'queue' },
  ],

  groups: [
    { name: 'API Layer', color: '#3b82f6', services: ['api-gateway'] },
    { name: 'Business Services', color: '#22c55e', services: ['auth-service', 'user-service', 'order-service'] },
    { name: 'Data Layer', color: '#8b5cf6', services: ['postgres-db', 'redis-cache', 'rabbitmq'] },
  ],

  alerts: [
    {
      name: 'High Response Time',
      condition: { metric: 'responseTime', operator: 'gt', value: 500 },
      severity: 'critical',
    },
    {
      name: 'Elevated Response Time',
      condition: { metric: 'responseTime', operator: 'gt', value: 200 },
      severity: 'warning',
    },
    {
      name: 'High Error Rate',
      condition: { metric: 'errorRate', operator: 'gt', value: 5 },
      severity: 'critical',
    },
  ],

  observer: {
    enabled: true,
    healthCheckInterval: 30,
    discoveryInterval: 60,
    discovery: {
      enabled: true,
      docker: true,
      ports: [3000, 3001, 3002, 3003, 5432, 6379, 5672, 8080],
    },
  },

  dashboard: {
    theme: 'dark',
    refreshInterval: 2000,
    showMetrics: true,
    showLabels: true,
    animateConnections: true,
    gridSize: 20,
  },
};
