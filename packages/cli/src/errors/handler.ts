/**
 * Error Handling System
 * Every error includes "how to fix" instructions
 */

import chalk from 'chalk';
import { style, symbols } from '../ui/colors.js';

export interface ErrorTemplate {
  type: string;
  message: string;
  details?: string;
  fix?: string[];
  link?: string;
}

export interface ErrorContext {
  [key: string]: string | number | boolean;
}

/**
 * All known error types with helpful messages
 */
const ERROR_TEMPLATES: Record<string, ErrorTemplate> = {
  PORT_IN_USE: {
    type: 'PORT_IN_USE',
    message: 'Port {port} is already in use',
    fix: [
      'Find what\'s using the port: lsof -i :{port} (Mac/Linux) or netstat -ano | findstr :{port} (Windows)',
      'Use a different port: systemviz start --port 3001',
      'Stop the other process and try again',
    ],
    link: 'https://systemviz.dev/docs/errors/port-in-use',
  },

  NODE_VERSION: {
    type: 'NODE_VERSION',
    message: 'Node.js 18+ required (you have {version})',
    details: 'System Visualizer requires Node.js version 18 or higher.',
    fix: [
      'Update Node.js: https://nodejs.org/',
      'Or use nvm: nvm install 18 && nvm use 18',
      'Then try again: npx systemviz',
    ],
    link: 'https://systemviz.dev/docs/errors/node-version',
  },

  CONFIG_NOT_FOUND: {
    type: 'CONFIG_NOT_FOUND',
    message: 'Config file not found: {path}',
    details: 'Starting in demo mode instead.',
    fix: [
      'Create a config file: systemviz init',
      'Or specify a different path: systemviz start -c /path/to/config.yaml',
    ],
    link: 'https://systemviz.dev/docs/configuration',
  },

  CONFIG_SYNTAX: {
    type: 'CONFIG_SYNTAX',
    message: 'Invalid YAML in {file}',
    details: 'Line {line}: {problem}',
    fix: [
      'Check indentation - use 2 spaces, not tabs',
      'Validate your config: systemviz check',
      'See example configs: https://systemviz.dev/docs/examples',
    ],
    link: 'https://systemviz.dev/docs/errors/config-syntax',
  },

  CONFIG_INVALID: {
    type: 'CONFIG_INVALID',
    message: 'Invalid configuration',
    details: '{problem}',
    fix: [
      'Check the error message above for the specific issue',
      'Validate your config: systemviz check',
    ],
    link: 'https://systemviz.dev/docs/configuration',
  },

  SERVICE_UNREACHABLE: {
    type: 'SERVICE_UNREACHABLE',
    message: 'Cannot connect to {service} at {host}:{port}',
    fix: [
      'Make sure the service is running',
      'Check the host and port are correct',
      'Test manually: curl http://{host}:{port}/health',
      'If using Docker, ensure ports are exposed',
    ],
    link: 'https://systemviz.dev/docs/errors/connection',
  },

  DOCKER_NOT_FOUND: {
    type: 'DOCKER_NOT_FOUND',
    message: 'Docker is not running or not installed',
    fix: [
      'Install Docker: https://docs.docker.com/get-docker/',
      'Start Docker Desktop (or docker service)',
      'Try again: systemviz start --docker',
    ],
    link: 'https://systemviz.dev/docs/docker',
  },

  PERMISSION_DENIED: {
    type: 'PERMISSION_DENIED',
    message: 'Permission denied: {action}',
    fix: [
      'Try running with elevated permissions (if appropriate)',
      'Check file/directory permissions',
      'Use a port number above 1024',
    ],
    link: 'https://systemviz.dev/docs/errors/permissions',
  },

  NETWORK_ERROR: {
    type: 'NETWORK_ERROR',
    message: 'Network error: {reason}',
    fix: [
      'Check your internet connection',
      'Verify firewall settings',
      'Try again in a few moments',
    ],
  },

  UNKNOWN_COMMAND: {
    type: 'UNKNOWN_COMMAND',
    message: 'Unknown command: {command}',
    details: 'Did you mean: {suggestions}?',
    fix: [
      'Run systemviz --help to see all commands',
    ],
  },

  UNKNOWN: {
    type: 'UNKNOWN',
    message: 'An unexpected error occurred',
    details: '{error}',
    fix: [
      'Try running the command again',
      'Check if all dependencies are installed',
      'Report this issue if it persists',
    ],
    link: 'https://github.com/systemviz/systemviz/issues',
  },
};

