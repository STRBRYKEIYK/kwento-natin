import { randomBytes } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { firebaseRequest } from './firebase-auth.mjs';
import { hashJourneyPin } from '../functions/src/journey-pin.js';
import { JOURNEY_END } from '../functions/src/journey.js';

const directory = '.local-doomsday-clock';
const base = 'https://firestore.googleapis.com/v1/projects/chica-keicodes-dev/databases/(default)/documents/_privateDoomsdayJourneys/doomsday-2026';
const input = JSON.parse(await readFile(`${directory}/pins.json`, 'utf8'));
if (!['chico','chica'].every(role => typeof input[role] === 'string' && /^\d{4}$/.test(input[role])) || input.chico === input.chica) {
  throw new Error('Configure two distinct four-digit strings in the private local pins file');
}
for (const path of [base, `${base}/dcEphemeral/pin-chico`, `${base}/dcEphemeral/pin-chica`]) {
  const response = await fetch(path, {signal:AbortSignal.timeout(15000)});
  if (![401,403].includes(response.status)) throw new Error('Private namespace must deny direct clients before PIN setup');
}
const config = await firebaseRequest(base);
const version = config.fields?.version?.stringValue;
if (!version || !config.fields?.enabled?.booleanValue) throw new Error('Private journey room must already be configured and enabled');
const fields = values => ({fields:Object.fromEntries(Object.entries(values).map(([key,value]) => [key,
  value instanceof Date ? {timestampValue:value.toISOString()} : typeof value === 'number' ? {integerValue:String(value)} : {stringValue:value},
]))});
await mkdir(directory,{recursive:true});
for (const role of ['chico','chica']) {
  const salt = randomBytes(16).toString('hex');
  const record = {role,version,salt,codeHash:await hashJourneyPin(input[role],salt),expiresAt:JOURNEY_END,expireAt:new Date(JOURNEY_END)};
  await firebaseRequest(`${base}/dcEphemeral/pin-${role}`,{method:'PATCH',body:JSON.stringify(fields(record))});
  await writeFile(`${directory}/${role.toUpperCase()}-PRIVATE-INVITE.txt`,`${role.toUpperCase()} ONLY\n\nOpen https://chica.keicodes.dev/doomsday-clock/#journey\nReusable private code: ${input[role]}\n\nNo first-time invitation is required. Use the same code for later sign-ins until the event ends. Sign-in opens the private room; location sharing still uses browser permission and can be stopped. Keep this code private.\n`);
}
if (process.argv.includes('--reset-attempts')) {
  try { await firebaseRequest(`${base}/dcEphemeral/pin-attempts`,{method:'DELETE'}); }
  catch(error) { if(error.status !== 404) throw error; }
}
console.log('Reusable participant PINs configured as private salted hashes. Existing sessions preserved; no PINs printed.');
