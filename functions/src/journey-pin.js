import { timingSafeEqual } from 'node:crypto';
import { hashKeepsakeCode } from './auth/keepsake.js';

export const hashJourneyPin = hashKeepsakeCode;

// Serialize the established scrypt verifier to bound memory in the small API instance.
let hashing = Promise.resolve();
export function verifyJourneyPin(code, records, version, now) {
  const check = hashing.then(async () => {
    let matchedRole = null;
    for (const role of ['chico', 'chica']) {
      const record = records[role];
      if (!record || record.role !== role || record.version !== version || record.expiresAt <= now
        || !/^[a-f0-9]{32}$/.test(record.salt || '') || !/^[a-f0-9]{64}$/.test(record.codeHash || '')) continue;
      const actual = Buffer.from(await hashJourneyPin(code, record.salt), 'hex');
      const expected = Buffer.from(record.codeHash, 'hex');
      if (actual.length === expected.length && timingSafeEqual(actual, expected)) matchedRole = role;
    }
    return matchedRole;
  });
  hashing = check.catch(() => {});
  return check;
}
