/**
 * Start Command
 * Starts the System Visualizer server
 */

import { existsSync } from 'fs';
import { resolve } from 'path';
import open from 'open';
import detectPort from 'detect-port';
import { startServer } from '../server/embedded-server.js';
import { banner, successBox, nextSteps, style } from '../ui/colors.js';
import { withSpinner, log } from '../ui/spinner.js';
import { formatError, handleError } from '../errors/handler.js';

export interface StartOptions {
  port: number;
  config?: string;
  demo?: boolean;
  open?: boolean;
}

/**
 * Find an available port
 */
async function findPort(preferred: number): Promise<number> {
  const available = await detectPort(preferred);
  return available;
}

/**
 * Check if config file exists
 */
function findConfigFile(specified?: string): string | null {
  if (specified) {
    if (existsSync(specified)) {
      return resolve(specified);
    }
    return null;
  }

  // Look for default config files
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
 * Start the server
 */
export async function startCommand(options: StartOptions): Promise<void> {
  try {
    // Show banner
    console.log(banner('System Visualizer', 'See your microservices. Find problems fast.'));
    console.log('');

    // Find available port
    const port = await withSpinner(
      'Checking port availability...',
      async () => {
        const available = await findPort(options.port);
        if (available !== options.port) {
          log.warning(`Port ${options.port} in use, using ${available}`);
        }
        return available;
      },
      `Port ${options.port} available`
    );

    // Check for config file
    let configPath = findConfigFile(options.config);
    let demoMode = options.demo ?? false;

    if (!configPath && !options.demo) {
      log.info('No config found, starting in demo mode');
      log.dim('To add your services, run: systemviz init');
      demoMode = true;
    } else if (configPath) {
      log.success(`Using config: ${style.path(configPath)}`);
    }

    // Start server
    const serverInstance = await withSpinner(
      'Starting server...',
      async () => startServer({ port, demoMode, configPath: configPath || undefined }),
      'Server started'
    );

    // Open browser
    if (options.open !== false) {
      await withSpinner(
        'Opening browser...',
        async () => {
          try {
            await open(serverInstance.url);
          } catch {
            // Ignore if can't open browser
          }
        },
        'Browser opened'
      );
    }

    // Success message
    console.log(successBox('Your dashboard is ready:', serverInstance.url));

    // Show next steps if in demo mode
    if (demoMode) {
      console.log(nextSteps([
        'Click any service to see its details',
        'Drag services to organize your map',
        `Add your services: ${style.command('systemviz init')}`,
      ]));
    }

    console.log(style.dim('  Press Ctrl+C to stop'));
    console.log('');

    // Handle shutdown
    const shutdown = async () => {
      console.log('');
      log.info('Shutting down...');
      await serverInstance.close();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

  } catch (error) {
    handleError(error);
  }
}
