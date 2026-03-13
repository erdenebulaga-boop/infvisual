/**
 * Init Command
 * Interactive wizard to create a configuration file
 */

import inquirer from 'inquirer';
import { existsSync, writeFileSync } from 'fs';
import YAML from 'yaml';
import { style, nextSteps } from '../ui/colors.js';
import { log } from '../ui/spinner.js';

export interface InitOptions {
  format?: 'yaml' | 'json';
  template?: 'basic' | 'microservices' | 'empty';
  output?: string;
}

interface ServiceInput {
  id: string;
  name: string;
  host: string;
  port: number;
  type: string;
  healthPath?: string;
}

interface ConfigOutput {
  version: string;
  name?: string;
  services: any[];
  relations?: any[];
}

/**
 * Run the init wizard
 */
export async function initCommand(options: InitOptions): Promise<void> {
  console.log('');
  console.log(`  ${style.bold('🔍 System Visualizer Setup')}`);
  console.log('');
  console.log(style.dim('  Let\'s create your configuration!'));
  console.log('');

  // Check if config already exists
  const defaultPath = options.output || 'systemviz.yaml';
  if (existsSync(defaultPath) && !options.output) {
    const { overwrite } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'overwrite',
        message: `${defaultPath} already exists. Overwrite?`,
        default: false,
      },
    ]);

    if (!overwrite) {
      log.info('Cancelled. Use --output to specify a different path.');
      return;
    }
  }

  // Template selection
  const { template } = await inquirer.prompt([
    {
      type: 'list',
      name: 'template',
      message: 'What template do you want to start with?',
      choices: [
        {
          name: 'Basic (1-3 services) - Perfect for getting started',
          value: 'basic',
        },
        {
          name: 'Microservices (5-10 services) - Full example architecture',
          value: 'microservices',
        },
        {
          name: 'Empty (start from scratch) - Just the structure',
          value: 'empty',
        },
      ],
      default: options.template || 'basic',
    },
  ]);

  let config: ConfigOutput;

  if (template === 'empty') {
    // Empty template
    config = {
      version: '1.0',
      services: [],
    };
    log.info('Created empty config. Add services with: systemviz add service');
  } else if (template === 'microservices') {
    // Full microservices example
    config = getMicroservicesTemplate();
    log.success('Created microservices template with 7 example services');
  } else {
    // Basic template - ask for first service
    const service = await promptForService('first');

    config = {
      version: '1.0',
      services: [serviceToConfig(service)],
    };

    // Ask if they want to add more
    let addMore = true;
    while (addMore) {
      const { another } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'another',
          message: 'Add another service?',
          default: false,
        },
      ]);

      if (another) {
        const nextService = await promptForService('next');
        config.services.push(serviceToConfig(nextService));
      } else {
        addMore = false;
      }
    }
  }

  // Project name (optional)
  if (template !== 'empty') {
    const { projectName } = await inquirer.prompt([
      {
        type: 'input',
        name: 'projectName',
        message: 'Project name (optional):',
        default: '',
      },
    ]);

    if (projectName) {
      config.name = projectName;
    }
  }

  // Choose format
  const format = options.format || (defaultPath.endsWith('.json') ? 'json' : 'yaml');

  // Generate output
  let output: string;
  let outputPath = options.output || (format === 'json' ? 'systemviz.json' : 'systemviz.yaml');

  if (format === 'json') {
    output = JSON.stringify(config, null, 2);
  } else {
    output = generateYamlWithComments(config);
  }

  // Write file
  writeFileSync(outputPath, output, 'utf-8');

  console.log('');
  log.success(`Created ${style.path(outputPath)}`);

  // Show config preview
  console.log('');
  console.log(style.dim('  Your config:'));
  console.log(style.dim('  ───────────────────────────────────────'));
  const preview = output.split('\n').slice(0, 15).map(line => `  ${style.dim(line)}`).join('\n');
  console.log(preview);
  if (output.split('\n').length > 15) {
    console.log(style.dim('  ...'));
  }
  console.log(style.dim('  ───────────────────────────────────────'));

  // Next steps
  console.log(nextSteps([
    `Edit ${style.path(outputPath)} to add more services`,
    `Start the dashboard: ${style.command('systemviz start')}`,
    `Validate config: ${style.command('systemviz check')}`,
  ]));
}

/**
 * Prompt for service details
 */
