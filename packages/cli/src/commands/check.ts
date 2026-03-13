/**
 * Check Command
 * Validate configuration and test service connections
 */

import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import YAML from 'yaml';
import { style, symbols } from '../ui/colors.js';
import { log, withSpinner, createSpinner } from '../ui/spinner.js';
import { formatError } from '../errors/handler.js';

export interface CheckOptions {
  config?: string;
  configOnly?: boolean;
  verbose?: boolean;
}

interface ServiceConfig {
  id: string;
  name: string;
  host: string;
  port: number;
  type?: string;
  healthCheck?: {
    path?: string;
    timeout?: number;
  };
}

interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  services: ServiceConfig[];
}

/**
 * Run the check command
 */
export async function checkCommand(options: CheckOptions): Promise<void> {
  console.log('');
  console.log(`  ${style.bold('🔍 Checking configuration...')}`);
  console.log('');

  // Find config file
  const configPath = findConfigFile(options.config);

  if (!configPath) {
    formatError('CONFIG_NOT_FOUND', { path: options.config || 'systemviz.yaml' });
    process.exit(1);
  }

  log.info(`Config: ${style.path(configPath)}`);
  console.log('');

  // Validate config syntax
  const validation = await withSpinner(
    'Validating config syntax...',
    async () => validateConfig(configPath),
    'Config syntax valid'
  );

  if (!validation.valid) {
    console.log('');
    log.error('Configuration has errors:');
    console.log('');
    for (const error of validation.errors) {
      console.log(`  ${symbols.error} ${style.error(error)}`);
    }
    process.exit(1);
  }

  // Show warnings
  if (validation.warnings.length > 0) {
    console.log('');
    for (const warning of validation.warnings) {
      console.log(`  ${symbols.warning} ${style.warning(warning)}`);
    }
  }

  // Show summary
  console.log('');
  console.log(style.dim('  Summary:'));
  console.log(`    Services: ${validation.services.length}`);

  if (options.configOnly) {
    console.log('');
    log.success('Configuration is valid!');
    return;
  }

  // Test connections
  console.log('');
  console.log(`  ${style.bold('Testing connections...')}`);
  console.log('');

  const results = await testConnections(validation.services, options.verbose);

  // Show results
  console.log('');
  const healthy = results.filter((r) => r.status === 'healthy').length;
  const warning = results.filter((r) => r.status === 'warning').length;
  const failed = results.filter((r) => r.status === 'failed').length;

  if (failed === 0) {
    log.success(`All ${healthy} services are reachable!`);
  } else {
    log.warning(`${healthy} healthy, ${warning} warnings, ${failed} failed`);
  }

  console.log('');

  // Exit with error if any failed
  if (failed > 0) {
    process.exit(1);
  }
}

/**
 * Find config file
 */
function findConfigFile(specified?: string): string | null {
  if (specified) {
    if (existsSync(specified)) {
      return resolve(specified);
    }
    return null;
  }

  const defaultPaths = [
    'systemviz.yaml',
    'systemviz.yml',
    'systemviz.json',
    '.systemviz.yaml',
    '.systemviz.yml',
    '.systemviz.json',
  ];

  for (const configPath of defaultPaths) {
    if (existsSync(configPath)) {
      return resolve(configPath);
    }
  }

  return null;
}

/**
 * Validate config file
 */
