/**
 * Seed Command
 * Load pre-built infrastructure templates into a running VOPRA server
 */

import { style, symbols } from '../ui/colors.js';
import { log, withSpinner } from '../ui/spinner.js';
import { formatError } from '../errors/handler.js';

export interface SeedOptions {
  url: string;
  template?: string;
  list?: boolean;
}

interface SeedInfo {
  id: string;
  name: string;
  description: string;
  services: number;
  relations: number;
  groups: number;
}

/**
 * Run the seed command
 */
export async function seedCommand(options: SeedOptions): Promise<void> {
  const baseUrl = options.url;

  // List available seeds
  if (options.list || !options.template) {
    await listSeeds(baseUrl);
    return;
  }

  // Apply a seed
  await applySeed(baseUrl, options.template);
}

/**
 * List available seed templates
 */
async function listSeeds(baseUrl: string): Promise<void> {
  console.log('');
  console.log(`  ${style.bold('Available seed templates:')}`);
  console.log('');

  try {
    const response = await fetch(`${baseUrl}/api/seeds`);

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    const seeds: SeedInfo[] = await response.json();

    for (const seed of seeds) {
      console.log(`  ${style.success('●')} ${style.bold(seed.id)}`);
      console.log(`    ${seed.name} — ${style.dim(seed.description)}`);
      console.log(`    ${style.dim(`${seed.services} services, ${seed.relations} relations, ${seed.groups} groups`)}`);
      console.log('');
    }

    console.log(style.dim('  Usage:'));
    console.log(`    ${style.command(`vopra seed <template>`)}  Apply a template`);
    console.log(`    ${style.command(`vopra seed ecommerce`)}   E-Commerce microservices`);
    console.log(`    ${style.command(`vopra seed kubernetes`)}  GKE cluster with service mesh`);
    console.log('');

  } catch (error: any) {
    if (error.cause?.code === 'ECONNREFUSED' || error.message.includes('ECONNREFUSED') || error.message.includes('fetch failed')) {
      formatError('NETWORK_ERROR', { reason: `Cannot connect to ${baseUrl}. Is VOPRA server running?` });
    } else {
      formatError('UNKNOWN', { error: error.message });
    }
    process.exit(1);
  }
}

/**
 * Apply a seed template
 */
async function applySeed(baseUrl: string, template: string): Promise<void> {
  console.log('');

  try {
    const result = await withSpinner(
      `Seeding '${template}'...`,
      async () => {
        const response = await fetch(`${baseUrl}/api/seed/${template}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!response.ok) {
          const body = await response.json();
          if (body.available) {
            throw new Error(`Unknown template '${template}'. Available: ${body.available.join(', ')}`);
          }
          throw new Error(body.error || `Server returned ${response.status}`);
        }

        return response.json();
      },
      `Seed '${template}' applied`
    );

    console.log('');
    console.log(`  ${style.bold(result.message)}`);
    console.log(`    ${symbols.success} ${result.services} services loaded`);
    console.log(`    ${symbols.success} ${result.relations} relations loaded`);
    console.log(`    ${symbols.success} ${result.groups} groups loaded`);
    console.log('');
    console.log(`  ${style.dim('Open the dashboard to see your infrastructure:')}`);
    console.log(`    ${style.url(baseUrl)}`);
    console.log('');

  } catch (error: any) {
    if (error.cause?.code === 'ECONNREFUSED' || error.message.includes('ECONNREFUSED') || error.message.includes('fetch failed')) {
      formatError('NETWORK_ERROR', { reason: `Cannot connect to ${baseUrl}. Is VOPRA server running?` });
    } else {
      formatError('UNKNOWN', { error: error.message });
    }
    process.exit(1);
  }
}
