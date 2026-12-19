import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const host = process.env.RESERVE_VERIFY_HOST || 'http://127.0.0.1:4173';
const browser = await chromium.launch({headless:true});
try {
  const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const client = await page.context().newCDPSession(page);
  await client.send('Network.enable');
  await client.send('Network.emulateNetworkConditions', {offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular4g'});
  await client.send('Emulation.setCPUThrottlingRate',{rate:4});
  await page.addInitScript(() => {
    window.reserveVitals = {lcp:0,cls:0};
    new PerformanceObserver(list => { for(const entry of list.getEntries()) { window.reserveVitals.lcp=entry.startTime; window.reserveVitals.element=entry.element?.className; } }).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(list => { for(const entry of list.getEntries()) if(!entry.hadRecentInput) window.reserveVitals.cls+=entry.value; }).observe({type:'layout-shift',buffered:true});
  });
  await page.goto(`${host}/naka-reserve-sayo/`,{waitUntil:'networkidle'});
  await page.getByRole('button',{name:'PUMASOK TAYO',exact:true}).waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path:'artifacts/naka-reserve/mobile-throttled.png',fullPage:true});
  const metrics = await page.evaluate(() => ({...window.reserveVitals,navigation:performance.getEntriesByType('navigation')[0]?.duration,transfer:performance.getEntriesByType('resource').reduce((total,entry)=>total+entry.transferSize,0),resources:performance.getEntriesByType('resource').filter(entry=>entry.transferSize>10000).map(entry=>({name:new URL(entry.name).pathname,bytes:entry.transferSize,duration:entry.duration}))}));
  const report = {host,viewport:'390x844',network:'1.6 Mbps download / 150 ms latency',cpu:'4x slowdown',...metrics};
  await mkdir('artifacts/naka-reserve',{recursive:true});
  await writeFile('artifacts/naka-reserve/performance.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify(report));
} finally { await browser.close(); }
