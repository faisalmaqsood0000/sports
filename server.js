import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const bundlePath = path.resolve(__dirname, 'server.bundle.mjs');
const entryDistIndex = path.resolve(__dirname, 'dist', 'index.html');
const cwdDistIndex = path.resolve(process.cwd(), 'dist', 'index.html');

const hasFrontend = fs.existsSync(entryDistIndex) || fs.existsSync(cwdDistIndex);
const hasBackendBundle = fs.existsSync(bundlePath);

if (!hasFrontend || !hasBackendBundle) {
  const viteBin = path.resolve(
    __dirname,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'vite.cmd' : 'vite'
  );
  const esbuildBin = path.resolve(
    __dirname,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'esbuild.cmd' : 'esbuild'
  );

  if (fs.existsSync(viteBin) && fs.existsSync(esbuildBin)) {
    console.log(
      'Compiled production build artifacts missing at startup; running "npm run build" before starting server...'
    );
    const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    const buildResult = spawnSync(npmCmd, ['run', 'build'], {
      cwd: __dirname,
      stdio: 'inherit',
      env: { ...process.env },
    });
    if (buildResult.status !== 0) {
      console.error('Automatic pre-start build failed.');
      process.exit(buildResult.status ?? 1);
    }
  } else {
    console.error(
      `Missing production build artifacts (dist/index.html: ${hasFrontend}, server.bundle.mjs: ${hasBackendBundle}) and build dependencies are not installed. Deploy a prebuilt package containing dist/ and server.bundle.mjs or configure "npm run build" in your Hostinger build step.`
    );
    process.exit(1);
  }
}

process.env.NODE_ENV = 'production';

import(pathToFileURL(bundlePath).href).catch((error) => {
  console.error('Application startup failed:', error);
  process.exitCode = 1;
});