/**
 * Get similar commands for typo suggestions
 */
function getSimilarCommands(input: string): string[] {
  const commands = ['start', 'init', 'add', 'check', 'discover', 'status', 'help', 'version'];

  return commands
    .filter((cmd) => {
      // Simple Levenshtein-like check
      if (Math.abs(cmd.length - input.length) > 2) return false;
      let matches = 0;
      for (let i = 0; i < Math.min(cmd.length, input.length); i++) {
        if (cmd[i] === input[i]) matches++;
      }
      return matches >= Math.min(cmd.length, input.length) - 2;
    })
    .slice(0, 3);
}

/**
 * Replace placeholders in template strings
 */
function interpolate(template: string, context: ErrorContext): string {
  let result = template;
  for (const [key, value] of Object.entries(context)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(value));
  }
  return result;
}

/**
 * Format and display an error with helpful information
 */
export function formatError(type: string, context: ErrorContext = {}): void {
  // Add typo suggestions for unknown commands
  if (type === 'UNKNOWN_COMMAND' && context.command) {
    const suggestions = getSimilarCommands(String(context.command));
    if (suggestions.length > 0) {
      context.suggestions = suggestions.map((s) => `systemviz ${s}`).join(', ');
    }
  }

  const template = ERROR_TEMPLATES[type] || ERROR_TEMPLATES.UNKNOWN;

  // Main error message
  console.log('');
  console.log(`  ${symbols.error} ${style.error(interpolate(template.message, context))}`);

  // Details (if any)
  if (template.details) {
    const details = interpolate(template.details, context);
    if (details && !details.includes('{')) {
      console.log(`    ${style.dim(details)}`);
    }
  }

  // Fix instructions
  if (template.fix && template.fix.length > 0) {
    console.log('');
    console.log(`  ${chalk.white('To fix this:')}`);
    template.fix.forEach((step, i) => {
      const fixStep = interpolate(step, context);
      console.log(`    ${style.dim(`${i + 1}.`)} ${fixStep}`);
    });
  }

  // Documentation link
  if (template.link) {
    console.log('');
    console.log(`  ${style.dim('More info:')} ${style.url(template.link)}`);
  }

  console.log('');
}

/**
 * Handle an error and exit
 */
export function handleError(error: Error | unknown, type?: string): never {
  if (error instanceof Error) {
    // Try to detect error type from message
    if (!type) {
      if (error.message.includes('EADDRINUSE')) {
        type = 'PORT_IN_USE';
      } else if (error.message.includes('ENOENT')) {
        type = 'CONFIG_NOT_FOUND';
      } else if (error.message.includes('ECONNREFUSED')) {
        type = 'SERVICE_UNREACHABLE';
      } else if (error.message.includes('EACCES')) {
        type = 'PERMISSION_DENIED';
      }
    }

    formatError(type || 'UNKNOWN', { error: error.message });
  } else {
    formatError('UNKNOWN', { error: String(error) });
  }

  process.exit(1);
}

/**
 * Check Node.js version and error if too old
 */
export function checkNodeVersion(): void {
  const version = process.version;
  const major = parseInt(version.slice(1).split('.')[0], 10);

  if (major < 18) {
    formatError('NODE_VERSION', { version });
    process.exit(1);
  }
}