async function validateConfig(configPath: string): Promise<ValidationResult> {
  const errors: string[] = [];
  const warnings: string[] = [];
  let services: ServiceConfig[] = [];

  try {
    const content = readFileSync(configPath, 'utf-8');
    const ext = configPath.split('.').pop()?.toLowerCase();

    let config: any;

    if (ext === 'json') {
      config = JSON.parse(content);
    } else {
      config = YAML.parse(content);
    }

    // Check version
    if (!config.version) {
      warnings.push('No version specified, assuming 1.0');
    }

    // Check services
    if (!config.services) {
      errors.push('No services defined');
    } else if (!Array.isArray(config.services)) {
      errors.push('Services must be an array');
    } else {
      const ids = new Set<string>();

      for (let i = 0; i < config.services.length; i++) {
        const service = config.services[i];
        const prefix = `services[${i}]`;

        // Check required fields
        if (!service.id) {
          errors.push(`${prefix}: id is required`);
        } else if (ids.has(service.id)) {
          errors.push(`${prefix}: duplicate id '${service.id}'`);
        } else {
          ids.add(service.id);
        }

        if (!service.host) {
          errors.push(`${prefix}: host is required`);
        }

        if (typeof service.port !== 'number') {
          errors.push(`${prefix}: port must be a number`);
        } else if (service.port < 1 || service.port > 65535) {
          errors.push(`${prefix}: port must be between 1 and 65535`);
        }

        // Warnings
        if (!service.name) {
          warnings.push(`${prefix}: no name specified, using id`);
          service.name = service.id;
        }

        if (!service.type) {
          warnings.push(`${prefix}: no type specified, defaulting to 'service'`);
          service.type = 'service';
        }
      }

      services = config.services;
    }

    // Check relations
    if (config.relations && Array.isArray(config.relations)) {
      const serviceIds = new Set(services.map((s) => s.id));

      for (let i = 0; i < config.relations.length; i++) {
        const relation = config.relations[i];
        const prefix = `relations[${i}]`;

        if (!relation.from) {
          errors.push(`${prefix}: 'from' is required`);
        } else if (!serviceIds.has(relation.from)) {
          errors.push(`${prefix}: unknown service '${relation.from}'`);
        }

        if (!relation.to) {
          errors.push(`${prefix}: 'to' is required`);
        } else if (!serviceIds.has(relation.to)) {
          errors.push(`${prefix}: unknown service '${relation.to}'`);
        }
      }
    }

  } catch (error: any) {
    if (error.name === 'YAMLParseError' || error.name === 'YAMLSyntaxError') {
      errors.push(`YAML syntax error: ${error.message}`);
    } else if (error instanceof SyntaxError) {
      errors.push(`JSON syntax error: ${error.message}`);
    } else {
      errors.push(`Failed to parse config: ${error.message}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    services,
  };
}

interface ConnectionResult {
  service: ServiceConfig;
  status: 'healthy' | 'warning' | 'failed';
  responseTime?: number;
  error?: string;
}

/**
 * Test connections to services
 */
async function testConnections(
  services: ServiceConfig[],
  verbose?: boolean
): Promise<ConnectionResult[]> {
  const results: ConnectionResult[] = [];

  for (const service of services) {
    const spinner = createSpinner(`Testing ${service.name || service.id}...`);
    spinner.start();

    try {
      const result = await testService(service);
      results.push(result);

      if (result.status === 'healthy') {
        spinner.succeed(
          `${service.name || service.id} ${style.dim(`(${result.responseTime}ms)`)}`
        );
      } else if (result.status === 'warning') {
        spinner.warn(
          `${service.name || service.id} ${style.warning(`- ${result.error}`)}`
        );
      } else {
        spinner.fail(
          `${service.name || service.id} ${style.error(`- ${result.error}`)}`
        );
      }

      if (verbose && result.status !== 'healthy') {
        console.log(style.dim(`    Host: ${service.host}:${service.port}`));
        if (service.healthCheck?.path) {
          console.log(style.dim(`    Health: ${service.healthCheck.path}`));
        }
      }

    } catch (error: any) {
      spinner.fail(`${service.name || service.id} - Connection failed`);
      results.push({
        service,
        status: 'failed',
        error: error.message,
      });
    }
  }

  return results;
}

/**
 * Test a single service
 */
async function testService(service: ServiceConfig): Promise<ConnectionResult> {
  const timeout = service.healthCheck?.timeout || 5000;
  const start = Date.now();

  // For databases and non-HTTP services, just try TCP connection
  if (['database', 'cache', 'queue'].includes(service.type || '')) {
    try {
      await testTcpConnection(service.host, service.port, timeout);
      return {
        service,
        status: 'healthy',
        responseTime: Date.now() - start,
      };
    } catch (error: any) {
      return {
        service,
        status: 'failed',
        error: 'Connection refused',
      };
    }
  }

  // For HTTP services, test health endpoint
  const healthPath = service.healthCheck?.path || '/health';
  const url = `http://${service.host}:${service.port}${healthPath}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const responseTime = Date.now() - start;

    if (response.ok) {
      return {
        service,
        status: responseTime > 1000 ? 'warning' : 'healthy',
        responseTime,
        error: responseTime > 1000 ? 'Slow response' : undefined,
      };
    } else {
      return {
        service,
        status: 'warning',
        responseTime,
        error: `HTTP ${response.status}`,
      };
    }
  } catch (error: any) {
    if (error.name === 'AbortError') {
      return {
        service,
        status: 'failed',
        error: `Timeout after ${timeout}ms`,
      };
    }
    return {
      service,
      status: 'failed',
      error: error.code === 'ECONNREFUSED' ? 'Connection refused' : error.message,
    };
  }
}

/**
 * Test TCP connection
 */
function testTcpConnection(host: string, port: number, timeout: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const net = require('net');
    const socket = new net.Socket();

    socket.setTimeout(timeout);

    socket.on('connect', () => {
      socket.destroy();
      resolve();
    });

    socket.on('timeout', () => {
      socket.destroy();
      reject(new Error('Timeout'));
    });

    socket.on('error', (err: Error) => {
      socket.destroy();
      reject(err);
    });

    socket.connect(port, host);
  });
}
