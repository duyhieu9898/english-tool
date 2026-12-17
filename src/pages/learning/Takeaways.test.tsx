import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { GuidedWork, StepResult } from '@/types/curriculum';
import { Takeaways } from './GuidedLesson';

test('the latest answer resolves a gap while the first attempt stays available', () => {
  const attempt: StepResult = {
    stepId: 'hello',
    attemptId: 'first',
    submittedAt: '',
    source: 'app',
    values: { answer1: 'B4' },
    total: 2,
    score: 1,
    details: [
      { correct: true, skill: 'Hỏi quê quán', explanation: 'Where are you from?' },
      {
        correct: false,
        skill: 'Căn hộ của Anna',
        explanation: 'C2',
        reason: 'B4 là của Jonathan.',
      },
    ],
  };
  const work: GuidedWork = {
    id: 'test',
    completed: true,
    reviews: [],
    selfCheck: '',
    steps: [{ id: 'hello', title: 'Nghe', prompt: '', fields: [] }],
    submissions: [attempt],
  };
  const render = () => renderToStaticMarkup(<Takeaways work={work} retry={() => {}} />);
  expect(render()).toContain('Hỏi quê quán');
  expect(render()).toContain('B4 là của Jonathan.');
  expect(render()).toContain('Luyện lại · Nghe');
  const preview = renderToStaticMarkup(<Takeaways work={{ ...work, completed: false }} />);
  expect(preview).toContain('B4 là của Jonathan.');
  expect(preview).not.toContain('Luyện lại · Nghe');
  work.submissions.push({
    ...attempt,
    attemptId: 'second',
    values: { answer1: 'C2' },
    score: 2,
    details: attempt.details?.map((item) => ({ ...item, correct: true })),
  });
  expect(render()).toContain('Căn hộ của Anna');
  expect(render()).not.toContain('Luyện lại · Nghe');
  expect(work.submissions[0].score).toBe(1);
});
