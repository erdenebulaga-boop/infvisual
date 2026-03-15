// ============================================
// VOPRA Seed Data - Pre-built infrastructure templates
// ============================================

import {
  ServiceNode,
  ServiceRelation,
  ServiceGroup,
  DEFAULT_METRICS,
} from './index.js';

export interface SeedData {
  name: string;
  description: string;
  services: ServiceNode[];
  relations: ServiceRelation[];
  groups: ServiceGroup[];
}

const now = Date.now();

function mkService(
  id: string,
  name: string,
  type: ServiceNode['type'],
  host: string,
  port: number,
  protocol: ServiceNode['protocol'],
  position: { x: number; y: number },
  color: string,
  extra: Partial<ServiceNode> = {}
): ServiceNode {
  return {
    id,
    name,
    type,
    status: 'unknown',
    host,
    port,
    protocol,
    metrics: { ...DEFAULT_METRICS },
    position,
    color,
    lastCheck: now,
    lastSeen: now,
    discoveredAt: now,
    ...extra,
  };
}

function mkRelation(
  id: string,
  from: string,
  to: string,
  type: ServiceRelation['type'],
  rpm = 0,
  latency = 0,
  errorRate = 0
): ServiceRelation {
  return { id, from, to, type, requestsPerMinute: rpm, avgLatency: latency, errorRate };
}

// ============================================
// 1. E-Commerce Platform
// ============================================
export const SEED_ECOMMERCE: SeedData = {
  name: 'E-Commerce Platform',
  description: 'Microservices architecture for online shopping',
  services: [
    mkService('api-gateway', 'API Gateway', 'gateway', 'localhost', 8080, 'http', { x: 400, y: 50 }, '#f38020', { description: '3 domains', tags: ['cloudflare', 'cdn', 'waf'] }),
    mkService('auth-svc', 'Auth Service', 'service', 'localhost', 3001, 'http', { x: 100, y: 200 }, '#22c55e'),
    mkService('user-svc', 'User Service', 'service', 'localhost', 3002, 'http', { x: 350, y: 200 }, '#22c55e'),
    mkService('product-svc', 'Product Service', 'service', 'localhost', 3003, 'http', { x: 600, y: 200 }, '#22c55e'),
    mkService('order-svc', 'Order Service', 'service', 'localhost', 3004, 'http', { x: 200, y: 380 }, '#22c55e'),
    mkService('payment-svc', 'Payment Service', 'service', 'localhost', 3005, 'http', { x: 500, y: 380 }, '#f59e0b'),
    mkService('notification-svc', 'Notification Service', 'worker', 'localhost', 3006, 'http', { x: 750, y: 380 }, '#ec4899'),
    mkService('postgres', 'PostgreSQL', 'database', 'localhost', 5432, 'postgres', { x: 150, y: 560 }, '#336791'),
    mkService('redis', 'Redis Cache', 'cache', 'localhost', 6379, 'redis', { x: 400, y: 560 }, '#dc382d'),
    mkService('rabbitmq', 'RabbitMQ', 'queue', 'localhost', 5672, 'amqp', { x: 650, y: 560 }, '#ff6600'),
    mkService('elasticsearch', 'Elasticsearch', 'database', 'localhost', 9200, 'http', { x: 850, y: 200 }, '#f0bf2a'),
    mkService('minio', 'MinIO Storage', 'storage', 'localhost', 9000, 'http', { x: 850, y: 560 }, '#c72e49'),
  ],
  relations: [
    mkRelation('r1', 'api-gateway', 'auth-svc', 'http', 300, 15, 0.1),
    mkRelation('r2', 'api-gateway', 'user-svc', 'http', 200, 25, 0.2),
    mkRelation('r3', 'api-gateway', 'product-svc', 'http', 500, 20, 0.1),
    mkRelation('r4', 'api-gateway', 'order-svc', 'http', 150, 45, 0.3),
    mkRelation('r5', 'auth-svc', 'postgres', 'database', 300, 5, 0),
    mkRelation('r6', 'auth-svc', 'redis', 'cache', 600, 1, 0),
    mkRelation('r7', 'user-svc', 'postgres', 'database', 250, 8, 0),
    mkRelation('r8', 'product-svc', 'postgres', 'database', 400, 6, 0),
    mkRelation('r9', 'product-svc', 'elasticsearch', 'http', 300, 12, 0.1),
    mkRelation('r10', 'product-svc', 'redis', 'cache', 800, 1, 0),
    mkRelation('r11', 'product-svc', 'minio', 'http', 50, 30, 0),
    mkRelation('r12', 'order-svc', 'postgres', 'database', 200, 10, 0),
    mkRelation('r13', 'order-svc', 'payment-svc', 'http', 150, 120, 0.5),
    mkRelation('r14', 'order-svc', 'rabbitmq', 'queue', 150, 3, 0),
    mkRelation('r15', 'payment-svc', 'postgres', 'database', 150, 8, 0),
    mkRelation('r16', 'notification-svc', 'rabbitmq', 'queue', 200, 2, 0),
    mkRelation('r17', 'notification-svc', 'redis', 'cache', 100, 1, 0),
  ],
  groups: [
    { id: 'g1', name: 'Gateway', color: '#3b82f6', services: ['api-gateway'] },
    { id: 'g2', name: 'Business Services', color: '#22c55e', services: ['auth-svc', 'user-svc', 'product-svc', 'order-svc', 'payment-svc'] },
    { id: 'g3', name: 'Workers', color: '#ec4899', services: ['notification-svc'] },
    { id: 'g4', name: 'Data Layer', color: '#8b5cf6', services: ['postgres', 'redis', 'rabbitmq', 'elasticsearch', 'minio'] },
  ],
};

