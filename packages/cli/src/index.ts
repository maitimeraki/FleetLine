#!/usr/bin/env node
// Relay Control Plane - CLI Tool

import { program } from 'commander';

program
  .name('relay')
  .description('Relay Control Plane CLI')
  .version('0.1.0');

program.parse(process.argv);
