import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const build = '.firebase-hosting/main';
const assets = await readdir(`${build}/assets`);
const names = [/^AngKutobRoute-.*\.js$/, /^AngKutobRoute-.*\.css$/, /^index-.*\.js$/].map(pattern => {
  const name = assets.find(name => pattern.test(name));
  assert.ok(name, `Missing bundle ${pattern}`); return name;
});
const expected = await readFile(`${build}/angkutob/index.html`, 'utf8');
assert.match(expected, /<title>11:11 · PARA SA ATIN<\/title>/);
assert.match(expected, /noindex,nofollow,noarchive/);
assert.ok(!expected.includes('content="undefined"'));
const sha = value => createHash('sha256').update(value).digest('hex');
const privateMode = process.argv.includes('--private');
const access = privateMode ? JSON.parse(await readFile('.local-angkutob/access.json','utf8')) : null;
const content = privateMode ? JSON.parse(await readFile('.local-angkutob/content.json','utf8')) : null;
const basePath = '/date/api/keepsake/angkutob';
const requireStatus = async (url, status, options={}) => {
  const response = await fetch(url, {cache:'no-store',signal:AbortSignal.timeout(30000),...options});
  assert.equal(response.status,status,`${new URL(url).pathname}: unexpected response`); return response;
};
for(const host of ['https://chica.keicodes.dev','https://chica-keicodes-dev.web.app']) {
  const html = await (await requireStatus(`${host}/angkutob/`,200)).text();
  assert.equal(html,expected);
  for(const name of names) {
    const local=await readFile(`${build}/assets/${name}`);
    const remote=Buffer.from(await (await requireStatus(`${host}/assets/${name}`,200)).arrayBuffer());
    assert.equal(sha(local),sha(remote),`Live bundle mismatch: ${name}`);
  }
  assert.equal(sha(await readFile(`${build}/menu/img/angkutob.svg`)),sha(Buffer.from(await (await requireStatus(`${host}/menu/img/angkutob.svg`,200)).arrayBuffer())));
  for(const suffix of ['', '/image/image1','/image/image2','/image/image3']) {
    const response=await requireStatus(host+basePath+suffix,401);
    assert.match(response.headers.get('cache-control'),/no-store/);
  }
  await requireStatus(host+basePath+'/session',403,{method:'POST',headers:{Origin:'https://evil.example','Content-Type':'application/json'},body:JSON.stringify({code:'invalid-test-code-12345'})});
  if(privateMode) {
    const login=await requireStatus(host+basePath+'/session',200,{method:'POST',headers:{Origin:host,'Content-Type':'application/json'},body:JSON.stringify({code:access.code})});
    const cookie=login.headers.get('set-cookie').split(';')[0];
    const response=await requireStatus(host+basePath,200,{headers:{Cookie:cookie}});
    const actual=await response.json(); assert.deepEqual(actual,content);
    assert.ok(Number(response.headers.get('x-keepsake-expires'))>Date.now());
    assert.equal(actual.evidence?.length || 0, 0, 'Removed chat screenshots must stay absent');
    assert.equal(actual.experience?.stages?.length, 4, 'The private keepsake must contain all four shoe-story acts');
    assert.doesNotMatch(JSON.stringify(actual), /SUPPLIED CHAT EXPORT|SUPPLIED SCREENSHOT|EXCERPT FROM/);
    for(let i=1;i<=3;i++) await requireStatus(host+basePath+`/image/image${i}`,404,{headers:{Cookie:cookie}});
    await requireStatus(host+basePath+'/lock',200,{method:'POST',headers:{Origin:host,Cookie:cookie}});
    await requireStatus(host+basePath,401,{headers:{Cookie:cookie}});
    await requireStatus(host+basePath+'/image/image1',401,{headers:{Cookie:cookie}});
  }
  console.log(`PASS ${host}/angkutob/ — tested build, generic preview, anonymous denial${privateMode?', complete letters, removed screenshots and revoked session':''}.`);
}