// ============================================
// 2. SaaS Platform
// ============================================
export const SEED_SAAS: SeedData = {
  name: 'SaaS Platform',
  description: 'Multi-tenant SaaS with analytics and billing',
  services: [
    mkService('nginx-lb', 'Nginx LB', 'loadbalancer', 'localhost', 80, 'http', { x: 400, y: 30 }, '#009639'),
    mkService('web-app', 'Web App', 'frontend', 'localhost', 3000, 'http', { x: 150, y: 170 }, '#61dafb'),
    mkService('api', 'API Server', 'api', 'localhost', 4000, 'http', { x: 400, y: 170 }, '#3b82f6'),
    mkService('ws-server', 'WebSocket Server', 'service', 'localhost', 4001, 'ws', { x: 650, y: 170 }, '#06b6d4'),
    mkService('auth', 'Auth (OAuth2)', 'service', 'localhost', 4002, 'http', { x: 100, y: 340 }, '#22c55e'),
    mkService('tenant-svc', 'Tenant Service', 'service', 'localhost', 4003, 'http', { x: 300, y: 340 }, '#22c55e'),
    mkService('analytics-svc', 'Analytics Engine', 'service', 'localhost', 4004, 'http', { x: 500, y: 340 }, '#f59e0b'),
    mkService('billing-svc', 'Billing Service', 'service', 'localhost', 4005, 'http', { x: 700, y: 340 }, '#f59e0b'),
    mkService('stripe-api', 'Stripe API', 'external', 'api.stripe.com', 443, 'https', { x: 850, y: 340 }, '#635bff'),
    mkService('pg-primary', 'PostgreSQL Primary', 'database', 'localhost', 5432, 'postgres', { x: 200, y: 510 }, '#336791'),
    mkService('pg-replica', 'PostgreSQL Replica', 'database', 'localhost', 5433, 'postgres', { x: 400, y: 510 }, '#336791'),
    mkService('redis-cluster', 'Redis Cluster', 'cache', 'localhost', 6379, 'redis', { x: 600, y: 510 }, '#dc382d'),
    mkService('clickhouse', 'ClickHouse', 'database', 'localhost', 8123, 'http', { x: 800, y: 510 }, '#ffcc00'),
    mkService('kafka', 'Kafka', 'queue', 'localhost', 9092, 'tcp', { x: 500, y: 660 }, '#231f20'),
  ],
  relations: [
    mkRelation('r1', 'nginx-lb', 'web-app', 'http', 1000, 5, 0),
    mkRelation('r2', 'nginx-lb', 'api', 'http', 2000, 8, 0.1),
    mkRelation('r3', 'nginx-lb', 'ws-server', 'websocket', 500, 3, 0),
    mkRelation('r4', 'api', 'auth', 'http', 800, 12, 0.1),
    mkRelation('r5', 'api', 'tenant-svc', 'http', 600, 15, 0.1),
    mkRelation('r6', 'api', 'analytics-svc', 'http', 300, 25, 0.2),
    mkRelation('r7', 'api', 'billing-svc', 'http', 100, 50, 0.3),
    mkRelation('r8', 'billing-svc', 'stripe-api', 'http', 100, 200, 0.5),
    mkRelation('r9', 'auth', 'pg-primary', 'database', 400, 5, 0),
    mkRelation('r10', 'auth', 'redis-cluster', 'cache', 800, 1, 0),
    mkRelation('r11', 'tenant-svc', 'pg-primary', 'database', 500, 6, 0),
    mkRelation('r12', 'tenant-svc', 'pg-replica', 'database', 300, 4, 0),
    mkRelation('r13', 'analytics-svc', 'clickhouse', 'database', 200, 15, 0),
    mkRelation('r14', 'analytics-svc', 'kafka', 'queue', 500, 3, 0),
    mkRelation('r15', 'billing-svc', 'pg-primary', 'database', 100, 8, 0),
    mkRelation('r16', 'ws-server', 'redis-cluster', 'cache', 1000, 1, 0),
    mkRelation('r17', 'ws-server', 'kafka', 'queue', 500, 2, 0),
  ],
  groups: [
    { id: 'g1', name: 'Edge', color: '#009639', services: ['nginx-lb'] },
    { id: 'g2', name: 'Frontend', color: '#61dafb', services: ['web-app'] },
    { id: 'g3', name: 'API Layer', color: '#3b82f6', services: ['api', 'ws-server'] },
    { id: 'g4', name: 'Core Services', color: '#22c55e', services: ['auth', 'tenant-svc', 'analytics-svc', 'billing-svc'] },
    { id: 'g5', name: 'External', color: '#635bff', services: ['stripe-api'] },
    { id: 'g6', name: 'Data Layer', color: '#8b5cf6', services: ['pg-primary', 'pg-replica', 'redis-cluster', 'clickhouse', 'kafka'] },
  ],
};

