/**
 * Demo Data
 * Pre-configured services for demo mode
 */

export interface DemoService {
  id: string;
  name: string;
  type: string;
  host: string;
  port: number;
  protocol: string;
  position: { x: number; y: number };
  color: string;
  status: string;
  metrics: {
    responseTime: number;
    errorRate: number;
    uptime: number;
    responseTimeHistory: number[];
    errorRateHistory: number[];
  };
}

export interface DemoRelation {
  id: string;
  from: string;
  to: string;
  type: string;
  requestsPerMinute: number;
  avgLatency: number;
  errorRate: number;
}

export interface DemoGroup {
  id: string;
  name: string;
  color: string;
  services: string[];
}

export const DEMO_SERVICES: DemoService[] = [
  {
    id: 'api-gateway',
    name: 'API Gateway',
    type: 'gateway',
    host: 'localhost',
    port: 8080,
    protocol: 'http',
    position: { x: 400, y: 50 },
    color: '#f38020',
    status: 'healthy',
    metrics: {
      responseTime: 45,
      errorRate: 0.1,
      uptime: 99.9,
      responseTimeHistory: [42, 45, 43, 48, 45],
      errorRateHistory: [0.1, 0.2, 0.1, 0.1, 0.1],
    },
  },
  {
    id: 'auth-service',
    name: 'Auth Service',
    type: 'service',
    host: 'localhost',
    port: 3001,
    protocol: 'http',
    position: { x: 150, y: 200 },
    color: '#22c55e',
    status: 'healthy',
    metrics: {
      responseTime: 23,
      errorRate: 0,
      uptime: 99.99,
      responseTimeHistory: [22, 24, 23, 25, 23],
      errorRateHistory: [0, 0, 0, 0, 0],
    },
  },
  {
    id: 'user-service',
    name: 'User Service',
    type: 'service',
    host: 'localhost',
    port: 3002,
    protocol: 'http',
    position: { x: 400, y: 200 },
    color: '#22c55e',
    status: 'healthy',
    metrics: {
      responseTime: 67,
      errorRate: 0.5,
      uptime: 99.5,
      responseTimeHistory: [65, 70, 68, 72, 67],
      errorRateHistory: [0.5, 0.4, 0.6, 0.5, 0.5],
    },
  },
  {
    id: 'order-service',
    name: 'Order Service',
    type: 'service',
    host: 'localhost',
    port: 3003,
    protocol: 'http',
    position: { x: 650, y: 200 },
    color: '#22c55e',
    status: 'warning',
    metrics: {
      responseTime: 180,
      errorRate: 1.2,
      uptime: 98.5,
      responseTimeHistory: [150, 160, 175, 185, 180],
      errorRateHistory: [0.8, 1.0, 1.1, 1.2, 1.2],
    },
  },
  {
    id: 'postgres-db',
    name: 'PostgreSQL',
    type: 'database',
    host: 'localhost',
    port: 5432,
    protocol: 'postgres',
    position: { x: 250, y: 400 },
    color: '#8b5cf6',
    status: 'healthy',
    metrics: {
      responseTime: 5,
      errorRate: 0,
      uptime: 99.999,
      responseTimeHistory: [4, 5, 5, 6, 5],
      errorRateHistory: [0, 0, 0, 0, 0],
    },
  },
  {
    id: 'redis-cache',
    name: 'Redis Cache',
    type: 'cache',
    host: 'localhost',
    port: 6379,
    protocol: 'redis',
    position: { x: 550, y: 400 },
    color: '#dc382d',
    status: 'healthy',
    metrics: {
      responseTime: 1,
      errorRate: 0,
      uptime: 99.99,
      responseTimeHistory: [1, 1, 1, 2, 1],
      errorRateHistory: [0, 0, 0, 0, 0],
    },
  },
  {
    id: 'rabbitmq',
    name: 'RabbitMQ',
    type: 'queue',
    host: 'localhost',
    port: 5672,
    protocol: 'amqp',
    position: { x: 400, y: 550 },
    color: '#ff6600',
    status: 'healthy',
    metrics: {
      responseTime: 3,
      errorRate: 0,
      uptime: 99.95,
      responseTimeHistory: [3, 3, 4, 3, 3],
      errorRateHistory: [0, 0, 0, 0, 0],
    },
  },
];

export const DEMO_RELATIONS: DemoRelation[] = [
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

export const DEMO_GROUPS: DemoGroup[] = [
  { id: 'g1', name: 'API Layer', color: '#3b82f6', services: ['api-gateway'] },
  { id: 'g2', name: 'Business Services', color: '#22c55e', services: ['auth-service', 'user-service', 'order-service'] },
  { id: 'g3', name: 'Data Layer', color: '#8b5cf6', services: ['postgres-db', 'redis-cache', 'rabbitmq'] },
];

/**
 * Simulate metric updates for demo mode
 */
export function simulateMetrics(services: DemoService[]): DemoService[] {
  return services.map((service) => {
    // Small random variations
    const rtVariation = (Math.random() - 0.5) * 20;
    const newResponseTime = Math.max(1, service.metrics.responseTime + rtVariation);

    const erVariation = (Math.random() - 0.5) * 0.5;
    const newErrorRate = Math.max(0, Math.min(5, service.metrics.errorRate + erVariation));

    // Update history
    const rtHistory = [...service.metrics.responseTimeHistory.slice(1), newResponseTime];
    const erHistory = [...service.metrics.errorRateHistory.slice(1), newErrorRate];

    // Determine status
    let status = 'healthy';
    if (newResponseTime > 200 || newErrorRate > 2) {
      status = 'warning';
    }
    if (newResponseTime > 500 || newErrorRate > 5) {
      status = 'critical';
    }

    return {
      ...service,
      status,
      metrics: {
        ...service.metrics,
        responseTime: Math.round(newResponseTime * 10) / 10,
        errorRate: Math.round(newErrorRate * 100) / 100,
        responseTimeHistory: rtHistory,
        errorRateHistory: erHistory,
      },
    };
  });
}
