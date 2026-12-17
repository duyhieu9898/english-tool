import { addStudyUnits } from '../services/studyUnits.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'csv-parse/sync';

const docs = new URL('../../docs/refactor/', import.meta.url);
const read = (name) => readFileSync(new URL(name, docs), 'utf8');
const sum = (items) => items.reduce((total, item) => total + item.estimatedMinutes, 0);

// Preserve the identities of the original ten A1.1 sessions after reordering.
const firstChapterIds = [1, 2, 6, 7, 8, 3, 9, 4, 10, 5];

function readSessions(file, chapter) {
  const rows = read(file)
    .split(/\r?\n/)
    .filter((line) => /^\| \d+ · /.test(line));
  assert(rows.length, file);
  return rows.map((line, index) => {
    const [, label, instructions, selfCheck] = line.split('|').map((value) => value.trim());
    const [number, title] = label.trim().split(' · ');
    const order = Number(number);
    assert.equal(order, index + 1, file);
    const estimatedMinutes = [...instructions.matchAll(/\((\d+)(?: phút)?\)/g)].reduce(
      (n, m) => n + Number(m[1]),
      0,
    );
    assert(title && estimatedMinutes > 0, line);
    assert(selfCheck && instructions, line);
    const original = chapter === 1 ? firstChapterIds[index] : order;
    assert(original, line);
    return {
      key: `A1.${chapter}.s${original}`,
      order,
      title,
      estimatedMinutes,
      instructions,
      selfCheck,
    };
  });
}

const [, ...rows] = parse(read('A1_PROGRAM.csv'), { bom: true, skip_empty_lines: true });
const program = read('A1_PROGRAM.md');
const chapters = [];
for (const [number, entries] of Object.entries(Object.groupBy(rows, (row) => row[0]))) {
  const order = Number(number);
  const title = entries[0][1];
  const minutesByActivity = {};
  const activities = entries.map(([, topic, type, code, name, minutes, scope, source, slots]) => {
    assert.equal(topic, title);
    const estimatedMinutes = Number(minutes);
    assert(Number.isInteger(estimatedMinutes) && estimatedMinutes > 0, code);
    const optional = type === 'Tự chọn';
    if (!optional) minutesByActivity[type] = (minutesByActivity[type] ?? 0) + estimatedMinutes;
    const sessionOrders = slots ? slots.split(' ').map(Number) : [];
    assert.equal(sessionOrders.length === 0, optional, code);
    return { type, code, title: name, estimatedMinutes, scope, source, optional, sessionOrders };
  });
  const estimatedMinutes = sum(activities.filter((a) => !a.optional));
  const optionalMinutes = sum(activities.filter((a) => a.optional));
  const summary = program
    .split('\n')
    .find((line) => line.startsWith('| ' + order + ' ' + title + ' |'));
  const [, hours, minutes] = summary.match(/(\d+)h(\d+) \|\s*$/);
  assert.equal(estimatedMinutes, Number(hours) * 60 + Number(minutes), title);
  const file = 'A1_' + order + '_LESSON_PLAN.md';
  const sessions = readSessions(file, order);
  // The two assessments refer to numbered instructions outside the session table.
  if (order === 7 || order === 14) {
    const assessment = sessions.at(-1);
    const steps = read(file)
      .split(/\r?\n/)
      .filter((line) => /^[1-4]\. \*\*/.test(line));
    assert.equal(steps.length, 4, file);
    assert.equal(
      steps.reduce((total, line) => total + Number(line.match(/\((\d+) phút\)/)[1]), 0),
      assessment.estimatedMinutes,
    );
    assessment.assessmentSteps = steps.map((line) => line.slice(3));
  }
  for (const a of activities) {
    assert(
      a.sessionOrders.every((i) => Number.isInteger(i) && i >= 1 && i <= sessions.length),
      a.code,
    );
    if (a.type === 'Tự kiểm') assert.deepEqual(a.sessionOrders, [sessions.length], a.code);
  }
  const reviews = activities.filter((a) => a.type === 'Ôn');
  assert.equal(reviews.length, 1);
  assert.equal(reviews[0].sessionOrders.length * 20, minutesByActivity['Ôn']);
  assert.equal(sum(sessions) + minutesByActivity['Ôn'], estimatedMinutes, title);
  chapters.push({
    _id: 'A1.' + order,
    level: 'A1',
    order,
    title,
    curriculumVersion: '1.2',
    estimatedMinutes,
    optionalMinutes,
    minutesByActivity,
    activities,
    lessonPlanPath: 'docs/refactor/' + file,
    sessionCount: sessions.length,
    sessions,
    reviewOffsetsDays: [2, 7],
    vocabularyLinks: [],
  });
}
assert.deepEqual(
  chapters.map((c) => c.order),
  Array.from({ length: 14 }, (_, i) => i + 1),
);
assert.equal(sum(chapters), 5250);
assert.equal(
  chapters.reduce((n, c) => n + c.sessionCount, 0),
  169,
);

// A word may have a practice cue instead of an attested lesson at introduction.
const [, ...words] = parse(read('A1_PRIORITY_MAP.csv'), { bom: true, skip_empty_lines: true });
const seen = new Set();
for (const row of words) {
  const term = row[2];
  const wordId = row[1] === 'Thêm' ? 'extra:' + term : row[1];
  assert(!seen.has(wordId), wordId);
  seen.add(wordId);
  let last = 0;
  for (const [index, stage] of ['learn', 'review1', 'review2'].entries()) {
    const offset = 7 + index * 4;
    const order = Number(row[offset]);
    if (!order && index) continue;
    assert(order > last && chapters[order - 1], term);
    last = order;
    const chapter = chapters[order - 1];
    const sourceCode = row[offset + 1];
    const form = row[offset + 2] || row[21];
    const sessionOrder = Number(row[offset + 3] || row[20]);
    const session = chapter.sessions[sessionOrder - 1];
    assert(session && form, term);
    if (sourceCode) {
      const matches = chapter.activities.filter((a) => a.code.split(' ').includes(sourceCode));
      assert(!matches.some((a) => a.optional || a.type === 'Tự kiểm'), sourceCode);
      assert(
        matches.some((a) => a.sessionOrders.includes(sessionOrder)),
        sourceCode,
      );
    } else {
      assert(index === 0 && session.instructions.includes(form), term);
    }
    chapter.vocabularyLinks.push({ wordId, term, stage, sessionOrder, sourceCode, form });
  }
}
assert.equal(seen.size, 224);
assert.equal(
  chapters.reduce((n, c) => n + c.optionalMinutes, 0),
  290,
);
addStudyUnits(
  chapters,
  parse(read('A1_ACTIVITY_TIMES.csv'), { columns: false, from_line: 2, skip_empty_lines: true }),
);
export { chapters };
