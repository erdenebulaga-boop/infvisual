// ============================================
// Observer - Main orchestrator for health checking
// ============================================

import { EventEmitter } from 'events';
import {
  ServiceNode,
  ServiceRelation,
  ServiceMetrics,
  Alert,
  AlertRule,
  ObserverConfig,
  DEFAULT_OBSERVER_CONFIG,
  getStatusFromMetrics,
  generateId,
} from '@system-visualizer/shared';
import { HealthChecker } from './health-checker.js';
import { DockerDiscovery } from './discovery/docker.js';
import { PortScanner } from './discovery/port-scanner.js';

export interface ObserverEvents {
  'service:updated': (service: ServiceNode) => void;
  'service:added': (service: ServiceNode) => void;
  'service:removed': (serviceId: string) => void;
  'alert:new': (alert: Alert) => void;
  'alert:resolved': (alertId: string) => void;
  'metrics:updated': (metrics: Map<string, ServiceMetrics>) => void;
}

export class Observer extends EventEmitter {
  private config: ObserverConfig;
  private healthChecker: HealthChecker;
  private dockerDiscovery: DockerDiscovery;
  private portScanner: PortScanner;

  private services: Map<string, ServiceNode> = new Map();
  private relations: Map<string, ServiceRelation> = new Map();
  private alerts: Map<string, Alert> = new Map();
  private alertRules: AlertRule[] = [];

  private healthCheckInterval?: NodeJS.Timeout;
  private discoveryInterval?: NodeJS.Timeout;
  private running: boolean = false;

  constructor(config: Partial<ObserverConfig> = {}) {
    super();
    this.config = { ...DEFAULT_OBSERVER_CONFIG, ...config };
    this.healthChecker = new HealthChecker(this.config);
    this.dockerDiscovery = new DockerDiscovery();
    this.portScanner = new PortScanner(this.config.tcpCheck.timeout);
  }

  /**
   * Start the observer
   */
  async start(): Promise<void> {
    if (this.running) return;
    this.running = true;

    console.log('🔍 Observer starting...');

    // Initial discovery
    if (this.config.discovery.enabled) {
      await this.runDiscovery();
    }

    // Initial health check
    await this.runHealthChecks();

    // Start intervals
    this.healthCheckInterval = setInterval(
      () => this.runHealthChecks(),
      this.config.healthCheckInterval * 1000
    );

    if (this.config.discovery.enabled) {
      this.discoveryInterval = setInterval(
        () => this.runDiscovery(),
        this.config.discoveryInterval * 1000
      );
    }

    console.log(`✅ Observer running (health check every ${this.config.healthCheckInterval}s)`);
  }

  /**
   * Stop the observer
   */
  stop(): void {
    this.running = false;

    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = undefined;
    }

    if (this.discoveryInterval) {
      clearInterval(this.discoveryInterval);
      this.discoveryInterval = undefined;
    }

