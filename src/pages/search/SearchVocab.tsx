import { useDeferredValue, useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { useAllLessonWords } from '@/hooks/useApi';
import { useTTS } from '@/hooks/useTTS';
import { findWords } from './findWords';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { PhraseEditor } from '../library/PhraseEditor';

export function Dictionary({ initial = '', panel = false }: { initial?: string; panel?: boolean }) {
  const [value, setValue] = useState(initial);
  const term = useDeferredValue(value.trim());
  const { speak } = useTTS();
  const { data, isPending, isError, refetch } = useAllLessonWords();
  const results = useMemo(() => findWords(data ?? [], term), [data, term]);
  return (
    <div className="space-y-4">
      <Input
        variant="compact"
        autoFocus={panel}
        type="search"
        aria-label="English word or Vietnamese meaning"
        autoComplete="off"
        spellCheck={false}
        placeholder="English word or Vietnamese meaning"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      {isError ? (
        <Notice state="error" onRetry={() => void refetch()}>
          Không tải được từ điển.
        </Notice>
      ) : isPending ? (
        <Notice state="loading">Loading the dictionary…</Notice>
      ) : !term ? (
        <p className="text-muted">Find meanings, hear pronunciation, or save words for review.</p>
      ) : (
        <p role="status" className="text-muted">
          {results.length
            ? results.length === 50
              ? 'Showing the first 50 results'
              : results.length + ' results'
            : 'No matches. Try the base form or a Vietnamese meaning.'}
        </p>
      )}
      {results.map((w) => (
        <article
          key={w.term}
          className="space-y-3 rounded-panel border-2 border-divider bg-surface p-4 break-words"
        >
          <div className="flex justify-between items-start gap-3">
            <div>
              <h2 lang="en" className="font-bold text-xl">
                {w.term}
              </h2>
              <p className="text-muted">
                {w.phonetic} {w.modifiers}
              </p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              aria-label={'Nghe ' + w.term}
              onClick={() => speak(w.term)}
            >
              <Volume2 size={20} />
            </Button>
          </div>
          <p className="font-semibold">{w.meaning}</p>
          {w.full_sentence && <p lang="en">{w.full_sentence}</p>}
          <p className="text-sm text-muted">
            {w.level?.toUpperCase()} · {w.lessonName}
          </p>
          <PhraseEditor
            text={w.term}
            meaning={w.meaning}
            context={w.full_sentence || w.term}
            source={w.lessonName || 'Look up a word'}
          />
        </article>
      ))}
    </div>
  );
}
export function SearchVocab() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-7">
      <h1 className="text-heading font-bold">Look up a word</h1>
      <Dictionary />
    </div>
  );
}
