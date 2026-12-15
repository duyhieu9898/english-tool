import { useState, type ReactNode } from 'react';
import { Card } from '@/components/ui/Card';
import { useSubmitLearningAttempt } from '@/hooks/useApi';
import type { LearningAssignment } from '@/types';
import { AssignedQuiz } from './AssignedQuiz';

const control = 'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold dark:border-gray-600 dark:bg-gray-900';

export function AssignedPractice({ assignment, renderLesson }: {
  assignment: LearningAssignment;
  renderLesson: (options: { reviewing: boolean; formVersion: number; quiz: ReactNode }) => ReactNode;
}) {
  const { task, attempts } = assignment;
  const [selectedId, setSelectedId] = useState<string>();
  const [retrying, setRetrying] = useState(false);
  const [formVersion, setFormVersion] = useState(0);
  const submit = useSubmitLearningAttempt(task.id);
  const current = attempts.find(({ id }) => id === selectedId) ?? attempts.at(-1);
  const reviewing = Boolean(current && !retrying);

  return (
    <>
      {current && (
        <Card className="space-y-3">
          <p role="status" className="font-bold">Kết quả lượt đầu · {attempts[0].score}/{attempts[0].total}</p>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-sm font-semibold">
              Xem kết quả
              <select
                className={control}
                value={retrying ? '' : current.id}
                onChange={(event) => {
                  setSelectedId(event.currentTarget.value);
                  setRetrying(false);
                }}
              >
                {retrying && <option value="" disabled>Đang làm lại</option>}
                {attempts.map(({ id, score, total, source }, index) => (
                  <option key={id} value={id}>Lượt {index + 1} · {score}/{total}{source === 'legacy-browser' ? ' · Bản thử' : ''}</option>
                ))}
              </select>
            </label>
            {!retrying && (
              <button
                type="button"
                className={control}
                onClick={() => {
                  setRetrying(true);
                  setFormVersion((version) => version + 1);
                }}
              >
                Làm lại
              </button>
            )}
          </div>
        </Card>
      )}
      {renderLesson({
        reviewing,
        formVersion,
        quiz: (
          <AssignedQuiz
            key={formVersion}
            task={task}
            attempt={reviewing ? current : undefined}
            keepDraft={!current}
            onSubmit={async (attemptId, answers) => {
              const attempt = await submit.mutateAsync({ attemptId, answers });
              setSelectedId(attempt.id);
              setRetrying(false);
            }}
          />
        ),
      })}
    </>
  );
}
