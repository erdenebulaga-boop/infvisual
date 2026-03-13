// ============================================
// Docker Discovery - Find services via Docker API
// ============================================

import Dockerode from 'dockerode';
import {
  ServiceNode,
  ServiceType,
  ProtocolType,
  DEFAULT_METRICS,
  generateId,
} from '@system-visualizer/shared';

export interface DockerContainer {
  id: string;
  name: string;
  image: string;
  ports: Array<{
    privatePort: number;
    publicPort?: number;
    type: string;
  }>;
  state: string;
  labels: Record<string, string>;
}

export class DockerDiscovery {
  private docker: Dockerode;
  private enabled: boolean = true;

  constructor() {
    try {
      this.docker = new Dockerode({ socketPath: '/var/run/docker.sock' });
    } catch (error) {
      console.warn('Docker not available:', error);
      this.enabled = false;
      this.docker = null as any;
    }
  }

  /**
   * Check if Docker is available
   */
  async isAvailable(): Promise<boolean> {
    if (!this.enabled) return false;

    try {
      await this.docker.ping();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Discover running containers
   */
  async discoverContainers(): Promise<DockerContainer[]> {
    if (!this.enabled) return [];

    try {
      const containers = await this.docker.listContainers({ all: false });

      return containers.map((container) => ({
        id: container.Id.slice(0, 12),
        name: container.Names[0]?.replace(/^\//, '') || container.Id.slice(0, 12),
        image: container.Image,
        ports: container.Ports.map((p) => ({
          privatePort: p.PrivatePort,
          publicPort: p.PublicPort,
          type: p.Type,
        })),
        state: container.State,
        labels: container.Labels || {},
      }));
    } catch (error) {
      console.error('Docker discovery error:', error);
      return [];
    }
  }

  /**
   * Convert Docker container to ServiceNode
   */
  containerToService(container: DockerContainer, index: number): ServiceNode | null {
    // Skip containers without exposed ports
    const exposedPort = container.ports.find((p) => p.publicPort);
    if (!exposedPort) return null;

    // Determine service type from image name or labels
    const type = this.inferServiceType(container);
    const protocol = this.inferProtocol(container, exposedPort.privatePort);

    return {
      id: generateId(),
      name: this.formatServiceName(container.name),
      type,
      status: 'unknown',
      host: 'localhost',
      port: exposedPort.publicPort!,
      protocol,
      metrics: { ...DEFAULT_METRICS },
      position: {
        x: 100 + (index % 4) * 250,
        y: 100 + Math.floor(index / 4) * 200,
      },
      description: `Docker: ${container.image}`,
      tags: ['docker', container.state],
      lastCheck: 0,
      lastSeen: Date.now(),
      discoveredAt: Date.now(),
    };
  }

  /**
   * Discover services from Docker
   */
  async discoverServices(): Promise<ServiceNode[]> {
    const containers = await this.discoverContainers();
    const services: ServiceNode[] = [];

    containers.forEach((container, index) => {
      const service = this.containerToService(container, index);
      if (service) {
        services.push(service);
      }
    });

    return services;
  }

  /**
   * Infer service type from container
   */
  private inferServiceType(container: DockerContainer): ServiceType {
    const image = container.image.toLowerCase();
    const name = container.name.toLowerCase();

    // Database
    if (image.includes('postgres') || image.includes('mysql') ||
        image.includes('mariadb') || image.includes('mongo') ||
        image.includes('cockroach')) {
      return 'database';
    }

    // Cache
    if (image.includes('redis') || image.includes('memcached') ||
        image.includes('dragonfly')) {
      return 'cache';
    }

    // Queue
    if (image.includes('rabbitmq') || image.includes('kafka') ||
        image.includes('nats') || image.includes('pulsar')) {
      return 'queue';
    }

    // Proxy
    if (image.includes('nginx') || image.includes('haproxy') ||
        image.includes('traefik') || image.includes('envoy')) {
      return 'proxy';
    }

    // Storage
    if (image.includes('minio') || image.includes('s3')) {
      return 'storage';
    }

    // Frontend
    if (name.includes('frontend') || name.includes('web') ||
        name.includes('client') || name.includes('ui')) {
      return 'frontend';
    }

    // API
    if (name.includes('api') || name.includes('gateway')) {
      return 'api';
    }

    // Worker
    if (name.includes('worker') || name.includes('job') ||
        name.includes('queue') || name.includes('consumer')) {
      return 'worker';
    }

    return 'service';
  }

  /**
   * Infer protocol from container and port
   */
  private inferProtocol(container: DockerContainer, port: number): ProtocolType {
    const image = container.image.toLowerCase();

    // Known database ports
    if (port === 5432) return 'postgres';
    if (port === 3306) return 'mysql';
    if (port === 27017) return 'mongodb';
    if (port === 6379) return 'redis';

    // Known protocols
    if (port === 443) return 'https';
    if (port === 5672) return 'amqp';

    // gRPC common port
    if (port === 50051) return 'grpc';

    // Default to HTTP for web services
    if (image.includes('nginx') || image.includes('node') ||
        image.includes('python') || image.includes('go')) {
      return 'http';
    }

    return 'tcp';
  }

  /**
   * Format container name to display name
   */
  private formatServiceName(name: string): string {
    return name
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .trim();
  }
}
