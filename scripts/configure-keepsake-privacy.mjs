import { mkdir, writeFile } from 'node:fs/promises';
import { firebaseRequest } from './firebase-auth.mjs';

const base = 'https://firebaserules.googleapis.com/v1/projects/chica-keicodes-dev';
const plans = [
  { release: 'cloud.firestore', file: 'firestore.rules', oldMatch: 'match /{document=**}', newMatch: 'match /{collection}/{document=**}', condition: "collection != '_privateKeepsakes'" },
  { release: 'firebase.storage/chica-keicodes-dev.firebasestorage.app', file: 'storage.rules', oldMatch: 'match /{allPaths=**}', newMatch: 'match /{root}/{allPaths=**}', condition: "root != '_private'" },
];
await mkdir('.local-angkutob/rules-backup', { recursive: true });
for (const plan of plans) {
  const release = await firebaseRequest(`${base}/releases/${plan.release}`);
  const ruleset = await firebaseRequest(`https://firebaserules.googleapis.com/v1/${release.rulesetName}`);
  const files = ruleset.source.files;
  if (files.length !== 1 || files[0].name !== plan.file) throw new Error('Unexpected rule source; refusing to overwrite');
  const current = files[0].content;
  if (current.includes(plan.newMatch) && current.includes(`allow read, write: if ${plan.condition};`)) { console.log(`${plan.file}: private namespace already restricted.`); continue; }
  // Permit only the known permissive baseline. Never overwrite newly added protections.
  if (!current.includes(plan.oldMatch) || (current.match(/^\s*allow\s/gm) || []).length !== 1 || !current.includes('allow read, write: if true;')) throw new Error('Rules changed; inspect and merge before applying');
  const next = current.replace(plan.oldMatch, plan.newMatch).replace('allow read, write: if true;', `allow read, write: if ${plan.condition};`);
  const key = `${Date.now()}-${plan.file}`;
  await writeFile(`.local-angkutob/rules-backup/${key}`, JSON.stringify({ release, files }, null, 2));
  const source = { files: [{ name: plan.file, content: next }] };
  const test = await firebaseRequest(`${base}:test`, { method: 'POST', body: JSON.stringify({ source, testSuite: { testCases: [] } }) });
  if (test.issues?.some(issue => issue.severity === 'ERROR')) throw new Error('Rules compilation failed');
  if (!process.argv.includes('--apply')) { console.log(`${plan.file}: inspected narrow namespace change; pass --apply to release.`); continue; }
  const created = await firebaseRequest(`${base}/rulesets`, { method: 'POST', body: JSON.stringify({ source }) });
  // Optimistic recheck immediately before release protects changes made during compilation.
  const check = await firebaseRequest(`${base}/releases/${plan.release}`);
  if (check.rulesetName !== release.rulesetName) throw new Error('Active rules changed during preparation; stopped');
  await firebaseRequest(`${base}/releases/${plan.release}`, { method: 'PATCH', body: JSON.stringify({ release: { name: release.name, rulesetName: created.name } }) });
  const after = await firebaseRequest(`${base}/releases/${plan.release}`);
  if (after.rulesetName !== created.name) throw new Error('Rules release did not take effect; publishing stopped');
  console.log(`${plan.file}: private namespace restricted; previous ruleset backed up locally.`);
}
