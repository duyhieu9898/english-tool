import { useTTS } from '@/hooks/useTTS';
import { KeyStory } from './KeyStory';
import { useState } from 'react';
import { ArrowRight, CheckCheck, Check } from 'lucide-react';
import { PracticeMedia } from './PracticeMedia';
import { SpeakingPractice } from './SpeakingPractice';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { useSaveStep } from '@/hooks/useCurriculum';
import type { StudyField, StudyValues, StudyStep } from '@/types/curriculum';
type Draft = {
  attemptId: string;
  values: StudyValues;
  checks?: Record<string, string[]>;
};
function getDraft(key: string): Draft {
  try {
    const draft = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (draft?.attemptId && draft.values) return draft;
  } catch {
    /* No storage available. */
  }
  return { attemptId: crypto.randomUUID(), values: {} };
}

function Field({
  field,
  value,
  change,
}: {
  field: StudyField;
  value?: string | string[];
  change: (value: string | string[]) => void;
}) {
  const { id, label, choices, options, kind, required } = field;
  const title = (
    <>
      {label}
      {!required && <span className="text-sm font-normal text-muted"> · Tùy chọn</span>}
    </>
  );
  if (id === 'minutes')
    return (
      <div>
        <label className="flex flex-wrap items-center gap-3 font-semibold">
          {title}
          <Input
            className="w-24"
            type="number"
            min={field.min}
            max={field.max}
            value={value ?? ''}
            onChange={(e) => change(e.target.value)}
            required={required}
          />
        </label>
        <div className="mt-2 flex flex-wrap gap-2">
          {[10, 15, 20, 25, 30, 35, 45].map((m) => (
            <button
              type="button"
              key={m}
              className="min-h-11 min-w-11 rounded-control bg-soft px-3 font-semibold aria-pressed:bg-action aria-pressed:text-navy"
              aria-pressed={value === String(m)}
              onClick={() => change(String(m))}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
    );
  if (choices) {
    const selected = Array.isArray(value) ? value : [];
    return (
      <fieldset>
        <legend className="mb-3 font-semibold">
          {title} ({selected.length}/{field.max})
        </legend>
        <div className="flex flex-wrap gap-2">
          {choices.map((option) => {
            const active = selected.includes(option);
            return (
              <button
                type="button"
                key={option}
                lang="en"
                aria-pressed={active}
                disabled={!active && selected.length === field.max}
                className="inline-flex min-h-11 items-center gap-2 rounded-control bg-canvas px-3 font-medium aria-pressed:bg-highlight aria-pressed:text-positive disabled:opacity-50"
                onClick={() =>
                  change(active ? selected.filter((v) => v !== option) : [...selected, option])
                }
              >
                {active && <Check size={17} />}
                {option}
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  }
  if (kind === 'number' && field.max !== undefined && field.max <= 3) {
    return (
      <fieldset>
        <legend className="mb-2 font-semibold">{title}</legend>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: field.max - (field.min ?? 0) + 1 }, (_, i) =>
            String(i + (field.min ?? 0)),
          ).map((n) => (
            <label
              key={n}
              className="flex min-h-11 min-w-14 cursor-pointer items-center justify-center gap-2 rounded-control bg-canvas px-3 has-checked:bg-action has-checked:text-navy"
            >
              <input
                type="radio"
                name={id}
                required={required}
                checked={value === n}
                onChange={() => change(n)}
              />
              {n}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  if (id === 'help' && options) {
    const picked = Array.isArray(value) ? value : value ? [value] : [];
    return (
      <fieldset>
        <legend className="mb-2 font-semibold">{title}</legend>
        <div className="flex flex-wrap gap-2">
          {options.map((o) => (
            <button
              type="button"
              key={o}
              aria-pressed={picked.includes(o)}
              className="min-h-11 rounded-control bg-surface px-3 font-medium ring-1 ring-divider aria-pressed:bg-highlight aria-pressed:text-positive"
              onClick={() => {
                const next = picked.includes(o)
                  ? picked.filter((x) => x !== o)
                  : o === 'Không dùng'
                    ? [o]
                    : [...picked.filter((x) => x !== 'Không dùng'), o];
                change(next.length > 1 ? next : (next[0] ?? ''));
              }}
            >
              {o}
            </button>
          ))}
        </div>
      </fieldset>
    );
  }
  if (options)
    return (
      <fieldset>
        <legend className="mb-3 font-semibold">{title}</legend>
        <div className="flex flex-wrap gap-2">
          {options.map((option) => (
            <label
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-control bg-canvas px-3 py-2 has-checked:bg-soft has-checked:text-accent"
              key={option}
            >
              <input
                type="radio"
                name={id}
                required={required}
                value={option}
                checked={value === option}
                onChange={() => change(option)}
              />
              {option}
            </label>
          ))}
        </div>
      </fieldset>
    );
  if (kind === 'check')
    return (
      <label className="flex min-h-11 items-center gap-3">
        <input
          className="size-5 shrink-0"
          required={required}
          type="checkbox"
          checked={value === 'yes'}
          onChange={(e) => change(e.target.checked ? 'yes' : '')}
        />
        {label}
      </label>
    );
  const props = {
    value: value ?? '',
    required,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      change(e.target.value),
    className: 'mt-2',
    autoComplete: 'off',
  };
  return (
    <label className="block font-semibold">
      {title}
      {kind === 'number' ? (
        <Input type="number" inputMode="numeric" min={field.min} max={field.max} {...props} />
      ) : ['intro', 'note', 'sentence', 'detail', 'answer'].includes(id) ? (
        <Textarea rows={3} maxLength={1500} {...props} />
      ) : (
        <Input type="text" maxLength={1500} {...props} />
      )}
    </label>
  );
}

export function StepForm({
  step,
  sessionKey,
  workId,
  retry,
  afterSave,
  nextTitle,
  firstPlays,
}: {
  step: StudyStep;
  sessionKey: string;
  workId: string;
  retry: boolean;
  afterSave: () => void;
  nextTitle?: string;
  firstPlays?: string;
}) {
  const { speak } = useTTS();
  const finishing = step.id === 'finish';
  const { assessment, fields } = step;
  const key = `lingome:work:${workId}:${step.id}:${retry ? 'retry' : 'first'}`;
  const [draft, setDraft] = useState(() => {
    const d = getDraft(key);
    d.values = Object.fromEntries(
      Object.entries(d.values).filter(([id]) => fields.some((field) => field.id === id)),
    );
    if (firstPlays && step.id === 'listen' && !d.values.plays) d.values.plays = firstPlays;
    return d;
  });
  const [temporary, setTemporary] = useState(false);
  const [error, setError] = useState('');
  const save = useSaveStep(sessionKey);
  const assessmentHint = assessment === 'app'
    ? 'App chấm theo đáp án và hiện kết quả sau khi nộp.'
    : assessment === 'reported'
      ? 'Bạn tự đối chiếu và ghi kết quả.'
      : 'Câu trả lời được lưu để xem lại. Phần này không tính điểm.';

  const { values } = draft;
  const update = (next: Draft) => {
    setDraft(next);
    setError('');
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  };
  const submit = async () => {
    if (save.isPending) return;
    if (fields.some((f) => f.id === 'help' && f.required) && !values.help) {
      setError('Chọn trợ giúp đã dùng hoặc Không dùng.');
      return;
    }
    if (fields.some((f) => f.id === 'initial') && !values.initial) {
      setError('Hãy chọn các ý đúng ở lượt đầu hoặc chọn Chưa đúng ý nào.');
      return;
    }
    if (
      Boolean(values.total) !== Boolean(values.correct) ||
      Number(values.correct) > Number(values.total)
    ) {
      setError(
        'Nhập cả số đúng và tổng số, với số đúng không vượt tổng số. Nếu điểm tùy chọn, bạn có thể để trống cả hai.',
      );
      return;
    }
    if (
      fields.some((f) => f.id === 'second') &&
      (Number(values.plays) === 2) !== Boolean(values.second)
    ) {
      setError('Chỉ nhập điểm lượt hai khi đã nghe hai lượt.');
      return;
    }
    for (const field of fields) {
      if (field.choices && (values[field.id]?.length ?? 0) < (field.min ?? 0)) {
        setError('Chọn ít nhất ' + field.min + ' cụm để ôn.');
        return;
      }
      if (
        typeof values[field.id] === 'string' &&
        values[field.id] &&
        !String(values[field.id]).trim()
      ) {
        setError('Kiểm tra lại mục ' + field.label + '.');
        return;
      }
    }
    try {
      await save.mutateAsync({ stepId: step.id, attemptId: draft.attemptId, values, retry });
    } catch {
      return; // The form displays the error and keeps the draft for a retry.
    }
    try {
      localStorage.removeItem(key);
    } catch {
      /* Storage may be blocked. */
    }
    afterSave();
  };
  const setValue = (id: string, v: string | string[]) =>
    update({ ...draft, values: { ...values, [id]: v } });
  const round = () => {
    const plays = fields.find((f) => f.id === 'plays');
    if (!plays) return;
    const n = Number(values.plays || 0) + 1;
    if (n > (plays.max ?? 99)) {
      if (plays.max === 2) {
        const old = Array.isArray(values.help) ? values.help : values.help ? [values.help] : [];
        const aids = [...new Set([...old.filter((x) => x !== 'Không dùng'), 'Nghe lại'])];
        setValue('help', aids.length === 1 ? aids[0] : aids);
      }
      return;
    }
    setValue('plays', String(n));
  };
  const renderField = (field: StudyField) => {
    if (['initial', 'second'].includes(field.id)) {
      const labels =
        step.id === 'listen'
          ? examTips
          : sessionKey === 'A1.7.s15'
            ? ['Đúng loại món', 'Đúng giá', 'Đúng đồ uống']
            : ['Giấy tờ', 'Giờ nên đến', 'Giờ đóng cửa'];
      const checked = draft.checks?.[field.id] ?? [];
      const toggle = (label: string) => {
        const next =
          label === '0'
            ? []
            : checked.includes(label)
              ? checked.filter((x) => x !== label)
              : [...checked, label];
        update({
          ...draft,
          checks: { ...draft.checks, [field.id]: next },
          values: { ...values, [field.id]: String(next.length) },
        });
      };
      return (
        <fieldset key={field.id}>
          <legend className="font-semibold">
            {field.id === 'second' ? 'Second attempt' : 'First attempt'} · {values[field.id] ?? '–'}/3
          </legend>
          <p className="my-2 text-sm text-muted">Chọn từng ý đúng để tự cộng điểm.</p>
          <div className="flex flex-wrap gap-2">
            {[...labels, '0'].map((label) => (
              <button
                key={label}
                type="button"
                className="min-h-11 rounded-control bg-canvas px-3 font-medium aria-pressed:bg-highlight aria-pressed:text-positive"
                aria-pressed={label === '0' ? values[field.id] === '0' : checked.includes(label)}
                onClick={() => toggle(label)}
              >
                {label === '0' ? 'Chưa đúng ý nào' : label}
              </button>
            ))}
          </div>
        </fieldset>
      );
    }
    return (
      <Field
        key={field.id}
        field={field}
        value={values[field.id]}
        change={(v) => {
          if (
            field.id === 'plays' &&
            field.max === 2 &&
            v === '1' &&
            fields.some((f) => f.id === 'second')
          ) {
            const next: StudyValues = { ...values, plays: '1' };
            delete next.second;
            delete next.note;
            update({ ...draft, values: next, checks: { ...draft.checks, second: [] } });
          } else setValue(field.id, v);
        }}
      />
    );
  };
  const main = fields.filter(
    (f) =>
      f.required ||
      f.id === 'words' ||
      Boolean(f.choices) ||
      (f.id === 'second' && Number(values.plays) === 2) ||
      (f.id === 'note' && Number(values.plays) === 2),
  );
  const optional = fields.filter(
    (f) =>
      !main.includes(f) &&
      f.id !== 'second' &&
      !(f.id === 'city' && sessionKey === 'A1.1.s10') &&
      !(f.id === 'spoken' && step.id === 'speak'),
  );

  const examTips =
    sessionKey === 'A1.7.s15'
      ? ['Món cuối', 'Yêu cầu kèm theo', 'Thay đổi hoặc số tiền']
      : ['Việc gấp', 'Thứ tự hai việc', 'Việc ít gấp'];

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      {!finishing && (
        <div>
          <h2 className="text-2xl font-bold">{step.title}</h2>
          <p className="mt-3 leading-relaxed text-muted">{step.prompt}</p>
        </div>
      )}
      {step.readingCard && (
        <section lang="en" className="space-y-3 rounded-panel bg-soft p-5">
          <h3 className="text-lg font-bold">Student card application</h3>
          <dl className="grid gap-3 sm:grid-cols-2">
            {Object.entries(step.readingCard).map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="break-words font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {step.paragraphs && (
        <div lang="en" className="space-y-4 rounded-panel bg-highlight p-5 text-xl leading-loose">
          {step.id === 'excerpt' && <button
            type="button"
            className="min-h-11 font-semibold text-accent"
            onClick={() => speak('living room')}
          >
            ♫ living room · phòng khách
          </button>}
          {step.paragraphs.map((t) => (
            <p key={t} className="whitespace-pre-line">{t}</p>
          ))}
        </div>
      )}
      {sessionKey === 'A1.5.s4' && ['predict', 'ending'].includes(step.id) && (
        <KeyStory preview={step.id === 'predict'} onRound={round} />
      )}
      {step.id === 'articles' && (
        <div className="space-y-3 rounded-panel bg-highlight p-4 text-lg" lang="en">
          <p>
            Mina finds <strong>a red key</strong> in the park.
          </p>
          <p>
            She sees <strong>a small box</strong> under a tree.
          </p>
          <p>
            <strong>The red key</strong> opens <strong>the box</strong>.
          </p>
        </div>
      )}
      <PracticeMedia
        step={step}
        sessionKey={sessionKey}
        attempt={draft.attemptId}
        onRound={round}
        pick={(v) => setValue('words', v)}
      />
      {sessionKey === 'A1.1.s2' && step.id === 'speak' && <SpeakingPractice />}
      {step.id !== 'finish' && (
        <p className="text-sm text-muted">{assessmentHint}</p>
      )}
      <fieldset disabled={save.isPending} className="min-w-0 space-y-4">
        {main.map(renderField)}
        {optional.length > 0 && (
          <details className="rounded-control bg-canvas px-3">
            <summary className="cursor-pointer py-3 font-semibold text-accent">
              {values.plays && !main.some((f) => f.id === 'plays')
                ? values.plays + ' lượt nghe · '
                : ''}
              {finishing ? 'Phản hồi về buổi học (tùy chọn)' : 'Ghi thêm hoặc sửa thông tin'}
            </summary>
            <div className="space-y-4 pb-4">{optional.map(renderField)}</div>
          </details>
        )}
      </fieldset>
      {temporary ? (
        <Notice state="error">
          Trình duyệt không lưu được nháp. Giữ trang này mở tới khi gửi xong.
        </Notice>
      ) : (
        Object.keys(values).length > 0 && (
          <p className="flex items-center gap-2 text-sm text-positive">
            <CheckCheck size={18} />
            Nháp đã lưu trên thiết bị này
          </p>
        )
      )}
      {error && <Notice state="error">{error}</Notice>}
      {save.isError && (
        <Notice state="error">Chưa xác nhận được kết quả. Kiểm tra kết nối rồi gửi lại.</Notice>
      )}
      <Button type="submit" disabled={save.isPending} fullWidth>
        {save.isPending
          ? 'Saving…'
          : assessment === 'app'
            ? 'Check answers'
            : retry
              ? 'Save practice attempt'
              : nextTitle
                ? assessment === 'reported' ? 'Save self-assessment' : 'Save practice'
                : 'Finish session'}
        <ArrowRight size={19} />
      </Button>
      {nextTitle && !retry && (
        <p className="text-center text-sm text-muted">Tiếp theo · {nextTitle}</p>
      )}
    </form>
  );
}
