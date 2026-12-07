import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { PLAKA_TRACK, PLAKA_DEDICATION } from './plakaData.js';
import { mediaObject } from '../media.js';

describe('Chico Records asset contract', () => {
  it('ships the inspected models within a mobile download budget', () => {
    const manifest = JSON.parse(readFileSync('public/models/plaka/manifest.json', 'utf8'));
    let total = 0;
    for (const model of manifest.models) {
      const bytes = readFileSync(`public/models/plaka/${model.file}`);
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(model.sha256);
      expect(bytes.length).toBe(model.bytes);
      expect(model.triangles).toBeLessThan(400000);
      expect(Object.values(PLAKA_TRACK.models)).toContain(`/models/plaka/${model.file}`);
      total += bytes.length;
    }
    expect(total).toBeLessThan(4 * 1024 ** 2);
  });
  it('keeps all supplied dedication paragraphs and uses the supplied final recording', () => {
    const brief = readFileSync('docs/imports/Chico_Records_VSCode_Master_Brief.md', 'utf8');
    const original = brief.split("**PARA SA'YO, MI CHICAAAA**")[1].split('## 8.')[0].trim().split(/\r?\n\s*\r?\n/);
    expect(PLAKA_DEDICATION).toEqual(original);
    expect(mediaObject(PLAKA_TRACK.audioSrc)).toMatchObject({ verified: true, bytes: 6340602, contentType: 'audio/mpeg' });
    expect(PLAKA_TRACK.lyricsStatus).not.toMatch(/pending/);
  });
});
