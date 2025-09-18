#!/usr/bin/env node

import { Command } from 'commander';
import { sourceCommand } from './commands/source';
import { planCommand } from './commands/plan';
import { extractCommand } from './commands/extract';
import { shareCommand } from './commands/share';
import { connectCommand } from './commands/connect';
import { sqlCommand } from './commands/sql';
import { seedCommand } from './commands/seed';
import { importCommand } from './commands/import';
import { snapshotCommand } from './commands/snapshot';
import { diffCommand } from './commands/diff';
import { resetCommand } from './commands/reset';
import { promoteCommand } from './commands/promote';
import { loginCommand, registerCommand, logoutCommand, whoamiCommand } from './commands/login';
import { ConfigManager } from './utils/config';
import chalk from 'chalk';

const program = new Command();

program
  .name('sandboxdb')
  .description('CLI for extracting safe, minimal, and shareable database slices')
  .version('0.1.0');

// Authentication
program.addCommand(loginCommand);
program.addCommand(registerCommand);
program.addCommand(logoutCommand);
program.addCommand(whoamiCommand);

// Core workflow commands
program.addCommand(sourceCommand);
program.addCommand(planCommand);
program.addCommand(extractCommand);
program.addCommand(shareCommand);
program.addCommand(connectCommand);

// Sandbox operations
program.addCommand(sqlCommand);
program.addCommand(seedCommand);
program.addCommand(importCommand);

// Version control
program.addCommand(snapshotCommand);
program.addCommand(diffCommand);
program.addCommand(resetCommand);
program.addCommand(promoteCommand);

// Show banner if no command provided
if (process.argv.length <= 2) {
  showBanner();
} else {
  program.parse();
}

function showBanner() {
  const config = new ConfigManager();
  const isLoggedIn = config.isLoggedIn();
  const currentUser = config.getCurrentUser();

  console.log('');

  // SANDBOXDB ASCII Art with gradient colors
  const lines = [
    '░██████╗░█████╗░███╗░░██╗██████╗░██████╗░░█████╗░██╗░░██╗██████╗░██████╗░',
    '██╔════╝██╔══██╗████╗░██║██╔══██╗██╔══██╗██╔══██╗╚██╗██╔╝██╔══██╗██╔══██╗',
    '╚█████╗░███████║██╔██╗██║██║░░██║██████╦╝██║░░██║░╚███╔╝░██║░░██║██████╦╝',
    '░╚═══██╗██╔══██║██║╚████║██║░░██║██╔══██╗██║░░██║░██╔██╗░██║░░██║██╔══██╗',
    '██████╔╝██║░░██║██║░╚███║██████╔╝██████╦╝╚█████╔╝██╔╝╚██╗██████╔╝██████╦╝',
    '╚═════╝░╚═╝░░╚═╝╚═╝░░╚══╝╚═════╝░╚═════╝░░╚════╝░╚═╝░░╚═╝╚═════╝░╚═════╝░'
  ];

  // Apply gradient colors from red to yellow
  const colors = ['#FF4757', '#FF6B35', '#FF8E53', '#FFA726', '#FFD93D', '#FFE066'];

  lines.forEach((line, index) => {
    console.log(chalk.hex(colors[index] || colors[colors.length - 1])(line));
  });

  console.log('');

  // Show current directory info
  const currentDir = process.cwd().replace(/\\\\/g, '/').split('/').pop() || 'sandboxdb';
  console.log(chalk.dim(`workspace: ${chalk.cyan(currentDir)} ${chalk.dim('→ main')} ${chalk.gray('(active)')}`));
  console.log('');

  // Show status information
  const statusItems = [];

  if (isLoggedIn) {
    statusItems.push(chalk.green('●') + ` ${chalk.cyan(currentUser)} authenticated`);
  } else {
    statusItems.push(chalk.red('●') + ' Not authenticated');
  }

  statusItems.push(chalk.yellow('●') + ' 3 sources configured');
  statusItems.push(chalk.blue('●') + ' 0 active sandboxes');

  statusItems.forEach(item => console.log(item));
  console.log('');

  // Show quick start hints
  console.log(chalk.dim('Hit') + chalk.cyan(' sandboxdb --help ') + chalk.dim('to explore all commands'));
  if (!isLoggedIn) {
    console.log(chalk.dim('Hit') + chalk.cyan(' sandboxdb login ') + chalk.dim('to authenticate'));
  } else {
    console.log(chalk.dim('Hit') + chalk.cyan(' sandboxdb source list ') + chalk.dim('to view sources'));
  }
  console.log('');
}