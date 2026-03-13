#!/usr/bin/env node

/**
 * System Visualizer CLI
 *
 * See your microservices. Find problems fast.
 *
 * Usage:
 *   npx systemviz          # Start with demo mode
 *   npx systemviz init     # Create config file
 *   npx systemviz --help   # Show all commands
 */

import('../dist/index.js').catch((err) => {
  console.error('Failed to start System Visualizer:', err.message);
  process.exit(1);
});
