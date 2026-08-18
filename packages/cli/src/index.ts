#!/usr/bin/env node

import { Command } from 'commander';
import { login, logout } from './commands/login.js';
import { run } from './commands/run.js';
import { runs } from './commands/runs.js';

const program = new Command();

program
  .name('relay')
  .description('Relay Control Plane CLI')
  .version('0.1.0');

// Login command
program
  .command('login')
  .description('Authenticate with Relay Control Plane')
  .option('-e, --email <email>', 'Email address')
  .option('-p, --password <password>', 'Password')
  .option('-b, --base-url <url>', 'Base URL (default: http://localhost:3001)', 'http://localhost:3001')
  .action(async (options) => {
    if (!options.email || !options.password) {
      console.error('Missing required options. Use: relay login --email <email> --password <password>');
      process.exit(1);
    }
    await login(options.email, options.password, options.baseUrl);
  });

// Logout command
program
  .command('logout')
  .description('Clear stored authentication token')
  .action(async () => {
    await logout();
  });

// Run command
program
  .command('run <capability-id>')
  .description('Execute a capability')
  .option('-w, --workspace <id>', 'Workspace ID')
  .option('-i, --input <json>', 'Input data as JSON')
  .option('-t, --timeout <ms>', 'Timeout in milliseconds', '60000')
  .action(async (capabilityId, options) => {
    await run(capabilityId, {
      workspace: options.workspace,
      input: options.input,
      timeout: parseInt(options.timeout, 10),
    });
  });

// Runs command
program
  .command('runs')
  .description('List recent run history')
  .option('-w, --workspace <id>', 'Workspace ID')
  .option('-l, --limit <number>', 'Number of runs to display', '20')
  .action(async (options) => {
    await runs({
      workspace: options.workspace,
      limit: parseInt(options.limit, 10),
    });
  });

program.parse(process.argv);

if (process.argv.length === 2) {
  program.outputHelp();
}
