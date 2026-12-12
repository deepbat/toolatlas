// Shared browser harness for the regression suites: one preview server, one
// browser, a tiny pass/fail counter and a shared catalogue.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

export const BASE = process.env.E2E_BASE_URL || 'http://127.0.0.1:4173/toolatlas';

export async function startServer() {
  if (process.env.E2E_BASE_URL) return null;
  const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1'], { stdio: 'ignore' });
  for (let i = 0; i < 150; i++) {
    try { if ((await fetch(BASE + '/')).ok) break; } catch { /* retry */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  return server;
}

export async function catalogue() {
  const raw = JSON.parse(await readFile('dist/catalog.json', 'utf8'));
  return raw.tools ?? raw;
}

export function report() {
  let passed = 0;
  const failures = [];
  const test = async (name, fn) => {
    try {
      await fn();
      passed++;
      console.log('PASS ' + name);
    } catch (e) {
      failures.push(name + ': ' + e.message);
      console.error('FAIL ' + name + ': ' + e.message);
    }
  };
  const finish = () => {
    console.log(`${passed} passed, ${failures.length} failed`);
    if (failures.length) process.exitCode = 1;
  };
  return { test, finish, failures, get passed() { return passed; } };
}

export { chromium, assert };
