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
});
