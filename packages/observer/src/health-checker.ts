// ============================================
// Health Checker - Pings services and measures health
// ============================================

import * as http from 'http';
import * as https from 'https';
import * as net from 'net';
import {
  ServiceNode,
  ServiceMetrics,
  ServiceStatus,
  ObserverConfig,
  DEFAULT_OBSERVER_CONFIG,
  DEFAULT_METRICS,
  getStatusFromMetrics,
} from '@system-visualizer/shared';

export interface HealthCheckResult {
  success: boolean;
  responseTime: number;
  statusCode?: number;
  error?: string;
}

export class HealthChecker {
  private config: ObserverConfig;

  constructor(config: Partial<ObserverConfig> = {}) {
    this.config = { ...DEFAULT_OBSERVER_CONFIG, ...config };
  }

  /**
   * Check service health via HTTP/HTTPS
   */
  async checkHttp(
    host: string,
    port: number,
    path: string = '/health',
    secure: boolean = false
  ): Promise<HealthCheckResult> {
    const startTime = Date.now();
    const protocol = secure ? https : http;
    const url = `${secure ? 'https' : 'http'}://${host}:${port}${path}`;

    return new Promise((resolve) => {
      const timeout = this.config.httpCheck.timeout;

      const req = protocol.get(url, { timeout }, (res) => {
        const responseTime = Date.now() - startTime;
        const success = this.config.httpCheck.expectedStatus.includes(res.statusCode || 0);

        // Consume response data to free up memory
        res.resume();

        resolve({
          success,
          responseTime,
          statusCode: res.statusCode,
        });
      });

      req.on('error', (error) => {
        resolve({
          success: false,
          responseTime: Date.now() - startTime,
          error: error.message,
        });
      });

      req.on('timeout', () => {
        req.destroy();
        resolve({
          success: false,
          responseTime: timeout,
          error: 'Timeout',
        });
      });
    });
  }

  /**
   * Check service health via TCP connection
   */
  async checkTcp(host: string, port: number): Promise<HealthCheckResult> {
    const startTime = Date.now();
    const timeout = this.config.tcpCheck.timeout;

    return new Promise((resolve) => {
      const socket = new net.Socket();

      socket.setTimeout(timeout);

      socket.on('connect', () => {
        const responseTime = Date.now() - startTime;
        socket.destroy();
        resolve({
          success: true,
          responseTime,
        });
      });

      socket.on('timeout', () => {
        socket.destroy();
        resolve({
          success: false,
          responseTime: timeout,
          error: 'Connection timeout',
        });
      });

      socket.on('error', (error) => {
        resolve({
          success: false,
          responseTime: Date.now() - startTime,
          error: error.message,
        });
      });

      socket.connect(port, host);
    });
  }

  /**
   * Check a service and return updated metrics
   */
  async checkService(service: ServiceNode): Promise<ServiceMetrics> {
    const metrics = { ...service.metrics };
    let result: HealthCheckResult;

    // Choose check method based on protocol
    switch (service.protocol) {
      case 'http':
        result = await this.checkHttp(
          service.host,
          service.port,
          this.config.httpCheck.healthEndpoint,
          false
        );
        break;
      case 'https':
        result = await this.checkHttp(
          service.host,
          service.port,
          this.config.httpCheck.healthEndpoint,
          true
        );
        break;
      default:
        result = await this.checkTcp(service.host, service.port);
    }

    // Update metrics
    metrics.responseTime = result.responseTime;

    // Update error rate (rolling average)
    const errorValue = result.success ? 0 : 100;
    metrics.errorRate = metrics.errorRate * 0.9 + errorValue * 0.1;

    // Update uptime
    if (result.success) {
      metrics.uptime = Math.min(100, metrics.uptime + 0.5);
    } else {
      metrics.uptime = Math.max(0, metrics.uptime - 5);
    }

    // Update history (keep last 60 points)
    metrics.responseTimeHistory = [
      ...metrics.responseTimeHistory.slice(-59),
      metrics.responseTime,
    ];
    metrics.errorRateHistory = [
      ...metrics.errorRateHistory.slice(-59),
      metrics.errorRate,
    ];

    return metrics;
  }

  /**
   * Check multiple services in parallel
   */
  async checkServices(services: ServiceNode[]): Promise<Map<string, ServiceMetrics>> {
    const results = new Map<string, ServiceMetrics>();

    const checks = services.map(async (service) => {
      try {
        const metrics = await this.checkService(service);
        results.set(service.id, metrics);
      } catch (error) {
        // On error, mark service as having issues
        const metrics: ServiceMetrics = {
          ...DEFAULT_METRICS,
          responseTime: this.config.httpCheck.timeout,
          errorRate: 100,
          uptime: 0,
          responseTimeHistory: service.metrics.responseTimeHistory,
          errorRateHistory: service.metrics.errorRateHistory,
        };
        results.set(service.id, metrics);
      }
    });

    await Promise.all(checks);
    return results;
  }

  /**
   * Determine service status from metrics
   */
  getStatus(metrics: ServiceMetrics): ServiceStatus {
    return getStatusFromMetrics(metrics);
  }
}
