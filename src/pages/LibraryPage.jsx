import { useEffect, useRef, useCallback, useMemo } from 'react';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '../firebase.js';
import { LibraryLayout } from '../library/LibraryLayout.jsx';
import { Ticker } from '../library/Ticker.jsx';
import {
  LIB, LIB_BY_ID, SHELVES, PHOTOS, MONTHS, DAYS, PETSA_DATES, resolveLibraryTarget,
  HEART_SVG, ARROW_SVG, HEART_D,
  SERVER, MEMORY, PHOTO_API, CALAPI, PLACES_API, SEND_API, DKEY, SKEY,
} from './libraryData.js';
import { mergeCalendarMemories, pastCalendarDays } from './calendarHistory.js';
import { statusOf, isCancelled, isMissed, isMoved, slot as slotOf, mergeLists, upsert as upsertDate } from '../../functions/src/shared/dates-core.js';
import { manilaToday, calendarDaysUntil, schedulerLink, calendarLinkContext, validPlanDate } from '../../functions/src/shared/calendar-state.js';
import { readLocalDates, pendingDateCount, syncDates, enqueueDate, SYNC_EVENT, OUTBOX_KEY } from '../../functions/src/shared/date-sync.js';
import { mapsUrl as sharedMapsUrl, directionsUrl as sharedDirectionsUrl, embedMapUrl as sharedEmbedMapUrl } from '../../functions/src/shared/calendar.js';
import { TIMES } from '../../functions/src/shared/data.js';
import './LibraryPage.css';

const SVGNS = 'http://www.w3.org/2000/svg';
const DAY_MS = 86_400_000;

function pad(n) { return n < 10 ? '0' + n : '' + n; }
function mk(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function txt(tag, cls, t) { const e = mk(tag, cls); e.textContent = t; return e; }
function isoOf(y, mo, d) { return y + '-' + pad(mo + 1) + '-' + pad(d); }
function todayIso() { return manilaToday(); }
function dateOf(iso) { return new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)); }
function daysTo(iso) { return calendarDaysUntil(iso); }
function cdWord(n) { return n === 0 ? 'NGAYON NA!' : n === 1 ? 'BUKAS NA!' : n + ' ARAW NA LANG'; }
function when(iso) { const d = dateOf(iso); return DAYS[d.getDay()] + ' · ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate(); }
function monthCells(y, mo) {
  const lead = new Date(y, mo, 1).getDay(), dim = new Date(y, mo + 1, 0).getDate(), cells = [];
  for (let i = 0; i < lead; i++) cells.push(0);
  for (let i = 1; i <= dim; i++) cells.push(i);
  while (cells.length % 7) cells.push(0);
  return cells;
}
function validEntry(x) { return x && typeof x === 'object' && typeof x.date === 'string'; }
function mergeAll(lists) {
  return mergeLists(...lists);
}
function mapUrl(x, extra) { return sharedMapsUrl(x, extra); }
function dirUrl(x, extra) { return sharedDirectionsUrl(x, extra); }
function embedUrl(x, extra) { return sharedEmbedMapUrl(x, extra); }
function statusText(x) {
  const s = statusOf(x);
  if (s === 'proposed') return 'YAYA PA LANG · HINIHINTAY ANG SAGOT';
  if (s === 'missed') return 'DI NATULOY';
  if (s === 'moved') return x.movedTo ? 'NA-MOVE SA ' + when(x.movedTo) : 'NA-MOVE';
  return 'KUMPIRMADO';
}
function specialsFor(iso) {
  const y = +iso.slice(0, 4), m = +iso.slice(5, 7) - 1, d = +iso.slice(8, 10), out = [];
  if (y < 2026) return out;
  if (d === 6) {
    const n = (y - 2026) * 12 + (m - 7);
    if (n === 0) out.push({ kind: 'anniv', title: 'ANNIVERSARY NATIN', sub: 'ANG UNANG ARAW NATIN' });
    else if (n > 0 && n % 12 === 0) out.push({ kind: 'anniv', title: 'ANNIVERSARY NATIN', sub: (n / 12) + ' TAON NA TAYO' });
    else if (n > 0) out.push({ kind: 'ms', title: 'MONTHSARY NATIN', sub: n + ' BUWAN NA TAYO' });
  }
  if (m === 8 && d === 2) out.push({ kind: 'bday', title: 'BIRTHDAY MO, CHICA!', sub: 'IKA-' + (y - 2002) + ' NA TAON MO' });
  return out;
}
function upcomingSpecials(count) {
  const out = [], t = dateOf(todayIso());
  for (let i = 0; i < 400 && out.length < count; i++) {
    const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + i);
    const iso = isoOf(d.getFullYear(), d.getMonth(), d.getDate());
    specialsFor(iso).forEach(sp => { if (out.length < count) out.push({ iso, ...sp }); });
  }
  return out;
}

function shrinkPhoto(file) {
  function draw(src, w, h) {
    const steps = [[1, 0.84], [1, 0.72], [0.8, 0.72], [0.64, 0.66], [0.5, 0.6]];
    let out = '';
    for (const [scale, quality] of steps) {
      const s = Math.min(1, 1280 / Math.max(w, h)) * scale;
      const cw = Math.max(1, Math.round(w * s)), ch = Math.max(1, Math.round(h * s));
      const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch); g.drawImage(src, 0, 0, cw, ch);
      out = cv.toDataURL('image/jpeg', quality);
      if (out.length <= 1100000) return out;
    }
    throw new Error('too big');
  }
  function viaImage() {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => { try { resolve(draw(im, im.naturalWidth, im.naturalHeight)); } catch (e) { reject(e); } URL.revokeObjectURL(url); };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
      im.src = url;
    });
  }
  if (window.createImageBitmap) {
    return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(file)).then(bm => {
      const out = draw(bm, bm.width, bm.height);
      if (bm.close) bm.close();
      return out;
    }).catch(viaImage);
  }
  return viaImage();
}

