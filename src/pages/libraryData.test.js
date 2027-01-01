import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LIB, LIB_BY_ID, SHELVES, findInLibrary, libraryHref, resolveLibraryTarget } from './libraryData.js';
import { mediaObject } from '../media.js';

const root = process.cwd();
const read = file => readFileSync(resolve(root, file), 'utf8');
const ALL = LIB.flatMap(book => book.pages);
const hrefsOf = id => LIB_BY_ID[id].pages.map(page => page.href);

describe('library shelf', () => {
  it('has six books sorted by what is inside them, numbered in shelf order', () => {
    expect(LIB.map(book => book.id)).toEqual(['liham', 'alaala', 'petsa', 'pangarap', 'lambing', 'regalo']);
    expect(LIB.map(book => book.no)).toEqual(['01', '02', '03', '04', '05', '06']);
    expect(SHELVES.flat().filter(key => LIB_BY_ID[key])).toEqual(LIB.map(book => book.id));
  });

  it('keeps every keepsake exactly once, with no repeated title', () => {
    expect(ALL).toHaveLength(61);
    expect(new Set(ALL.map(page => page.href)).size).toBe(ALL.length);
    expect(new Set(ALL.map(page => page.title.toLowerCase())).size).toBe(ALL.length);
  });

  it('keeps the oras out of the titles and in its own field', () => {
    for (const page of ALL) {
      expect(page.title, page.href).not.toMatch(/^\d{1,2}:\d{2}/);
      if (page.time) expect(page.time).toMatch(/^\d{1,2}:\d{2}$/);
    }
    expect(findInLibrary('/pangako').book.pages.find(p => p.href === '/pangako').time).toBe('2:22');
  });

  it('keeps the pages of each book in the order they were made', () => {
    for (const book of LIB) {
      const dates = book.pages.map(page => page.made);
      expect([...dates].sort(), book.id).toEqual(dates);
    }
  });

  it('makes thicker books for books with more pages', () => {
    expect(LIB_BY_ID.petsa.w).toBeGreaterThan(LIB_BY_ID.lambing.w);
    expect(LIB_BY_ID.lambing.w).toBeGreaterThan(LIB_BY_ID.alaala.w);
  });

  it('points every page at a real route and a picture that exists', () => {
    const main = read('src/main.jsx');
    const routes = new Set([...main.matchAll(/<Route path="([^"]+)"/g)].map(match => match[1]));
    const linked = new Set(JSON.parse(read('firebase.sources.json')).sources.map(app => '/' + (app.mainMount || app.mount)));
    const mainHost = JSON.parse(read('firebase.json')).hosting.find(site => site.site === 'chica-keicodes-dev');
    for (const rw of mainHost.rewrites || []) {
      const m = /^(\/[a-z0-9-]+)(?:\{|\/|$)/.exec(rw.source || '');
      if (m) linked.add(m[1]);
    }
    for (const page of ALL) {
      const pathOnly = page.href.split('?')[0];
      expect(routes.has(pathOnly) || linked.has(pathOnly), `${page.href} has no route`).toBe(true);
      expect(mediaObject(page.img)?.verified || existsSync(resolve(root, 'public', page.img.replace(/^\//, ''))), `${page.img} is missing`).toBe(true);
    }
  });
});

describe('book contents', () => {
  it('LIHAM holds the letters and the song', () => {
    expect(hrefsOf('liham')).toEqual(['/second', '/third', '/ilychicaaa', '/letters', '/plaka', '/naka-reserve-sayo']);
  });
  it('ALAALA holds the memories we lived', () => {
    expect(hrefsOf('alaala')).toEqual(['/kwintas', '/tickets', '/photobooth', '/four-months', '/lutong-pagmamahal', '/kabisado']);
  });
  it('PETSA keeps the eleven date albums in order', () => {
    expect(hrefsOf('petsa')).toEqual(Array.from({ length: 11 }, (_, i) => '/menu/petsa?d=' + i));
  });
  it('PANGARAP holds the wishes, promises and the future', () => {
    expect(hrefsOf('pangarap')).toEqual(['/hiling', '/pangako', '/lego-house', '/biyahe', '/angkutob', '/sidebyside', '/family-bible', '/unfinished-list', '/sa-wakas', '/may-ilaw']);
  });
  it('LAMBING holds the little surprises', () => {
    expect(hrefsOf('lambing')).toEqual(['/oras', '/555', '/1212-stars', '/aircon', '/matamis', '/tabi', '/hapon', '/yakap', '/tahanan']);
  });
  it('REGALO holds the gifts', () => {
    expect(hrefsOf('regalo')).toEqual(['/vouchers', '/regalo/garden', '/regalo/moments', '/regalo/chicaaa', '/avocadoria', '/gantsilyo', '/care-package', '/musubi', '/dito-lang-ako', '/doomsday-date', '/pahinga-muna', '/maling-caption', '/ukay-ukay', '/doomsday-clock', '/doomsday-secret', '/bound-together', '/little-things', '/new-year-2027', '/our-little-home']);
  });
});

describe('links back into the library', () => {
  it('sends a keepsake back to its own page in its own book', () => {
    expect(libraryHref('/kwintas')).toBe('/?book=alaala&p=1');
    expect(libraryHref('/photobooth')).toBe('/?book=alaala&p=3');
    expect(libraryHref('/letters')).toBe('/?book=liham&p=4');
    expect(libraryHref('/naka-reserve-sayo')).toBe('/?book=liham&p=6');
    expect(libraryHref('/ukay-ukay')).toBe('/?book=regalo&p=13');
    expect(libraryHref('/doomsday-clock')).toBe('/?book=regalo&p=14');
    expect(libraryHref('/doomsday-secret')).toBe('/?book=regalo&p=15');
    expect(libraryHref('/bound-together')).toBe('/?book=regalo&p=16');
    expect(libraryHref('/little-things')).toBe('/?book=regalo&p=17');
    expect(libraryHref('/new-year-2027')).toBe('/?book=regalo&p=18');
    expect(libraryHref('/our-little-home')).toBe('/?book=regalo&p=19');
    expect(libraryHref('/nowhere')).toBe('/');
  });

  it('maps old SULAT / ORAS-ORAS links to where the keepsake lives now', () => {
    expect(resolveLibraryTarget('sulat', 3)).toEqual({ id: 'alaala', page: 1 });
    expect(resolveLibraryTarget('oras', 7)).toEqual({ id: 'pangarap', page: 2 });
    expect(resolveLibraryTarget('oras', 0)).toEqual({ id: 'lambing', page: 0 });
    expect(resolveLibraryTarget('regalo', 99)).toEqual({ id: 'regalo', page: 19 });
    expect(resolveLibraryTarget('nope', 1)).toBeNull();
  });

  it('uses the generated back links in the keepsake pages', () => {
    for (const [file, href] of [['KwintasPage', '/kwintas'], ['LettersPage', '/letters'], ['PhotoboothPage', '/photobooth'], ['TicketsPage', '/tickets'], ['FamilyBiblePage', '/family-bible'], ['UnfinishedListPage', '/unfinished-list'], ['SaWakasPage', '/sa-wakas'], ['CarePackagePage', '/care-package'], ['MusubiPage', '/musubi'], ['DitoLangAkoPage', '/dito-lang-ako'], ['DoomsdayDatePage', '/doomsday-date'], ['PahingaMunaPage', '/pahinga-muna'], ['MalingCaptionPage', '/maling-caption'], ['UkayUkayPage', '/ukay-ukay'], ['DoomsdayClockPage', '/doomsday-clock'], ['DoomsdaySecretPage', '/doomsday-secret'], ['BoundTogetherPage', '/bound-together'], ['LittleThingsPage', '/little-things'], ['NewYear2027Page', '/new-year-2027'], ['OurLittleHomePage', '/our-little-home']]) {
      expect(read(`src/pages/${file}.jsx`)).toContain(`libraryHref('${href}')`);
    }
  });
});

describe('the old /333 link', () => {
  it('is only a redirect to /aircon, never a second page', () => {
    const main = read('src/main.jsx');
    expect(main).toMatch(/<Route path="\/333" element=\{<Navigate to="\/aircon" replace \/>\} \/>/);
    expect(main.match(/path="\/aircon"/g)).toHaveLength(1);

    const firebase = JSON.parse(read('firebase.json')).hosting.find(site => site.site === 'chica-keicodes-dev');
    expect(firebase.redirects.some(r => r.source.startsWith('/333') && r.destination === '/aircon')).toBe(true);

    const previews = read('scripts/build-one-eleven.mjs');
    expect(previews).toContain("path: 'aircon'");
    expect(previews).not.toContain("path: '333'");
  });
});
