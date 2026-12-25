// Keeps one headless Chrome open for the browser tests, with its profile on D: and the real graphics card.
import { spawn } from 'node:child_process'; import { join } from 'node:path';
const exe = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const c = spawn(exe, ['--headless=new', '--remote-debugging-port=9333', `--user-data-dir=${join(import.meta.dirname, 'output', 'chrome')}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', '--disable-sync', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars', 'about:blank'], { stdio: 'inherit' });
c.on('exit', x => process.exit(x ?? 0)); process.on('SIGTERM', () => c.kill());
