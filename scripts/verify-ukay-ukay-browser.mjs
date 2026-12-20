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
      [360, 740],
      [375, 667],
      [375, 812],
      [390, 844],
      [412, 915],
      [430, 932],
      [768, 1024],
      [1024, 768],
      [1280, 720],
      [1440, 900],
      [1920, 1080],
    ];

await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const errors = [];
const report = [];

async function assertLayout(page, width, height, label) {
  const result = await page.evaluate(() => {
    const scrollWidth = document.documentElement.scrollWidth;
    const scrollHeight = document.documentElement.scrollHeight;
    const innerW = window.innerWidth;
    const innerH = window.innerHeight;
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

    const svgGarments = [...document.querySelectorAll('.uk-item-card img, .uk-board-slot img')]
      .map(img => img.getAttribute('src') || '')
      .filter(src => /\.svg(?:$|\?)/i.test(src));

    return { scrollWidth, scrollHeight, innerW, innerH, smallControls, brokenImgs, svgGarments };
  });

  assert.ok(
    result.scrollWidth <= result.innerW + 1,
    `${width}x${height} ${label}: horizontal overflow (${result.scrollWidth} > ${result.innerW})`,
  );
  assert.ok(
    result.scrollHeight <= result.innerH + 1,
    `${width}x${height} ${label}: vertical overflow (${result.scrollHeight} > ${result.innerH})`,
  );
  assert.deepEqual(
    result.smallControls,
    [],
    `${width}x${height} ${label}: undersized controls: ${JSON.stringify(result.smallControls)}`,
  );
  assert.deepEqual(result.brokenImgs, [], `${width}x${height} ${label}: broken images`);
  assert.deepEqual(result.svgGarments, [], `${width}x${height} ${label}: cartoonish SVG garment found`);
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
    page.on('pageerror', err => errors.push(`[${width}x${height}] pageerror: ${err.message}`));
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(`[${width}x${height}] console.error: ${msg.text()}`);
    });

    await page.goto(`${host}/ukay-ukay/`, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { level: 1 }).waitFor();
    assert.equal(await page.locator('#palette').count(), 0);
    // Verify music button exists and meets >= 44x44px
    const musicBtn = page.locator('.uk-bgm-btn');
    await musicBtn.waitFor();
    await assertLayout(page, width, height, 'invitation');
    if ([320, 390, 1280, 1440].includes(width)) {
      await page.screenshot({ path: `${output}/${width}-invitation.png`, fullPage: false });
    }

    // Direct letter path check
    await page.getByRole('button', { name: 'Basahin muna ang sulat' }).click();
    await page.getByText('KAHIT ANONG DAMIT PA ANG MAPILI NATIN').waitFor();
    await assertLayout(page, width, height, 'direct-letter');

    // Replay resets to Step 1: Palette
    await page.getByRole('button', { name: 'Ulit tayo' }).click();
    await page.getByRole('heading', { name: /Anong color palette natin/i }).waitFor();

    // Step 1 — Doomsday Green
    await page.getByRole('radio', { name: /Doomsday Green/i }).click();
    await page.getByText(/GREEN NA GREEN PARA SA WEDNESDAY/i).waitFor();
    await assertLayout(page, width, height, 'palette');
    if ([320, 390, 1280, 1440].includes(width)) {
      await page.screenshot({ path: `${output}/${width}-palette.png`, fullPage: false });
    }

    // Auto-match jumps to Step 2: Chico
    await page.getByRole('button', { name: 'Auto-match our outfits' }).click();
    await page.getByRole('heading', { name: /Anong bagay kay Chico\?/i }).waitFor();
    assert.equal(await page.getByRole('radio', { name: /Navy quarter zip/i }).count(), 0);

    // Filter toggle works
    await page.getByRole('button', { name: 'Tingnan lahat ng damit' }).click();
    await page.getByRole('radio', { name: /Navy quarter zip/i }).waitFor();
    await page.getByRole('button', { name: 'Doomsday Green lang' }).click();
    assert.equal(await page.getByRole('radio', { name: /Navy quarter zip/i }).count(), 0);

    await page.getByRole('radio', { name: /Doomsday Green Classic Polo/i }).waitFor();
    await page.getByRole('radio', { name: /Doomsday Green Corduroy/i }).click();
    await page.waitForTimeout(100);
    await assertLayout(page, width, height, 'chico');
    if ([320, 390, 1280, 1440].includes(width)) {
      await page.screenshot({ path: `${output}/${width}-chico.png`, fullPage: false });
    }

    // Step 2 -> Step 3: Chica
    await page.getByRole('button', { name: 'Sunod: Si Chica' }).click();
    await page.getByRole('heading', { name: /Ikaw naman, ASAWAAAA!/i }).waitFor();
    await page.getByRole('radio', { name: /Sage floral midi dress/i }).click();
    await page.locator('#uk-chica-tab-bottom').click();
    await page.getByText(/One-piece dress ang pinili mo!/i).waitFor();
    await page.locator('#uk-chica-tab-top').click();
    await page.getByRole('radio', { name: /Doomsday Green Corduroy/i }).click();
    await page.locator('#uk-chica-tab-finalTouch').click();
    await page.getByRole('radio', { name: /Cream ballet flats/i }).click();
    await page.locator('#uk-chica-tab-top').click();
    await page.waitForTimeout(120);
    await assertLayout(page, width, height, 'chica');
    if ([320, 390, 1280, 1440].includes(width)) {
      await page.screenshot({ path: `${output}/${width}-chica.png`, fullPage: false });
    }

    // Verify all 6 realistic Chica tops fit cleanly with ZERO scroll on desktop & horizontal carousel on mobile
    await page.getByRole('button', { name: 'Tingnan lahat ng damit' }).click();
    await page.getByRole('radio', { name: /Buttercream cardigan/i }).waitFor();
    await page.waitForTimeout(160);
    await assertLayout(page, width, height, 'chica-all');
    if (width === 1440 || width === 1280) {
      await page.screenshot({ path: `${output}/${width}-chica-all.png`, fullPage: false });
    }
    await page.getByRole('button', { name: 'Doomsday Green lang' }).click();

    // Step 3 -> Step 4: Couple Reveal
    await page.getByRole('button', { name: 'Ito na ang look natin' }).click();
    await page.getByRole('heading', { name: /Ready na po ang couple OOTD natin!/i }).waitFor();
    await page.waitForTimeout(120);
    await assertLayout(page, width, height, 'reveal');
    if ([320, 390, 1280, 1440].includes(width)) {
      await page.screenshot({ path: `${output}/${width}-reveal.png`, fullPage: false });
    }

    // Step 4 -> Step 5: Collector's Lookbook Print Studio
    await page.getByRole('button', { name: 'Gumawa ng lookbook card' }).click();
    await page.getByRole('article', { name: /couple keepsake lookbook card/i }).waitFor();
    await page.waitForTimeout(120);
    await assertLayout(page, width, height, 'keepsake-ivory');
    if ([320, 390, 1280, 1440].includes(width)) {
      await page.screenshot({ path: `${output}/${width}-keepsake.png`, fullPage: false });
    }

    if (width === 1440) {
      const [downloadIvory] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: 'Save lookbook' }).click(),
      ]);
      const bufIvory = Buffer.concat(await (async () => {
        const s = await downloadIvory.createReadStream();
        const c = [];
        for await (const ch of s) c.push(ch);
        return c;
      })());
      assert.ok(bufIvory.length > 50_000, `Ivory PNG too small: ${bufIvory.length}`);
      await writeFile(`${output}/exported-couple-card.png`, bufIvory);

      // Test Noir Film live theme + export
      await page.getByRole('radio', { name: 'Noir Film' }).click();
      await page.waitForTimeout(120);
      await page.screenshot({ path: `${output}/1440-keepsake-noir.png`, fullPage: false });
      const [downloadNoir] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: 'Save lookbook' }).click(),
      ]);
      const bufNoir = Buffer.concat(await (async () => {
        const s = await downloadNoir.createReadStream();
        const c = [];
        for await (const ch of s) c.push(ch);
        return c;
      })());
      assert.ok(bufNoir.length > 50_000, `Noir PNG too small: ${bufNoir.length}`);
      await writeFile(`${output}/exported-couple-noir.png`, bufNoir);
      await page.getByRole('radio', { name: 'Editorial Ivory' }).click();
    }

    // Step 5 -> Step 6: Pocket Letter (closed then open)
    await page.getByRole('button', { name: 'Sunod: Pocket surprise' }).click();
    await page.getByRole('button', { name: 'Buksan ang munting sulat' }).waitFor();
    await assertLayout(page, width, height, 'pocket-closed');
    await page.getByRole('button', { name: 'Buksan ang munting sulat' }).click();
    await page.getByText(/Doomsday Green Corduroy ang pinili mo po!/i).waitFor();
    await page.waitForTimeout(120);
    await assertLayout(page, width, height, 'pocket-open');
    if ([320, 390, 1440].includes(width)) {
      await page.screenshot({ path: `${output}/${width}-pocket.png`, fullPage: false });
    }

    // Verify "Chico lang muna" solo reveal fits zero-scroll too
    await page.getByRole('button', { name: 'Step 3: Para kay Chica' }).click();
    await page.getByRole('button', { name: 'Chico lang muna' }).click();
    await page.getByRole('heading', { name: /Ready na po ang model mo!/i }).waitFor();
    await assertLayout(page, width, height, 'solo-reveal');

    report.push({
      width,
      height,
      overflowX: false,
      overflowY: false,
      controls44: true,
      imagesOk: true,
      zeroSvgGarments: true,
    });
    console.log(`PASS ${width}x${height} (zero scroll X & Y)`);
    await page.close();
  }

  assert.deepEqual(errors, [], `Browser errors detected:\n${errors.join('\n')}`);
  await writeFile(`${output}/verification.json`, JSON.stringify({ host, report, errors }, null, 2));
} finally {
  await browser.close();
}
