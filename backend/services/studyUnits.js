import assert from 'node:assert/strict';
import { stepsFor } from './a11Steps.js';

const skills = new Set(['reading', 'listening', 'vocabulary', 'grammar', 'writing', 'speaking']);
export function addStudyUnits(chapters, rows) {
  const bySession = new Map();
  for (const [key, index, skill, duration, title, stepId] of rows) {
    const units = bySession.get(key) ?? [];
    const estimatedMinutes = Number(duration);
    assert.equal(Number(index), units.length + 1, key);
    assert(
      skills.has(skill) &&
        Number.isInteger(estimatedMinutes) &&
        estimatedMinutes > 0 &&
        estimatedMinutes <= 15,
      key,
    );
    assert(title?.trim(), key);
    units.push({
      id: key + '.u' + index,
      skill,
      estimatedMinutes,
      title,
      ...(stepId ? { stepId } : {}),
    });
    bySession.set(key, units);
  }
  for (const chapter of chapters) {
    const anchors = chapter.activities.find((a) => a.type === 'Ôn').sessionOrders;
    for (const session of chapter.sessions) {
      const { key } = session;
      const units = bySession.get(key);
      assert(units?.length, key);
      bySession.delete(key);
      const guided = stepsFor(chapter, session)?.filter((step) => step.id !== 'finish');
      if (guided) {
        assert.deepEqual(
          units.map((u) => u.stepId),
          guided.map((s) => s.id),
          key,
        );
        assert.deepEqual(
          units.map((u) => u.title),
          guided.map((s) => s.title),
          key,
        );
      } else
        assert(
          units.every((u) => !u.stepId),
          key,
        );
      assert.equal(
        units.reduce((n, u) => n + u.estimatedMinutes, 0),
        session.estimatedMinutes,
        key,
      );
      if (session.assessmentSteps) {
        for (const [i, skill] of ['listening', 'reading', 'writing', 'speaking'].entries()) {
          const minutes = Number(session.assessmentSteps[i].match(/\((\d+) phút\)/)[1]);
          assert.equal(
            units.filter((u) => u.skill === skill).reduce((n, u) => n + u.estimatedMinutes, 0),
            minutes,
            key,
          );
        }
      }
      const checkpoint = chapter.activities.some(
        (a) => a.type === 'Tự kiểm' && a.sessionOrders.includes(session.order),
      );
      units.forEach((unit, index) => {
        if (guided) unit.completionRule = index === units.length - 1 ? 'finish' : 'guided';
        else unit.completionRule = checkpoint && index === 0 ? 'checkpoint' : unit.skill;
      });
      session.units = units;
      session.reviewUnits = anchors.includes(session.order)
        ? chapter.reviewOffsetsDays.map((offsetDays) => ({
            id: key + '.review' + offsetDays,
            completionRule: 'review',
            offsetDays,
            estimatedMinutes: 10,
          }))
        : [];
    }
    const total = chapter.sessions
      .flatMap((s) => [...s.units, ...s.reviewUnits])
      .reduce((n, u) => n + u.estimatedMinutes, 0);
    assert.equal(total, chapter.estimatedMinutes, chapter._id);
  }
  assert.equal(bySession.size, 0, 'Unknown session keys');
}
