const { spawn } = require('child_process');
const path = require('path');

if (process.env.PORT) {
  process.env.RCT_METRO_PORT = process.env.PORT;
}

const cliPath = path.join(__dirname, '..', 'node_modules', 'expo', 'bin', 'cli');
const child = spawn(process.execPath, [cliPath, 'start', '--web'], { stdio: 'inherit', env: process.env });

child.on('exit', (code) => process.exit(code ?? 0));
