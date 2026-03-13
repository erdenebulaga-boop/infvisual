/**
 * Progress Spinner and Status Indicators
 * Clean, informative progress feedback
 */

import ora, { Ora } from 'ora';
import { symbols, style } from './colors.js';

export interface ProgressStep {
  text: string;
  successText?: string;
}

/**
 * Create a spinner for async operations
 */
export function createSpinner(text: string): Ora {
  return ora({
    text,
    color: 'cyan',
    spinner: 'dots',
  });
}

/**
 * Run a task with spinner
 */
export async function withSpinner<T>(
  text: string,
  task: () => Promise<T>,
  successText?: string
): Promise<T> {
  const spinner = createSpinner(text);
  spinner.start();

  try {
    const result = await task();
    spinner.succeed(successText || text);
    return result;
  } catch (error) {
    spinner.fail(text);
    throw error;
  }
}

/**
 * Run multiple steps with progress indication
 */
export async function withProgress<T>(
  steps: Array<{
    text: string;
    successText?: string;
    task: () => Promise<any>;
  }>
): Promise<void> {
  const total = steps.length;

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    const prefix = style.dim(`[${i + 1}/${total}]`);
    const spinner = createSpinner(`${prefix} ${step.text}`);

    spinner.start();

    try {
      await step.task();
      spinner.succeed(`${prefix} ${step.successText || step.text}`);
    } catch (error) {
      spinner.fail(`${prefix} ${step.text}`);
      throw error;
    }
  }
}

/**
 * Simple log methods that match spinner style
 */
export const log = {
  success(message: string): void {
    console.log(`  ${symbols.success} ${message}`);
  },

  error(message: string): void {
    console.log(`  ${symbols.error} ${style.error(message)}`);
  },

  warning(message: string): void {
    console.log(`  ${symbols.warning} ${style.warning(message)}`);
  },

  info(message: string): void {
    console.log(`  ${symbols.info} ${message}`);
  },

  plain(message: string): void {
    console.log(`  ${message}`);
  },

  blank(): void {
    console.log('');
  },

  dim(message: string): void {
    console.log(`  ${style.dim(message)}`);
  },

  url(label: string, url: string): void {
    console.log(`  ${label}: ${style.url(url)}`);
  },

  command(cmd: string): void {
    console.log(`  ${symbols.arrow} ${style.command(cmd)}`);
  },
};
