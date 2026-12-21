import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { CHAPTERS, LETTER } from '../src/doomsday-clock/content.js';

const require = createRequire(import.meta.url);
const playwrightPath =
  process.env.PLAYWRIGHT_MODULE ||
  'C:/Users/keith/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core';
const { chromium } = require(playwrightPath);

const LIVE_URL = process.env.VERIFY_URL || '';
const root = path.resolve('.firebase-hosting/main');
const mime = {
  '.html': 'text/html;charset=utf-8',
  '.js': 'text/javascript;charset=utf-8',
  '.css': 'text/css;charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

const MODES = process.env.VERIFY_LIVE
  ? [
      { name: '390x844', w: 390, h: 844 },
      { name: '667x375-landscape', w: 667, h: 375 },
      { name: '1440x900', w: 1440, h: 900 },
    ]
  : [
      { name: '320x568', w: 320, h: 568 },
      { name: '360x640', w: 360, h: 640 },
      { name: '375x667', w: 375, h: 667 },
      { name: '390x844', w: 390, h: 844 },
      { name: '430x932', w: 430, h: 932 },
      { name: '667x375-landscape', w: 667, h: 375 },
      { name: '844x390-landscape', w: 844, h: 390 },
      { name: '768x1024', w: 768, h: 1024 },
      { name: '1024x768', w: 1024, h: 768 },
      { name: '1280x720', w: 1280, h: 720 },
      { name: '1366x768', w: 1366, h: 768 },
      { name: '1440x900', w: 1440, h: 900 },
      { name: '1920x1080', w: 1920, h: 1080 },
      { name: '390x844-130pct', w: 390, h: 844, fontScale: 1.3 },
      { name: '390x844-200pct', w: 390, h: 844, fontScale: 2.0 },
      { name: '390x420-keyboard', w: 390, h: 420, keyboardOnly: true },
    ];

let timeFetches = 0;
let server;
let baseUrl = LIVE_URL;

if (!LIVE_URL) {
  server = http.createServer(async (req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    if (urlPath === '/date/api/doomsday-clock/time') {
      timeFetches++;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ now: Date.parse('2026-12-21T23:11:00+08:00') }));
    }
    if (urlPath === '/date/api/doomsday-clock/capabilities') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ sharingEnabled: true }));
    }
    if (urlPath === '/date/api/doomsday-clock/journey/state') {
      const now = Date.parse('2026-12-21T23:11:00+08:00');
      res.writeHead(401, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'sign_in_required', now }));
    }
    let filePath = path.join(root, urlPath === '/' ? 'index.html' : urlPath);
    if (urlPath.endsWith('/')) filePath = path.join(filePath, 'index.html');
    try {
      const stat = await fs.stat(filePath);
      if (stat.isDirectory()) filePath = path.join(filePath, 'index.html');
      const data = await fs.readFile(filePath);
      res.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream' });
      res.end(data);
    } catch {
      const data = await fs.readFile(path.join(root, 'index.html'));
      res.writeHead(200, { 'Content-Type': 'text/html;charset=utf-8' });
      res.end(data);
    }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
}

async function waitForVisibleImages(page) {
  await page.evaluate(() =>
    Promise.all(
      [...document.querySelectorAll('.dc-page img')]
        .filter(img => img.getBoundingClientRect().width > 0 && !img.complete)
        .map(
          img =>
            new Promise(res => {
              img.addEventListener('load', res, { once: true });
              img.addEventListener('error', res, { once: true });
              setTimeout(res, 10000);
            }),
        ),
    ),
  );
}