    console.log('🛑 Observer stopped');
  }

  /**
   * Run service discovery
   */
  async runDiscovery(): Promise<void> {
    const discovered: ServiceNode[] = [];

    // Docker discovery
    if (this.config.discovery.docker) {
      const dockerAvailable = await this.dockerDiscovery.isAvailable();
      if (dockerAvailable) {
        const dockerServices = await this.dockerDiscovery.discoverServices();
        discovered.push(...dockerServices);
      }
    }

    // Port scan discovery
    if (this.config.discovery.ports.length > 0) {
      const portServices = await this.portScanner.discoverServices(
        'localhost',
        this.config.discovery.ports
      );
      discovered.push(...portServices);
    }

    // Merge with existing services
    for (const service of discovered) {
      const existing = this.findServiceByHostPort(service.host, service.port);
      if (!existing) {
        this.addService(service);
      }
    }
  }

  /**
   * Run health checks on all services
   */
  async runHealthChecks(): Promise<void> {
    const services = Array.from(this.services.values());
    if (services.length === 0) return;

    const metricsMap = await this.healthChecker.checkServices(services);

    // Update services with new metrics
    for (const [serviceId, metrics] of metricsMap) {
      const service = this.services.get(serviceId);
      if (service) {
        const oldStatus = service.status;
        service.metrics = metrics;
        service.status = getStatusFromMetrics(metrics);
        service.lastCheck = Date.now();
        service.lastSeen = Date.now();

        // Check for alerts
        this.checkAlerts(service, oldStatus);

        this.emit('service:updated', service);
      }
    }

    this.emit('metrics:updated', metricsMap);
  }

  /**
   * Check if service triggers any alerts
   */
  private checkAlerts(service: ServiceNode, oldStatus: string): void {
    const now = Date.now();

    // Check response time alerts
    if (service.metrics.responseTime >= this.config.httpCheck.timeout) {
      this.createAlert(service, 'response_time', 'critical',
        `Service not responding (timeout: ${this.config.httpCheck.timeout}ms)`,
        service.metrics.responseTime, this.config.httpCheck.timeout);
    } else if (service.status === 'critical' && oldStatus !== 'critical') {
      this.createAlert(service, 'response_time', 'critical',
        `Response time critical: ${service.metrics.responseTime}ms`,
        service.metrics.responseTime, 500);
    } else if (service.status === 'warning' && oldStatus === 'healthy') {
      this.createAlert(service, 'response_time', 'warning',
        `Response time elevated: ${service.metrics.responseTime}ms`,
        service.metrics.responseTime, 200);
    }

    // Check error rate alerts
    if (service.metrics.errorRate >= 5) {
      this.createAlert(service, 'error_rate', 'critical',
        `Error rate critical: ${service.metrics.errorRate.toFixed(1)}%`,
        service.metrics.errorRate, 5);
    } else if (service.metrics.errorRate >= 1) {
      this.createAlert(service, 'error_rate', 'warning',
        `Error rate elevated: ${service.metrics.errorRate.toFixed(1)}%`,
        service.metrics.errorRate, 1);
    }

    // Check offline
    if (service.status === 'offline' && oldStatus !== 'offline') {
      this.createAlert(service, 'offline', 'critical',
        `Service is offline`,
        0, 0);
    }

    // Resolve alerts if service recovered
    if (service.status === 'healthy' && oldStatus !== 'healthy') {
      this.resolveServiceAlerts(service.id);
    }
  }

  /**
   * Create an alert
   */
  private createAlert(
    service: ServiceNode,
    type: Alert['type'],
    severity: Alert['severity'],
    message: string,
    value: number,
    threshold: number
  ): void {
    // Check if similar alert already exists
    const existingAlert = Array.from(this.alerts.values()).find(
      (a) => a.serviceId === service.id && a.type === type && !a.acknowledged
    );
    if (existingAlert) return;

    const alert: Alert = {
      id: generateId(),
      serviceId: service.id,
      serviceName: service.name,
      severity,
      type,
      message,
      value,
      threshold,
      timestamp: Date.now(),
    };

    this.alerts.set(alert.id, alert);
    this.emit('alert:new', alert);
  }

  /**
   * Resolve all alerts for a service
   */
  private resolveServiceAlerts(serviceId: string): void {
    for (const [alertId, alert] of this.alerts) {
      if (alert.serviceId === serviceId && !alert.acknowledged) {
        this.alerts.delete(alertId);
        this.emit('alert:resolved', alertId);
      }
    }
  }

  /**
   * Add a service
   */
  addService(service: ServiceNode): void {
    this.services.set(service.id, service);
    this.emit('service:added', service);
  }

  /**
   * Remove a service
   */
  removeService(serviceId: string): void {
    this.services.delete(serviceId);
    this.resolveServiceAlerts(serviceId);
    this.emit('service:removed', serviceId);
  }

  /**
   * Add a relation between services
   */
  addRelation(relation: ServiceRelation): void {
    this.relations.set(relation.id, relation);
  }

  /**
   * Set alert rules
   */
  setAlertRules(rules: AlertRule[]): void {
    this.alertRules = rules;
  }

  /**
   * Find service by host and port
   */
  private findServiceByHostPort(host: string, port: number): ServiceNode | undefined {
    return Array.from(this.services.values()).find(
      (s) => s.host === host && s.port === port
    );
  }

  /**
   * Get all services
   */
  getServices(): ServiceNode[] {
    return Array.from(this.services.values());
  }

  /**
   * Get all relations
   */
  getRelations(): ServiceRelation[] {
    return Array.from(this.relations.values());
  }

  /**
   * Get all alerts
   */
  getAlerts(): Alert[] {
    return Array.from(this.alerts.values());
  }

  /**
   * Get observer state
   */
  getState(): {
    services: ServiceNode[];
    relations: ServiceRelation[];
    alerts: Alert[];
  } {
    return {
      services: this.getServices(),
      relations: this.getRelations(),
      alerts: this.getAlerts(),
    };
  }

  /**
   * Acknowledge an alert
   */
  acknowledgeAlert(alertId: string, by: string): boolean {
    const alert = this.alerts.get(alertId);
    if (alert) {
      alert.acknowledged = true;
      alert.acknowledgedBy = by;
      alert.acknowledgedAt = Date.now();
      return true;
    }
    return false;
  }

  /**
   * Load services from config
   */
  loadServices(services: ServiceNode[]): void {
    for (const service of services) {
      this.services.set(service.id, service);
    }
  }

  /**
   * Load relations from config
   */
  loadRelations(relations: ServiceRelation[]): void {
    for (const relation of relations) {
      this.relations.set(relation.id, relation);
    }
  }
}
