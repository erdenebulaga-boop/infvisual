// ============================================
// Configuration File Loader
// ============================================

import * as fs from 'fs';
import * as path from 'path';
import {
  SystemConfig,
  validateConfig,
  ValidationError,
  configToServices,
  configToRelations,
  configToGroups,
  configToAlertRules,
  EXAMPLE_CONFIG,
} from './config.js';
import { ServiceNode, ServiceRelation, ServiceGroup, AlertRule } from './index.js';

export interface LoadedConfig {
  raw: SystemConfig;
  services: ServiceNode[];
  relations: ServiceRelation[];
  groups: ServiceGroup[];
  alertRules: AlertRule[];
}

export interface LoadResult {
  success: boolean;
  config?: LoadedConfig;
  errors?: ValidationError[];
  filePath?: string;
}

/**
 * Load configuration from a file
 */
export async function loadConfigFile(filePath: string): Promise<LoadResult> {
  try {
    const absolutePath = path.resolve(filePath);

    // Check file exists
    if (!fs.existsSync(absolutePath)) {
      return {
        success: false,
        errors: [{ path: 'file', message: `File not found: ${absolutePath}` }],
      };
    }

    // Read file
    const content = fs.readFileSync(absolutePath, 'utf-8');
    const ext = path.extname(filePath).toLowerCase();

    // Parse based on extension
    let config: SystemConfig;
    if (ext === '.yaml' || ext === '.yml') {
      // Simple YAML parser (handles basic cases)
      config = parseSimpleYaml(content);
    } else if (ext === '.json') {
      config = JSON.parse(content);
    } else {
      return {
        success: false,
        errors: [{ path: 'file', message: `Unsupported file format: ${ext}. Use .json, .yaml, or .yml` }],
      };
    }

    // Validate
    const errors = validateConfig(config);
    if (errors.length > 0) {
      return { success: false, errors, filePath: absolutePath };
    }

    // Transform to internal types
    return {
      success: true,
      config: {
        raw: config,
        services: configToServices(config),
        relations: configToRelations(config),
        groups: configToGroups(config),
        alertRules: configToAlertRules(config),
      },
      filePath: absolutePath,
    };
  } catch (error: any) {
    return {
      success: false,
      errors: [{ path: 'file', message: `Failed to load config: ${error.message}` }],
    };
  }
}

/**
 * Load configuration from JSON string
 */
export function loadConfigFromJson(jsonString: string): LoadResult {
  try {
    const config = JSON.parse(jsonString);

    const errors = validateConfig(config);
    if (errors.length > 0) {
      return { success: false, errors };
    }

    return {
      success: true,
      config: {
        raw: config,
        services: configToServices(config),
        relations: configToRelations(config),
        groups: configToGroups(config),
        alertRules: configToAlertRules(config),
      },
    };
  } catch (error: any) {
    return {
      success: false,
      errors: [{ path: 'json', message: `Invalid JSON: ${error.message}` }],
    };
  }
}

/**
 * Find and load configuration from default locations
 */
export async function findAndLoadConfig(): Promise<LoadResult> {
  const searchPaths = [
    'systemviz.json',
    'systemviz.yaml',
    'systemviz.yml',
    '.systemviz.json',
    '.systemviz.yaml',
    '.systemviz.yml',
    'config/systemviz.json',
    'config/systemviz.yaml',
    'config/systemviz.yml',
  ];

  for (const searchPath of searchPaths) {
    const fullPath = path.resolve(process.cwd(), searchPath);
    if (fs.existsSync(fullPath)) {
      console.log(`📁 Found config: ${searchPath}`);
      return loadConfigFile(fullPath);
    }
  }

  return {
    success: false,
    errors: [{ path: 'file', message: 'No configuration file found. Create systemviz.json or systemviz.yaml' }],
  };
}

/**
 * Generate example configuration file
 */
export function generateExampleConfig(format: 'json' | 'yaml' = 'json'): string {
  if (format === 'json') {
    return JSON.stringify(EXAMPLE_CONFIG, null, 2);
  } else {
    return configToYaml(EXAMPLE_CONFIG);
  }
}