async function assertFitsViewport(page, label) {
  const result = await page.evaluate(() => {
    const ih = window.innerHeight;
    const iw = window.innerWidth;
    const docSH = document.documentElement.scrollHeight;
    const docSW = document.documentElement.scrollWidth;
    const bodySH = document.body.scrollHeight;
    const hasRail = Boolean(document.querySelector('.dc-step-rail, .dc-step-btn, .dc-progress-wrap'));

    const controls = [...document.querySelectorAll('.dc-page button, .dc-page a, .dc-page input, .dc-page select')]
      .filter(el => {
        const st = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 0 && r.height > 0;
      });

    const outOfBounds = controls
      .map(el => {
        const r = el.getBoundingClientRect();
        return {
          t: (el.getAttribute('aria-label') || el.textContent || el.id || el.tagName).trim().slice(0, 28),
          top: Math.round(r.top),
          bottom: Math.round(r.bottom),
          left: Math.round(r.left),
          right: Math.round(r.right),
        };
      })
      .filter(c => c.top < -2 || c.bottom > ih + 2 || c.left < -2 || c.right > iw + 2);

    const smallControls = controls
      .filter(el => el.tagName !== 'INPUT')
      .map(el => {
        const r = el.getBoundingClientRect();
        return {
          t: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 24),
          w: Math.round(r.width),
          h: Math.round(r.height),
        };
      })
      .filter(c => c.h < 43.5);

    const clippedCards = [...document.querySelectorAll('.dc-story-card, .dc-letter-folio, .dc-pass-card, .dc-journey-panel, .dc-stage')]
      .map(el => ({ cls: el.className.split(' ')[0], sh: el.scrollHeight, ch: el.clientHeight, sw: el.scrollWidth, cw: el.clientWidth }))
      .filter(c => c.sh > c.ch + 2 || c.sw > c.cw + 2);

    const nestedScrollers = [...document.querySelectorAll('.dc-page *')]
      .filter(el => !el.classList.contains('dc-map-stage') && !el.closest('.dc-map-stage'))
      .filter(el => {
        const st = getComputedStyle(el);
        return /(auto|scroll)/.test(st.overflowY) && el.scrollHeight > el.clientHeight + 2;
      })
      .map(el => el.className);

    const brokenImgs = [...document.querySelectorAll('.dc-page img')]
      .filter(img => {
        const r = img.getBoundingClientRect();
        return r.width > 0 && (!img.complete || img.naturalWidth === 0);
      })
      .map(img => img.getAttribute('src'));

    return { ih, iw, docSH, docSW, bodySH, hasRail, outOfBounds, smallControls, clippedCards, nestedScrollers, brokenImgs, scrollY: window.scrollY };
  });

  assert.equal(result.hasRail, false, `${label}: numbered rail still exists`);
  assert.ok(result.docSH <= result.ih + 1, `${label}: doc scrollHeight ${result.docSH} > ${result.ih}`);
  assert.ok(result.bodySH <= result.ih + 1, `${label}: body scrollHeight ${result.bodySH} > ${result.ih}`);
  assert.ok(result.docSW <= result.iw + 1, `${label}: doc scrollWidth ${result.docSW} > ${result.iw}`);
  assert.deepEqual(result.outOfBounds, [], `${label}: controls out of viewport: ${JSON.stringify(result.outOfBounds)}`);
  assert.deepEqual(result.smallControls, [], `${label}: small controls: ${JSON.stringify(result.smallControls)}`);
  assert.deepEqual(result.clippedCards, [], `${label}: clipped cards: ${JSON.stringify(result.clippedCards)}`);
  assert.deepEqual(result.nestedScrollers, [], `${label}: nested scrollers: ${JSON.stringify(result.nestedScrollers)}`);
  assert.deepEqual(result.brokenImgs, [], `${label}: broken imgs: ${JSON.stringify(result.brokenImgs)}`);
  assert.equal(result.scrollY, 0, `${label}: window scrolled`);
}

const browser = await chromium.launch({ headless: true });
const errors = [];
const failures = [];

