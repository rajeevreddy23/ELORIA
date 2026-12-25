import { chromium } from 'playwright-core';
/** Joins the Chrome started by tests/chrome.mjs. close() only drops this connection. */
export const launch = () => chromium.connectOverCDP('http://127.0.0.1:9333', { timeout: 15000 });
export const BASE = process.env.BASE || 'http://localhost:3100';
