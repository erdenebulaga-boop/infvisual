/**
 * UI Colors and Formatting
 * Consistent output styling across the CLI
 */

import chalk from 'chalk';

// Status symbols with colors
export const symbols = {
  success: chalk.green('✓'),
  error: chalk.red('✗'),
  warning: chalk.yellow('⚠'),
  info: chalk.blue('ℹ'),
  arrow: chalk.cyan('→'),
  bullet: chalk.dim('•'),
};

// Styled text helpers
export const style = {
  // Emphasis
  bold: chalk.bold,
  dim: chalk.dim,
  underline: chalk.underline,

  // Status colors
  success: chalk.green,
  error: chalk.red,
  warning: chalk.yellow,
  info: chalk.cyan,

  // UI elements
  url: chalk.cyan.underline,
  command: chalk.cyan,
  code: chalk.yellow,
  path: chalk.dim,
  value: chalk.white,
  label: chalk.dim,
};

// Box drawing
export const box = {
  topLeft: '╔',
  topRight: '╗',
  bottomLeft: '╚',
  bottomRight: '╝',
  horizontal: '═',
  vertical: '║',
  line: '─',
  doubleLine: '═',
};

/**
 * Create a banner box
 */
export function banner(title: string, subtitle?: string): string {
  const width = 60;
  const top = `  ${chalk.cyan(box.topLeft + box.horizontal.repeat(width - 2) + box.topRight)}`;
  const bottom = `  ${chalk.cyan(box.bottomLeft + box.horizontal.repeat(width - 2) + box.bottomRight)}`;

  const titleLine = `  ${chalk.cyan(box.vertical)}      ${chalk.bold('🔍 ' + title)}${' '.repeat(width - title.length - 12)}${chalk.cyan(box.vertical)}`;

  let content = `${top}\n${titleLine}\n`;

  if (subtitle) {
    const subtitleLine = `  ${chalk.cyan(box.vertical)}      ${chalk.dim(subtitle)}${' '.repeat(width - subtitle.length - 8)}${chalk.cyan(box.vertical)}`;
    content += `${subtitleLine}\n`;
  }

  content += bottom;
  return content;
}

/**
 * Create a success box
 */
export function successBox(message: string, url?: string): string {
  const line = chalk.green('═'.repeat(60));

  let content = `\n  ${line}\n\n`;
  content += `  ${chalk.green('✨ Success!')} ${message}\n`;

  if (url) {
    content += `\n     ${style.url(url)}\n`;
  }

  content += `\n  ${line}\n`;
  return content;
}

/**
 * Format key-value pairs
 */
export function keyValue(items: [string, string][], indent = 2): string {
  const maxKeyLength = Math.max(...items.map(([key]) => key.length));
  const spaces = ' '.repeat(indent);

  return items
    .map(([key, value]) => `${spaces}${style.label(key.padEnd(maxKeyLength))}  ${value}`)
    .join('\n');
}

/**
 * Format a list of steps
 */
export function steps(items: string[], title?: string): string {
  let content = '';

  if (title) {
    content += `\n  ${chalk.white(title)}\n`;
  }

  items.forEach((item, i) => {
    content += `    ${chalk.dim(`${i + 1}.`)} ${item}\n`;
  });

  return content;
}

/**
 * Format next steps after a command
 */
export function nextSteps(items: string[]): string {
  return steps(items, "What's next?");
}
