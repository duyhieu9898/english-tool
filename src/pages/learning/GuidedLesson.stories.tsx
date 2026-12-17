import { todayContent } from '../../../backend/services/learningContent.js';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { stepsFor } from '../../../backend/services/a11Steps.js';
import home from '../../../docs/refactor/A1_4_LESSON_PLAN.md?raw';
import key from '../../../docs/refactor/A1_5_LESSON_PLAN.md?raw';
import cafe from '../../../docs/refactor/A1_7_LESSON_PLAN.md?raw';
import boss from '../../../docs/refactor/A1_14_LESSON_PLAN.md?raw';
import source from '../../../docs/refactor/A1_1_LESSON_PLAN.md?raw';
import type { GuidedWork, SessionSummary, StepResult } from '@/types/curriculum';
import http from '@/services/http';
import { GuidedLesson } from './GuidedLesson';

const plans = {
  StudentCard: [1, 1, source, 30],
  Letters: [1, 2, source, 30],
  Meeting: [1, 3, source, 25],
  Names: [1, 4, source, 30],
  Confirmation: [1, 5, source, 30],
  Anna: [1, 6, source, 30],
  Numbers: [1, 7, source, 30],
  Phone: [1, 8, source, 30],
  City: [1, 9, source, 30],
  Check: [1, 10, source, 30],
  Home: [4, 1, home, 30],
  RedKey: [5, 4, key, 30],
  Cafe: [7, 15, cafe, 35],
  Boss: [14, 12, boss, 45],
} as const;
type Example = keyof typeof plans;
function fixture(example: Example) {
  const [n, order, plan, estimatedMinutes] = plans[example];
  const [, title, instructions, selfCheck] = plan
    .split('\n')
    .find((line) => line.startsWith('| ' + order + ' ·'))!
    .split('|');
  const assessmentSteps = plan
    .split('## Tự kiểm')[1]
    ?.split('\n')
    .filter((l) => /^[1-4]\. /.test(l));
  const session: SessionSummary = {
    key: 'A1.' + n + '.s' + (n === 1 ? [1, 2, 6, 7, 8, 3, 9, 4, 10, 5][order - 1] : order),
    title: title.split(' · ')[1].trim(),
    order,
    estimatedMinutes,
    started: true,
    completed: false,
    reviewAnchor: false,
    types: [],
  };
  const steps: GuidedWork['steps'] = stepsFor(
    {
      _id: 'A1.' + n,
      curriculumVersion: '1.2',
      activities: [
        ['L01.1', 4],
        ['L01.3', 7],
      ].map(([code, num]) => {
        const link = source
          .split('\n')
          .find((line) => line.startsWith('| ' + num + ' ·'))
          ?.match(/\[([^\]]+)\]\((https:[^)]+)\)/);
        return { type: 'Nghe lại', code, title: link?.[1], source: link?.[2] };
      }),
    },
    { ...session, instructions, assessmentSteps },
  );
  const anna = steps.find((s) => s.id === 'anna');
  if (anna)
    anna.fields.unshift(
      ...todayContent.questions.map((q) => ({
        id: q.id,
        label: q.prompt,
        options: q.options.map((o) => o.label),
        required: true,
      })),
    );
  if (n === 4)
    steps[1].paragraphs = [
      'My house has three rooms. There is a living room, a kitchen, and a bedroom. In the living room, I watch TV with my family. We have a soft sofa.',
      'My bedroom is my favorite place. It has a bed, a small table, and a chair. I sleep here every night.',
    ];
  return { session, steps, selfCheck };
}
function Preview({ example }: { example: Example }) {
  const { session } = fixture(example);
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  return (
    <MemoryRouter>
      <QueryClientProvider client={client}>
        <div className="min-h-screen bg-canvas text-ink">
          <GuidedLesson session={session} />
        </div>
      </QueryClientProvider>
    </MemoryRouter>
  );
}
const meta = {
  title: 'A1/GuidedLesson',
  component: Preview,
  parameters: { layout: 'fullscreen' },
  args: { example: 'StudentCard' as Example },
  beforeEach({ args }) {
    const { session, steps, selfCheck } = fixture(args.example);
    // Storybook sandbox. Only the in-memory attempt list changes.
    const original = http.defaults.adapter;
    const work: GuidedWork = {
      id: 'preview-' + session.key,
      steps,
      selfCheck,
      completed: false,
      submissions: [],
      reviews: [],
    };
    http.defaults.adapter = async (config) => {
      if (config.url?.startsWith('/lessons/'))
        return { config, status: 200, statusText: 'OK', headers: {}, data: { words: [] } };
      if (config.url !== '/learning/curriculum/sessions/' + session.key + '/work')
        throw Error('Unexpected preview request');
      if (config.method === 'put') {
        const attempt = JSON.parse(config.data) as StepResult;
        if (!work.submissions.some((s) => s.attemptId === attempt.attemptId)) {
          work.submissions.push({ ...attempt, source: 'self' });
          if (attempt.stepId === 'finish') work.completed = true;
        }
      }
      return { config, status: 200, statusText: 'OK', headers: {}, data: structuredClone(work) };
    };
    return () => {
      http.defaults.adapter = original;
    };
  },
} satisfies Meta<typeof Preview>;
export default meta;
export const StudentCard: StoryObj<typeof meta> = {};
export const Home: StoryObj<typeof meta> = { args: { example: 'Home' } };
export const RedKey: StoryObj<typeof meta> = { args: { example: 'RedKey' } };
export const Cafe: StoryObj<typeof meta> = { args: { example: 'Cafe' } };
export const Boss: StoryObj<typeof meta> = { args: { example: 'Boss' } };
export const Letters: StoryObj<typeof meta> = { args: { example: 'Letters' } };
export const Meeting: StoryObj<typeof meta> = { args: { example: 'Meeting' } };
export const Names: StoryObj<typeof meta> = { args: { example: 'Names' } };
export const Confirmation: StoryObj<typeof meta> = { args: { example: 'Confirmation' } };
export const Anna: StoryObj<typeof meta> = { args: { example: 'Anna' } };
export const Numbers: StoryObj<typeof meta> = { args: { example: 'Numbers' } };
export const Phone: StoryObj<typeof meta> = { args: { example: 'Phone' } };
export const City: StoryObj<typeof meta> = { args: { example: 'City' } };
export const Check: StoryObj<typeof meta> = { args: { example: 'Check' } };
