import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { SCENES, LETTER_PARAGRAPHS } from '../src/naka-reserve/content.js';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const host = process.env.RESERVE_VERIFY_HOST || 'http://127.0.0.1:5173';
const output = 'artifacts/naka-reserve';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const errors = [];
const report = [];
const sizes = [[320,568],[360,800],[390,844],[430,932],[768,1024],[1024,768],[1440,900],[1920,1080]];
const assertLayout = async (page, width, scene) => {
  const layout = await page.evaluate(() => ({
    viewport: innerWidth, scroll: document.documentElement.scrollWidth,
    controls: [...document.querySelectorAll('button,a')].filter(el => {
      const style = getComputedStyle(el), box = el.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && box.width > 0;
    }).map(el => { const box = el.getBoundingClientRect(); return { name: el.getAttribute('aria-label') || el.textContent.trim(), width: box.width, height: box.height }; }),
    clipped: [...document.querySelectorAll('.nr-page p,.nr-page h1,.nr-page h2,.nr-page dd,.nr-page dt,.nr-page li,.nr-seat')].filter(el => {
      const box = el.getBoundingClientRect();
      return box.width && (box.left < -0.5 || box.right > innerWidth + 0.5 || (!el.matches('.nr-seat') && el.scrollWidth > el.clientWidth + 1));
    }).map(el => ({tag:el.tagName,class:el.className,text:el.textContent.trim().slice(0,50)})),
    margin: getComputedStyle(document.body).margin,
  }));
  assert.ok(layout.scroll <= layout.viewport, `${width}px ${scene}: horizontal overflow`);
  assert.deepEqual(layout.clipped, [], `${width}px ${scene}: clipped readable content`);
  assert.equal(layout.margin, '0px', 'Route should fill the viewport without default body margins');
  for (const control of layout.controls) assert.ok(control.width >= 43.5 && control.height >= 43.5, `${width}px ${scene}: small control ${JSON.stringify(control)}`);
};
try {
  for (const [width,height] of sizes) {
    const page = await browser.newPage({ viewport: {width,height}, isMobile: width < 768, hasTouch: width < 768, reducedMotion: 'reduce' });
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${host}/naka-reserve-sayo/`);
    await page.getByRole('button', {name: SCENES[0].action, exact: true}).waitFor();
    assert.equal(await page.locator('audio').count(), 1);
    assert.equal(await page.locator('audio').evaluate(el => el.paused), true);
    for (let index = 0; index < SCENES.length; index++) {
      const scene = SCENES[index];
      if (index) await page.waitForURL(`**/#${scene.id}`);
      for (const message of scene.messages) await page.getByText(message.text, {exact:true}).waitFor();
      await assertLayout(page, width, scene.id);
      await page.screenshot({ path: `${output}/${width}-${scene.id}.png`, fullPage:true });
      if (index < 4) await page.getByRole('button',{name:scene.action,exact:true}).click();
      else if (index === 4) {
        await page.getByRole('button',{name:'G1 — Basahin ang sulat',exact:true}).click();
      }
    }
    for (const paragraph of LETTER_PARAGRAPHS) await page.getByText(paragraph,{exact:true}).waitFor();
    await page.getByRole('button',{name:SCENES[5].action,exact:true}).click();
    await page.waitForURL('**/#intro');
    await page.goto(`${host}/naka-reserve-sayo/#reserved`);
    await page.getByRole('button',{name:'G2 — Basahin ang sulat',exact:true}).click();
    await page.waitForURL('**/#letter');
    await page.goBack();
    await page.waitForURL('**/#reserved');
    await page.reload();
    await page.getByRole('button',{name:SCENES[4].action,exact:true}).click();
    await page.waitForURL('**/#letter');
    report.push({width,height,scenes:6,overflow:false,seatButtons:'G1 + G2',replay:true,refresh:true,back:true});
    console.log(`PASS ${width}x${height}: all scenes, 44px controls, no overflow, both seats, alternate letter button, replay, Back and refresh`);
    await page.close();
  }
  const page = await browser.newPage({viewport:{width:390,height:844}});
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`${host}/naka-reserve-sayo/`);
  await page.getByRole('button',{name:SCENES[0].action,exact:true}).focus();
  await page.keyboard.press('Enter');
  await page.waitForURL('**/#september-10');
  await page.waitForFunction(() => document.activeElement?.tagName === 'H1');
  await page.getByRole('button',{name:'Patugtugin ang musika',exact:true}).click();
  await page.waitForFunction(() => !document.querySelector('audio').paused && document.querySelector('audio').currentTime > 0.1);
  const audioInfo = await page.locator('audio').evaluate(el => ({ duration:el.duration,currentTime:el.currentTime,volume:el.volume }));
  assert.ok(audioInfo.duration > 0 && audioInfo.volume <= 0.35);
  await page.getByRole('button',{name:'I-pause ang musika',exact:true}).click();
  assert.equal(await page.locator('audio').evaluate(el=>el.paused),true);
  await page.getByRole('button',{name:'Patugtugin ang musika',exact:true}).click();
  await page.waitForFunction(() => !document.querySelector('audio').paused);
  await page.locator('audio').evaluate(el => { window.reserveOldAudio = el; });
  await page.getByRole('link',{name:'Library',exact:true}).click();
  await page.waitForURL('**/?book=liham&p=6');
  await page.locator('.nr-page').waitFor({state:'detached'});
  assert.equal(await page.evaluate(() => window.reserveOldAudio.paused),true);
  await page.close();
  const failed = await browser.newPage({viewport:{width:390,height:844}});
  await failed.route('**/*', route => /\.mp3(?:\?|$)/i.test(route.request().url()) ? route.abort() : route.continue());
  await failed.goto(`${host}/naka-reserve-sayo/`);
  await failed.getByRole('button',{name:'Patugtugin ang musika',exact:true}).click();
  await failed.getByText(/Tahimik muna tayo/).waitFor();
  await failed.getByRole('button',{name:SCENES[0].action,exact:true}).click();
  await failed.getByText(SCENES[1].messages[0].text,{exact:true}).waitFor();
  await failed.close();
  console.log('PASS keyboard scene focus, real cover play/pause/resume, library return, and failed-audio story fallback');
  assert.deepEqual(errors,[]);
  await writeFile(`${output}/verification.json`,JSON.stringify({host,report,errors},null,2));
} finally { await browser.close(); }
