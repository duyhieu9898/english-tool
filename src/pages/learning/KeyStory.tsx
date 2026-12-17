import { useRef, useState } from 'react';
import story from '../listening/podcast/content/the-little-red-key.json';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';

export function KeyStory({ preview, onRound }: { preview: boolean; onRound: () => void }) {
  const started = useRef(false);
  const audio = useRef<HTMLAudioElement>(null);
  const [error, setError] = useState(false);
  const [slow, setSlow] = useState(true);
  const cues = preview ? story.cues.slice(0, 5) : story.cues;
  function play(start: number) {
    const player = audio.current;
    if (!player) return;
    player.currentTime = start;
    void player.play().catch(() => setError(true));
  }
  return (
    <section className="space-y-3 rounded-panel bg-soft p-4">
      <h3 className="font-bold">The Little Red Key · {preview ? 'Đến 00:15' : 'Toàn truyện'}</h3>
      <audio
        className="w-full"
        ref={audio}
        controls
        onPlaying={() => {
          if (!started.current) {
            started.current = true;
            onRound();
          }
        }}
        onEnded={() => {
          started.current = false;
        }}
        preload="metadata"
        aria-label="The Little Red Key"
        src={
          import.meta.env.BASE_URL +
          'listening/a1/' +
          (preview ? 'red-key-preview.wav' : 'the-little-red-key.mp3')
        }
        onError={() => setError(true)}
        onLoadedMetadata={(e) => {
          e.currentTarget.playbackRate = slow ? 0.8 : 1;
          if (!preview) e.currentTarget.currentTime = story.cues[5].start;
        }}
      />
      <div className="flex flex-wrap gap-3">
        {!preview && (
          <Button type="button" size="sm" onClick={() => play(story.cues[5].start)}>
            Nghe tiếp từ 00:15
          </Button>
        )}
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            checked={slow}
            onChange={(e) => {
              setSlow(e.target.checked);
              if (audio.current) audio.current.playbackRate = e.target.checked ? 0.8 : 1;
            }}
          />{' '}
          Nghe chậm · 0,8×
        </label>
      </div>
      {error && (
        <Notice
          state="error"
          onRetry={() => {
            setError(false);
            audio.current?.load();
          }}
        >
          Chưa phát được bài nghe.
        </Notice>
      )}
      {preview ? (
        <p className="text-sm text-muted">Chọn câu để nghe từ đó. Lưu câu trả lời để nghe tiếp.</p>
      ) : null}
      {cues.map((c, i) => (
        <button
          type="button"
          key={c.start}
          lang="en"
          onClick={() => play(c.start)}
          className="block min-h-11 w-full rounded-control bg-surface p-3 text-left leading-relaxed"
        >
          <span className="mr-3 font-semibold text-accent">{i + 1}</span>
          {c.en}
        </button>
      ))}
    </section>
  );
}
