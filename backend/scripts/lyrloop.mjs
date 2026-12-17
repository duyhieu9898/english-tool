import { materialRule } from '../services/completion.js';
import { mediaMinutes } from '../services/freeTimes.js';
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { join } from 'node:path';

const base = 'https://lyrloop.com';
const dir = fileURLToPath(new URL('../../lyrloop.local/', import.meta.url));
const { values: flags } = parseArgs({
  options: { refresh: { type: 'boolean' }, offline: { type: 'boolean' } },
});
if (flags.refresh && flags.offline) throw Error('Choose --refresh or --offline');
await mkdir(dir, { recursive: true, mode: 0o700 });
const read = async (name) => JSON.parse(await readFile(join(dir, name), 'utf8'));
async function save(name, value) {
  const dest = join(dir, name);
  const temp = dest + '.' + process.pid + '.tmp';
  await writeFile(temp, typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n', {
    mode: 0o600,
  });
  await rename(temp, dest);
}

async function get(path, xml = false) {
  for (let n = 0; ; n++) {
    let delay = 1000 * 2 ** n;
    try {
      const res = await fetch(base + path, {
        signal: AbortSignal.timeout(25000),
        redirect: 'error',
      });
      if (res.ok) return await (xml ? res.text() : res.json());
      if (res.status < 500 && res.status !== 429)
        throw Object.assign(Error('HTTP ' + res.status), { stop: true });
      delay = Math.max(delay, Number(res.headers.get('retry-after')) * 1000 || 0);
      throw Error('HTTP ' + res.status);
    } catch (e) {
      if (n === 3 || e.stop) throw e;
      await wait(delay);
    }
  }
}

async function discover() {
  const fixed = await get('/data/catalog.json');
  const live = await get('/api/lessons');
  const xml = await get('/sitemap.xml', true);
  const ids = new Set(
    [...xml.matchAll(/<loc>https:\/\/lyrloop\.com\/\?song=([\w-]{11})<\/loc>/g)].map((m) => m[1]),
  );
  if (!ids.size) throw Error('Missing sitemap songs');
  const tracks = new Map();
  for (const t of [
    ...fixed.tracks,
    fixed.featured,
    ...(fixed.additionalTracks || []),
    ...live.tracks,
  ]) {
    if (t && ids.has(t.id)) tracks.set(t.id, { ...tracks.get(t.id), ...t });
  }
  const rows = [...ids].map((id) => {
    const t = tracks.get(id);
    if (!t?.title || !t.artist) throw Error('Missing catalog entry: ' + id);
    const { title, artist, sourceUrl, thumbnail, lesson, guide } = t;
    return { id, title, artist, sourceUrl, thumbnail, url: base + '/?song=' + id, lesson, guide };
  });
  await save('sources.json', rows);
  return rows;
}

async function download(t, key) {
  const path = '/' + t[key].replace(/^\//, '');
  if (
    path !== '/data/' + key + 's/' + t.id + '.json' &&
    !(key === 'lesson' && path === '/api/lessons/' + t.id)
  )
    throw Error('Unexpected source ' + path);
  const name = key + 's/' + t.id + '.json';
  const valid = (v) =>
    v?.videoId === t.id && (key === 'guide' || (Array.isArray(v.cues) && v.cues.length > 0));
  if (!flags.refresh) {
    const cached = await read(name).catch(() => null);
    if (valid(cached)) return cached;
  }
  if (flags.offline) throw Error('Invalid or missing ' + name);
  await wait(220);
  const data = await get(path);
  if (!valid(data)) throw Error('Unexpected response ' + path);
  await save(name, data);
  return data;
}

const tracks = flags.offline ? await read('sources.json') : await discover();
for (const folder of ['lessons', 'guides']) await mkdir(join(dir, folder), { recursive: true });
const errors = [];
let done = 0;
const queue = tracks.values();
async function worker() {
  for (const t of queue) {
    for (const k of ['lesson', 'guide']) {
      if (!t[k] && k === 'guide') continue;
      try {
        const data = await download(t, k);
        if (k === 'lesson') {
          t.license = data.license;
          t.lines = data.cues.length;
          t.estimatedMinutes = mediaMinutes(data.cues);
          t.completionRule = materialRule('song');
          for (const field of ['en', 'vi', 'lineIpa', 'explanation']) {
            t[field] = data.cues.filter(
              (c) => typeof c[field] === 'string' && c[field].trim(),
            ).length;
          }
          t.timed = data.cues.filter(
            (c) => Number.isFinite(c.start) && Number.isFinite(c.end) && c.end > c.start,
          ).length;
        }
        t[k + 'File'] = k + 's/' + t.id + '.json';
      } catch (e) {
        errors.push({ id: t.id, key: k, message: e.message });
        console.error(t.id, k, e.message);
      }
    }
    if (++done % 40 === 0) console.log(done + '/' + tracks.length);
  }
}
await Promise.all([worker(), worker(), worker()]);
await save('errors.json', errors);
await save(errors.length ? 'partial.json' : 'catalog.json', tracks);
console.log({
  songs: tracks.length,
  lessons: tracks.filter((t) => t.lessonFile).length,
  guides: tracks.filter((t) => t.guideFile).length,
  errors: errors.length,
});
if (errors.length) process.exitCode = 1;
if (!errors.length) {
  const lines = [
    '# LyrLoop · ' + tracks.length + ' bài hát',
    '',
    'Tìm tên bài hoặc nghệ sĩ bằng Ctrl+F. Mở tên bài để nghe kèm phụ đề trên LyrLoop. Các số đếm dựa trên dữ liệu nguồn, chưa đánh giá chất lượng bản dịch.',
    '',
    '| Bài hát | Nghệ sĩ | Video | Dòng Anh / Việt / IPA | Dữ liệu |',
    '|---|---|---|---|---|',
  ];
  const escape = (s) => s.replace(/[\r\n]+/g, ' ').replace(/[\\[\]|<>]/g, '\\$&');
  for (const t of [...tracks].sort((a, b) => a.title.localeCompare(b.title, 'en'))) {
    lines.push(
      '| [' +
        escape(t.title) +
        '](' +
        t.url +
        ') | ' +
        escape(t.artist) +
        ' | [YouTube](https://www.youtube.com/watch?v=' +
        t.id +
        ') | ' +
        [t.en, t.vi, t.lineIpa].join(' / ') +
        ' | [JSON](./' +
        t.lessonFile +
        ') |',
    );
  }
  await save('README.md', lines.join('\n') + '\n');
}
