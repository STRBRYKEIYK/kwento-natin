import { readFile, writeFile } from 'node:fs/promises';

const brief = await readFile(new URL('../docs/imports/Chico_Records_VSCode_Master_Brief.md', import.meta.url), 'utf8');
const suno = await readFile(new URL('../docs/imports/Suno_Master_Prompt_Sa_Lahat_ng_Bukas_Ikaw.md', import.meta.url), 'utf8');
const dedication = brief.split("**PARA SA'YO, MI CHICAAAA**")[1].split('## 8.')[0].trim().split(/\r?\n\s*\r?\n/);
const lyricText = suno.split(/## LYRICS[^\n]*\n/)[1].split('---')[0].trim();
const lyrics = lyricText.split(/(?=\[[^\]]+\])/).map(block => {
  const lines = block.trim().split(/\r?\n/).filter(Boolean);
  return { title: lines[0].replace(/[\[\]]/g, ''), lines: lines.slice(1) };
});
const track = {
  title: 'Sa Lahat ng Bukas, Ikaw', label: 'Chico Records', collection: 'Acoustic Sessions • Vol. 01',
  catalog: 'CC-1111-120726', edition: '001 / 001', dedication: 'Para kay Chica',
  release: 'December 7, 2026 — 11:11 PM',
  credit: 'Original lyrics for Chica; AI-generated performance via Suno',
  cover: '/menu/img/plaka.svg', audioSrc: '/assets/plaka/sa-lahat-ng-bukas-ikaw.mp3',
  lyricsStatus: 'Original lyric booklet · Read at your own pace',
  models: { turntable: '/models/plaka/turntable.glb', vinyl: '/models/plaka/vinyl.glb' },
};
await writeFile(new URL('../src/pages/plakaData.js', import.meta.url),
  `// Final recording supplied by Chico for this personal, non-commercial gift.\nexport const PLAKA_TRACK = ${JSON.stringify(track, null, 2)};\n\nexport const PLAKA_DEDICATION = ${JSON.stringify(dedication, null, 2)};\n\n// Original lyric booklet from the supplied Suno prompt; no fabricated synchronization.\nexport const PLAKA_LYRICS = ${JSON.stringify(lyrics, null, 2)};\n`);
console.log(`Prepared ${dedication.length} dedication paragraphs and ${lyrics.length} lyric sections.`);
