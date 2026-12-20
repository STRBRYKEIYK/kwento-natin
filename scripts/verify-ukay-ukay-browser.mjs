import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || 'playwright',
);
const host = process.env.UKAY_VERIFY_HOST || 'http://127.0.0.1:4173';
const output = 'artifacts/ukay-ukay';
const viewports = process.env.UKAY_VIEWPORTS
  ? process.env.UKAY_VIEWPORTS.split(',').map(v => v.split('x').map(Number))
  : [
      [320, 568],
      [375, 812],
      [390, 844],
      [430, 932],
      [768, 1024],
      [1024, 768],
      [1440, 900],
      [1920, 1080],
    ];

await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const errors = [];
const report = [];

async function assertLayout(page, width, label) {
  const result = await page.evaluate(() => {
    const scrollWidth = document.documentElement.scrollWidth;
    const innerW = window.innerWidth;
    const smallControls = [...document.querySelectorAll('.uk-page button, .uk-page a')]
      .filter(el => {
        const style = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        return (
          style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          box.width > 0 &&
          box.height > 0
        );
      })
      .map(el => {
        const box = el.getBoundingClientRect();
        return {
          text: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40),
          w: Math.round(box.width),
          h: Math.round(box.height),
        };
      })
      .filter(c => c.w < 43.5 || c.h < 43.5);

    const brokenImgs = [...document.querySelectorAll('.uk-page img')]
      .filter(img => {
        const box = img.getBoundingClientRect();
        return box.width > 0 && img.complete && img.naturalWidth === 0;
      })
      .map(img => img.getAttribute('src'));

    return { scrollWidth, innerW, smallControls, brokenImgs };
  });

  assert.ok(
    result.scrollWidth <= result.innerW + 1,
    `${width}px ${label}: horizontal overflow (${result.scrollWidth} > ${result.innerW})`,
  );
  assert.deepEqual(result.smallControls, [], `${width}px ${label}: undersized controls`);
  assert.deepEqual(result.brokenImgs, [], `${width}px ${label}: broken images`);
}

