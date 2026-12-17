import { StudyBar } from '@/components/layout/StudyBar';
import { libraryBack, skillUrl } from '@/libraryRoutes';
import { saveFree, useFreePosition } from '@/hooks/freePosition';
import { useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { useReadingLesson } from '@/hooks/useApi';
import { useTTS } from '@/hooks/useTTS';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { load, store, paragraphs } from './storage';
import { PhraseEditor } from './PhraseEditor';
import type { ReadingLesson } from '@/types';

export default function Reader() {
  const { id = '' } = useParams();
  const { state } = useLocation();
  const { url: back, label } = libraryBack(state, '/library?tab=read');
  const query = useReadingLesson(id);
  const resume = useFreePosition('read:' + id);
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-7">
      <StudyBar back={{ url: back, label }} title={query.data?.title ?? 'Free reading'} />
      {query.isPending || resume.isPending ? (
        <Notice state="loading">Loading passage…</Notice>
      ) : query.data?.content ? (
        <>
          <Article start={resume.data} back={back} key={id} lesson={query.data} />
          {!!query.data.questions?.length && (
            <Link
              className="inline-flex min-h-11 items-center font-semibold text-accent"
              state={state}
              to={skillUrl('reading', query.data.level, query.data.id)}
            >
              Extra practice · Reading quiz{' '}
              {query.data.practiceMinutes ? '· ~' + query.data.practiceMinutes + ' min' : ''} →
            </Link>
          )}
        </>
      ) : (
        <Notice state="error" onRetry={() => void query.refetch()}>
          Could not open the passage.
        </Notice>
      )}
    </div>
  );
}
function Article({
  lesson,
  back,
  start,
}: {
  start: number | null | undefined;
  lesson: ReadingLesson;
  back: string;
}) {
  const blocks = paragraphs(lesson.content!);
  const translations = paragraphs(lesson.translation ?? '');
  const key = 'read.' + lesson.id;
  const [index, setIndex] = useState(() => {
    const n = start ?? load<number>(key, 0);
    return Number.isInteger(n) && blocks[n] ? n : 0;
  });
  const { speak } = useTTS();
  const text = blocks[index];
  const [selected, select] = useState('');
  const word = lesson.vocabulary_highlights?.find((v) => v.word === selected);
  function move(n: number) {
    store(key, n);
    saveFree('read:' + lesson.id, n);
    setIndex(n);
    select('');
    window.scrollTo(0, 0);
  }
  return (
    <Card data-study-clock={'read:' + lesson.id} padding="lg" className="space-y-5">
      <p className="font-semibold text-accent">
        {lesson.level.toUpperCase()} · {lesson.topic} · Section {index + 1}/{blocks.length}
      </p>
      <h1 className="text-heading font-bold tracking-tight">{lesson.title}</h1>
      <Button variant="secondary" size="sm" onClick={() => speak(text)}>
        Listen to this section
      </Button>
      <p lang="en" className="text-2xl leading-loose">
        {text}
      </p>
      {translations.length > 0 && (
        <details key={index}>
          <summary className="cursor-pointer font-bold text-accent">
            {translations.length === blocks.length ? 'Show section translation' : 'Show full translation'}
          </summary>
          <p className="mt-3 whitespace-pre-line leading-8">
            {translations.length === blocks.length ? translations[index] : lesson.translation}
          </p>
        </details>
      )}
      <div className="flex flex-wrap gap-2">
        {lesson.vocabulary_highlights
          ?.filter((v) => text.toLowerCase().includes(v.word.toLowerCase()))
          .map((v) => (
            <Button
              size="sm"
              key={v.word}
              variant={selected === v.word ? 'primary' : 'secondary'}
              onClick={() => select(v.word)}
            >
              {v.word}
            </Button>
          ))}
      </div>
      {word && (
        <button className="font-bold" onClick={() => speak(word.word)}>
          ♫ {word.word} · {word.meaning}
        </button>
      )}
      <PhraseEditor
        key={index + selected}
        text={selected}
        meaning={word?.meaning ?? ''}
        source={lesson.title}
        context={text}
      />
      <div className="flex flex-wrap justify-between gap-2">
        <Button variant="ghost" disabled={!index} onClick={() => move(index - 1)}>
          ← Previous section
        </Button>
        {index + 1 < blocks.length ? (
          <Button onClick={() => move(index + 1)}>Next section →</Button>
        ) : (
          <Link
            className="rounded-control bg-action p-4 font-bold text-navy"
            onClick={() => store(key, 0)}
            to={back}
          >
            Finish reading
          </Link>
        )}
      </div>
    </Card>
  );
}
