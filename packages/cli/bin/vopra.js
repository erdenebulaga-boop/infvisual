#!/usr/bin/env node

/**
 * VOPRA CLI - Visual DevOps Infrastructure
 *
 * See your microservices. Find problems fast.
 *
 * Usage:
 *   npx vopra          # Start with demo mode
 *   npx vopra init     # Create config file
 *   npx vopra --help   # Show all commands
 */

import('../dist/index.js').catch((err) => {
  console.error('Failed to start VOPRA:', err.message);
  process.exit(1);
});