// ============================================
// 3. CI/CD Pipeline
// ============================================
export const SEED_CICD: SeedData = {
  name: 'CI/CD Pipeline',
  description: 'GitOps deployment pipeline with ArgoCD',
  services: [
    mkService('github', 'GitHub', 'external', 'github.com', 443, 'https', { x: 400, y: 30 }, '#24292e'),
    mkService('argocd', 'ArgoCD', 'service', 'argocd.internal', 8080, 'http', { x: 400, y: 180 }, '#ef7b4d'),
    mkService('registry', 'Container Registry', 'storage', 'gcr.io', 443, 'https', { x: 150, y: 180 }, '#4285f4'),
    mkService('sonarqube', 'SonarQube', 'service', 'sonar.internal', 9000, 'http', { x: 650, y: 180 }, '#4e9bcd'),
    mkService('k8s-api', 'K8s API Server', 'api', 'k8s.internal', 6443, 'https', { x: 400, y: 340 }, '#326ce5'),
    mkService('prometheus', 'Prometheus', 'service', 'prometheus.internal', 9090, 'http', { x: 150, y: 340 }, '#e6522c'),
    mkService('grafana', 'Grafana', 'frontend', 'grafana.internal', 3000, 'http', { x: 150, y: 500 }, '#f46800'),
    mkService('vault', 'HashiCorp Vault', 'service', 'vault.internal', 8200, 'http', { x: 650, y: 340 }, '#000000'),
    mkService('app-staging', 'App (Staging)', 'service', 'staging.internal', 8080, 'http', { x: 300, y: 500 }, '#f59e0b'),
    mkService('app-prod', 'App (Production)', 'service', 'app.internal', 8080, 'http', { x: 500, y: 500 }, '#22c55e'),
    mkService('pg-staging', 'PostgreSQL (Staging)', 'database', 'pg-staging.internal', 5432, 'postgres', { x: 300, y: 660 }, '#336791'),
    mkService('pg-prod', 'PostgreSQL (Production)', 'database', 'pg-prod.internal', 5432, 'postgres', { x: 500, y: 660 }, '#336791'),
    mkService('redis-prod', 'Redis (Production)', 'cache', 'redis-prod.internal', 6379, 'redis', { x: 700, y: 660 }, '#dc382d'),
  ],
  relations: [
    mkRelation('r1', 'github', 'argocd', 'http', 10, 500, 0),
    mkRelation('r2', 'github', 'registry', 'http', 10, 2000, 0),
    mkRelation('r3', 'github', 'sonarqube', 'http', 10, 800, 0),
    mkRelation('r4', 'argocd', 'k8s-api', 'http', 30, 50, 0),
    mkRelation('r5', 'argocd', 'registry', 'http', 20, 100, 0),
    mkRelation('r6', 'k8s-api', 'app-staging', 'http', 100, 10, 0),
    mkRelation('r7', 'k8s-api', 'app-prod', 'http', 100, 10, 0),
    mkRelation('r8', 'k8s-api', 'vault', 'http', 50, 20, 0),
    mkRelation('r9', 'prometheus', 'k8s-api', 'http', 60, 15, 0),
    mkRelation('r10', 'prometheus', 'app-prod', 'http', 30, 10, 0),
    mkRelation('r11', 'prometheus', 'app-staging', 'http', 30, 10, 0),
    mkRelation('r12', 'grafana', 'prometheus', 'http', 20, 30, 0),
    mkRelation('r13', 'app-staging', 'pg-staging', 'database', 200, 8, 0),
    mkRelation('r14', 'app-prod', 'pg-prod', 'database', 500, 6, 0),
    mkRelation('r15', 'app-prod', 'redis-prod', 'cache', 800, 1, 0),
    mkRelation('r16', 'app-staging', 'vault', 'http', 10, 25, 0),
    mkRelation('r17', 'app-prod', 'vault', 'http', 10, 25, 0),
  ],
  groups: [
    { id: 'g1', name: 'Source', color: '#24292e', services: ['github'] },
    { id: 'g2', name: 'CI/CD', color: '#ef7b4d', services: ['argocd', 'registry', 'sonarqube'] },
    { id: 'g3', name: 'Orchestration', color: '#326ce5', services: ['k8s-api', 'vault'] },
    { id: 'g4', name: 'Observability', color: '#e6522c', services: ['prometheus', 'grafana'] },
    { id: 'g5', name: 'Staging', color: '#f59e0b', services: ['app-staging', 'pg-staging'] },
    { id: 'g6', name: 'Production', color: '#22c55e', services: ['app-prod', 'pg-prod', 'redis-prod'] },
  ],
};

