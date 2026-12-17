import { materialRule } from '../services/completion.js';
import assert from 'node:assert/strict';
import { readFile, writeFile, rename } from 'node:fs/promises';
import mongoose from 'mongoose';
import { connectDB } from '../db/mongo.js';
import { Lesson } from '../models/ContentModels.js';
import { mediaMinutes, lessonTimes } from '../services/freeTimes.js';

const metadata = (l) => ({
  ...lessonTimes(l),
  completionRule: materialRule(l.type),
  ...(l.type === 'reading' && { practiceRule: materialRule(l.type, true) }),
});
const write = process.argv.includes('--write');
const check = process.argv.includes('--check');
assert(!(write && check));
const read = async (url) => JSON.parse(await readFile(url, 'utf8'));
const catalogs = [];
async function media(folder, kind) {
  const url = new URL(folder + 'catalog.json', import.meta.url);
  const items = await read(url);
  let changed = 0;
  for (const item of items) {
    assert(/^[\w-]+$/.test(item.id));
    const data = await read(new URL(kind + '/' + item.id + '.json', url));
    if (kind === 'lessons') assert.equal(data.videoId, item.id);
    const estimate = mediaMinutes(data.cues);
    const rule = materialRule(kind === 'lessons' ? 'song' : 'podcast');
    if (item.estimatedMinutes !== estimate || item.completionRule !== rule) changed++;
    item.completionRule = rule;
    item.estimatedMinutes = estimate;
  }
  console.log(kind, items.length, { changed });
  catalogs.push({ url, items, changed });
}
await media('../../src/pages/listening/podcast/', 'content');
try {
  await media('../../lyrloop.local/', 'lessons');
} catch (error) {
  if (error.code !== 'ENOENT' || !error.path.endsWith('/catalog.json')) throw error;
  console.log('No local song catalog');
}
try {
  await connectDB();
  const all = async () =>
    Lesson.find({})
      .select(
        'type words.term content practice.question questions.id estimatedMinutes practiceMinutes completionRule practiceRule',
      )
      .lean();
  const lessons = await all();
  assert(lessons.length);
  const changes = lessons.flatMap((l) => {
    const fields = metadata(l);
    if (Object.keys(fields).every((k) => l[k] === fields[k])) return [];
    return [{ updateOne: { filter: { _id: l._id }, update: { $set: fields } } }];
  });
  console.log(
    Object.fromEntries(
      Object.entries(Object.groupBy(lessons, (l) => l.type)).map(([k, v]) => [k, v.length]),
    ),
    { changed: changes.length },
  );
  if (check) assert(!changes.length && catalogs.every((c) => !c.changed), 'Stale estimates');
  if (write) {
    if (changes.length) await Lesson.bulkWrite(changes);
    const saved = await all();
    assert.equal(saved.length, lessons.length);
    for (const l of saved) for (const [k, v] of Object.entries(metadata(l))) assert.equal(l[k], v);
    for (const { url, items, changed } of catalogs) {
      if (!changed) continue;
      const tmp = new URL('./catalog.json.tmp', url);
      await writeFile(tmp, JSON.stringify(items, null, 2) + '\n');
      await rename(tmp, url);
      assert.deepEqual(await read(url), items);
    }
  }
} finally {
  await mongoose.disconnect();
}
