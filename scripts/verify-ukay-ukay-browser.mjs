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

    const svgGarments = [...document.querySelectorAll('.uk-item-card img, .uk-board-slot img')]
      .map(img => img.getAttribute('src') || '')
      .filter(src => /\.svg(?:$|\?)/i.test(src));

    return { scrollWidth, innerW, smallControls, brokenImgs, svgGarments };
  });

  assert.ok(
    result.scrollWidth <= result.innerW + 1,
    `${width}px ${label}: horizontal overflow (${result.scrollWidth} > ${result.innerW})`,
  );
  assert.deepEqual(result.smallControls, [], `${width}px ${label}: undersized controls`);
  assert.deepEqual(result.brokenImgs, [], `${width}px ${label}: broken images`);
  assert.deepEqual(result.svgGarments, [], `${width}px ${label}: cartoonish SVG garment found`);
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
    // Ensure single-step wizard (invitation only, no fitting rooms rendered simultaneously)
    assert.equal(await page.locator('#palette').count(), 0);
    assert.equal(await page.locator('#fitting').count(), 0);
    await assertLayout(page, width, 'invitation');
    if ([390, 1440].includes(width)) {
      await page.screenshot({ path: `${output}/${width}-invitation.png`, fullPage: false });
    }

    // Direct letter path check before selecting clothes
    await page.getByRole('button', { name: 'Basahin muna ang sulat' }).click();
    await page.getByText('KAHIT ANONG DAMIT PA ANG MAPILI NATIN').waitFor();
    assert.equal(await page.locator('#invitation').count(), 0);
    await assertLayout(page, width, 'direct-letter');

    // Replay resets cleanly to Step 1: Palette
    await page.getByRole('button', { name: 'Ulit tayo' }).click();
    await page.getByRole('heading', { name: /Anong color palette natin/i }).waitFor();
    assert.equal(await page.locator('#fitting').count(), 0);
    assert.equal(await page.locator('#chica-fitting').count(), 0);

    // Step 1 — Doomsday Green
    await page.getByRole('radio', { name: /Doomsday Green/i }).click();
    await page.getByText(/GREEN NA GREEN PARA SA WEDNESDAY/i).waitFor();
    await assertLayout(page, width, 'palette');
    if ([320, 390, 1440].includes(width)) {
      await page.screenshot({ path: `${output}/${width}-palette.png`, fullPage: false });
    }

    // Auto-match jumps directly to Step 2: Chico
    await page.getByRole('button', { name: 'Auto-match our outfits' }).click();
    await page.getByRole('heading', { name: /Anong bagay kay Chico\?/i }).waitFor();
    assert.equal(await page.locator('#palette').count(), 0);
    assert.equal(
      await page.getByRole('radio', { name: /Navy quarter zip/i }).count(),
      0,
      `${width}px: off-palette Navy quarter zip should be hidden under Doomsday Green`,
    );

    // Toggle shows all, then back to filtered
    await page.getByRole('button', { name: 'Tingnan lahat ng damit' }).click();
    await page.getByRole('radio', { name: /Navy quarter zip/i }).waitFor();
    await page.getByRole('button', { name: 'Doomsday Green lang' }).click();
    assert.equal(await page.getByRole('radio', { name: /Navy quarter zip/i }).count(), 0);

    await page.getByRole('radio', { name: /Forest green long sleeves/i }).click();
    await page.waitForTimeout(120);
    await assertLayout(page, width, 'chico');
    if ([390, 1440].includes(width)) {
      await page.screenshot({ path: `${output}/${width}-chico.png`, fullPage: false });
    }

    // Step 2 -> Step 3: Chica (verify 100% photoreal WebP cards, one-piece dress notice, & zero SVGs)
    await page.getByRole('button', { name: /Sunod: Si Chica/i }).click();
    await page.getByRole('heading', { name: /Ikaw naman, ASAWAAAA!/i }).waitFor();
    await page.getByRole('radio', { name: /Sage floral midi dress/i }).click();
    await page.locator('#uk-chica-tab-bottom').click();
    await page.getByText(/One-piece dress ang pinili mo!/i).waitFor();
    await page.locator('#uk-chica-tab-top').click();
    await page.getByRole('radio', { name: /Green & white long sleeves/i }).click();
    await page.locator('#uk-chica-tab-finalTouch').click();
    await page.getByRole('radio', { name: /Cream ballet flats/i }).click();
    await page.waitForTimeout(150);
    await assertLayout(page, width, 'chica');
    if ([320, 390, 1440].includes(width)) {
      await page.locator('#uk-chica-tab-top').click();
      await page.waitForTimeout(120);
      await page.screenshot({ path: `${output}/${width}-chica.png`, fullPage: false });
    }

    // Test Back navigation via stepper pill to Step 2 and forward to Step 3
    await page.getByRole('button', { name: 'Step 2: Para kay Chico' }).click();
    await page.getByRole('heading', { name: /Anong bagay kay Chico\?/i }).waitFor();
    await page.getByRole('button', { name: 'Step 3: Para kay Chica' }).click();
    await page.getByRole('heading', { name: /Ikaw naman, ASAWAAAA!/i }).waitFor();

    // Test "Tingnan lahat ng damit" on Chica so we visually verify ALL 6 realistic Chica tops render
    await page.locator('#uk-chica-tab-top').click();
    await page.getByRole('button', { name: 'Tingnan lahat ng damit' }).click();
    await page.getByRole('radio', { name: /Buttercream cardigan/i }).waitFor();
    await page.getByRole('radio', { name: /Terracotta linen blouse/i }).waitFor();
    await page.getByRole('radio', { name: /Navy striped knit top/i }).waitFor();
    await page.waitForTimeout(200);
    await assertLayout(page, width, 'chica-all');
    if (width === 1440) {
      await page.screenshot({ path: `${output}/1440-chica-all.png`, fullPage: true });
    }
    await page.getByRole('button', { name: 'Doomsday Green lang' }).click();

    // Step 3 -> Step 4: Couple Reveal
    await page.getByRole('button', { name: /Ito na ang look natin/i }).click();
    await page.getByRole('heading', { name: /Ready na po ang couple OOTD natin!/i }).waitFor();
    await page.waitForTimeout(150);
    await assertLayout(page, width, 'reveal');
    if ([320, 390, 1440].includes(width)) {
      await page.screenshot({ path: `${output}/${width}-reveal.png`, fullPage: false });
    }

    // Step 4 -> Step 5: Couple Keepsake & real 1080x1350 PNG export
    await page.getByRole('button', { name: /Gumawa ng lookbook card/i }).click();
    await page.getByRole('heading', { name: /Our Couple Lookbook/i }).waitFor();
    await page.waitForTimeout(150);
    await assertLayout(page, width, 'keepsake');
    if (width === 390 || width === 1440) {
      await page.screenshot({ path: `${output}/${width}-keepsake.png`, fullPage: false });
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

    // Step 5 -> Step 6: Pocket Letter (closed first, then opened)
    await page.getByRole('button', { name: /Sunod: Pocket surprise/i }).click();
    await page.getByRole('button', { name: 'Buksan ang munting sulat' }).click();
    await page.getByText(/Forest green long sleeves ang pinili mo po!/i).waitFor();
    await page.getByText(/Green & white long sleeves para sa magandang asawa ko/i).waitFor();
    await page.waitForTimeout(150);
    await assertLayout(page, width, 'pocket');
    if ([390, 1440].includes(width)) {
      await page.screenshot({ path: `${output}/${width}-pocket.png`, fullPage: false });
    }

    // Verify "Chico lang muna" cleanly switches to solo reveal
    await page.getByRole('button', { name: 'Step 3: Para kay Chica' }).click();
    await page.getByRole('button', { name: 'Chico lang muna' }).click();
    await page.getByRole('heading', { name: /Ready na po ang model mo!/i }).waitFor();

    report.push({
      width,
      height,
      overflow: false,
      controls44: true,
      imagesOk: true,
      zeroSvgGarments: true,
      wizardFlow: true,
    });
    console.log(`PASS ${width}x${height}`);
    await page.close();
  }

  // Test failed-image resilience (letter still opens and reads cleanly)
  const failPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await failPage.route(/\.(?:webp|svg)$/, route => route.abort());
  await failPage.goto(`${host}/ukay-ukay/`, { waitUntil: 'domcontentloaded' });
  await failPage.getByRole('button', { name: 'Basahin muna ang sulat' }).click();
  await failPage.getByText('May nakatago pala sa pocket ko, ASAWAAAA.').waitFor();
  await failPage.close();
  console.log('PASS failed-image fallback: direct letter still opens cleanly');

  assert.deepEqual(errors, [], `Browser errors detected:\n${errors.join('\n')}`);
  await writeFile(`${output}/verification.json`, JSON.stringify({ host, report, errors }, null, 2));
} finally {
  await browser.close();
}
