#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');

function runCommand(command, cwd = process.cwd()) {
  console.log(`Running: ${command} in ${cwd}`);
  try {
    execSync(command, { stdio: 'inherit', cwd });
  } catch (error) {
    console.error(`Error running command: ${command}`);
    process.exit(1);
  }
}

const action = process.argv[2];

switch (action) {
  case 'setup':
    console.log('🏗️  Setting up SandboxDB...');
    runCommand('npm install');
    runCommand('npm run build');
    console.log('✅ Setup complete!');
    console.log('\n📖 Quick start:');
    console.log('  npm run dev:web    # Start web app (http://localhost:3000)');
    console.log('  npm run dev:server # Start API server (http://localhost:3001)');
    console.log('  npm run cli        # Use CLI tool');
    break;

  case 'dev':
    console.log('🚀 Starting development servers...');
    console.log('📱 Web app: http://localhost:3000');
    console.log('🔗 API server: http://localhost:3001');
    // Start both servers in parallel
    require('child_process').spawn('npm', ['run', 'dev:web'], { stdio: 'inherit' });
    require('child_process').spawn('npm', ['run', 'dev:server'], { stdio: 'inherit' });
    break;

  case 'test-cli':
    console.log('🧪 Testing CLI...');
    runCommand('node packages/cli/dist/index.js --help');
    console.log('✅ CLI is working!');
    break;

  default:
    console.log('Available commands:');
    console.log('  node package-scripts.js setup     # Install and build everything');
    console.log('  node package-scripts.js dev       # Start dev servers');
    console.log('  node package-scripts.js test-cli  # Test CLI');
    break;
}