// ============================================
// 4. Data Pipeline
// ============================================
export const SEED_DATA_PIPELINE: SeedData = {
  name: 'Data Pipeline',
  description: 'ETL/streaming data pipeline with analytics',
  services: [
    mkService('ingestion-api', 'Ingestion API', 'api', 'localhost', 8080, 'http', { x: 100, y: 50 }, '#3b82f6'),
    mkService('webhook-receiver', 'Webhook Receiver', 'api', 'localhost', 8081, 'http', { x: 350, y: 50 }, '#3b82f6'),
    mkService('kafka-cluster', 'Kafka Cluster', 'queue', 'localhost', 9092, 'tcp', { x: 225, y: 200 }, '#231f20'),
    mkService('spark-streaming', 'Spark Streaming', 'worker', 'localhost', 7077, 'tcp', { x: 500, y: 200 }, '#e25a1c'),
    mkService('flink-processor', 'Flink Processor', 'worker', 'localhost', 8082, 'http', { x: 100, y: 370 }, '#e6526f'),
    mkService('transform-worker', 'Transform Worker', 'worker', 'localhost', 8083, 'http', { x: 350, y: 370 }, '#22c55e'),
    mkService('clickhouse-db', 'ClickHouse', 'database', 'localhost', 8123, 'http', { x: 550, y: 370 }, '#ffcc00'),
    mkService('postgres-dw', 'PostgreSQL DW', 'database', 'localhost', 5432, 'postgres', { x: 100, y: 540 }, '#336791'),
    mkService('redis-state', 'Redis (State Store)', 'cache', 'localhost', 6379, 'redis', { x: 350, y: 540 }, '#dc382d'),
    mkService('s3-datalake', 'S3 Data Lake', 'storage', 'localhost', 9000, 'http', { x: 550, y: 540 }, '#569a31'),
    mkService('superset', 'Apache Superset', 'frontend', 'localhost', 8088, 'http', { x: 700, y: 200 }, '#20a6c9'),
    mkService('airflow', 'Apache Airflow', 'service', 'localhost', 8085, 'http', { x: 700, y: 370 }, '#017cee'),
  ],
  relations: [
    mkRelation('r1', 'ingestion-api', 'kafka-cluster', 'queue', 5000, 3, 0),
    mkRelation('r2', 'webhook-receiver', 'kafka-cluster', 'queue', 1000, 5, 0),
    mkRelation('r3', 'kafka-cluster', 'spark-streaming', 'queue', 3000, 10, 0),
    mkRelation('r4', 'kafka-cluster', 'flink-processor', 'queue', 2000, 8, 0),
    mkRelation('r5', 'spark-streaming', 'clickhouse-db', 'database', 500, 15, 0),
    mkRelation('r6', 'spark-streaming', 's3-datalake', 'http', 200, 50, 0),
    mkRelation('r7', 'flink-processor', 'redis-state', 'cache', 5000, 1, 0),
    mkRelation('r8', 'flink-processor', 'postgres-dw', 'database', 300, 10, 0),
    mkRelation('r9', 'transform-worker', 'kafka-cluster', 'queue', 1000, 3, 0),
    mkRelation('r10', 'transform-worker', 'clickhouse-db', 'database', 200, 12, 0),
    mkRelation('r11', 'superset', 'clickhouse-db', 'database', 50, 30, 0),
    mkRelation('r12', 'superset', 'postgres-dw', 'database', 30, 25, 0),
    mkRelation('r13', 'airflow', 'transform-worker', 'http', 100, 20, 0),
    mkRelation('r14', 'airflow', 'spark-streaming', 'http', 50, 30, 0),
    mkRelation('r15', 'airflow', 's3-datalake', 'http', 30, 40, 0),
  ],
  groups: [
    { id: 'g1', name: 'Ingestion', color: '#3b82f6', services: ['ingestion-api', 'webhook-receiver'] },
    { id: 'g2', name: 'Streaming', color: '#231f20', services: ['kafka-cluster'] },
    { id: 'g3', name: 'Processing', color: '#e25a1c', services: ['spark-streaming', 'flink-processor', 'transform-worker'] },
    { id: 'g4', name: 'Storage', color: '#8b5cf6', services: ['clickhouse-db', 'postgres-dw', 'redis-state', 's3-datalake'] },
    { id: 'g5', name: 'Analytics', color: '#20a6c9', services: ['superset', 'airflow'] },
  ],
};

