import { chapters } from './publishedChapters.mjs';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { connectDB } from '../db/mongo.js';
import { CurriculumChapter } from '../models/CurriculumChapter.js';
const sessions = chapters.flatMap((c) => c.sessions);
console.log({
  units: sessions.flatMap((s) => s.units).length,
  reviews: sessions.flatMap((s) => s.reviewUnits).length,
});
console.table(
  chapters.map(({ _id, estimatedMinutes, optionalMinutes, sessionCount }) => ({
    _id,
    estimatedMinutes,
    optionalMinutes,
    sessionCount,
  })),
);

// Diagnostic only. No reviews, optional material or user state.
if (process.argv.includes('--simulate')) {
  const ranges = [
    [15, 12, 18],
    [30, 25, 35],
    [45, 38, 52],
    [60, 50, 70],
  ];
  console.table(
    ranges.map(([target, min, max]) => {
      let fits = 0,
        chapterEnd = 0,
        gaps = 0;
      for (const chapter of chapters) {
        const units = chapter.sessions.flatMap((s) => s.units);
        for (let start = 0; start < units.length; start++) {
          let total = 0,
            best = Infinity;
          for (const unit of units.slice(start)) {
            total += unit.estimatedMinutes;
            if (Math.abs(total - target) < Math.abs(best - target)) best = total;
            if (total >= target) break;
          }
          if (best >= min && best <= max) fits++;
          else if (total < min) chapterEnd++;
          else gaps++;
        }
      }
      return { target, fits, chapterEnd, gaps };
    }),
  );
}

if (process.argv.includes('--times-only')) {
  // Only attach estimates to an identical published plan, never overwrite lessons or learner progress.
  try {
    await connectDB();
    const load = () =>
      CurriculumChapter.find({ _id: { $in: chapters.map((c) => c._id) } })
        .sort({ order: 1 })
        .lean();
    const current = await load();
    assert.equal(current.length, chapters.length);
    const changes = [];
    for (const [i, c] of chapters.entries()) {
      const old = current[i];
      const strip = ({ units, reviewUnits, ...rest }) => rest;
      for (const key of [
        '_id',
        'curriculumVersion',
        'estimatedMinutes',
        'reviewOffsetsDays',
        'activities',
      ])
        assert.deepEqual(old[key], c[key], c._id + ' ' + key);
      assert.deepEqual(old.sessions.map(strip), c.sessions.map(strip), c._id);
      const fields = {};
      c.sessions.forEach((s, j) => {
        for (const name of ['units', 'reviewUnits']) fields['sessions.' + j + '.' + name] = s[name];
      });
      changes.push({
        updateOne: { filter: { _id: c._id, sessions: old.sessions }, update: { $set: fields } },
      });
    }
    if (process.argv.includes('--write')) {
      // Match the original BSON key order for compare-and-set, without schema reordering.
      const result = await CurriculumChapter.collection.bulkWrite(changes);
      console.log({ matched: result.matchedCount, modified: result.modifiedCount });
    }
    if (process.argv.includes('--write') || process.argv.includes('--check')) {
      const saved = await load();
      assert.deepEqual(
        saved.map((c) => c.sessions),
        chapters.map((c) => c.sessions),
        'Unexpected stored units',
      );
      console.log('Verified all 169 sessions');
    }
  } finally {
    await mongoose.disconnect();
  }
} else if (process.argv.includes('--write')) {
  try {
    await connectDB();
    const ids = chapters.map((c) => c._id);
    const load = () =>
      CurriculumChapter.find({ _id: { $in: ids } })
        .sort({ order: 1 })
        .lean();
    for (const old of await load()) {
      const next = chapters.find((c) => c._id === old._id);
      assert(!old.sessionCount || next.sessions, 'Missing lesson plan: ' + old._id);
    }
    const result = await CurriculumChapter.bulkWrite(
      chapters.map(({ _id, ...fields }) => ({
        updateOne: { filter: { _id }, update: { $set: fields }, upsert: true },
      })),
    );
    const saved = await load();
    assert.equal(saved.length, chapters.length);
    saved.forEach((doc, i) => {
      for (const [key, value] of Object.entries(chapters[i]))
        assert.deepEqual(doc[key], value, doc._id + ' ' + key);
    });
    console.log({
      verified: saved.length,
      inserted: result.upsertedCount,
      modified: result.modifiedCount,
    });
  } finally {
    await mongoose.disconnect();
  }
}
