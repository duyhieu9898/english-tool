import { useRef, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import type { LearningAttempt, LearningTask } from '@/types';

function readDraft(task: LearningTask, draftKey?: string) {
  if (!draftKey) return {};
  try {
    const saved = JSON.parse(localStorage.getItem(draftKey) ?? 'null');
    return Object.fromEntries(task.questions.flatMap(({ id, options }) =>
      options.some((option) => option.id === saved?.[id]) ? [[id, saved[id] as string]] : [],
    ));
  } catch {
    return {};
  }
}

function saveDraft(key: string, answers?: Record<string, string>) {
  try {
    if (answers) localStorage.setItem(key, JSON.stringify(answers));
    else localStorage.removeItem(key);
  } catch {
    // The quiz can be submitted even if storage is unavailable.
  }
}

export function AssignedQuiz({
  task,
  attempt,
  keepDraft,
  onSubmit,
}: {
  task: LearningTask;
  attempt?: LearningAttempt;
  keepDraft: boolean;
  onSubmit: (attemptId: string, answers: Record<string, string>) => Promise<void>;
}) {
  const { questions, skill } = task;
  const reading = skill === 'reading';
  const draftKey = keepDraft ? `lingome:learning:draft:${task.id}:${task.revision}` : undefined;
  const [answers, setAnswers] = useState<Record<string, string>>(() => readDraft(task, draftKey));
  const attemptId = useRef<string>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const complete = questions.every(({ id }) => answers[id]);

  return (
    <Card padding="lg">
      <form
        className="space-y-5"
        onSubmit={async (event) => {
          event.preventDefault();
          if (attempt || !complete || submitting) return;
          setSubmitting(true);
          setError('');
          try {
            attemptId.current ??= crypto.randomUUID();
            await onSubmit(attemptId.current, answers);
            if (draftKey) saveDraft(draftKey);
          } catch {
            setError('Chưa xác nhận được kết quả trên máy chủ. Hãy thử nộp lại.');
          } finally {
            setSubmitting(false);
          }
        }}
      >
        <div>
          <h2 className="text-xl font-black">{reading ? 'Kiểm tra đọc hiểu' : 'Kiểm tra nghe hiểu'}</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
            {attempt ? 'Đối chiếu từng câu với đáp án và giải thích.' : `${reading ? 'Reading' : 'Nghe'} rồi chọn một đáp án cho mỗi câu.`}
          </p>
        </div>
        {questions.map(({ id, prompt, options }, index) => (
          <fieldset key={id} className="space-y-2" disabled={Boolean(attempt) || submitting}>
            <legend className="font-bold">{index + 1}. {prompt}</legend>
            {options.map(({ id: optionId, label }) => (
              <label key={optionId} className="flex items-center gap-2 rounded-lg border-2 border-gray-200 px-3 py-2 dark:border-gray-700">
                <input
                  type="radio"
                  name={id}
                  required
                  checked={(attempt?.answers ?? answers)[id] === optionId}
                  onChange={() => {
                    const next = { ...answers, [id]: optionId };
                    setAnswers(next);
                    if (draftKey) saveDraft(draftKey, next);
                  }}
                />
                {label}
                {attempt?.results[id]?.correctOptionId === optionId && <span className="text-sm font-semibold">· Đáp án đúng</span>}
              </label>
            ))}
            {attempt && <p className="text-sm text-gray-600 dark:text-gray-300">{attempt.results[id]?.explanation}</p>}
          </fieldset>
        ))}
        {error && <p role="alert">{error}</p>}
        {!attempt && (
          <Button type="submit" disabled={!complete || submitting}>
            {submitting ? 'Submitting…' : reading ? 'Nộp bài đọc' : 'Nộp bài nghe'}
          </Button>
        )}
      </form>
    </Card>
  );
}
