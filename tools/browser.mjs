// browser.mjs: a headless Chromium for the tools (stamps, budget), using the playwright-core that comes with
// playwright-cli (or PLAYWRIGHT_CORE=<path>). The tools load the game from a running static server:
//   python3 <gamegen>/scripts/serve.py 8731 game   then   node tools/<tool>.mjs --url http://127.0.0.1:8731/
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import path from 'node:path';

export async function launch({ width = 1280, height = 720, gpu = false, phone = false, dpr = 2 } = {}) {
  const require = createRequire(import.meta.url);
  let pw;
  const tries = [process.env.PLAYWRIGHT_CORE, 'playwright-core'];
  try { tries.push(path.join(execSync('npm root -g').toString().trim(), '@playwright/cli/node_modules/playwright-core')); } catch { /* no npm */ }
  for (const t of tries.filter(Boolean)) { try { pw = require(t); break; } catch { /* next */ } }
  if (!pw) throw new Error('playwright-core not found: set PLAYWRIGHT_CORE');
  const browser = await pw.chromium.launch({ headless: true, args: gpu ? ['--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage(phone ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: dpr } : { viewport: { width, height } });
  page.on('pageerror', (e) => console.error('page error:', e.message));
  return { browser, page };
}

// Open the game and wait for the title, frozen (quiet) for stepping.
export async function openGame(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => window.__game && window.__game.state().screen === 'title', null, { timeout: 120000 });
  await page.evaluate(() => window.__game.quiet?.(true));
}
