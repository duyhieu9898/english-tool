import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { stopSpeech, useTTS } from '@/hooks/useTTS';
import { useLesson } from '@/hooks/useApi';
import type { StudyStep } from '@/types/curriculum';
import audioSources from './audioSources.json';
import frameSources from './frameSources.json';
import anna from '../listening/podcast/content/voa-hello-im-anna.json';
import { load, store } from '../library/storage';
import { Button } from '@/components/ui/Button';

const tracks: Record<string, string> = audioSources;
const frames: Record<string, string> = frameSources;
const groups: Record<string, string[]> = {
  '30': ['hello', 'hi', 'welcome', 'thanks'],
  '7': ['repeat', 'again', 'ask', 'say'],
  '41': ['zero', 'one', 'two', 'thirteen', 'thirty', 'twenty'],
  '32': ['bedroom', 'living room', 'kitchen', 'bathroom', 'door'],
};
const extra: Record<string, string> = {
  zero: 'số không',
  thirty: 'ba mươi',
  'living room': 'phòng khách',
};
function MiniWords({ group, pick }: { group: string; pick: (v: string) => void }) {
  const { speak } = useTTS();
  const lesson = useLesson(group);
  const [selected, select] = useState('');
  const word = lesson.data?.words?.find((w) => w.term.toLowerCase() === selected);
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">Thử nhớ nghĩa, rồi chạm vào từ để nghe và kiểm tra.</p>
      <div className="flex flex-wrap gap-2">
        {groups[group].map((term) => (
          <button
            type="button"
            key={term}
            lang="en"
            className="inline-flex min-h-11 items-center gap-2 rounded-control bg-surface px-3 font-bold aria-pressed:bg-action aria-pressed:text-navy"
            aria-pressed={term === selected}
            onClick={() => {
              select(term);
              speak(term);
            }}
          >
            <Volume2 size={16} />
            {term}
          </button>
        ))}
      </div>
      {selected && (
        <div className="rounded-control bg-surface p-4">
          <p>
            <strong>{selected}</strong> ·{' '}
            {word?.meaning ||
              extra[selected] ||
              (lesson.isPending ? 'Đang tra…' : 'Xem trong bộ đầy đủ')}
          </p>
          {word?.full_sentence && (
            <button
              type="button"
              className="min-h-11 text-left text-accent"
              onClick={() => speak(word.full_sentence)}
            >
              {word.full_sentence} ♫
            </button>
          )}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-2 block"
            onClick={() => pick(selected)}
          >
            Chọn từ này
          </Button>
        </div>
      )}
      {group === '41' && (
        <p>
          Nhấn âm cuối ở thir<strong>teen</strong>, âm đầu ở <strong>thir</strong>ty. Đọc thử số giả
          013 302.
        </p>
      )}
    </div>
  );
}