export default function LibraryPage() {
  const reduce = useRef(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

  const caseRef = useRef(null);
  const noteRef = useRef(null);
  const readerRef = useRef(null);
  const bookRef = useRef(null);
  const mainRef = useRef(null);
  const prevBtnRef = useRef(null);
  const nextBtnRef = useRef(null);
  const countRef = useRef(null);
  const hintRef = useRef(null);
  const closeBtnRef = useRef(null);
  const rdTitleRef = useRef(null);
  const calWrapRef = useRef(null);
  const csBodyRef = useRef(null);
  const ddBodyRef = useRef(null);
  const pvImgRef = useRef(null);
  const pvTitleRef = useRef(null);
  const pvLineRef = useRef(null);
  const pvMetaRef = useRef(null);
  const calSheetRef = useRef(null);
  const dateSheetRef = useRef(null);
  const photoViewRef = useRef(null);
  const miniRef = useRef(null);

  const stateRef = useRef({
    cur: null, busy: 0, closing: false, panel: null,
    spines: {}, calAll: [], calSet: [], calMap: {}, calRaw: null, calHome: null, calViews: [], calRemote: [], calRemoteRaw: '',
    customPlaces: [],
    ac: null, pulling: false, lastPull: 0, syncState: 'loading', pending: 0, lastSyncedAt: 0, selectedIso: '', activeMonth: '', PL: null, plP: null, ddToken: 0,
  });

  const tickerItems = useMemo(() => {
    const items = [];
    for (let r = 0; r < 3; r++) {
      items.push('LIBRARY NI CHICO', '<b>●</b>', 'PARA KAY CHICA', '<b>●</b>', "LAHAT NG GINAWA KO PARA SA'YO", '<b>●</b>');
    }
    return items;
  }, []);

  const totalPages = useMemo(() => LIB.reduce((n, b) => n + b.pages.length, 0), []);

  const initRef = useCallback(() => {
    const S = stateRef.current;
    S.calViews = [];
    S.petsaMap = mergeCalendarMemories(PETSA_DATES);
    S.panel = null;
    [calWrapRef.current, csBodyRef.current].forEach(host => { if (host) host.textContent = ''; });
    try { const cached = JSON.parse(localStorage.getItem(SKEY) || '[]'); if (Array.isArray(cached)) { S.calRemote = cached; S.calRemoteRaw = JSON.stringify(cached); } } catch {}

    function rustle() {
      try { navigator.vibrate?.(8); } catch {}
      try {
        S.ac = S.ac || new (window.AudioContext || window.webkitAudioContext)();
        if (S.ac.state === 'suspended') S.ac.resume();
        const len = Math.floor(S.ac.sampleRate * 0.22), buf = S.ac.createBuffer(1, len, S.ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) { const e = Math.sin(Math.PI * i / len); d[i] = (Math.random() * 2 - 1) * e * e; }
        const s = S.ac.createBufferSource(); s.buffer = buf;
        const f = S.ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2300; f.Q.value = 0.7;
        const g = S.ac.createGain(); g.gain.value = 0.06;
        s.connect(f); f.connect(g); g.connect(S.ac.destination); s.start();
      } catch {}
    }

    const caseEl = caseRef.current, bookEl = bookRef.current;
    if (!caseEl || !bookEl) return () => {};
    caseEl.textContent = '';
    let idx = 0;
    SHELVES.forEach(list => {
      const shelf = mk('div', 'shelf'), row = mk('div', 'row');
      list.forEach(key => {
        const i = idx++;
        if (LIB_BY_ID[key]) {
          const b = LIB_BY_ID[key];
          const s = mk('button', 'spine s-' + b.theme); s.type = 'button';
          s.style.setProperty('--w', b.w + 'px'); s.style.setProperty('--h', b.h + 'px');
          if (b.fs) s.style.setProperty('--fs', b.fs + 'px');
          s.style.setProperty('--i', i);
          s.setAttribute('data-book', b.id);
          s.setAttribute('aria-label', 'Buksan ang libro ' + b.no + ': ' + b.title + ' — ' + b.sub.toLowerCase() + ', ' + b.pages.length + ' pahina');
          s.title = b.title + ' · ' + b.sub;
          s.appendChild(txt('span', 'sp-no', b.no));
          s.appendChild(txt('span', 'sp-title', b.title));
          s.appendChild(mk('span', 'sp-heart', HEART_SVG));
          s.addEventListener('click', () => pullAndOpen(b.id));
          S.spines[b.id] = s;
          row.appendChild(s);
        } else if (key === 'thin' || key === 'thin-b') {
          const t = mk('div', 'deco desk-only thin' + (key === 'thin-b' ? ' b' : '')); t.style.setProperty('--i', i); t.setAttribute('aria-hidden', 'true'); row.appendChild(t);
        } else if (key === 'lean') {
          const l = mk('div', 'deco desk-only lean'); l.style.setProperty('--i', i); l.setAttribute('aria-hidden', 'true'); row.appendChild(l);
        } else if (key === 'stack') {
          const st = mk('div', 'deco desk-only stack', '<i></i><i></i><i></i>'); st.style.setProperty('--i', i); st.setAttribute('aria-hidden', 'true'); row.appendChild(st);
        } else if (key === 'slot' || key === 'slot-m') {
          const sl = mk('div', 'deco desk-only slot', '<b>+</b><span>SUSUNOD</span>');
          sl.style.setProperty('--i', i); sl.setAttribute('aria-hidden', 'true'); row.appendChild(sl);
        } else if (key === 'minical') {
          const mc = mk('button', 'minical mob-only'); mc.type = 'button'; mc.style.setProperty('--i', i);
          mc.addEventListener('click', () => openCalSheet());
          miniRef.current = mc;
          row.appendChild(mc);
        } else if (key === 'frame') {
          const fr = mk('button', 'deco sframe', '<span class="mat"><span class="ph"><img src="/menu/img/binondo.jpg" alt="" width="480" height="640" loading="lazy"></span></span>');
          fr.type = 'button'; fr.style.setProperty('--i', i);
          fr.setAttribute('aria-label', 'Tingnan ang litrato: Binondo');
          fr.addEventListener('click', () => openPhoto('binondo', fr));
          row.appendChild(fr);
        }
      });
      shelf.appendChild(row); shelf.appendChild(mk('div', 'board'));
      caseEl.appendChild(shelf);
    });
    if (noteRef.current) noteRef.current.textContent = LIB.length + ' LIBRO · ' + totalPages + ' PAHINA';

    const reader = readerRef.current;
    function leafFace(cls, node) { const f = mk('div', 'face ' + cls); if (node) f.appendChild(node); return f; }

    function buildCover(b) {
      const c = mk('div', 'cover t-' + b.theme);
      c.style.setProperty('--ts', b.ts);
      c.appendChild(mk('div', 'cv-in'));
      const top = mk('div', 'cv-top'); top.appendChild(txt('span', '', 'LIBRARY NI CHICO')); top.appendChild(txt('span', '', 'PARA KAY CHICA')); c.appendChild(top);
      const mid = mk('div', 'cv-mid');
      mid.appendChild(txt('div', 'cv-no', b.no));
      const t = mk('div', 'cv-title');
      b.lines.forEach((ln, i) => { if (i) t.appendChild(document.createElement('br')); t.appendChild(document.createTextNode(ln)); });
      mid.appendChild(t); mid.appendChild(txt('p', 'cv-sub', b.sub)); c.appendChild(mid);
      const bot = mk('div', 'cv-bot'); bot.appendChild(txt('span', '', b.pages.length + ' PAHINA')); bot.appendChild(mk('span', '', HEART_SVG)); c.appendChild(bot);
      return c;
    }

    function buildPage(b, p, n) {
      const pg = mk('div', 'page');
      const top = mk('div', 'pg-top');
      const left = mk('span', '');
      left.appendChild(txt('span', 'call', b.title + ' ' + pad(n)));
      if (p.made && Date.now() - Date.parse(p.made) < 4 * DAY_MS) left.appendChild(txt('span', 'new', 'BAGO'));
      top.appendChild(left);
      const right = mk('span', 'pg-marks');
      if (p.time) right.appendChild(txt('span', 'pg-time', p.time));
      right.appendChild(txt('span', 'pg-stamp', p.stamp));
      top.appendChild(right); pg.appendChild(top);
      const im = document.createElement('img'); im.src = p.img; im.alt = ''; im.width = p.iw; im.height = p.ih; im.draggable = false;
      if (p.frame) {
        const fr = mk('button', 'pframe'); fr.type = 'button';
        fr.setAttribute('aria-label', 'Tingnan nang malaki: ' + p.title);
        const mat = mk('span', 'mat'), ph = mk('span', 'ph');
        ph.appendChild(im); mat.appendChild(ph); fr.appendChild(mat);
        if (p.photo) fr.addEventListener('click', () => openPhoto(p.photo, fr));
        pg.appendChild(fr);
      } else {
        const pr = mk('div', 'print'); pr.appendChild(im);
        ['tl', 'tr', 'bl', 'br'].forEach(c => pr.appendChild(mk('i', c)));
        pg.appendChild(pr);
      }
      pg.appendChild(txt('h3', '', p.title));
      pg.appendChild(txt('p', 'blurb', p.blurb));
      const go = mk('a', 'go', 'BUKSAN ' + ARROW_SVG); go.href = p.href;
      go.setAttribute('aria-label', 'Buksan: ' + p.title);
      pg.appendChild(go);
      const foot = mk('div', 'pg-foot'); foot.appendChild(txt('span', '', 'PAHINA ' + n + ' / ' + b.pages.length)); foot.appendChild(mk('span', '', HEART_SVG));
      pg.appendChild(foot);
      return pg;
    }

    // Table of contents: the real index of the book, one line per keepsake, tap to turn to it.
    function buildToc(b) {
      const pg = mk('div', 'page toc');
      const head = mk('div', 'toc-head');
      head.appendChild(txt('p', 'toc-eye', 'NILALAMAN'));
      head.appendChild(txt('h3', '', b.title));
      head.appendChild(txt('p', 'toc-sub', b.sub));
      pg.appendChild(head);
      const ol = mk('ol', 'toc-list');
      b.pages.forEach((p, i) => {
        const li = mk('li', '');
        const btn = mk('button', 'toc-row'); btn.type = 'button';
        btn.setAttribute('aria-label', 'Pahina ' + (i + 1) + ': ' + p.title + (p.time ? ', ' + p.time : '') + ', ' + p.stamp);
        btn.appendChild(txt('span', 'toc-n', pad(i + 1)));
        const t = mk('span', 'toc-t');
        const line = mk('span', 'toc-line');
        line.appendChild(txt('span', 'toc-title', p.title));
        line.appendChild(mk('span', 'toc-dots'));
        line.appendChild(txt('span', 'toc-p', String(i + 1)));
        t.appendChild(line);
        t.appendChild(txt('small', '', (p.time ? p.time + ' · ' : '') + p.stamp));
        btn.appendChild(t);
        btn.addEventListener('click', () => { if (S.cur && !S.busy) setK(i + 2, 700); });
        li.appendChild(btn); ol.appendChild(li);
      });
      pg.appendChild(ol);
      const foot = mk('div', 'pg-foot'); foot.appendChild(txt('span', '', b.pages.length + ' PAHINA · PINDUTIN PARA BUKSAN')); foot.appendChild(mk('span', '', HEART_SVG));
      pg.appendChild(foot);
      return pg;
    }

    function buildBase(b) {
      const base = mk('div', 'base'), f = mk('div', 'face');
      f.appendChild(mk('span', '', HEART_SVG.replace('<svg ', '<svg class="h" ')));
      f.appendChild(txt('h3', '', 'Tapos na ang libro'));
      f.appendChild(txt('p', '', 'Nasa shelf pa ang iba, asawa ko.'));
      const btns = mk('div', 'btns');
      const a = txt('button', 'btn', 'ISARA ANG LIBRO'); a.type = 'button'; a.addEventListener('click', closeBook);
      const c = txt('button', 'btn ghost', 'BALIK SA NILALAMAN'); c.type = 'button'; c.addEventListener('click', () => setK(1, 700));
      btns.appendChild(a); btns.appendChild(c); f.appendChild(btns); base.appendChild(f);
      return base;
    }

    function buildBook(b) {
      bookEl.innerHTML = '';
      const base = buildBase(b); bookEl.appendChild(base);
      const leaves = [];
      const cover = mk('div', 'leaf');
      cover.appendChild(leafFace('front', buildCover(b)));
      const ep = mk('div', 'endpaper'); ep.appendChild(mk('p', '', 'Para kay Chica<small>— CHICO</small>'));
      cover.appendChild(leafFace('back', ep));
      leaves.push(cover);
      const toc = mk('div', 'leaf');
      toc.appendChild(leafFace('front', buildToc(b)));
      toc.appendChild(leafFace('back', mk('div', 'pageback')));
      leaves.push(toc);
      b.pages.forEach((p, i) => {
        const lf = mk('div', 'leaf');
        lf.appendChild(leafFace('front', buildPage(b, p, i + 1)));
        lf.appendChild(leafFace('back', mk('div', 'pageback')));
        leaves.push(lf);
      });
      leaves.forEach(lf => bookEl.appendChild(lf));
      return { base, leaves };
    }

    function setA(i, a) {
      const c = S.cur; if (!c) return;
      const L = c.leaves.length, lf = c.leaves[i];
      c.angles[i] = a;
      lf.style.transform = a === 0 ? 'none' : 'perspective(1800px) rotateY(' + (-a * 180) + 'deg)';
      lf.style.zIndex = a < 0.5 ? (100 + L - i) : (100 + i);
      lf.style.setProperty('--shf', a < 0.5 ? (a * 0.7).toFixed(3) : 0);
      lf.style.setProperty('--shb', a >= 0.5 ? ((1 - a) * 0.7).toFixed(3) : 0);
      lf.children[0].style.boxShadow = a > 0 && a < 1 ? '0 0 ' + (Math.sin(a * Math.PI) * 46).toFixed(1) + 'px rgba(0,0,0,.55)' : '';
      lf.setAttribute('data-flipped', a >= 0.999 ? '1' : '0');
    }

    function ease(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
    function tween(i, to, ms, done) {
      const from = S.cur.angles[i], c = S.cur;
      if (from === to || ms <= 0 || reduce.current) { setA(i, to); if (done) done(); return; }
      S.busy++;
      const t0 = performance.now();
      (function step(now) {
        if (S.cur !== c) { S.busy = Math.max(0, S.busy - 1); return; }
        const p = Math.min(1, (now - t0) / ms);
        setA(i, from + (to - from) * ease(p));
        if (p < 1) requestAnimationFrame(step); else { S.busy = Math.max(0, S.busy - 1); if (done) done(); }
      })(t0);
    }

    // k = how many leaves are turned: 0 cover, 1 table of contents, 2..N+1 the pages, N+2 the end.
    function syncUI() {
      const c = S.cur; if (!c) return;
      const N = c.book.pages.length, L = c.leaves.length, k = c.k;
      c.leaves.forEach((lf, i) => { if (i === k) lf.removeAttribute('inert'); else lf.setAttribute('inert', ''); });
      if (k === L) c.base.removeAttribute('inert'); else c.base.setAttribute('inert', '');
      if (prevBtnRef.current) prevBtnRef.current.disabled = k === 0;
      if (nextBtnRef.current) nextBtnRef.current.disabled = k === L;
      if (countRef.current) {
        if (k === 0) countRef.current.innerHTML = 'KULUBAN';
        else if (k === 1) countRef.current.innerHTML = 'NILALAMAN';
        else if (k < L) countRef.current.innerHTML = 'PAHINA <b>' + (k - 1) + '</b> / ' + N;
        else countRef.current.innerHTML = 'TAPOS NA';
      }
      if (k > 0 && hintRef.current) hintRef.current.classList.add('off');
      const page = k === 0 ? '' : '-' + Math.min(k - 1, N);
      try { history.replaceState(null, '', location.pathname + location.search + '#' + c.book.id + page); } catch {}
    }

    function setK(n, ms, silent) {
      const c = S.cur; if (!c) return;
      n = Math.max(0, Math.min(c.leaves.length, n));
      const old = c.k; c.k = n;
      for (let i = 0; i < c.leaves.length; i++) {
        const to = i < n ? 1 : 0;
        if (c.angles[i] !== to) tween(i, to, ms == null ? 850 : ms);
      }
      if (n !== old && !silent && ms !== 0) rustle();
      syncUI();
    }

    function clearAnims() {
      [reader, bookEl].forEach(el => { try { el.getAnimations().forEach(a => a.cancel()); } catch {} });
    }
    function clearAnimsOn(el) { try { el.getAnimations().forEach(a => a.cancel()); } catch {} }

    function rectOffset(spine) {
      const r = spine.getBoundingClientRect(), b = bookEl.getBoundingClientRect();
      return { dx: (r.left + r.width / 2) - (b.left + b.width / 2), dy: (r.top + r.height / 2) - (b.top + b.height / 2) };
    }

    function pullAndOpen(id) {
      const sp = S.spines[id]; rustle();
      if (reduce.current) { openBook(id); return; }
      sp.classList.add('pull');
      setTimeout(() => openBook(id), 280);
    }

    function openBook(id, opt) {
      opt = opt || {};
      const b = LIB_BY_ID[id]; if (!b || S.cur) return;
      clearAnims();
      const built = buildBook(b);
      S.cur = { book: b, id, leaves: built.leaves, base: built.base, angles: built.leaves.map(() => 0), k: 0, spine: S.spines[id] };
      if (rdTitleRef.current) rdTitleRef.current.textContent = b.title + ' · ' + b.pages.length + ' PAHINA';
      reader.hidden = false;
      mainRef.current?.setAttribute('inert', '');
      document.documentElement.style.overflow = 'hidden';
      S.cur.leaves.forEach((_, i) => setA(i, 0));
      S.spines[id].classList.remove('pull', 'back');
      S.spines[id].classList.add('gone');
      hintRef.current?.classList.remove('off');
      const startK = opt.k || 0;
      if (opt.immediate || reduce.current) {
        setK(startK, 0, true);
      } else {
        syncUI();
        const o = rectOffset(S.spines[id]);
        reader.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
        bookEl.animate([
          { transform: `translate(${o.dx}px,${o.dy}px) scale(.16) perspective(1200px) rotateY(-80deg)`, opacity: 0 },
          { opacity: 1, offset: 0.25 },
          { transform: 'none', opacity: 1 },
        ], { duration: 820, easing: 'cubic-bezier(.2,.8,.2,1)' });
        setTimeout(() => { if (S.cur && S.cur.id === id && S.cur.k === 0) setK(1, 950); }, 1000);
      }
      closeBtnRef.current?.focus({ preventScroll: true });
    }

    function closeBook() {
      if (!S.cur || S.closing) return;
      S.closing = true;
      const c = S.cur; let finished = false;
      function finish() {
        if (finished) return; finished = true;
        clearAnims();
        reader.hidden = true; bookEl.innerHTML = '';
        mainRef.current?.removeAttribute('inert');
        document.documentElement.style.overflow = '';
        c.spine.classList.remove('gone', 'pull');
        if (!reduce.current) c.spine.classList.add('back');
        try { c.spine.focus({ preventScroll: true }); } catch {}
        S.cur = null; S.closing = false;
        try { history.replaceState(null, '', location.pathname + location.search); } catch {}
      }
      function shrink() {
        if (reduce.current) { finish(); return; }
        const o = rectOffset(c.spine);
        const a = bookEl.animate([
          { transform: 'none', opacity: 1 },
          { transform: `translate(${o.dx}px,${o.dy}px) scale(.16) perspective(1200px) rotateY(-80deg)`, opacity: 0 },
        ], { duration: 560, easing: 'cubic-bezier(.5,0,.8,.3)', fill: 'forwards' });
        reader.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, delay: 120, fill: 'forwards' });
        a.onfinish = finish;
        setTimeout(finish, 900);
      }
      if (c.k > 0 && !reduce.current) { setK(0, 380, true); setTimeout(shrink, 400); rustle(); } else shrink();
    }

    closeBtnRef.current?.addEventListener('click', closeBook);
    prevBtnRef.current?.addEventListener('click', () => { if (S.cur && !S.busy) setK(S.cur.k - 1); });
    nextBtnRef.current?.addEventListener('click', () => { if (S.cur && !S.busy) setK(S.cur.k + 1); });

    function onKey(e) {
      if (S.panel) {
        if (e.key === 'Escape') { e.preventDefault(); closePanel(); }
        return;
      }
      if (!S.cur) return;
      if (e.key === 'Escape') { e.preventDefault(); closeBook(); }
      else if (e.key === 'ArrowRight' && !S.busy) { e.preventDefault(); setK(S.cur.k + 1); }
      else if (e.key === 'ArrowLeft' && !S.busy) { e.preventDefault(); setK(S.cur.k - 1); }
    }
    document.addEventListener('keydown', onKey);

    let drag = null, suppress = false;
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    bookEl.addEventListener('pointerdown', e => {
      if (!S.cur || S.busy || (e.pointerType === 'mouse' && e.button !== 0)) return;
      drag = { x0: e.clientX, id: e.pointerId, dir: 0, leaf: -1, w: bookEl.getBoundingClientRect().width, prog: 0, moved: false, lastX: e.clientX, lastT: performance.now(), v: 0, target: e.target };
    });
    function onMove(e) {
      if (!drag) return;
      const dx = e.clientX - drag.x0;
      if (!drag.dir) {
        if (Math.abs(dx) < 8) return;
        drag.dir = dx < 0 ? 1 : -1;
        drag.leaf = drag.dir === 1 ? S.cur.k : S.cur.k - 1;
        if (drag.leaf < 0 || drag.leaf >= S.cur.leaves.length) { drag = null; return; }
        drag.moved = true;
        try { bookEl.setPointerCapture(drag.id); } catch {}
      }
      const span = drag.w * 0.95;
      drag.prog = drag.dir === 1 ? clamp(-dx / span, 0, 1) : 1 - clamp(dx / span, 0, 1);
      const now = performance.now();
      drag.v = (e.clientX - drag.lastX) / Math.max(1, now - drag.lastT);
      drag.lastX = e.clientX; drag.lastT = now;
      S.cur.leaves[drag.leaf].style.zIndex = 400;
      setA(drag.leaf, drag.prog);
    }
    function endDrag(e) {
      if (!drag) return;
      const d = drag; drag = null;
      if (!d.moved) {
        if (d.target?.closest?.('a,button')) return;
        const r = bookEl.getBoundingClientRect(), x = e.clientX - r.left;
        if (!S.cur || S.busy) return;
        if (S.cur.k === 0) setK(1);
        else if (x > r.width * 0.55) setK(S.cur.k + 1);
        else if (x < r.width * 0.25) setK(S.cur.k - 1);
        return;
      }
      suppress = true; setTimeout(() => { suppress = false; }, 60);
      const forward = d.dir === 1;
      const fast = Math.abs(d.v) > 0.5 && ((forward && d.v < 0) || (!forward && d.v > 0));
      const commit = forward ? (d.prog > 0.32 || fast) : (d.prog < 0.68 || fast);
      const to = forward ? (commit ? 1 : 0) : (commit ? 0 : 1);
      const remain = Math.abs(to - d.prog);
      S.cur.k = forward ? (commit ? S.cur.k + 1 : S.cur.k) : (commit ? S.cur.k - 1 : S.cur.k);
      tween(d.leaf, to, 120 + 520 * remain);
      if (commit) rustle();
      syncUI();
    }
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', () => {
      if (!drag) return; const d = drag; drag = null;
      if (d.moved && S.cur) tween(d.leaf, d.dir === 1 ? 0 : 1, 200);
    });
    bookEl.addEventListener('click', e => { if (suppress) { e.preventDefault(); e.stopPropagation(); } }, true);
    bookEl.addEventListener('dragstart', e => e.preventDefault());

    // panels
    function openPanel(el, origin) {
      if (S.panel) return;
      clearAnimsOn(el);
      S.panel = { el, origin: origin || null, originKey: origin?.getAttribute('data-focus-key'), originHost: calWrapRef.current?.contains(origin) ? calWrapRef.current : csBodyRef.current, fromReader: !!S.cur, closing: false };
      el.hidden = false;
      mainRef.current?.setAttribute('inert', '');
      if (S.cur) reader.setAttribute('inert', '');
      document.documentElement.style.overflow = 'hidden';
      if (!reduce.current && origin) {
        const r = origin.getBoundingClientRect();
        const dx = (r.left + r.width / 2) - window.innerWidth / 2, dy = (r.top + r.height / 2) - window.innerHeight / 2;
        el.animate([
          { transform: `translate(${dx}px,${dy}px) scale(.12)`, opacity: 0 },
          { opacity: 1, offset: 0.3 },
          { transform: 'none', opacity: 1 },
        ], { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)' });
      } else if (!reduce.current) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
      }
      const cb = el.querySelector('[data-close]');
      if (cb) cb.focus({ preventScroll: true });
    }

    function closePanel() {
      if (!S.panel || S.panel.closing) return;
      const pn = S.panel; let finished = false; pn.closing = true;
      function finish() {
        if (finished) return; finished = true;
        clearAnimsOn(pn.el); pn.el.hidden = true;
        if (pn.back) {
          const bk = pn.back; bk.closing = false; S.panel = bk;
          clearAnimsOn(bk.el); bk.el.hidden = false;
          if (!reduce.current) bk.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
          const replacement = pn.openerKey ? Array.from(bk.el.querySelectorAll('[data-focus-key]')).find(el => el.getAttribute('data-focus-key') === pn.openerKey) : null;
          const tg = pn.opener?.isConnected ? pn.opener : replacement || bk.el.querySelector('[data-close]');
          try { tg?.focus({ preventScroll: true }); } catch {}
          return;
        }
        if (pn.fromReader) reader.removeAttribute('inert');
        else { mainRef.current?.removeAttribute('inert'); document.documentElement.style.overflow = ''; }
        const replacement = pn.originKey ? Array.from(pn.originHost?.querySelectorAll('[data-focus-key]') || []).find(el => el.getAttribute('data-focus-key') === pn.originKey) : null;
        try { (pn.origin?.isConnected ? pn.origin : replacement)?.focus({ preventScroll: true }); } catch {}
        S.panel = null;
      }
      if (reduce.current) { finish(); return; }
      const r = pn.origin ? pn.origin.getBoundingClientRect() : null;
      const to = r
        ? { transform: `translate(${(r.left + r.width / 2) - window.innerWidth / 2}px,${(r.top + r.height / 2) - window.innerHeight / 2}px) scale(.12)`, opacity: 0 }
        : { opacity: 0 };
      const a = pn.el.animate([{ transform: 'none', opacity: 1 }, to], { duration: 360, easing: 'cubic-bezier(.5,0,.8,.3)', fill: 'forwards' });
      a.onfinish = finish;
      setTimeout(finish, 800);
    }

    [calSheetRef, dateSheetRef, photoViewRef].forEach(ref => {
      const el = ref.current; if (!el) return;
      el.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closePanel));
      el.querySelector('.pn-body')?.addEventListener('click', e => { if (e.target === e.currentTarget) closePanel(); });
    });

    // photo viewer
    function openPhoto(key, origin) {
      const ph = PHOTOS[key]; if (!ph || S.panel) return;
      const img = pvImgRef.current; if (!img) return;
      img.alt = ph.alt; img.srcset = ph.srcset; img.sizes = '(max-width: 520px) 80vw, 450px'; img.src = ph.src;
      if (pvTitleRef.current) pvTitleRef.current.textContent = ph.title;
      if (pvLineRef.current) pvLineRef.current.textContent = ph.line;
      if (pvMetaRef.current) pvMetaRef.current.textContent = ph.meta;
      openPanel(photoViewRef.current, origin);
    }

    // calendar data
    function localList(track) {
      if (track) { try { S.calRaw = localStorage.getItem(DKEY); } catch { S.calRaw = null; } }
      return readLocalDates();
    }
    function serverEntryFor(x) {
      const s = slotOf(x);
      for (let i = 0; i < S.calRemote.length; i++) if (validEntry(S.calRemote[i]) && !isCancelled(S.calRemote[i]) && slotOf(S.calRemote[i]) === s) return S.calRemote[i];
      return null;
    }
    function readSet() {
      S.calAll = mergeAll([localList(true), S.calRemote]);
      S.calSet = S.calAll.filter(x => {
        if (isCancelled(x) || !/^\d{4}-\d{2}-\d{2}$/.test(x.date)) return false;
        const d = dateOf(x.date);
        return d.getMonth() === +x.date.slice(5, 7) - 1 && d.getDate() === +x.date.slice(8, 10);
      }).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.savedAt || 0) - (b.savedAt || 0));
      S.calMap = {};
      S.calSet.forEach(x => {
        const s = statusOf(x);
        const c = S.calMap[x.date] || { filled: false, proposed: false, active: false, off: false };
        if (s === 'confirmed') {
          c.active = true; c.proposed = false; c.off = false;
          if (x.sent || x.by === 'chico') c.filled = true;
        } else if (s === 'proposed') {
          if (!c.active) c.proposed = true;
          c.active = true; c.off = false;
        } else if (s === 'missed' || s === 'moved') {
          if (!c.active) c.off = true;
        }
        S.calMap[x.date] = c;
      });
    }
    function homeMonth() {
      const t = dateOf(todayIso()), ty = t.getFullYear(), tm = t.getMonth(), ti = todayIso(), head = ti.slice(0, 7);
      for (const x of S.calSet) if (x.date.slice(0, 7) === head) return { y: ty, m: tm };
      for (const x of S.calSet) if (x.date >= ti) return { y: +x.date.slice(0, 4), m: +x.date.slice(5, 7) - 1 };
      return { y: ty, m: tm };
    }
    function nextUp() {
      const ti = todayIso(); let best = null;
      for (const x of S.calSet) if (x.date >= ti && statusOf(x) === 'confirmed') { best = { iso: x.date, x }; break; }
      const sp = upcomingSpecials(1)[0];
      if (sp && (!best || sp.iso < best.iso)) best = { iso: sp.iso, sp };
      return best;
    }
    function heartMark(c, k) {
      const sv = document.createElementNS(SVGNS, 'svg');
      const cls = c.off ? 'hm off' : c.proposed ? 'hm prop' : 'hm';
      sv.setAttribute('viewBox', '0 0 40 36'); sv.setAttribute('class', cls); sv.setAttribute('aria-hidden', 'true');
      sv.style.setProperty('--k', k);
      function path(clsName) {
        const pth = document.createElementNS(SVGNS, 'path');
        pth.setAttribute('d', HEART_D); pth.setAttribute('pathLength', '100'); if (clsName) pth.setAttribute('class', clsName);
        sv.appendChild(pth);
      }
      if (c.filled && !c.off) path('fillp');
      path('ghost'); path('');
      if (c.off) {
        const slash = document.createElementNS(SVGNS, 'line');
        slash.setAttribute('x1', '7'); slash.setAttribute('y1', '31'); slash.setAttribute('x2', '34'); slash.setAttribute('y2', '6');
        slash.setAttribute('class', 'slash');
        sv.appendChild(slash);
      }
      return sv;
    }
    function spDot(list) { return mk('i', 'sp-dot' + (list[0].kind === 'ms' ? ' ring' : '')); }

    function fullDay(iso) { const d = dateOf(iso); return { big: MONTHS[d.getMonth()] + ' ' + d.getDate(), sub: DAYS[d.getDay()] + ' · ' + d.getFullYear() }; }
    function btnLink(label, href, cls, blank) {
      const a = txt('a', 'dd-btn' + (cls ? ' ' + cls : ''), label);
      a.href = href; if (blank) { a.target = '_blank'; a.rel = 'noopener'; }
      return a;
    }
    function section(head) { const s = mk('div', 'dd-sec'); if (head) s.appendChild(txt('p', 'dd-h', head)); return s; }
    function listOf(items) { const ul = mk('ul', 'dd-list'); items.forEach(t => ul.appendChild(txt('li', '', t))); return ul; }
    function cardTop(kind, bigText, sub, n) {
      const top = mk('div', 'dd-top'), l = mk('div', 'dd-tl');
      l.appendChild(txt('span', 'k', kind)); l.appendChild(txt('span', 'big', bigText)); l.appendChild(txt('span', 'dd-wd', sub));
      top.appendChild(l); if (n >= 0) top.appendChild(txt('span', 'dd-chip', cdWord(n)));
      return top;
    }

    function loadPlaces() {
      if (S.PL) return Promise.resolve(S.PL);
      if (!S.plP) {
        S.plP = Promise.all([
          fetch('/date/places.json').then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(PLACES_API, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null),
        ]).then(([curated, custom]) => {
          if (Array.isArray(custom?.places)) S.customPlaces = custom.places;
          S.PL = curated?.places ? curated : null;
          return S.PL;
        }).catch(() => { S.plP = null; return null; });
      }
      return S.plP;
    }
    function placeFor(x) {
      const nm = String(x.place || '').trim().toLowerCase();
      for (const cp of S.customPlaces || []) {
        if ((x.pid && cp.id === x.pid) || (nm && String(cp.name || '').trim().toLowerCase() === nm)) return cp;
      }
      if (!S.PL) return null;
      if (x.pid && S.PL.places[x.pid]) return S.PL.places[x.pid];
      for (const k in S.PL.places) if (String(S.PL.places[k].name).toLowerCase() === nm) return S.PL.places[k];
      return null;
    }

    function persistPlanUpdates(entries, alertPayload) {
      let local = readLocalDates();
      entries.forEach(entry => {
        local = upsertDate(local, entry);
        enqueueDate(entry);
      });
      try { localStorage.setItem(DKEY, JSON.stringify(local.slice(-200))); } catch {}
      renderCalendars();
      void pullRemote(true);
      if (alertPayload) {
        fetch(SEND_API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(alertPayload) }).catch(() => {});
      }
    }

    function jumpToDay(iso) {
      const target = dateOf(iso);
      S.activeMonth = iso.slice(0, 7);
      S.selectedIso = iso;
      S.calViews.forEach(v => v.jumpTo?.(target.getFullYear(), target.getMonth()));
      buildDay(iso);
      ddBodyRef.current?.scrollTo?.({ top: 0 });
    }

    function refreshRemote() {
      return pullRemote(true);
    }

    function applyMemory(entry) {
      S.calRemote = S.calRemote.map(e => e && e.id === entry.id ? entry : e);
      S.calRemoteRaw = JSON.stringify(S.calRemote);
      try { localStorage.setItem(SKEY, S.calRemoteRaw); } catch {}
      renderCalendars();
    }

    function memorySection(x, flash) {
      const sec = section(), srv = serverEntryFor(x), mem = (srv?.mem) || x.mem || null;
      const h = txt('p', 'dd-h mem-h', 'ALAALA NG DATE NATIN'); h.tabIndex = -1; sec.appendChild(h);
      const status = txt('p', 'dd-msg', flash || ''); status.setAttribute('role', 'status');
      const form = mk('div', 'dd-form'), hasMem = !!(mem && (mem.photo || mem.note));
      if (hasMem) {
        if (mem.photo) {
          const fig = mk('figure', 'dd-photo'), im = mk('img');
          im.alt = 'Litrato ng date natin sa ' + (x.place || 'date natin'); im.loading = 'lazy'; im.decoding = 'async';
          im.src = PHOTO_API + '?k=' + encodeURIComponent(mem.photo);
          fig.appendChild(im); sec.appendChild(fig);
        }
        if (mem.note) sec.appendChild(txt('p', 'dd-note mem-note', mem.note));
      } else {
        sec.appendChild(txt('p', 'dd-note', 'WALA PA TAYONG ALAALA DITO. MAGLAGAY KA NG LITRATO, O KAHIT ISANG LINYA LANG.'));
      }
      let toggle = null;
      if (hasMem) {
        toggle = txt('button', 'dd-btn', 'PALITAN ANG ALAALA'); toggle.type = 'button'; toggle.setAttribute('aria-expanded', 'false');
        const tr = mk('div', 'dd-links'); tr.appendChild(toggle); sec.appendChild(tr);
        form.hidden = true;
        toggle.addEventListener('click', () => { form.hidden = !form.hidden; toggle.setAttribute('aria-expanded', form.hidden ? 'false' : 'true'); if (!form.hidden) ta.focus(); });
      }
      const pick = mk('label', 'dd-btn dd-file'), fi = mk('input'); fi.type = 'file'; fi.accept = 'image/*';
      pick.appendChild(fi); pick.appendChild(document.createTextNode(hasMem && mem.photo ? 'IBANG LITRATO' : 'PUMILI NG LITRATO'));
      const prev = mk('img', 'dd-prev'); prev.alt = ''; prev.hidden = true;
      const ta = mk('textarea', 'dd-ta'); ta.maxLength = 300; ta.rows = 3; ta.value = mem?.note || '';
      ta.placeholder = 'ISULAT MO KUNG ANO ANG NAGUSTUHAN MO'; ta.setAttribute('aria-label', 'Isulat ang alaala ng date natin');
      const count = txt('p', 'dd-count', ta.value.length + ' / 300');
      ta.addEventListener('input', () => { count.textContent = ta.value.length + ' / 300'; });
      const save = txt('button', 'dd-btn red', 'I-SAVE ANG ALAALA'); save.type = 'button';
      let photoData = '';
      if (!srv) status.textContent = 'NASA PHONE PA ANG DATE. SUSUBUKAN MULING I-SYNC KAPAG NAG-SAVE KA.';
      fi.addEventListener('change', () => {
        const f = fi.files?.[0]; if (!f) return;
        status.textContent = 'SANDALI LANG...';
        shrinkPhoto(f).then(data => { photoData = data; prev.src = data; prev.hidden = false; status.textContent = ''; })
          .catch(() => { photoData = ''; prev.hidden = true; status.textContent = 'HINDI MABASA ANG LITRATO. SUBUKAN ANG IBA.'; });
      });
      const row = mk('div', 'dd-links'); row.appendChild(pick); form.appendChild(row); form.appendChild(prev); form.appendChild(ta); form.appendChild(count);
      const sr = mk('div', 'dd-links'); sr.appendChild(save); form.appendChild(sr);
      save.addEventListener('click', async () => {
        const memoryToken = S.ddToken;
        const note = ta.value.trim();
        if (!photoData && !note) { status.textContent = 'MAGLAGAY KA NG LITRATO O KAHIT ISANG LINYA.'; return; }
        save.disabled = true; status.textContent = 'SINESAVE...';
        if (!serverEntryFor(x)) await refreshRemote();
        const currentServer = serverEntryFor(x);
        if (!currentServer) { save.disabled = false; status.textContent = 'HINDI PA MA-SYNC ANG DATE. NANDITO PA ANG SINULAT MO; SUBUKAN ULIT.'; return; }
        function post(id) {
          const body = { id }; if (photoData) body.photo = photoData; if (note) body.note = note;
          return fetch(MEMORY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
            .then(r => r.json().catch(() => ({})).then(j => ({ status: r.status, j })));
        }
        post(currentServer.id)
          .then(res => { if (res.status !== 404) return res; return refreshRemote().then(() => { const s2 = serverEntryFor(x); return s2 && s2.id !== currentServer.id ? post(s2.id) : res; }); })
          .then(res => {
            if (res.j?.ok === true && res.j.entry) {
              applyMemory(res.j.entry);
              if (!disposed && memoryToken === S.ddToken && S.selectedIso === x.date) { buildDay(x.date, 'NAI-SAVE NA ANG ALAALA NATIN.'); ddBodyRef.current?.querySelector('.mem-h')?.focus({ preventScroll: true }); }
              return;
            }
            save.disabled = false;
            status.textContent = res.status === 409 ? 'MAGAGAWA LANG ITO PAGKATAPOS NG DATE.' : res.status === 400 && res.j?.why === 'photo' ? 'HINDI GUMANA ANG LITRATO. SUBUKAN ANG IBA.' : 'HINDI NAI-SAVE. SUBUKAN ULIT MAMAYA.';
          }).catch(() => { save.disabled = false; status.textContent = 'HINDI NAI-SAVE. SUBUKAN ULIT MAMAYA.'; });
      });
      sec.appendChild(form); sec.appendChild(status);
      return sec;
    }

    function specialCard(iso, sp, n, planned) {
      const card = mk('section', 'dd sp'), fd = fullDay(iso);
      card.appendChild(cardTop('ESPESYAL NA ARAW', sp.title, fd.big + ' · ' + fd.sub, n));
      const s = section(); s.appendChild(txt('p', 'dd-place', sp.sub));
      if (n >= 0 && !planned) {
        s.appendChild(txt('p', 'dd-note', 'WALA PA TAYONG DATE SA ARAW NA ITO. GUSTO MO BANG PLANUHIN?'));
        const row = mk('div', 'dd-links'); row.appendChild(btnLink('MAG-YAYA NG DATE', schedulerLink({ date: iso, month: S.activeMonth }), 'red')); s.appendChild(row);
      }
      card.appendChild(s); return card;
    }

    function outcomeSection(x, past, flash) {
      const st = statusOf(x);
      const sec = section(past ? 'NATULOY BA ITO?' : 'STATUS NG DATE');
      const msg = txt('p', 'dd-msg', flash || ''); msg.setAttribute('role', 'status');
      let openForm = null;

      function clearOpenForm() {
        if (openForm) { openForm.remove(); openForm = null; }
      }

      function showMissedForm() {
        clearOpenForm();
        const box = mk('div', 'dd-panel-box');
        box.appendChild(txt('label', 'dd-flab', 'DAHILAN (OPTIONAL)'));
        const inp = mk('input', 'dd-input'); inp.type = 'text'; inp.maxLength = 200;
        inp.placeholder = 'Hal. umuulan, busy, may lakad...';
        inp.setAttribute('aria-label', 'Dahilan kung bakit di natuloy');
        inp.value = x.statusNote || '';
        box.appendChild(inp);
        const actions = mk('div', 'dd-links');
        const confirmBtn = txt('button', 'dd-btn red', 'I-MARKA: DI NATULOY'); confirmBtn.type = 'button';
        const cancelBtn = txt('button', 'dd-btn', 'HUWAG'); cancelBtn.type = 'button';
        confirmBtn.addEventListener('click', () => {
          const reason = inp.value.trim().slice(0, 200);
          const updated = { ...x, status: 'missed', statusNote: reason, movedTo: '', movedToTime: '', movedToId: '', savedAt: Date.now() };
          persistPlanUpdates([updated], { kind: 'missed', actor: x.by || 'chica', catTitle: x.vibe || '', place: x.place, area: x.area || '', date: x.date, time: x.time || '10:00 AM', note: x.note || '', statusNote: reason, customPlace: !x.pid });
          buildDay(x.date, 'NAMARKAHAN: DI NATULOY.');
        });
        cancelBtn.addEventListener('click', clearOpenForm);
        actions.appendChild(confirmBtn); actions.appendChild(cancelBtn);
        box.appendChild(actions);
        sec.insertBefore(box, msg);
        openForm = box;
        inp.focus();
      }

      function showMoveForm() {
        clearOpenForm();
        const box = mk('div', 'dd-panel-box');
        box.appendChild(txt('label', 'dd-flab', 'BAGONG PETSA (OPTIONAL KUNG WALA PA)'));
        const dateIn = mk('input', 'dd-input'); dateIn.type = 'date'; dateIn.min = '2025-01-01'; dateIn.max = '2040-12-31';
        dateIn.setAttribute('aria-label', 'Bagong petsa ng date');
        dateIn.value = x.movedTo || '';
        box.appendChild(dateIn);
        box.appendChild(txt('label', 'dd-flab', 'BAGONG ORAS'));
        const timeIn = mk('select', 'dd-input');
        timeIn.setAttribute('aria-label', 'Bagong oras ng date');
        TIMES.forEach(t => {
          const opt = document.createElement('option'); opt.value = t; opt.textContent = t;
          if (t === (x.movedToTime || x.time || '10:00 AM')) opt.selected = true;
          timeIn.appendChild(opt);
        });
        box.appendChild(timeIn);
        box.appendChild(txt('label', 'dd-flab', 'DAHILAN (OPTIONAL)'));
        const reasonIn = mk('input', 'dd-input'); reasonIn.type = 'text'; reasonIn.maxLength = 200;
        reasonIn.placeholder = 'Hal. na-resched sa mas free na araw...';
        reasonIn.setAttribute('aria-label', 'Dahilan kung bakit na-move');
        reasonIn.value = x.statusNote || '';
        box.appendChild(reasonIn);
        const actions = mk('div', 'dd-links');
        const confirmBtn = txt('button', 'dd-btn red', 'I-MOVE ANG DATE'); confirmBtn.type = 'button';
        const cancelBtn = txt('button', 'dd-btn', 'HUWAG'); cancelBtn.type = 'button';
        confirmBtn.addEventListener('click', () => {
          const newDate = dateIn.value.trim();
          const newTime = timeIn.value || x.time || '10:00 AM';
          const reason = reasonIn.value.trim().slice(0, 200);
          if (newDate && !validPlanDate(newDate)) { msg.textContent = 'PUMILI NG WASTONG PETSA.'; return; }
          if (newDate && newDate === x.date) { msg.textContent = 'PUMILI NG IBANG PETSA PARA I-MOVE.'; return; }
          const now = Date.now();
          if (newDate) {
            const newId = now.toString(36) + Math.random().toString(36).slice(2, 6);
            const oldEntry = { ...x, status: 'moved', movedTo: newDate, movedToTime: newTime, movedToId: newId, statusNote: reason, savedAt: now };
            const newEntry = {
              id: newId, date: newDate, time: newTime, place: x.place, area: x.area || '',
              ...(x.address ? { address: x.address } : {}),
              ...(x.lat != null && x.lng != null ? { lat: x.lat, lng: x.lng } : {}),
              ...(x.mapUrl ? { mapUrl: x.mapUrl } : {}),
              vibe: x.vibe || '', pid: x.pid || '', by: x.by || 'chica', status: 'confirmed',
              movedFrom: x.date, note: x.note || '', sent: true, savedAt: now + 1,
            };
            persistPlanUpdates([oldEntry, newEntry], {
              kind: 'moved', actor: x.by || 'chica', catTitle: x.vibe || '', place: x.place, area: x.area || '',
              date: x.date, time: x.time || '10:00 AM', movedTo: newDate, movedToTime: newTime, statusNote: reason, note: x.note || '', customPlace: !x.pid,
            });
            buildDay(x.date, 'NA-MOVE NA ANG DATE NATIN!');
          } else {
            const oldEntry = { ...x, status: 'moved', movedTo: '', movedToTime: '', movedToId: '', statusNote: reason, savedAt: now };
            persistPlanUpdates([oldEntry], {
              kind: 'moved', actor: x.by || 'chica', catTitle: x.vibe || '', place: x.place, area: x.area || '',
              date: x.date, time: x.time || '10:00 AM', statusNote: reason, note: x.note || '', customPlace: !x.pid,
            });
            buildDay(x.date, 'NAMARKAHAN: NA-MOVE.');
          }
        });
        cancelBtn.addEventListener('click', clearOpenForm);
        actions.appendChild(confirmBtn); actions.appendChild(cancelBtn);
        box.appendChild(actions);
        sec.insertBefore(box, msg);
        openForm = box;
        dateIn.focus();
      }

      if (st === 'missed' || st === 'moved') {
        const desc = st === 'missed'
          ? 'HINDI NATULOY ANG DATE NA ITO. PWEDE NATIN ITONG I-MOVE SA BAGONG PETSA.'
          : x.movedTo
            ? 'NA-MOVE ANG DATE NA ITO SA ' + fullDay(x.movedTo).big + (x.movedToTime ? ' · ' + x.movedToTime : '') + '.'
            : 'NA-MOVE ANG DATE NA ITO (WALA PANG BAGONG PETSA).';
        sec.appendChild(txt('p', 'dd-note', desc));
        const row = mk('div', 'dd-links');
        if (st === 'moved' && x.movedTo) {
          const jumpBtn = txt('button', 'dd-btn red', 'TINGNAN ANG BAGONG PETSA'); jumpBtn.type = 'button';
          jumpBtn.addEventListener('click', () => jumpToDay(x.movedTo));
          row.appendChild(jumpBtn);
        }
        const moveBtn = txt('button', 'dd-btn', st === 'moved' ? 'PALITAN ANG BAGONG PETSA' : 'I-MOVE SA IBANG ARAW'); moveBtn.type = 'button';
        moveBtn.addEventListener('click', showMoveForm);
        row.appendChild(moveBtn);
        const restoreBtn = txt('button', 'dd-btn', st === 'missed' ? 'NATULOY PALA' : 'IBALIK'); restoreBtn.type = 'button';
        restoreBtn.addEventListener('click', () => {
          const restored = { ...x, status: 'confirmed', statusNote: '', movedTo: '', movedToTime: '', movedToId: '', savedAt: Date.now() };
          persistPlanUpdates([restored]);
          buildDay(x.date, 'IBINALIK SA KUMPIRMADONG DATE.');
        });
        row.appendChild(restoreBtn);
        sec.appendChild(row);
      } else {
        const row = mk('div', 'dd-links');
        const missedBtn = txt('button', 'dd-btn', 'DI NATULOY'); missedBtn.type = 'button';
        missedBtn.addEventListener('click', showMissedForm);
        const moveBtn = txt('button', 'dd-btn', 'NA-MOVE'); moveBtn.type = 'button';
        moveBtn.addEventListener('click', showMoveForm);
        row.appendChild(missedBtn); row.appendChild(moveBtn);
        sec.appendChild(row);
      }
      if (flash) sec.appendChild(msg); else sec.appendChild(msg);
      return sec;
    }

    function dateCard(x, n, flash) {
      const st = statusOf(x), proposed = st === 'proposed', missed = st === 'missed', moved = st === 'moved', off = missed || moved;
      const card = mk('section', 'dd' + (off ? ' dd-off' : '')), past = n < 0, fd = fullDay(x.date);
      const kind = missed ? 'DI NATULOY' : moved ? 'NA-MOVE' : proposed ? 'PLANO NI CHICO' : 'DATE NATIN';
      card.appendChild(cardTop(kind, fd.big, fd.sub, off ? -1 : n));
      const s1 = section();
      s1.appendChild(txt('p', 'dd-place', x.place || 'DATE NATIN'));
      const matchedPlace = placeFor(x);
      const locLine = x.address || matchedPlace?.address || x.area;
      if (locLine) s1.appendChild(txt('p', 'dd-sub', locLine));
      if (x.time) s1.appendChild(txt('p', 'dd-meta', x.time));
      if (x.movedFrom) s1.appendChild(txt('p', 'dd-moved-from', 'NA-MOVE MULA SA ' + fullDay(x.movedFrom).big));
      s1.appendChild(txt('p', 'dd-stat' + (off ? ' off' : ''), off ? statusText(x) : past ? 'NAKARAAN NA' : statusText(x)));
      if (x.statusNote) s1.appendChild(txt('p', 'dd-reason', 'DAHILAN: ' + x.statusNote));
      if (x.note) s1.appendChild(txt('p', 'dd-note', x.note));
      const mapEmbed = embedUrl(x, S.customPlaces);
      if (mapEmbed) {
        const mapWrap = mk('div', 'dd-map');
        const iframe = document.createElement('iframe');
        iframe.src = mapEmbed;
        iframe.title = 'Mapa ng ' + (x.place || 'lugar ng date');
        iframe.loading = 'lazy';
        iframe.referrerPolicy = 'no-referrer-when-downgrade';
        iframe.allowFullscreen = true;
        mapWrap.appendChild(iframe);
        s1.appendChild(mapWrap);
      }
      const links = mk('div', 'dd-links');
      const mUrl = mapUrl(x, S.customPlaces), dUrl = dirUrl(x, S.customPlaces);
      if (mUrl) { links.appendChild(btnLink('TINGNAN SA MAPA', mUrl, '', true)); links.appendChild(btnLink('PAANO PUMUNTA', dUrl, '', true)); }
      s1.appendChild(links); card.appendChild(s1);
      const isOutcomeFlash = !!(flash && (off || !past || /^(NAMARKAHAN|NA-MOVE|IBINALIK)/.test(flash)));
      if (!proposed) card.appendChild(outcomeSection(x, past, isOutcomeFlash ? flash : ''));
      const extra = mk('div', 'dd-extra'); card.appendChild(extra);
      const token = S.ddToken;
      if (!past && !off) loadPlaces().then(() => {
        if (token !== S.ddToken) return;
        const p = placeFor(x), pl = S.PL; if (!pl) return;
        if (p?.highlights?.length) { const a = section("ANO'NG GAGAWIN"); a.appendChild(listOf(p.highlights)); extra.appendChild(a); }
        if (p && pl.tiers?.[p.budget]) {
          const t = pl.tiers[p.budget], b = section('BUDGET PARA SA DALAWA');
          const bl = mk('p', 'dd-budget'); bl.appendChild(txt('b', '', t.sign)); bl.appendChild(document.createTextNode(' · ' + t.range.toUpperCase()));
          b.appendChild(bl); b.appendChild(txt('p', 'dd-fine', pl.budgetNote)); extra.appendChild(b);
        }
        const c = section('DALHIN'); c.appendChild(listOf(p?.checklist ? p.checklist : pl.generic)); c.appendChild(txt('p', 'dd-fine', pl.checkNote)); extra.appendChild(c);
      });
      if (!past && !off) {
        const srv = serverEntryFor(x), rem = section('PAALALA');
        rem.appendChild(txt('p', 'dd-note', 'MAGDAGDAG NG KOPYA SA CALENDAR MO. MAY PAALALA ANG APPLE / OUTLOOK FILE; I-CHECK ANG ALARMS SA CALENDAR APP. KAPAG NAGBAGO ANG PLANO, I-UPDATE RIN ANG KOPYA MO.'));
        const cr = mk('div', 'dd-links');
        if (srv) { cr.appendChild(btnLink('GOOGLE CALENDAR', CALAPI + '?id=' + encodeURIComponent(srv.id) + '&f=google', '', true)); cr.appendChild(btnLink('APPLE / OUTLOOK', CALAPI + '?id=' + encodeURIComponent(srv.id) + '&f=ics', '')); }
        else cr.appendChild(btnLink('BUKSAN ANG DATE TAYO', schedulerLink({ id: x.id, date: x.date, month: S.activeMonth }), ''));
        rem.appendChild(cr); card.appendChild(rem);
        const ch = section(), chr = mk('div', 'dd-links');
        chr.appendChild(btnLink(proposed ? 'SAGUTIN ANG YAYA' : 'BAGUHIN ANG PLANONG ITO', schedulerLink({ id: serverEntryFor(x)?.id || x.id, date: x.date, month: S.activeMonth }), proposed ? 'red' : ''));
        ch.appendChild(chr); card.appendChild(ch);
      } else if (past && st === 'confirmed') {
        card.appendChild(memorySection(x, isOutcomeFlash ? '' : flash));
      }
      return card;
    }

    function petsaCard(pd) {
      const card = mk('section', 'dd'), fd = fullDay(pd.iso);
      card.appendChild(cardTop('NAGKITA TAYO', fd.big, fd.sub, -1));
      const s = section(); s.appendChild(txt('p', 'dd-place', pd.blurb || 'DATE NATIN'));
      s.appendChild(txt('p', 'dd-stat', 'NANGYARI NA — MAY LITRATO AT ALAALA'));
      const href = pd.href;
      const row = mk('div', 'dd-links'); row.appendChild(btnLink('TINGNAN ANG MGA LITRATO', href, 'red'));
      s.appendChild(row); card.appendChild(s); return card;
    }

    function buildDay(iso, flash) {
      const body = ddBodyRef.current; if (!body) return;
      const n = daysTo(iso), sps = specialsFor(iso), items = S.calSet.filter(x => x.date === iso), pd = S.petsaMap[iso];
      S.ddToken++;
      body.textContent = '';
      if (pd) body.appendChild(petsaCard(pd));
      sps.forEach(sp => body.appendChild(specialCard(iso, sp, n, items.length > 0)));
      items.forEach(x => body.appendChild(dateCard(x, n, flash)));
      if (!sps.length && !items.length && !pd) {
        const card = mk('section', 'dd'), fd = fullDay(iso);
        card.appendChild(cardTop('ARAW NATIN', fd.big, fd.sub, n));
        const sec = section(); sec.appendChild(txt('p', 'dd-note', n >= 0 ? 'WALA PA TAYONG PLANO. MAG-YAYA KA?' : 'WALANG NAKATALANG PLANO SA ARAW NA ITO.'));
        if (n >= 0) { const links = mk('div', 'dd-links'); links.appendChild(btnLink('MAG-YAYA NG DATE', schedulerLink({ date: iso, month: S.activeMonth }), 'red')); sec.appendChild(links); }
        card.appendChild(sec); body.appendChild(card);
      }
    }

    function openDay(iso, origin) {
      const prev = S.panel;
      if (prev && (prev.el.id !== 'lib-calSheet' || prev.closing)) return;
      S.selectedIso = iso;
      [calWrapRef.current, csBodyRef.current].forEach(host => host?.querySelectorAll('button.d').forEach(d => d.setAttribute('aria-pressed', String(d.getAttribute('data-iso') === iso))));
      buildDay(iso);
      const el = dateSheetRef.current; if (!el) return;
      ddBodyRef.current.scrollTop = 0;
      if (!prev) { openPanel(el, origin); return; }
      clearAnimsOn(prev.el); prev.el.hidden = true;
      clearAnimsOn(el);
      S.panel = { el, origin: null, opener: origin || null, openerKey: origin?.getAttribute('data-focus-key'), fromReader: prev.fromReader, closing: false, back: prev };
      el.hidden = false;
      if (!reduce.current) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
      el.querySelector('[data-close]')?.focus({ preventScroll: true });
    }

    // calendar builder
    function makeCal(host, o) {
      if (!host) return;
      const initial = calendarLinkContext(location.search);
      const view = { y: null, m: null, scope: 'month', limit: o.list };
      const card = mk('div', 'cal'), listEl = mk('div', 'cal-list');
      card.innerHTML =
        '<div class="cal-top"><i class="ring r1"></i><i class="ring r2"></i><span class="cal-m"></span><span class="cal-y"></span></div>' +
        '<div class="cal-controls"><button type="button" data-prev aria-label="Nakaraang buwan">&#8249;</button>' +
        '<label class="cal-month-label"><span class="sr-only">Pumili ng buwan at taon</span><input type="month" min="2025-01" max="2040-12" aria-label="Pumili ng buwan at taon"></label>' +
        '<button type="button" data-next aria-label="Susunod na buwan">&#8250;</button><button type="button" class="cal-today">NGAYON</button></div>' +
        '<div class="cal-body"><div class="cal-wd" aria-hidden="true"><span>LIN</span><span>LUN</span><span>MAR</span><span>MIY</span><span>HUW</span><span>BIY</span><span>SAB</span></div><div class="cal-grid" role="group" aria-label="Mga araw ng buwan"></div>' +
        '<p class="cal-key"><span>' + HEART_SVG + 'KUMPIRMADO</span><span>♡ YAYA PA LANG</span><span><i></i>ESPESYAL</span><span><b class="dm-key"></b>ALAALA</span></p></div>' +
        '<a class="cal-cta" href="/date/"><span class="cta-t">MAG-YAYA NG DATE</span>' + ARROW_SVG + '</a>';
      host.appendChild(card);
      const syncEl = mk('div', 'cal-sync'); host.appendChild(syncEl); host.appendChild(listEl);
      const grid = card.querySelector('.cal-grid'), picker = card.querySelector('input'), mEl = card.querySelector('.cal-m'), yEl = card.querySelector('.cal-y');
      const monthKey = () => isoOf(view.y, view.m, 1).slice(0, 7);
      function focusKey() { return host.contains(document.activeElement) ? document.activeElement.getAttribute('data-focus-key') : null; }
      function restore(key) { if (key) Array.from(host.querySelectorAll('[data-focus-key]')).find(el => el.getAttribute('data-focus-key') === key)?.focus({ preventScroll: true }); }
      function setMonth(y, m) {
        const d = new Date(y, m, 1);
        if (d.getFullYear() < 2025 || d.getFullYear() > 2040) return;
        view.y = d.getFullYear(); view.m = d.getMonth(); view.limit = o.list;
        S.activeMonth = monthKey(); draw();
      }
      card.querySelector('[data-prev]').addEventListener('click', () => setMonth(view.y, view.m - 1));
      card.querySelector('[data-next]').addEventListener('click', () => setMonth(view.y, view.m + 1));
      card.querySelector('.cal-today').addEventListener('click', () => { const t = dateOf(todayIso()); setMonth(t.getFullYear(), t.getMonth()); });
      picker.addEventListener('change', () => { if (/^(19|20|21|22)\d{2}-(0[1-9]|1[0-2])$/.test(picker.value)) setMonth(+picker.value.slice(0,4), +picker.value.slice(5,7)-1); });
      grid.addEventListener('click', e => {
        const cell = e.target.closest?.('button.d'); if (!cell) return;
        S.activeMonth = monthKey(); openDay(cell.getAttribute('data-iso'), cell);
      });
      function drawGrid() {
        const ti = todayIso(), cells = monthCells(view.y, view.m); let k = 0;
        mEl.textContent = MONTHS[view.m]; yEl.textContent = String(view.y); picker.value = monthKey();
        card.querySelector('[data-prev]').disabled = monthKey() === '2025-01';
        card.querySelector('[data-next]').disabled = monthKey() === '2040-12';
        card.querySelector('.cal-cta').href = schedulerLink({ month: monthKey() });
        grid.textContent = '';
        for (let i = 0; i < cells.length; i += 7) {
          const wk = mk('div', 'wk');
          for (let j = 0; j < 7; j++) {
            const n = cells[i+j], iso = n ? isoOf(view.y, view.m, n) : '';
            const c = S.calMap[iso], sp = iso ? specialsFor(iso) : [], pd = S.petsaMap[iso];
            const d = mk(n ? 'button' : 'span', 'd');
            if (n) {
              d.type = 'button'; d.classList.add('tap'); d.textContent = n;
              d.setAttribute('data-iso', iso); d.setAttribute('data-focus-key', 'day-' + iso);
              d.setAttribute('aria-pressed', String(S.selectedIso === iso));
              if (iso === ti) d.setAttribute('aria-current', 'date');
              d.setAttribute('aria-label', when(iso) + ', ' + view.y + ', ' + [c ? c.off ? 'di natuloy o na-move' : c.proposed ? 'yaya pa lang' : 'kumpirmadong date' : '', sp.map(x => x.title).join(', '), pd ? 'may alaala' : ''].filter(Boolean).join(', ') + '. Buksan ang araw');
              if (j === 0) d.classList.add('sun');
              if (iso < ti && !pd) d.classList.add('past');
              if (iso === ti) d.classList.add('today');
              if (c) { d.classList.add('set'); d.appendChild(heartMark(c, k++)); }
              if (sp.length) { d.classList.add('sp'); d.appendChild(spDot(sp)); }
              if (pd) { d.classList.add('done'); d.appendChild(mk('span', 'dm', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 4h5l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3L9.5 4z"/><circle cx="12" cy="12.5" r="3.5"/></svg>')); }
            } else d.setAttribute('aria-hidden', 'true');
            wk.appendChild(d);
          }
          grid.appendChild(wk);
        }
      }
      function dayButton(cls, iso, label, key) {
        const b = txt('button', cls, label); b.type = 'button'; b.setAttribute('data-focus-key', key);
        b.addEventListener('click', () => {
          if (iso.slice(0, 7) !== monthKey()) { const date = dateOf(iso); view.y = date.getFullYear(); view.m = date.getMonth(); drawGrid(); }
          S.activeMonth = monthKey(); openDay(iso, b);
        });
        return b;
      }
      function drawList() {
        listEl.textContent = '';
        const nx = nextUp(), ti = todayIso();
        if (nx) {
          const n = daysTo(nx.iso), b = dayButton('cal-next' + (n <= 1 ? ' soon' : ''), nx.iso, '', 'next');
          const count = mk('span', 'cn-n'); count.appendChild(txt('b', '', n === 0 ? 'NGAYON' : n === 1 ? 'BUKAS' : String(n))); if (n > 1) count.appendChild(txt('small', '', 'ARAW'));
          const text = mk('span', 'cn-t'); text.appendChild(txt('em', '', nx.sp ? 'SUSUNOD NA ESPESYAL NA ARAW' : 'SUSUNOD NA KUMPIRMADONG DATE'));
          text.appendChild(txt('b', '', nx.sp ? nx.sp.title : nx.x.place || 'DATE NATIN')); text.appendChild(txt('span', '', when(nx.iso) + (nx.x?.time ? ' · ' + nx.x.time : '')));
          b.appendChild(count); b.appendChild(text); listEl.appendChild(b);
        }
        const proposals = S.calSet.filter(x => x.date >= ti && statusOf(x) === 'proposed');
        if (proposals.length) listEl.appendChild(dayButton('cal-invite', proposals[0].date, '♡ MAY BAGONG YAYA · ' + proposals.length + ' · TINGNAN', 'invite'));
        const history = pastCalendarDays(S.calSet, S.petsaMap, ti);
        const heading = mk('div', 'cal-agenda-head'); heading.appendChild(txt('p', 'cal-sub', view.scope === 'month' ? 'MGA LAKAD SA ' + MONTHS[view.m] : view.scope === 'past' ? 'MGA NAKARAAN · ' + history.length + ' ARAW' : 'LAHAT NG PAPARATING'));
        for (const [scope, label] of [['month', 'BUWANG ITO'], ['upcoming', 'PAPARATING'], ['past', 'MGA NAKARAAN']]) {
          const toggle = txt('button', 'cal-scope', label); toggle.type = 'button'; toggle.setAttribute('data-focus-key', 'scope-' + scope); toggle.setAttribute('aria-pressed', String(view.scope === scope));
          toggle.addEventListener('click', () => { view.scope = scope; view.limit = o.list; draw(); restore('scope-' + scope); }); heading.appendChild(toggle);
        }
        listEl.appendChild(heading);
        const includes = iso => view.scope === 'month' ? iso.startsWith(monthKey()) : iso >= ti;
        const rows = view.scope === 'past' ? history.map(day => ({ iso: day.iso, key: day.key, title: day.memory?.blurb || day.memory?.label || day.plans.map(x => x.place || 'DATE NATIN').join(' · '), line: day.memory ? 'NAGKITA TAYO · MAY LITRATO AT ALAALA' : 'NAKARAANG PLANO' })) : S.calSet.filter(x => includes(x.date)).map(x => ({ iso: x.date, key: 'plan-' + x.id, title: x.place || 'DATE NATIN', line: [x.time, statusText(x)].filter(Boolean).join(' · ') }));
        if (view.scope === 'month') {
          for (let d = 1; d <= new Date(view.y, view.m+1, 0).getDate(); d++) {
            const iso = isoOf(view.y, view.m, d);
            specialsFor(iso).forEach(sp => rows.push({ iso, key: 'special-' + iso + sp.kind, title: sp.title, line: sp.sub }));
          }
          Object.values(S.petsaMap).filter(pd => includes(pd.iso)).forEach(pd => rows.push({ iso: pd.iso, key: 'memory-' + pd.iso, title: pd.label || 'ALAALA NATIN', line: 'MAY LITRATO AT ALAALA' }));
        } else if (view.scope === 'upcoming') upcomingSpecials(3).forEach(sp => rows.push({ iso: sp.iso, key: 'special-' + sp.iso + sp.kind, title: sp.title, line: sp.sub }));
        rows.sort((a,b) => view.scope === 'past' ? b.iso.localeCompare(a.iso) : a.iso.localeCompare(b.iso));
        rows.slice(0, view.limit).forEach(row => {
          const b = dayButton('ci-main cal-agenda-item', row.iso, '', row.key);
          const text = mk('span', 'ci-t'); text.appendChild(txt('b', '', when(row.iso))); text.appendChild(txt('span', '', row.title)); text.appendChild(txt('em', '', row.line)); b.appendChild(text); listEl.appendChild(b);
        });
        if (!rows.length) listEl.appendChild(txt('p', 'cal-empty', view.scope === 'month' ? 'WALA PANG NAKATALA SA BUWANG ITO. PUMILI NG ARAW SA ITAAS.' : view.scope === 'past' ? 'WALA PANG NAKATALANG ALAALA O NAKARAANG PLANO.' : 'WALA PANG PAPARATING NA PLANO. MAG-YAYA NG DATE!'));
        if (rows.length > view.limit) {
          const more = txt('button', 'cal-more', 'TINGNAN PA · ' + (rows.length-view.limit)); more.type = 'button'; more.setAttribute('data-focus-key','more');
          more.addEventListener('click', () => { const nextKey = rows[view.limit]?.key; view.limit += o.list; draw(); restore(nextKey); }); listEl.appendChild(more);
        }
      }
      function drawSync() {
        syncEl.textContent = '';
        const state = S.syncState, pending = S.pending || pendingDateCount();
        const label = pending && S.durable === false ? 'HINDI MA-SAVE SA PHONE. PANATILIHING BUKAS HABANG NAG-SA-SYNC.' : state === 'loading' ? 'TINITINGNAN ANG MGA PLANO…' : state === 'offline' ? 'HINDI MA-SYNC · MAAARING HINDI PA BAGO ANG MGA PLANO' : pending ? pending + ' PLANO ANG HINIHINTAY MA-SYNC' : 'NA-SYNC NA ANG MGA PLANO';
        const status = txt('p', '', label); status.setAttribute('role','status'); syncEl.appendChild(status);
        if (state === 'offline' || pending) {
          const retry = txt('button', '', 'SUBUKAN ULIT'); retry.type = 'button'; retry.setAttribute('data-focus-key','retry'); retry.addEventListener('click', () => pullRemote(true)); syncEl.appendChild(retry);
        }
      }
      function draw() {
        const key = focusKey(); drawGrid(); drawList(); drawSync(); restore(key);
      }
      const api = {
        update() {
          if (view.y === null) {
            const ym = initial.month || isoOf(S.calHome.y, S.calHome.m, 1).slice(0,7);
            view.y = +ym.slice(0,4); view.m = +ym.slice(5,7)-1;
            S.activeMonth ||= ym;
          }
          draw();
        },
        jumpTo(y, m) { setMonth(y, m); },
      };
      S.calViews.push(api); return api;
    }

    // mini calendar
    const miniWd = ['L', 'L', 'M', 'M', 'H', 'B', 'S'];
    function drawMini() {
      const mc = miniRef.current; if (!mc) return;
      const ti = todayIso(), cells = monthCells(S.calHome.y, S.calHome.m); let k = 0, n = 0;
      mc.textContent = '';
      const str = document.createElementNS(SVGNS, 'svg');
      str.setAttribute('class', 'mc-string'); str.setAttribute('viewBox', '0 0 46 13'); str.setAttribute('aria-hidden', 'true');
      str.innerHTML = '<path d="M23 2.5L8 13M23 2.5L38 13"/><circle cx="23" cy="2.4" r="2.2"/>';
      mc.appendChild(str);
      const top = mk('span', 'mc-top'); top.setAttribute('aria-hidden', 'true');
      top.appendChild(txt('b', '', MONTHS[S.calHome.m].slice(0, 3)));
      top.appendChild(txt('small', '', String(S.calHome.y)));
      mc.appendChild(top);
      const g = mk('span', 'mc-grid'); g.setAttribute('aria-hidden', 'true');
      miniWd.forEach(w => g.appendChild(txt('span', 'mc-w', w)));
      cells.forEach((c, idx) => {
        const d = mk('span', 'mc-d');
        if (c) {
          const iso = isoOf(S.calHome.y, S.calHome.m, c), sp = specialsFor(iso), pd = S.petsaMap[iso];
          d.textContent = c;
          if (idx % 7 === 0) d.classList.add('sun');
          if (iso < ti && !pd) d.classList.add('past');
          if (iso === ti) d.classList.add('today');
          if (S.calMap[iso]) { d.classList.add('set'); n++; d.appendChild(heartMark(S.calMap[iso], k++)); }
          if (sp.length) { d.classList.add('sp'); d.appendChild(spDot(sp)); }
          if (pd) d.classList.add('done');
        }
        g.appendChild(d);
      });
      mc.appendChild(g);
      const foot = txt('span', 'mc-foot', 'BUKSAN'); foot.setAttribute('aria-hidden', 'true');
      mc.appendChild(foot);
      mc.setAttribute('aria-label', 'Kalendaryo, ' + MONTHS[S.calHome.m].toLowerCase() + ' ' + S.calHome.y + (n ? ', ' + n + ' petsang nakatakda' : '') + '. Buksan');
    }

    function renderCalendars() {
      readSet();
      S.calHome = homeMonth();
      S.calViews.forEach(v => v.update());
      drawMini();
    }

    makeCal(calWrapRef.current, { list: 4, empty: false });
    makeCal(csBodyRef.current, { list: 12, empty: true });
    renderCalendars();

    // Curated cloud albums and uploads are historical dates, separate from plans.
    const albumController = new AbortController();
    fetch('/date/api/albums', { signal: albumController.signal }).then(response => response.ok ? response.json() : null).then(data => {
      if (disposed || !data?.ok || !Array.isArray(data.albums)) return;
      S.petsaMap = mergeCalendarMemories(S.petsaMap, data.albums);
      renderCalendars();
    }).catch(() => {});
    getDocs(query(collection(db, 'entries'), orderBy('date', 'asc'))).then(snap => {
      if (disposed) return;
      const entries = []; snap.forEach(doc => entries.push(doc.data()));
      S.petsaMap = mergeCalendarMemories(S.petsaMap, entries);
      renderCalendars();
    }).catch(() => {});

    function openCalSheet() {
      if (S.panel) return;
      renderCalendars();
      pullRemote(true);
      openPanel(calSheetRef.current, miniRef.current);
    }

    function applySync(result) {
      S.calRemote = result.remote; S.calRemoteRaw = JSON.stringify(result.remote);
      S.syncState = result.state; S.pending = result.pending; S.lastSyncedAt = result.lastSyncedAt;
      S.durable = result.durable;
      renderCalendars();
    }
    function pullRemote(force) {
      const now = Date.now();
      if (S.syncPromise) return S.syncPromise;
      if (!force && now - S.lastPull < 12000) return Promise.resolve();
      S.lastPull = now;
      S.syncPromise = syncDates({ url: SERVER }).then(result => { if (!disposed) applySync(result); return result; }).finally(() => { S.syncPromise = null; });
      return S.syncPromise;
    }
    function refreshCalendars() { renderCalendars(); void pullRemote(); }
    function onVisible() { if (!document.hidden) refreshCalendars(); }
    function onStorage(e) { if (!e.key || [DKEY, SKEY, OUTBOX_KEY].includes(e.key)) refreshCalendars(); }
    function onOnline() { void pullRemote(true); }
    function onSync(e) {
      if (disposed) return;
      if (Array.isArray(e.detail?.remote)) applySync(e.detail);
      else { S.syncState = 'pending'; S.pending = pendingDateCount(); renderCalendars(); }
    }
    let disposed = false;
    window.addEventListener('pageshow', refreshCalendars);
    window.addEventListener('focus', refreshCalendars);
    window.addEventListener('online', onOnline);
    window.addEventListener('storage', onStorage);
    window.addEventListener(SYNC_EVENT, onSync);
    document.addEventListener('visibilitychange', onVisible);
    const interval = setInterval(() => { if (!document.hidden) { renderCalendars(); void pullRemote(); } }, 45000);
    void pullRemote(true);
    const returnContext = calendarLinkContext(location.search);
    if (returnContext.date && new URLSearchParams(location.search).has('calendar')) {
      const origin = calWrapRef.current?.querySelector('[data-iso="' + returnContext.date + '"]');
      if (window.matchMedia?.('(max-width: 819px)').matches) {
        openPanel(calSheetRef.current, miniRef.current);
        openDay(returnContext.date, csBodyRef.current?.querySelector('[data-iso="' + returnContext.date + '"]'));
      } else openDay(returnContext.date, origin);
    }

    // Deep links: `?book=alaala&p=2` (from a keepsake's back link) or `#alaala-2`. p=0 / no p opens the table of contents.
    // Old ids (sulat, oras) are mapped to wherever that keepsake lives now.
    const qs = new URLSearchParams(location.search);
    const hm = /^#([a-z]+)(?:-(\d+))?$/.exec(location.hash || '');
    const want = qs.get('book') ? { id: qs.get('book'), page: parseInt(qs.get('p') || '0', 10) }
      : hm ? { id: hm[1], page: hm[2] == null ? -1 : parseInt(hm[2], 10) } : null;
    if (qs.has('book') || qs.has('p')) {
      qs.delete('book'); qs.delete('p');
      try { history.replaceState(null, '', location.pathname + (qs.toString() ? '?' + qs : '') + location.hash); } catch {}
    }
    const target = want && resolveLibraryTarget(want.id, want.page);
    if (target) {
      const k = want.page < 0 && target.id === want.id ? 0 : target.page + 1;
      openBook(target.id, { k, immediate: true });
    }

    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pageshow', refreshCalendars);
      disposed = true;
      albumController.abort();
      window.removeEventListener('focus', refreshCalendars);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(SYNC_EVENT, onSync);
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(interval);
      document.documentElement.style.overflow = '';
    };
  }, [totalPages]);

  useEffect(() => {
    document.title = 'LIBRARY NI CHICO PARA KAY CHICA';
    const cleanup = initRef();
    return cleanup;
  }, [initRef]);

  return (
    <LibraryLayout>
      <div className="lib-page">
        <Ticker items={tickerItems} />
        <main className="wrap" ref={mainRef}>
          <header className="hero">
            <p className="eyebrow">PARA KAY CHICA · MGA GINAWA KO</p>
            <h1 className="lib-h1">Library <em>ni Chico</em></h1>
            <p className="lede">Pumili ka ng libro sa shelf, tapos buksan mo. Bawat pahina sa loob, isang ginawa ko para sa&apos;yo, asawa ko.</p>
          </header>

          <div className="room">
            <aside className="calwrap" ref={calWrapRef} aria-label="Kalendaryo ng Date Tayo" />
            <div className="roomcol">
              <section className="case" ref={caseRef} aria-label="Bookshelf" />
              <p className="shelf-note" ref={noteRef} />
            </div>
          </div>

          <footer>
            <p className="final">Hindi pa tapos ang library na &apos;to. May idadagdag pa ako, asawa ko.</p>
            <p className="sign">— Chico</p>
            <p className="fine">LIBRARY NI CHICO · PARA KAY CHICA</p>
          </footer>
        </main>

        <div className="reader" ref={readerRef} role="dialog" aria-modal="true" aria-labelledby="lib-rdTitle" hidden>
          <div className="rd-top">
            <button className="rd-close" ref={closeBtnRef} type="button">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>SHELF
            </button>
            <p className="rd-title" id="lib-rdTitle" ref={rdTitleRef} />
          </div>
          <div className="stage"><div className="book" ref={bookRef} /></div>
          <div className="rd-nav">
            <button ref={prevBtnRef} type="button" aria-label="Nakaraang pahina">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <p className="rd-count" ref={countRef} aria-live="polite" />
            <button ref={nextBtnRef} type="button" aria-label="Susunod na pahina">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </div>
          <p className="rd-hint" ref={hintRef}>I-SWIPE O I-TAP ANG GILID PARA MAG-FLIP</p>
        </div>

        <div className="panel" id="lib-calSheet" ref={calSheetRef} role="dialog" aria-modal="true" aria-label="Kalendaryo" hidden>
          <div className="rd-top">
            <button className="rd-close" data-close type="button">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>BALIK
            </button>
            <p className="rd-title">KALENDARYO</p>
          </div>
          <div className="pn-body" ref={csBodyRef} />
        </div>

        <div className="panel" ref={dateSheetRef} role="dialog" aria-modal="true" aria-label="Detalye ng araw" hidden>
          <div className="rd-top">
            <button className="rd-close" data-close type="button">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>BALIK
            </button>
            <p className="rd-title">DETALYE</p>
          </div>
          <div className="pn-body dd-body" ref={ddBodyRef} />
        </div>

        <div className="panel" ref={photoViewRef} role="dialog" aria-modal="true" aria-label="Litrato" hidden>
          <div className="rd-top">
            <button className="rd-close" data-close type="button">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>BALIK
            </button>
            <p className="rd-title" ref={pvTitleRef} />
          </div>
          <div className="pn-body">
            <figure className="pv">
              <span className="mat"><span className="ph">
                <img ref={pvImgRef} alt="" width="900" height="1200" decoding="async" />
              </span></span>
            </figure>
            <p className="pv-cap"><b ref={pvLineRef} /><span ref={pvMetaRef} /></p>
          </div>
        </div>
      </div>
    </LibraryLayout>
  );
}
