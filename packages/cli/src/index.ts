#!/usr/bin/env node

/**
 * VOPRA CLI
 * =====================
 * See your microservices. Find problems fast.
 *
 * Usage:
 *   npx vopra           # Start with demo mode
 *   vopra start         # Start server
 *   vopra init          # Create config interactively
 *   vopra check         # Validate config
 */

import { Command } from 'commander';
import { startCommand } from './commands/start.js';
import { initCommand } from './commands/init.js';
import { checkCommand } from './commands/check.js';
import { seedCommand } from './commands/seed.js';
import { banner, style } from './ui/colors.js';
import { formatError } from './errors/handler.js';

const VERSION = '2.0.0';

const program = new Command();

program
  .name('vopra')
  .description('See your microservices. Find problems fast.')
  .version(VERSION, '-v, --version', 'Show version number');

// ============================================
// Default: Start with demo mode
// ============================================
program
  .action(async () => {
    // No command specified = start with demo
    await startCommand({
      port: 8080,
      demo: true,
      open: true,
    });
  });

// ============================================
// START Command
// ============================================
program
  .command('start')
  .description('Start the VOPRA server')
  .option('-p, --port <port>', 'Port to run on', '8080')
  .option('-c, --config <path>', 'Path to config file')
  .option('--demo', 'Run with demo data (no config needed)')
  .option('--gateway', 'Enable Cloudflare gateway (prompts for API token)')
  .option('--no-open', 'Don\'t open browser automatically')
  .addHelpText('after', `
${style.dim('Examples:')}
  ${style.command('vopra start')}                     Start with auto-detected config
  ${style.command('vopra start --demo')}              Start with demo data
  ${style.command('vopra start --gateway')}           Enable Cloudflare gateway
  ${style.command('vopra start --port 3000')}         Use custom port
  ${style.command('vopra start -c ./prod.yaml')}      Use specific config
`)
  .action(async (options) => {
    await startCommand({
      port: parseInt(options.port, 10),
      config: options.config,
      demo: options.demo,
      open: options.open,
      gateway: options.gateway,
    });
  });

// ============================================
// INIT Command
// ============================================
program
  .command('init')
  .description('Create a configuration file interactively')
  .option('-f, --format <format>', 'Output format (yaml or json)', 'yaml')
  .option('-t, --template <template>', 'Template (basic, microservices, empty)')
  .option('-o, --output <path>', 'Output file path')
  .addHelpText('after', `
${style.dim('Examples:')}
  ${style.command('vopra init')}                      Interactive wizard
  ${style.command('vopra init -t microservices')}     Use microservices template
  ${style.command('vopra init -f json')}              Output as JSON
  ${style.command('vopra init -o config.yaml')}       Specify output path
`)
  .action(async (options) => {
    await initCommand({
      format: options.format as 'yaml' | 'json',
      template: options.template as 'basic' | 'microservices' | 'empty',
      output: options.output,
    });
  });

// ============================================
// CHECK Command
// ============================================
program
  .command('check')
  .description('Validate configuration and test service connections')
  .option('-c, --config <path>', 'Path to config file')
  .option('--config-only', 'Only validate config syntax (skip connection tests)')
  .option('--verbose', 'Show detailed connection results')
  .addHelpText('after', `
${style.dim('Examples:')}
  ${style.command('vopra check')}                     Validate default config
  ${style.command('vopra check --config-only')}       Just check syntax
  ${style.command('vopra check --verbose')}           Show detailed results
  ${style.command('vopra check -c ./prod.yaml')}      Check specific config
`)
  .action(async (options) => {
    await checkCommand({
      config: options.config,
      configOnly: options.configOnly,
      verbose: options.verbose,
    });
  });

// ============================================
// SEED Command
// ============================================
program
  .command('seed [template]')
  .description('Load pre-built infrastructure templates')
  .option('-u, --url <url>', 'Server URL', 'http://localhost:8080')
  .option('-l, --list', 'List available templates')
  .addHelpText('after', `
${style.dim('Examples:')}
  ${style.command('vopra seed')}                        List available templates
  ${style.command('vopra seed ecommerce')}              E-Commerce platform
  ${style.command('vopra seed saas')}                   SaaS platform
  ${style.command('vopra seed cicd')}                   CI/CD pipeline
  ${style.command('vopra seed data-pipeline')}          Data pipeline
  ${style.command('vopra seed kubernetes')}             Kubernetes cluster
`)
  .action(async (template, options) => {
    await seedCommand({
      url: options.url,
      template,
      list: options.list,
    });
  });

