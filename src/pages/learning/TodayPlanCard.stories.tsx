import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { PlanView } from './TodayPlanCard';
const sessions = Array.from({ length: 10 }, (_, i) => ({
  key: 'A1.1.s' + (i + 1),
  order: i + 1,
  title: i ? 'Buổi ' + (i + 1) : 'Đọc hồ sơ',
  estimatedMinutes: 30,
  started: false,
  completed: false,
  types: ['Gói mẫu'],
  steps: ['Đọc biểu mẫu', 'Nghe lời giới thiệu', 'Điền thẻ và giới thiệu', 'Tự kiểm và kết thúc'],
  reviewAnchor: false,
}));
const meta = {
  title: 'Dashboard/Buổi học',
  component: PlanView,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <div className="mx-auto grid max-w-3xl gap-6 bg-canvas p-4 text-ink">
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
  args: {
    data: {
      level: 'A1',
      curriculumVersion: '1.2',
      estimatedMinutes: 315,
      optionalMinutes: 30,
      sessionCount: 10,
      currentKey: sessions[0].key,
      reviews: [],
      dayPlan: {
        day: '2026-12-17',
        version: 1,
        complete: false,
        minutes: 15,
        estimatedMinutes: 15,
        items: [
          {
            id: 'A1.1.s1.u1',
            title: 'Đọc biểu mẫu',
            estimatedMinutes: 15,
            sessionKey: sessions[0].key,
            done: false,
          },
        ],
      },
      chapters: [
        {
          id: 'A1.1',
          title: 'Làm quen',
          order: 1,
          estimatedMinutes: 315,
          reviewMinutes: 20,
          optionalMinutes: 30,
          sessions: sessions.map((s) => ({ ...s, nextUnitId: s.key + '.u1' })),
        },
      ],
    },
    onStart: () => {},
  },
} satisfies Meta<typeof PlanView>;
export default meta;
type Story = StoryObj<typeof meta>;
export const FirstLesson: Story = {};
export const Opening: Story = { args: { pending: true } };
export const Failed: Story = { args: { failed: true } };