async function promptForService(which: 'first' | 'next'): Promise<ServiceInput> {
  const questions = [
    {
      type: 'input',
      name: 'id',
      message: `What's your ${which} service called? (ID)`,
      default: which === 'first' ? 'my-api' : undefined,
      validate: (input: string) => {
        if (!input) return 'Service ID is required';
        if (!/^[a-z0-9-]+$/i.test(input)) return 'Use only letters, numbers, and hyphens';
        return true;
      },
    },
    {
      type: 'input',
      name: 'name',
      message: 'Display name:',
      default: (answers: any) => answers.id.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()),
    },
    {
      type: 'input',
      name: 'host',
      message: 'Host:',
      default: 'localhost',
    },
    {
      type: 'number',
      name: 'port',
      message: 'Port:',
      default: 3000,
      validate: (input: number) => {
        if (!input || input < 1 || input > 65535) return 'Enter a valid port (1-65535)';
        return true;
      },
    },
    {
      type: 'list',
      name: 'type',
      message: 'Service type:',
      choices: [
        { name: 'API / Web Server', value: 'api' },
        { name: 'Backend Service', value: 'service' },
        { name: 'Database', value: 'database' },
        { name: 'Cache (Redis, Memcached)', value: 'cache' },
        { name: 'Message Queue', value: 'queue' },
        { name: 'External Service', value: 'external' },
      ],
    },
    {
      type: 'input',
      name: 'healthPath',
      message: 'Health check path (leave empty to skip):',
      default: '/health',
      when: (answers: any) => ['api', 'service'].includes(answers.type),
    },
  ];

  return inquirer.prompt(questions);
}

/**
 * Convert user input to config format
 */
function serviceToConfig(input: ServiceInput): any {
  const config: any = {
    id: input.id,
    name: input.name,
    type: input.type,
    host: input.host,
    port: input.port,
  };

  if (input.healthPath) {
    config.healthCheck = { path: input.healthPath };
  }

  return config;
}

/**
 * Get microservices template
 */
function getMicroservicesTemplate(): ConfigOutput {
  return {
    version: '1.0',
    name: 'Example Microservices',
    services: [
      {
        id: 'api-gateway',
        name: 'API Gateway',
        type: 'api',
        host: 'localhost',
        port: 8080,
        healthCheck: { path: '/health' },
      },
      {
        id: 'auth-service',
        name: 'Auth Service',
        type: 'service',
        host: 'localhost',
        port: 3001,
        healthCheck: { path: '/health' },
      },
      {
        id: 'user-service',
        name: 'User Service',
        type: 'service',
        host: 'localhost',
        port: 3002,
        healthCheck: { path: '/health' },
      },
      {
        id: 'order-service',
        name: 'Order Service',
        type: 'service',
        host: 'localhost',
        port: 3003,
        healthCheck: { path: '/health' },
      },
      {
        id: 'postgres',
        name: 'PostgreSQL',
        type: 'database',
        host: 'localhost',
        port: 5432,
      },
      {
        id: 'redis',
        name: 'Redis Cache',
        type: 'cache',
        host: 'localhost',
        port: 6379,
      },
      {
        id: 'rabbitmq',
        name: 'RabbitMQ',
        type: 'queue',
        host: 'localhost',
        port: 5672,
      },
    ],
    relations: [
      { from: 'api-gateway', to: 'auth-service', type: 'http' },
      { from: 'api-gateway', to: 'user-service', type: 'http' },
      { from: 'api-gateway', to: 'order-service', type: 'http' },
      { from: 'auth-service', to: 'postgres', type: 'database' },
      { from: 'user-service', to: 'postgres', type: 'database' },
      { from: 'user-service', to: 'redis', type: 'cache' },
      { from: 'order-service', to: 'postgres', type: 'database' },
      { from: 'order-service', to: 'redis', type: 'cache' },
      { from: 'order-service', to: 'rabbitmq', type: 'queue' },
    ],
  };
}

/**
 * Generate YAML with helpful comments
 */
function generateYamlWithComments(config: ConfigOutput): string {
  let yaml = `# System Visualizer Configuration
# Generated by: systemviz init
# Docs: https://systemviz.dev/docs/configuration

`;

  yaml += YAML.stringify(config, {
    indent: 2,
    lineWidth: 0,
  });

  return yaml;
}
