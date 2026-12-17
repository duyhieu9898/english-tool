import { useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CircleCheck, Search, X } from 'lucide-react';
import { Dictionary } from '@/pages/search/SearchVocab';
import { stopSpeech } from '@/hooks/useTTS';

type Props = {
  back: { url: string; label: string };
  title: string;
  progress?: ReactNode;
  pending?: boolean;
  rest?: boolean;
  hideLookup?: boolean;
  hideBack?: boolean;
};
export function StudyBar({ back, title, progress, pending, rest, hideLookup, hideBack }: Props) {
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [selection, setSelection] = useState<string | null>(null);
  function lookup() {
    setSelection((window.getSelection()?.toString() || '').trim().slice(0, 100));
    document
      .querySelectorAll<HTMLMediaElement>('main audio,main video')
      .forEach((media) => media.pause());
    window.dispatchEvent(new Event('lingome:pause'));
    stopSpeech();
    dialog.current?.showModal();
  }
  const content = (
    <>
      <ArrowLeft aria-hidden size={19} />
      <span className="hidden md:inline">{back.label}</span>
    </>
  );
  const style =
    'inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-control px-2 font-semibold text-accent hover:bg-soft';
  return (
    <div className="sticky top-0 z-30 mb-5 rounded-control border-2 border-divider bg-surface px-2 py-1 text-ink shadow-sm">
      <div className="flex items-center gap-2">
        {!hideBack && (
          pending ? (
            <button disabled={pending} type="button" className={style} aria-label={back.label}>
              {content}
            </button>
          ) : (
            <Link className={style} aria-label={back.label} to={back.url}>
              {content}
            </Link>
          )
        )}
        <div className="min-w-0 flex-1 text-center">
          <p className="truncate font-bold" title={title}>
            {title}
          </p>
          {progress && <div className="text-sm text-muted">{progress}</div>}
        </div>
        {!hideLookup && (
          <button
            type="button"
            className={style}
            ref={trigger}
            aria-haspopup="dialog"
            onMouseDown={(e) => e.preventDefault()}
            onClick={lookup}
          >
            <Search size={18} aria-hidden />
            Look up a word
          </button>
        )}
        {rest && !pending && (
          <Link to="/" className={style} onClick={() => stopSpeech()} aria-label="Save and exit">
            <span className="hidden sm:inline">Save and exit</span>
            <span className="sm:hidden">Exit</span>
          </Link>
        )}
      </div>
      {!hideLookup && (
        <dialog
          ref={dialog}
          data-dictionary=""
          aria-label="Look up a word"
          onClose={() => {
            stopSpeech();
            setSelection(null);
            trigger.current?.focus({ preventScroll: true });
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Escape' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              e.currentTarget.close();
            }
          }}
          className="m-0 mt-auto max-h-[85dvh] w-full max-w-none overscroll-contain rounded-t-panel bg-canvas p-4 text-ink backdrop:bg-navy/40 md:ml-auto md:h-dvh md:max-h-dvh md:max-w-lg md:rounded-none md:p-6"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold text-xl">Look up a word</h2>
            <button type="button" className={style} onClick={() => dialog.current?.close()}>
              <X size={18} />
              Close
            </button>
          </div>
          {selection !== null && <Dictionary panel initial={selection} />}
        </dialog>
      )}
    </div>
  );
}

export function PracticeResult({ back, children }: { back: Props['back']; children: ReactNode }) {
  return (
    <section className="mx-auto w-full max-w-xl space-y-5 rounded-panel border-2 border-positive/40 bg-highlight p-6 text-center sm:p-10">
      <h1 data-testid="e2e-completion-title" className="flex items-center justify-center gap-2 text-2xl font-bold text-positive">
        <CircleCheck size={24} aria-hidden />
        Practice complete
      </h1>
      <p>{children}</p>
      <Link
        data-testid="e2e-return-home-btn"
        className="inline-flex min-h-12 items-center rounded-control bg-action px-6 font-bold text-navy"
        to={back.url}
      >
        {back.label}
      </Link>
    </section>
  );
}
