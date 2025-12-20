#!/usr/bin/env node

import { Command } from 'commander';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createCommand } from '../lib/commands/create.js';
import { readCommand } from '../lib/commands/read.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read package.json for version
const packageJson = JSON.parse(
  readFileSync(join(__dirname, '../package.json'), 'utf8')
);

const program = new Command();

program
  .name('forget')
  .description('CLI tool for creating and reading self-destructing encrypted notes')
  .version(packageJson.version);

// Create command
program
  .command('create <text>')
  .description('Create a new encrypted note')
  .option('-u, --url <url>', 'Backend URL', 'http://localhost:8081')
  .action(createCommand);

// Read command
program
  .command('read <urlOrNoteId> [key]')
  .description('Read and decrypt a note (provide full URL or noteId + key)')
  .option('-u, --url <url>', 'Backend URL (when using noteId + key)', 'http://localhost:8081')
  .action(readCommand);

// Parse arguments
program.parse();
