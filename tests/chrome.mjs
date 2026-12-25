// Keeps one headless Chrome open for the browser tests, with its profile inside tests/output.
// Windows uses the real graphics card. Linux (cloud) uses software WebGL: open pages with ?3d=high to see the 3D there.
import { spawn } from 'node:child_process'; import { existsSync } from 'node:fs'; import { join } from 'node:path'; import { chromium } from 'playwright-core';
const win = process.platform === 'win32';
const exe = [process.env.CHROME, win && 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/opt/pw-browsers/chromium', chromium.executablePath()].find(p => p && existsSync(p));
if (!exe) { console.error('No Chrome found. Run: npx playwright-core install --with-deps chromium'); process.exit(1); }
const gpu = win ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const c = spawn(exe, ['--headless=new', '--remote-debugging-port=9333', `--user-data-dir=${join(import.meta.dirname, 'output', 'chrome')}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', '--disable-sync', ...gpu, '--hide-scrollbars', 'about:blank'], { stdio: 'inherit' });
c.on('exit', x => process.exit(x ?? 0)); process.on('SIGTERM', () => c.kill());
