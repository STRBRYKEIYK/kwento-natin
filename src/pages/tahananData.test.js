import { describe, it, expect } from 'vitest';
import { mediaObject } from '../media.js';
import { TAHANAN_GALLERY, TAHANAN_JOURNEY, TAHANAN_SONGS } from './tahananData.js';

describe('Tahanan home keepsakes', () => {
  it('uses four distinct places with real, verified photos and recordings', () => {
    expect(TAHANAN_JOURNEY.map(place => place.id)).toEqual(['alaala', 'kusina', 'sala', 'bintana']);
    for (const item of [...TAHANAN_JOURNEY.map(place => place.photo), ...TAHANAN_GALLERY, ...TAHANAN_SONGS]) {
      expect(mediaObject(item.src)?.verified, `Unverified keepsake: ${item.src}`).toBe(true);
    }
    expect(new Set(TAHANAN_SONGS.map(track => track.id)).size).toBe(TAHANAN_SONGS.length);
  });

  it('keeps all display copy uppercase without changing media URLs and IDs', () => {
    const preserved = new Set(['id', 'src', 'href', 'date']);
    function check(value, key = '') {
      if (typeof value === 'string' && !preserved.has(key)) expect(value).toBe(value.toUpperCase());
      else if (Array.isArray(value)) value.forEach(item => check(item));
      else if (value && typeof value === 'object') Object.entries(value).forEach(([name, item]) => check(item, name));
    }
    check(TAHANAN_JOURNEY);
    check(TAHANAN_GALLERY);
    check(TAHANAN_SONGS);
  });
});