function Track({
  url,
  title,
  attempt,
  onRound,
  limit,
  first,
}: {
  url: string;
  title: string;
  attempt: string;
  onRound: () => void;
  limit?: boolean;
  first: boolean;
}) {
  const player = useRef<HTMLAudioElement>(null);
  const [finished, finish] = useState(false);
  const [error, fail] = useState(false);
  const [slow, setSlow] = useState(false);
  const key = 'guidedAudio.' + attempt;
  const started = useRef(false);
  const last = useRef(0);
  if (first && finished) return <p>Đã nghe lượt đầu. Lưu ghi chú để nghe tiếp.</p>;
  return (
    <div className="space-y-2">
      <audio
        ref={player}
        aria-label={title}
        className="w-full"
        src={url}
        preload="metadata"
        controls
        onLoadedMetadata={(e) => {
          const a = e.currentTarget;
          const saved = load<number>(key, 0);
          if (saved > 0 && saved < a.duration) {
            a.currentTime = saved;
            started.current = true;
          }
          a.playbackRate = slow ? 0.8 : 1;
        }}
        onPlaying={() => {
          if (!started.current) {
            started.current = true;
            onRound();
          }
        }}
        onTimeUpdate={(e) => {
          const t = Math.floor(e.currentTarget.currentTime);
          if (t !== last.current) {
            last.current = t;
            store(key, t);
          }
        }}
        onEnded={() => {
          started.current = false;
          finish(true);
          store(key, 0);
        }}
        onError={() => fail(true)}
      />
      {error ? (
        <div role="alert" className="flex flex-wrap items-center gap-2">
          <span>Chưa phát được đoạn nghe.</span>
          <Button type="button" size="sm" variant="secondary" onClick={() => {
            fail(false);
            player.current?.load();
          }}>Try again</Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {!first && (
            <Button
              variant="ghost"
              type="button"
              size="sm"
              onClick={() => {
                const a = player.current;
                if (!a) return;
                a.currentTime = 0;
                if (!a.paused) {
                  started.current = true;
                  onRound();
                } else {
                  started.current = false;
                  void a.play().catch(() => fail(true));
                }
              }}
            >
              Nghe lại
            </Button>
          )}
          <button
            type="button"
            className="min-h-11 rounded-control px-3 font-semibold aria-pressed:bg-action aria-pressed:text-navy"
            aria-pressed={slow}
            onClick={() => {
              if (player.current) player.current.playbackRate = slow ? 1 : 0.8;
              setSlow(!slow);
            }}
          >
            Chậm 0,8×
          </button>
        </div>
      )}
      {limit && (
        <p className="text-sm">
          Tối đa hai lượt trước khi xem chữ. Nếu nghe thêm, hãy ghi trợ giúp.
        </p>
      )}
    </div>
  );
}

export function PracticeMedia({
  step,
  sessionKey,
  attempt,
  onRound,
  pick,
}: {
  step: StudyStep;
  sessionKey: string;
  attempt: string;
  onRound: () => void;
  pick: (v: string) => void;
}) {
  const { speak } = useTTS();
  const { speech, source } = step;
  useEffect(() => (speech ? stopSpeech : undefined), [speech]);
  const internal =
    (sessionKey === 'A1.1.s3' && ['anna', 'write'].includes(step.id)) ||
    (sessionKey === 'A1.1.s1' && step.id === 'hello');
  if (!source && !internal && !speech) return null;
  const url = source?.url ?? '';
  const group = url.split('/').pop() ?? '';
  const vocab = url.startsWith('/vocabulary/') && groups[group];
  const track = internal
    ? import.meta.env.BASE_URL + 'listening/a1/voa-hello-im-anna.mp3'
    : tracks[url];
  const frame = frames[url];
  const title = source?.title ?? (speech ? 'Phone number' : 'VOA · Hello, I’m Anna!');
  return (
    <section className="space-y-3 rounded-panel bg-soft p-4">
      <h3 className="font-bold">{title}</h3>
      {vocab && <MiniWords group={group} pick={pick} />}
      {track && (
        <Track
          url={track}
          title={title}
          attempt={attempt}
          onRound={onRound}
          first={step.id === 'first'}
          limit={step.id === 'listen'}
        />
      )}
      {internal && step.id === 'write' && (
        <details>
          <summary className="cursor-pointer py-3 font-bold text-accent">Show transcript</summary>
          <div className="max-h-52 overflow-y-auto">
            {anna.cues.map((c) => (
              <details key={c.start}>
                <summary className="cursor-pointer py-2" lang="en">
                  {c.en}
                </summary>
                <p className="text-muted">{c.vi}</p>
              </details>
            ))}
          </div>
        </details>
      )}
      {step.id === 'letters' && (
        <div className="flex flex-wrap gap-3">
          {['A', 'E', 'Anna'].map((t) => (
            <Button
              key={t}
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => speak(t === 'A' ? 'A, A' : t)}
            >
              <Volume2 size={15} />
              {t}
            </Button>
          ))}
        </div>
      )}
      {frame && (
        <iframe
          title={title}
          src={frame}
          allowFullScreen
          className="aspect-video w-full rounded-control bg-white"
        />
      )}
      {speech && (
        <Button type="button" variant="secondary" size="sm" onClick={() => {
          onRound();
          speak(speech);
        }}>
          <Volume2 size={16} aria-hidden />
          Play audio
        </Button>
      )}
    </section>
  );
}