try {
  for (const [width, height] of viewports) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 768,
      hasTouch: width < 768,
      reducedMotion: 'reduce',
      acceptDownloads: true,
    });
    page.on('pageerror', err => errors.push(`[${width}] pageerror: ${err.message}`));
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(`[${width}] console.error: ${msg.text()}`);
    });

    await page.goto(`${host}/ukay-ukay/`, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { level: 1 }).waitFor();
    await assertLayout(page, width, 'hero');

    // Step 1 — Color Palette FIRST (Doomsday Green)
    await page.locator('#palette').scrollIntoViewIfNeeded();
    await page.locator('#palette').getByRole('radio', { name: /Doomsday Green/i }).click();
    await page.getByText(/GREEN NA GREEN PARA SA WEDNESDAY/i).waitFor();
    await assertLayout(page, width, 'palette');

    if ([320, 390, 1440].includes(width)) {
      await page.screenshot({ path: `${output}/${width}-palette.png`, fullPage: false });
    }

    // Direct letter path check before selecting clothes
    await page.locator('.uk-hero').getByRole('button', { name: 'Basahin muna ang sulat' }).click();
    await page.getByText('KAHIT ANONG DAMIT PA ANG MAPILI NATIN').waitFor();
    await assertLayout(page, width, 'direct-letter');

    // Replay reset back to Step 1 Palette
    await page.getByRole('button', { name: 'Ulit tayo' }).click();
    await page.getByRole('heading', { name: /Anong color palette natin/i }).waitFor();

    // Auto-match via Doomsday Green preset
    await page.locator('#palette').getByRole('radio', { name: /Doomsday Green/i }).click();
    await page.getByRole('button', { name: 'Auto-match our outfits' }).click();

    // Step 2 — Verify Doomsday Green strictly filters Chico's rack, and toggle works
    await page.locator('#fitting').scrollIntoViewIfNeeded();
    assert.equal(
      await page.locator('#fitting').getByRole('radio', { name: /Navy quarter zip/i }).count(),
      0,
      `${width}px: off-palette Navy quarter zip should be hidden under Doomsday Green`,
    );
    await page.locator('#fitting').getByRole('button', { name: 'Tingnan lahat ng damit' }).click();
    await page.locator('#fitting').getByRole('radio', { name: /Navy quarter zip/i }).waitFor();
    await page.locator('#fitting').getByRole('button', { name: 'Doomsday Green lang' }).click();
    assert.equal(
      await page.locator('#fitting').getByRole('radio', { name: /Navy quarter zip/i }).count(),
      0,
    );
    await page.locator('#fitting').getByRole('radio', { name: /Forest green long sleeves/i }).click();
    await assertLayout(page, width, 'chico-fitting');
    if ([390, 1440].includes(width)) {
      await page.waitForTimeout(150);
      await page.screenshot({ path: `${output}/${width}-fitting-filtered.png`, fullPage: false });
    }

    // Step 3 — Style Chica (test one-piece dress notice + Green & white long sleeves + Ivory skirt + Cream ballet flats)
    await page.locator('#chica-fitting').scrollIntoViewIfNeeded();
    await page.locator('#chica-fitting').getByRole('radio', { name: /Sage floral midi dress/i }).click();
    await page.locator('#uk-chica-tab-bottom').click();
    await page.getByText(/One-piece dress ang pinili mo!/i).waitFor();
    await page.locator('#uk-chica-tab-top').click();
    await page.locator('#chica-fitting').getByRole('radio', { name: /Green & white long sleeves/i }).click();
    await page.locator('#uk-chica-tab-finalTouch').click();
    await page.locator('#chica-fitting').getByRole('radio', { name: /Cream ballet flats/i }).click();
    await assertLayout(page, width, 'chica-fitting');

    if ([320, 390, 1440].includes(width)) {
      await page.waitForTimeout(200);
      await page.screenshot({ path: `${output}/${width}-chica.png`, fullPage: false });
    }

    // Step 4 — Couple Reveal
    await page.locator('#lookbook').scrollIntoViewIfNeeded();
    await page.getByRole('heading', { name: /Ready na po ang couple OOTD natin!/i }).waitFor();
    await assertLayout(page, width, 'couple-reveal');

    if ([320, 390, 1440].includes(width)) {
      await page.waitForTimeout(200);
      await page.screenshot({ path: `${output}/${width}-reveal.png`, fullPage: false });
    }

    // Step 5 — Real Couple PNG Canvas Export (on 390 & 1440)
    await page.locator('#keepsake').scrollIntoViewIfNeeded();
    await assertLayout(page, width, 'couple-keepsake');

    if (width === 390 || width === 1440) {
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${output}/${width}-keepsake-couple.png`, fullPage: false });
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: 'Save lookbook' }).click(),
      ]);
      const stream = await download.createReadStream();
      const chunks = [];
      for await (const chunk of stream) chunks.push(chunk);
      const buffer = Buffer.concat(chunks);
      assert.ok(buffer.length > 50_000, `${width}px: exported Couple PNG too small (${buffer.length} bytes)`);
      assert.equal(buffer[0], 0x89, 'Not a valid PNG header');
      assert.equal(buffer.subarray(1, 4).toString('ascii'), 'PNG', 'Not a valid PNG signature');
      if (width === 1440) {
        await writeFile(`${output}/exported-couple-card.png`, buffer);
      }
    }

    // Step 6 — Pocket Letter with couple + Doomsday Green margin note
    await page.getByRole('button', { name: 'Buksan ang munting sulat' }).click();
    await page.getByText(/Forest green long sleeves ang pinili mo po!/i).waitFor();
    await page.getByText(/Green & white long sleeves para sa magandang asawa ko/i).waitFor();
    await assertLayout(page, width, 'pocket-open');

    // Verify "Chico lang muna" cleanly switches back to solo reveal
    await page.getByRole('button', { name: 'Chico lang muna' }).click();
    await page.getByRole('heading', { name: /Ready na po ang model mo!/i }).waitFor();

    report.push({ width, height, overflow: false, controls44: true, imagesOk: true, coupleFlow: true });
    console.log(`PASS ${width}x${height}`);
    await page.close();
  }

  // Test failed-image resilience (letter still opens and reads cleanly)
  const failPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await failPage.route(/\.(?:webp|svg)$/, route => route.abort());
  await failPage.goto(`${host}/ukay-ukay/`, { waitUntil: 'domcontentloaded' });
  await failPage.locator('.uk-hero').getByRole('button', { name: 'Basahin muna ang sulat' }).click();
  await failPage.getByText('May nakatago pala sa pocket ko, ASAWAAAA.').waitFor();
  await failPage.close();
  console.log('PASS failed-image fallback: direct letter still opens cleanly');

  assert.deepEqual(errors, [], `Browser errors detected:\n${errors.join('\n')}`);
  await writeFile(`${output}/verification.json`, JSON.stringify({ host, report, errors }, null, 2));
} finally {
  await browser.close();
}