// ============================================
// 5. Kubernetes Cluster
// ============================================
export const SEED_KUBERNETES: SeedData = {
  name: 'Kubernetes Cluster',
  description: 'GKE cluster with service mesh and observability',
  services: [
    mkService('ingress', 'Ingress Controller', 'loadbalancer', 'ingress.internal', 443, 'https', { x: 400, y: 30 }, '#326ce5'),
    mkService('istio-gw', 'Istio Gateway', 'gateway', 'istio.internal', 15021, 'http', { x: 400, y: 170 }, '#466bb0'),
    mkService('frontend', 'Frontend (React)', 'frontend', 'frontend.default', 3000, 'http', { x: 150, y: 310 }, '#61dafb'),
    mkService('bff', 'BFF Service', 'api', 'bff.default', 4000, 'http', { x: 400, y: 310 }, '#3b82f6'),
    mkService('grpc-svc', 'gRPC Service', 'service', 'grpc.default', 50051, 'grpc', { x: 650, y: 310 }, '#8b5cf6'),
    mkService('user-api', 'User API', 'service', 'user.default', 8080, 'http', { x: 200, y: 460 }, '#22c55e'),
    mkService('billing-api', 'Billing API', 'service', 'billing.default', 8080, 'http', { x: 450, y: 460 }, '#22c55e'),
    mkService('worker-pool', 'Worker Pool', 'worker', 'worker.default', 8080, 'http', { x: 700, y: 460 }, '#f59e0b'),
    mkService('cloudsql', 'Cloud SQL', 'database', 'cloudsql.internal', 5432, 'postgres', { x: 200, y: 620 }, '#4285f4'),
    mkService('memorystore', 'Memorystore Redis', 'cache', 'redis.internal', 6379, 'redis', { x: 450, y: 620 }, '#dc382d'),
    mkService('pubsub', 'Cloud Pub/Sub', 'queue', 'pubsub.googleapis.com', 443, 'https', { x: 700, y: 620 }, '#4285f4'),
    mkService('prom', 'Prometheus', 'service', 'prometheus.monitoring', 9090, 'http', { x: 850, y: 170 }, '#e6522c'),
    mkService('jaeger', 'Jaeger Tracing', 'service', 'jaeger.monitoring', 16686, 'http', { x: 850, y: 310 }, '#60d0e4'),
  ],
  relations: [
    mkRelation('r1', 'ingress', 'istio-gw', 'http', 5000, 3, 0),
    mkRelation('r2', 'istio-gw', 'frontend', 'http', 2000, 5, 0),
    mkRelation('r3', 'istio-gw', 'bff', 'http', 3000, 8, 0.1),
    mkRelation('r4', 'bff', 'user-api', 'http', 1000, 15, 0.1),
    mkRelation('r5', 'bff', 'billing-api', 'http', 500, 20, 0.2),
    mkRelation('r6', 'bff', 'grpc-svc', 'grpc', 2000, 5, 0),
    mkRelation('r7', 'grpc-svc', 'memorystore', 'cache', 5000, 1, 0),
    mkRelation('r8', 'user-api', 'cloudsql', 'database', 800, 6, 0),
    mkRelation('r9', 'user-api', 'memorystore', 'cache', 1500, 1, 0),
    mkRelation('r10', 'billing-api', 'cloudsql', 'database', 400, 8, 0),
    mkRelation('r11', 'billing-api', 'pubsub', 'queue', 200, 10, 0),
    mkRelation('r12', 'worker-pool', 'pubsub', 'queue', 500, 5, 0),
    mkRelation('r13', 'worker-pool', 'cloudsql', 'database', 300, 10, 0),
    mkRelation('r14', 'prom', 'istio-gw', 'http', 60, 10, 0),
    mkRelation('r15', 'prom', 'bff', 'http', 30, 8, 0),
    mkRelation('r16', 'prom', 'user-api', 'http', 30, 8, 0),
    mkRelation('r17', 'jaeger', 'istio-gw', 'http', 5000, 2, 0),
  ],
  groups: [
    { id: 'g1', name: 'Edge', color: '#326ce5', services: ['ingress', 'istio-gw'] },
    { id: 'g2', name: 'Frontend', color: '#61dafb', services: ['frontend'] },
    { id: 'g3', name: 'API Layer', color: '#3b82f6', services: ['bff', 'grpc-svc'] },
    { id: 'g4', name: 'Services', color: '#22c55e', services: ['user-api', 'billing-api', 'worker-pool'] },
    { id: 'g5', name: 'GCP Managed', color: '#4285f4', services: ['cloudsql', 'memorystore', 'pubsub'] },
    { id: 'g6', name: 'Observability', color: '#e6522c', services: ['prom', 'jaeger'] },
  ],
};

// ============================================
// Registry of all seeds
// ============================================
export const SEEDS: Record<string, SeedData> = {
  ecommerce: SEED_ECOMMERCE,
  saas: SEED_SAAS,
  cicd: SEED_CICD,
  'data-pipeline': SEED_DATA_PIPELINE,
  kubernetes: SEED_KUBERNETES,
};

export const SEED_NAMES = Object.keys(SEEDS);