/**
 * Save configuration to file
 */
export function saveConfigFile(config: SystemConfig, filePath: string): void {
  const ext = path.extname(filePath).toLowerCase();
  const absolutePath = path.resolve(filePath);

  let content: string;
  if (ext === '.yaml' || ext === '.yml') {
    content = configToYaml(config);
  } else {
    content = JSON.stringify(config, null, 2);
  }

  // Ensure directory exists
  const dir = path.dirname(absolutePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(absolutePath, content, 'utf-8');
}

// ============================================
// Simple YAML Parser (for basic configs)
// ============================================

function parseSimpleYaml(content: string): any {
  const lines = content.split('\n');
  const result: any = {};
  const stack: { obj: any; indent: number }[] = [{ obj: result, indent: -1 }];
  let currentArray: any[] | null = null;
  let currentArrayKey = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Skip comments and empty lines
    if (line.trim().startsWith('#') || line.trim() === '') continue;

    // Calculate indent level
    const indent = line.search(/\S/);
    const trimmed = line.trim();

    // Pop stack until we find parent
    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
      if (currentArrayKey && stack.length === 1) {
        currentArray = null;
        currentArrayKey = '';
      }
    }

    const parent = stack[stack.length - 1].obj;

    // Handle array item
    if (trimmed.startsWith('- ')) {
      const value = trimmed.slice(2).trim();

      if (value.includes(':')) {
        // Object in array
        const obj: any = {};
        parseKeyValue(value, obj);

        if (currentArray) {
          currentArray.push(obj);
        }

        stack.push({ obj, indent });
      } else {
        // Simple value in array
        if (currentArray) {
          currentArray.push(parseValue(value));
        }
      }
    } else if (trimmed.includes(':')) {
      // Key-value pair
      const colonIndex = trimmed.indexOf(':');
      const key = trimmed.slice(0, colonIndex).trim();
      const value = trimmed.slice(colonIndex + 1).trim();

      if (value === '' || value === '|' || value === '>') {
        // Nested object or array starts on next line
        const nextLine = lines[i + 1] || '';
        const nextIndent = nextLine.search(/\S/);
        const nextTrimmed = nextLine.trim();

        if (nextTrimmed.startsWith('- ')) {
          // Array
          parent[key] = [];
          currentArray = parent[key];
          currentArrayKey = key;
        } else {
          // Object
          parent[key] = {};
          stack.push({ obj: parent[key], indent });
        }
      } else {
        // Simple value
        parent[key] = parseValue(value);
      }
    }
  }

  return result;
}

function parseKeyValue(str: string, obj: any): void {
  const parts = str.split(',').map((p) => p.trim());

  for (const part of parts) {
    const colonIndex = part.indexOf(':');
    if (colonIndex > 0) {
      const key = part.slice(0, colonIndex).trim();
      const value = part.slice(colonIndex + 1).trim();
      obj[key] = parseValue(value);
    }
  }
}

function parseValue(str: string): any {
  // Remove quotes
  if ((str.startsWith('"') && str.endsWith('"')) || (str.startsWith("'") && str.endsWith("'"))) {
    return str.slice(1, -1);
  }

  // Boolean
  if (str === 'true') return true;
  if (str === 'false') return false;

  // Null
  if (str === 'null' || str === '~') return null;

  // Number
  const num = Number(str);
  if (!isNaN(num)) return num;

  return str;
}

// ============================================
// YAML Generator
// ============================================