// ============================================
// ADD Command (subcommands)
// ============================================
const addCommand = program
  .command('add')
  .description('Add services, relations, or alerts to config');

addCommand
  .command('service')
  .description('Add a new service to configuration')
  .option('-c, --config <path>', 'Config file to modify')
  .action(async (options) => {
    // TODO: Implement add service
    console.log(banner('Add Service', 'Coming soon!'));
    console.log(style.dim('  For now, edit your vopra.yaml directly.'));
    console.log(style.dim(`  Or run: ${style.command('vopra init')}`));
    console.log('');
  });

addCommand
  .command('relation')
  .description('Add a new relation between services')
  .option('-c, --config <path>', 'Config file to modify')
  .action(async () => {
    console.log(banner('Add Relation', 'Coming soon!'));
    console.log(style.dim('  For now, edit your vopra.yaml directly.'));
    console.log('');
  });

// ============================================
// STATUS Command
// ============================================
program
  .command('status')
  .description('Check status of running VOPRA')
  .option('-u, --url <url>', 'Server URL', 'http://localhost:8080')
  .action(async (options) => {
    console.log('');
    console.log(`  ${style.bold('Checking status...')}`);
    console.log('');

    try {
      const response = await fetch(`${options.url}/api/health`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const health = await response.json();

      console.log(`  ${style.success('●')} VOPRA is running`);
      console.log(`  ${style.dim('URL:')} ${style.url(options.url)}`);
      console.log('');

      // Status summary
      const statusColors: Record<string, string> = {
        healthy: style.success('HEALTHY'),
        warning: style.warning('WARNING'),
        critical: style.error('CRITICAL'),
      };

      console.log(`  Overall: ${statusColors[health.status] || health.status}`);
      console.log('');
      console.log(`  Services: ${health.total}`);
      console.log(`    ${style.success('●')} Healthy:  ${health.healthy}`);
      console.log(`    ${style.warning('●')} Warning:  ${health.warning}`);
      console.log(`    ${style.error('●')} Critical: ${health.critical}`);
      console.log('');
      console.log(`  Active Alerts: ${health.alerts}`);
      console.log('');

    } catch (error: any) {
      formatError('NETWORK_ERROR', { url: options.url });
      process.exit(1);
    }
  });

// ============================================
// STOP Command
// ============================================
program
  .command('stop')
  .description('Stop running VOPRA server')
  .action(async () => {
    console.log('');
    console.log(style.dim('  To stop the server, press Ctrl+C in the terminal where it\'s running.'));
    console.log('');
    console.log(style.dim('  Or kill the process:'));
    console.log(`    ${style.command('pkill -f "vopra"')}`);
    console.log('');
  });

// ============================================
// DISCOVER Command
// ============================================
program
  .command('discover')
  .description('Auto-discover services (Docker, ports, etc.)')
  .option('--docker', 'Discover Docker containers')
  .option('--ports', 'Scan common ports')
  .action(async (options) => {
    console.log(banner('Auto-Discovery', 'Coming soon!'));
    console.log('');
    console.log(style.dim('  This feature will automatically discover:'));
    console.log(style.dim('  • Docker containers'));
    console.log(style.dim('  • Services on common ports'));
    console.log(style.dim('  • Kubernetes pods'));
    console.log('');
    console.log(style.dim('  For now, use the interactive wizard:'));
    console.log(`    ${style.command('vopra init')}`);
    console.log('');
  });

// ============================================
// Handle unknown commands with helpful suggestions
// ============================================
program.on('command:*', (commands) => {
  const unknown = commands[0];
  const available = ['start', 'init', 'check', 'seed', 'add', 'status', 'stop', 'discover'];

  console.log('');
  console.log(`  ${style.error('✗')} Unknown command: ${style.bold(unknown)}`);
  console.log('');

  // Find similar commands (only levenshtein distance, not substring matching)
  const similar = available.filter((cmd) =>
    levenshtein(cmd, unknown) <= 2
  );

  if (similar.length > 0) {
    console.log('  Did you mean?');
    similar.forEach((cmd) => {
      console.log(`    • ${style.command('vopra ' + cmd)}`);
    });
    console.log('');
  }

  console.log(`  Run ${style.command('vopra --help')} for available commands.`);
  console.log('');

  process.exit(1);
});

// ============================================
// Error handling
// ============================================
program.exitOverride((err) => {
  if (err.code === 'commander.helpDisplayed') {
    process.exit(0);
  }
  if (err.code === 'commander.version') {
    process.exit(0);
  }
});

// ============================================
// Helper: Levenshtein distance for typo suggestions
// ============================================
function levenshtein(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

// Run CLI
program.parse();
