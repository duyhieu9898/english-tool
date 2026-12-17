import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { libraryBack } from '@/libraryRoutes';
import { StudyBar } from '@/components/layout/StudyBar';
import { useTTS } from '@/hooks/useTTS';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Notice';
import { load, store, phrases } from '../library/storage';
export function PhraseRound() {
  const back = libraryBack(useLocation().state, '/library?tab=saved&mode=phrases');
  const target = useLocation().state?.librarySearch ? back : { url: '/review', label: 'Back to Review' };

  const [saved] = useState(() =>
    load('phraseRound', { queue: [] as string[], results: [] as boolean[] }),
  );
  const [queue] = useState(() => {
    const list = phrases();
    const original = saved.queue.map((text) => list.find((p) => p.text === text));
    return saved.results.length < original.length && original.every((p) => !!p) ? original : list;
  });
  const snapshot = queue.map((p) => p.text);
  const [results, setResults] = useState<boolean[]>(() =>
    JSON.stringify(snapshot) === JSON.stringify(saved.queue) && saved.results.length < queue.length
      ? saved.results
      : [],
  );
  const [temporary, warn] = useState(false);
  const index = results.length;
  const again = queue.filter((_, i) => results[i] === false);
  function mark(known: boolean) {
    const updated = [...results, known];
    if (!store('phraseRound', { queue: snapshot, results: updated })) warn(true);
    setResults(updated);
  }
  const { speak } = useTTS();
  const p = queue[index];
  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <StudyBar
        back={target}
        title="Ôn cụm đã lưu"
        progress={p ? 'Cụm ' + (index + 1) + '/' + queue.length : undefined}
      />
      {temporary && <Notice state="error">Không lưu được lượt dở trên thiết bị này.</Notice>}
      {!queue.length ? (
        <Notice state="empty">
          Chưa có cụm đã lưu.{' '}
          <Link className="underline" to="/library">
            Mở Thư viện
          </Link>
        </Notice>
      ) : (
        <Card
          data-study-clock={p ? 'review:phrases' : undefined}
          className="mx-auto max-w-2xl space-y-5 break-words"
        >
          {p ? (
            <>
              <p className="text-accent">
                Cụm {index + 1}/{queue.length} · {p.source}
              </p>
              <h2 className="text-2xl font-bold">{p.text}</h2>
              <Button variant="secondary" onClick={() => speak(p.text)}>
                Nghe cụm
              </Button>
              <details key={index}>
                <summary className="cursor-pointer py-3 font-bold text-accent">
                  Xem nghĩa và ngữ cảnh
                </summary>
                <p>{p.meaning}</p>
                <p className="my-4">{p.context}</p>
                <Button variant="ghost" onClick={() => speak(p.context)}>
                  Nghe cả đoạn
                </Button>
              </details>
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => mark(false)}>
                  Cần ôn
                </Button>
                <Button onClick={() => mark(true)}>Remembered</Button>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold">
                Remembered {queue.length - again.length}/{queue.length} cụm
              </h2>
              {again.map((a) => (
                <p key={a.text}>
                  {a.text} · {a.meaning}
                </p>
              ))}
            </>
          )}
          <Link className="block py-3 font-bold text-accent" to={target.url}>
            {p ? 'Exit and resume later' : target.label}
          </Link>
        </Card>
      )}
    </div>
  );
}