function configToYaml(config: SystemConfig, indent = 0): string {
  const lines: string[] = [];
  const spaces = '  '.repeat(indent);

  lines.push(`${spaces}version: "${config.version}"`);

  if (config.name) {
    lines.push(`${spaces}name: "${config.name}"`);
  }

  if (config.description) {
    lines.push(`${spaces}description: "${config.description}"`);
  }

  // Services
  lines.push('');
  lines.push(`${spaces}services:`);
  for (const service of config.services) {
    lines.push(`${spaces}  - id: ${service.id}`);
    lines.push(`${spaces}    name: "${service.name}"`);
    lines.push(`${spaces}    type: ${service.type}`);
    lines.push(`${spaces}    host: ${service.host}`);
    lines.push(`${spaces}    port: ${service.port}`);
    if (service.protocol) {
      lines.push(`${spaces}    protocol: ${service.protocol}`);
    }
    if (service.healthCheck) {
      lines.push(`${spaces}    healthCheck:`);
      if (service.healthCheck.path) {
        lines.push(`${spaces}      path: ${service.healthCheck.path}`);
      }
    }
    if (service.position) {
      lines.push(`${spaces}    position:`);
      lines.push(`${spaces}      x: ${service.position.x}`);
      lines.push(`${spaces}      y: ${service.position.y}`);
    }
  }

  // Relations
  if (config.relations && config.relations.length > 0) {
    lines.push('');
    lines.push(`${spaces}relations:`);
    for (const relation of config.relations) {
      lines.push(`${spaces}  - from: ${relation.from}`);
      lines.push(`${spaces}    to: ${relation.to}`);
      if (relation.type) {
        lines.push(`${spaces}    type: ${relation.type}`);
      }
    }
  }

  // Groups
  if (config.groups && config.groups.length > 0) {
    lines.push('');
    lines.push(`${spaces}groups:`);
    for (const group of config.groups) {
      lines.push(`${spaces}  - name: "${group.name}"`);
      if (group.color) {
        lines.push(`${spaces}    color: "${group.color}"`);
      }
      lines.push(`${spaces}    services:`);
      for (const serviceId of group.services) {
        lines.push(`${spaces}      - ${serviceId}`);
      }
    }
  }

  // Alerts
  if (config.alerts && config.alerts.length > 0) {
    lines.push('');
    lines.push(`${spaces}alerts:`);
    for (const alert of config.alerts) {
      lines.push(`${spaces}  - name: "${alert.name}"`);
      lines.push(`${spaces}    severity: ${alert.severity}`);
      lines.push(`${spaces}    condition:`);
      lines.push(`${spaces}      metric: ${alert.condition.metric}`);
      lines.push(`${spaces}      operator: ${alert.condition.operator}`);
      lines.push(`${spaces}      value: ${alert.condition.value}`);
    }
  }

  // Observer settings
  if (config.observer) {
    lines.push('');
    lines.push(`${spaces}observer:`);
    if (config.observer.enabled !== undefined) {
      lines.push(`${spaces}  enabled: ${config.observer.enabled}`);
    }
    if (config.observer.healthCheckInterval) {
      lines.push(`${spaces}  healthCheckInterval: ${config.observer.healthCheckInterval}`);
    }
    if (config.observer.discovery) {
      lines.push(`${spaces}  discovery:`);
      if (config.observer.discovery.enabled !== undefined) {
        lines.push(`${spaces}    enabled: ${config.observer.discovery.enabled}`);
      }
      if (config.observer.discovery.docker !== undefined) {
        lines.push(`${spaces}    docker: ${config.observer.discovery.docker}`);
      }
      if (config.observer.discovery.ports) {
        lines.push(`${spaces}    ports:`);
        for (const port of config.observer.discovery.ports) {
          lines.push(`${spaces}      - ${port}`);
        }
      }
    }
  }

  // Dashboard settings
  if (config.dashboard) {
    lines.push('');
    lines.push(`${spaces}dashboard:`);
    if (config.dashboard.theme) {
      lines.push(`${spaces}  theme: ${config.dashboard.theme}`);
    }
    if (config.dashboard.refreshInterval) {
      lines.push(`${spaces}  refreshInterval: ${config.dashboard.refreshInterval}`);
    }
    if (config.dashboard.showMetrics !== undefined) {
      lines.push(`${spaces}  showMetrics: ${config.dashboard.showMetrics}`);
    }
    if (config.dashboard.animateConnections !== undefined) {
      lines.push(`${spaces}  animateConnections: ${config.dashboard.animateConnections}`);
    }
  }

  return lines.join('\n');
}