try {
  for (const mode of MODES) {
    timeFetches = 0;
    const context = await browser.newContext({ viewport: { width: mode.w, height: mode.h }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(`${mode.name}: ${e.message}`));

    try {
      const startHash = mode.keyboardOnly ? '#journey' : '';
      await page.goto(`${baseUrl}/doomsday-clock/${startHash}`, { waitUntil: 'networkidle' });
      if (mode.fontScale) {
        await page.addStyleTag({ content: `html { font-size: ${Math.round(mode.fontScale * 100)}% !important; }` });
        await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
        await page.waitForTimeout(160);
      }

      if (mode.keyboardOnly) {
        await assertFitsViewport(page, `${mode.name} journey-signin`);
        // Confirm invite code input is visible & reachable without scrolling
        const inputVisible = await page.locator('#dc-invite-code').isVisible();
        assert.equal(inputVisible, true, `${mode.name}: invite input not visible`);
        console.log(`${mode.name} PASS`);
        await context.close();
        continue;
      }

      // Walk entire wizard from Scene 1 through final Letter page using Continue button
      const collectedLetter = [];
      const collectedChapters = new Map();
      let safety = 0;
      let prevScene = '';
      let pageTextSeen = new Set();

      while (safety++ < 120) {
        await page.waitForTimeout(100);
        await waitForVisibleImages(page);
        const state = await page.evaluate(() => {
          const scene = document.querySelector('.dc-page')?.getAttribute('data-scene') || '';
          const h1 = document.querySelector('h1')?.textContent?.trim() || '';
          const blocks = [...document.querySelectorAll('.dc-story-blocks p, .dc-letter-body p')].map(p => p.textContent.trim());
          return { scene, h1, blocks };
        });

        await assertFitsViewport(page, `${mode.name} ${state.scene}#${safety}`);

        // Collect verbatim text to verify 100% coverage with zero omissions
        if (state.scene.startsWith('chapter-')) {
          const key = state.scene;
          const prev = collectedChapters.get(key) || [];
          const sig = `${key}|${state.blocks.join('||')}`;
          if (!pageTextSeen.has(sig)) {
            pageTextSeen.add(sig);
            collectedChapters.set(key, [...prev, ...state.blocks]);
          }
        }
        if (state.scene === 'letter') {
          const sig = `letter|${state.blocks.join('||')}`;
          if (!pageTextSeen.has(sig)) {
            pageTextSeen.add(sig);
            collectedLetter.push(...state.blocks);
          }
        }

        // Wheel check must NOT scroll window
        await page.mouse.wheel(0, 400);
        const sy = await page.evaluate(() => window.scrollY);
        assert.equal(sy, 0, `${mode.name} ${state.scene}: wheel shifted window scrollY=${sy}`);

        const continueBtn = page.locator('.dc-bottom-bar button', { hasText: 'Continue' });
        if ((await continueBtn.count()) === 0) break;
        prevScene = state.scene;
        await continueBtn.click();
      }

      // Verify 100% verbatim coverage of every chapter & letter paragraph
      const expectedLetter = LETTER.join(' ').replace(/\s+/g, ' ').trim();
      const gotLetter = collectedLetter.join(' ').replace(/\s+/g, ' ').trim();
      assert.equal(gotLetter, expectedLetter, `${mode.name}: letter text mismatch or truncated`);

      for (const ch of CHAPTERS) {
        const expectedCh = [ch.body, ch.note].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
        const gotCh = (collectedChapters.get(`chapter-${ch.id}`) || []).join(' ').replace(/\s+/g, ' ').trim();
        assert.equal(gotCh, expectedCh, `${mode.name}: chapter ${ch.id} text mismatch`);
      }

      // Verify named Menu reaches Clocks directly
      await page.getByRole('button', { name: 'Menu' }).click();
      await assertFitsViewport(page, `${mode.name} menu-open`);
      await page.locator('.dc-menu-item', { hasText: 'Clocks' }).click();
      await page.waitForTimeout(80);
      assert.equal(await page.getAttribute('.dc-page', 'data-scene'), 'clocks');

      if (!LIVE_URL) assert.equal(timeFetches, 1, `${mode.name}: duplicate /time fetches (${timeFetches})`);
      console.log(`${mode.name} PASS (steps=${safety})`);
    } catch (err) {
      failures.push(`${mode.name}: ${err.message}`);
      console.error(`${mode.name} FAIL:`, err.message);
    } finally {
      await context.close();
    }
  }

  assert.deepEqual(errors, [], `Page errors: ${JSON.stringify(errors)}`);
  assert.deepEqual(failures, [], `Viewport failures:\n${failures.join('\n')}`);
  console.log(`ALL_${MODES.length}_MODES_VERTICAL_FIT_PASSED`);
} finally {
  await browser.close();
  server?.close();
}
