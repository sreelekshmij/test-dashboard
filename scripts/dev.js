const { spawn } = require('node:child_process');
const path = require('node:path');

const windows = process.platform === 'win32';
const children = [];
let stopping = false;
let exitCode = 0;

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  exitCode = code;
  for (const child of children) {
    if (!child.pid || child.exitCode !== null || child.signalCode !== null) continue;
    try {
      if (windows) child.kill();
      else process.kill(-child.pid, 'SIGTERM');
    } catch (error) {
      if (error.code !== 'ESRCH') console.error('Could not stop a development process.');
    }
  }
  finish();
}

function finish() {
  if (stopping && children.every((child) => child.exitCode !== null || child.signalCode !== null || !child.pid)) {
    process.exitCode = exitCode;
  }
}

for (const name of ['api', 'frontend']) {
  const child = spawn(windows ? 'npm.cmd' : 'npm', ['run', 'dev'], {
    cwd: path.join(__dirname, '..', name),
    stdio: 'inherit',
    detached: !windows,
    shell: windows
  });
  children.push(child);
  child.on('error', () => {
    console.error(`Could not start ${name}. Install its dependencies first.`);
    stop(1);
  });
  child.on('exit', (code) => {
    if (!stopping) stop(code || 1);
    finish();
  });
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
