import { spawn } from 'node:child_process';
import net from 'node:net';
import process from 'node:process';

let isShuttingDown = false;

const commands = [
  ...(await isPortOpen(8000)
    ? []
    : [
        {
          name: 'api',
          command: 'php',
          args: ['artisan', 'serve', '--host=127.0.0.1', '--port=8000'],
          cwd: 'backend',
        },
      ]),
  {
    name: 'web',
    command: process.execPath,
    args: ['node_modules/next/dist/bin/next', 'dev'],
    cwd: '.',
  },
];

if (commands.every(({ name }) => name !== 'api')) {
  console.log('[api] http://127.0.0.1:8000 is already running');
}

const children = commands.map(({ name, command, args, cwd }) => {
  const child = spawn(command, args, {
    cwd,
    stdio: ['inherit', 'pipe', 'pipe'],
    shell: false,
    windowsHide: true,
  });

  child.stdout.on('data', (chunk) => {
    process.stdout.write(`[${name}] ${chunk}`);
  });

  child.stderr.on('data', (chunk) => {
    process.stderr.write(`[${name}] ${chunk}`);
  });

  child.on('exit', (code, signal) => {
    if (isShuttingDown) return;
    console.log(`[${name}] exited with ${signal ?? `code ${code}`}`);
    shutdown(code ?? 1);
  });

  return child;
});

function shutdown(code = 0) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  for (const child of children) {
    if (!child.killed) child.kill();
  }

  setTimeout(() => process.exit(code), 200);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

function isPortOpen(port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: '127.0.0.1', port, timeout: 500 });

    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });

    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });

    socket.on('error', () => {
      resolve(false);
    });
  });
}
