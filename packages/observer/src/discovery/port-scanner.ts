// ============================================
// Port Scanner - Discover services by scanning ports
// ============================================

import * as net from 'net';
import {
  ServiceNode,
  ServiceType,
  ProtocolType,
  DEFAULT_METRICS,
  generateId,
} from '@system-visualizer/shared';

export interface PortScanResult {
  port: number;
  open: boolean;
  service?: string;
  responseTime?: number;
}

// Well-known ports and their services
const KNOWN_PORTS: Record<number, { name: string; type: ServiceType; protocol: ProtocolType }> = {
  80: { name: 'HTTP Server', type: 'proxy', protocol: 'http' },
  443: { name: 'HTTPS Server', type: 'proxy', protocol: 'https' },
  3000: { name: 'Node.js App', type: 'service', protocol: 'http' },
  3001: { name: 'Dev Server', type: 'service', protocol: 'http' },
  4000: { name: 'GraphQL Server', type: 'api', protocol: 'http' },
  5000: { name: 'Flask/Python App', type: 'service', protocol: 'http' },
  5432: { name: 'PostgreSQL', type: 'database', protocol: 'postgres' },
  3306: { name: 'MySQL', type: 'database', protocol: 'mysql' },
  27017: { name: 'MongoDB', type: 'database', protocol: 'mongodb' },
  6379: { name: 'Redis', type: 'cache', protocol: 'redis' },
  5672: { name: 'RabbitMQ', type: 'queue', protocol: 'amqp' },
  9092: { name: 'Kafka', type: 'queue', protocol: 'tcp' },
  8080: { name: 'Web Server', type: 'service', protocol: 'http' },
  8000: { name: 'Django/Python', type: 'service', protocol: 'http' },
  8443: { name: 'HTTPS Alt', type: 'service', protocol: 'https' },
  9000: { name: 'PHP-FPM/MinIO', type: 'service', protocol: 'http' },
  9090: { name: 'Prometheus', type: 'service', protocol: 'http' },
  9200: { name: 'Elasticsearch', type: 'database', protocol: 'http' },
  11211: { name: 'Memcached', type: 'cache', protocol: 'tcp' },
  50051: { name: 'gRPC Server', type: 'service', protocol: 'grpc' },
};

export class PortScanner {
  private timeout: number;

  constructor(timeout: number = 1000) {
    this.timeout = timeout;
  }

  /**
   * Scan a single port
   */
  async scanPort(host: string, port: number): Promise<PortScanResult> {
    const startTime = Date.now();

    return new Promise((resolve) => {
      const socket = new net.Socket();
      socket.setTimeout(this.timeout);

      socket.on('connect', () => {
        const responseTime = Date.now() - startTime;
        socket.destroy();

        const known = KNOWN_PORTS[port];
        resolve({
          port,
          open: true,
          service: known?.name || `Port ${port}`,
          responseTime,
        });
      });

      socket.on('timeout', () => {
        socket.destroy();
        resolve({ port, open: false });
      });

      socket.on('error', () => {
        resolve({ port, open: false });
      });

      socket.connect(port, host);
    });
  }

  /**
   * Scan multiple ports
   */
  async scanPorts(host: string, ports: number[]): Promise<PortScanResult[]> {
    const results = await Promise.all(
      ports.map((port) => this.scanPort(host, port))
    );
    return results.filter((r) => r.open);
  }

  /**
   * Discover services by scanning common ports
   */
  async discoverServices(
    host: string = 'localhost',
    ports?: number[]
  ): Promise<ServiceNode[]> {
    const portsToScan = ports || Object.keys(KNOWN_PORTS).map(Number);
    const openPorts = await this.scanPorts(host, portsToScan);

    return openPorts.map((result, index) => {
      const known = KNOWN_PORTS[result.port];

      return {
        id: generateId(),
        name: known?.name || `Service on ${result.port}`,
        type: known?.type || 'service',
        status: 'unknown',
        host,
        port: result.port,
        protocol: known?.protocol || 'tcp',
        metrics: {
          ...DEFAULT_METRICS,
          responseTime: result.responseTime || 0,
        },
        position: {
          x: 100 + (index % 4) * 250,
          y: 100 + Math.floor(index / 4) * 200,
        },
        description: `Discovered on port ${result.port}`,
        tags: ['discovered', 'port-scan'],
        lastCheck: Date.now(),
        lastSeen: Date.now(),
        discoveredAt: Date.now(),
      };
    });
  }

  /**
   * Quick scan of common web ports
   */
  async quickScan(host: string = 'localhost'): Promise<ServiceNode[]> {
    const commonPorts = [80, 443, 3000, 3001, 4000, 5000, 8000, 8080, 9000];
    return this.discoverServices(host, commonPorts);
  }
}
