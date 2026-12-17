import { AriaSelect } from '@/components/ui/AriaSelect';
import { Button } from '@/components/ui/Button';
import { StudyBar } from '@/components/layout/StudyBar';
import { libraryBack } from '@/libraryRoutes';
import { saveFree, useFreePosition } from '@/hooks/freePosition';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Repeat1, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import http from '@/services/http';
import { Notice } from '@/components/ui/Notice';
import { load, store } from './storage';
import { cueAt, youtube, type Cue } from './music';

type Song = { id: string; title: string; artist: string };
const options = {
  vi: 'Vietnamese',
  lineIpa: 'IPA',
  explanation: 'Explanation',
  auto: 'Autoplay next song',
};
const defaults = { vi: true, lineIpa: false, explanation: false, auto: true };
export default function SongPlayer() {
  const { id } = useParams();
  const { state } = useLocation();
  const back = libraryBack(state, '/library?tab=music');
  const resume = useFreePosition('music:' + id, !state?.playNext);
  const list = useQuery({
    queryKey: ['music'],
    queryFn: async () => (await http.get<Song[]>('/learning/songs')).data,
  });
  const lesson = useQuery({
    queryKey: ['music', id],
    queryFn: async () =>
      (await http.get<Song & { cues: Cue[] }>('/learning/songs/' + encodeURIComponent(id!))).data,
    retry: false,
  });
  return (
    <div className="mx-auto max-w-6xl px-3 py-3 sm:p-6">
      <StudyBar back={back} title={lesson.data?.title ?? 'Music'} progress={lesson.data?.artist} />
      {lesson.data && (state?.playNext || !resume.isPending) ? (
        <Player resume={resume.data} key={id} song={lesson.data} list={list.data ?? []} />
      ) : lesson.isError ? (
        <Notice state="error" onRetry={() => void lesson.refetch()}>
          Could not load lyrics.
        </Notice>
      ) : (
        <Notice state="loading">Loading song…</Notice>
      )}
    </div>
  );
}
function Player({
  song,
  list,
  resume,
}: {
  resume: number | null | undefined;
  song: Song & { cues: Cue[] };
  list: Song[];
}) {
  const { id, cues } = song;
  const { state } = useLocation();
  const navigate = useNavigate();
  const pos = list.findIndex((s) => s.id === id);
  const host = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const player = useRef<YT.Player | null>(null);
  const [active, setActive] = useState(-1);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loop, setLoopStart] = useState(-1);
  const [loopEnd, setLoopEnd] = useState(-1);
  function setLoop(index: number) {
    setLoopStart(index);
    setLoopEnd(index);
  }
  const [prefs, setPrefs] = useState(() => load('music.options', defaults));
  const [follow, setFollow] = useState(true);
  const [start] = useState(() =>
    state?.playNext ? 0 : (resume ?? load<number>('music.' + id, 0)),
  );
  function change(index: number) {
    if (list[index])
      navigate('/library/music/' + list[index].id, {
        replace: true,
        state: { ...state, playNext: true },
      });
  }
  const ended = useEffectEvent(() => {
    if (loop >= 0) {
      player.current?.seekTo(cues[loop].start, true);
      player.current?.playVideo();
      return;
    }
    if (prefs.auto && pos >= 0) change(pos + 1);
  });
  const tick = useEffectEvent((p: YT.Player) => {
    const time = p.getCurrentTime();
    if (loop >= 0 && time >= cues[loopEnd].end) {
      p.seekTo(cues[loop].start, true);
      return;
    }
    setActive(cueAt(cues, time));
  });
  useEffect(() => {
    const node = host.current!;
    let disposed = false;
    let instance: YT.Player | undefined;
    let interval: number | undefined;
    const position = 'music.' + id;
    let last = start;
    const save = () => {
      const p = player.current;
      if (p && p.getPlayerState() !== YT.PlayerState.ENDED && p.getCurrentTime() > 0) {
        last = Math.floor(p.getCurrentTime());
        store(position, last);
        saveFree('music:' + id, last);
      }
    };
    const timeout = setTimeout(() => {
      if (!disposed) setFailed(true);
    }, 25000);
    youtube()
      .then(() => {
        if (disposed) return;
        const mount = document.createElement('div');
        node.replaceChildren(mount);
        instance = new YT.Player(mount, {
          videoId: id,
          width: '100%',
          height: '100%',
          playerVars: {
            playsinline: 1,
            origin: location.origin,
            start,
            autoplay: state?.playNext ? 1 : 0,
          },
          events: {
            onReady: ({ target }) => {
              if (disposed) return;
              clearTimeout(timeout);
              player.current = target;
              setReady(true);
              setFailed(false);
              interval = window.setInterval(() => {
                tick(target);
                if (Math.abs(target.getCurrentTime() - last) >= 3) save();
              }, 120);
            },
            onError: () => {
              if (!disposed) {
                clearTimeout(timeout);
                setFailed(true);
                setReady(false);
              }
            },
            onStateChange: ({ data }) => {
              if (disposed) return;
              if (data === YT.PlayerState.ENDED) {
                store(position, 0);
                saveFree('music:' + id, 0);
                ended();
              }
              if (data === YT.PlayerState.PAUSED) save();
            },
          },
        });
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      });
    const pause = () => player.current?.pauseVideo();
    window.addEventListener('lingome:pause', pause);
    window.addEventListener('pagehide', save);
    return () => {
      disposed = true;
      clearTimeout(timeout);
      clearInterval(interval);
      window.removeEventListener('lingome:pause', pause);
      window.removeEventListener('pagehide', save);
      save();
      player.current = null;
      instance?.destroy();
      node.replaceChildren();
    };
  }, [id, start, state?.playNext]);
  useEffect(() => {
    if (!follow || active < 0) return;
    const box = panel.current!;
    const row = box.children[active] as HTMLElement;
    box.scrollTop = row.offsetTop - (box.clientHeight - row.offsetHeight) / 2;
  }, [active, follow, prefs]);
  function play(i: number) {
    if (loop >= 0) setLoop(i);
    setFollow(true);
    player.current?.seekTo(cues[i].start, true);
    player.current?.playVideo();
  }
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,45%)_minmax(0,1fr)] lg:gap-6">
      <section className="min-w-0">
        <header className="flex items-center justify-between gap-2 pb-2">
          <div className="min-w-0">
            <h1 className="font-bold text-lg sm:text-2xl truncate">{song.title}</h1>
            <p className="text-muted text-sm">
              {song.artist} {pos >= 0 && ' · ' + (pos + 1) + ' / ' + list.length}
            </p>
          </div>
          <div className="flex">
            <Button type="button" variant="ghost" size="sm"
              disabled={pos <= 0}
              aria-label="Previous song"
              onClick={() => change(pos - 1)}
            >
              <SkipBack size={20} />
            </Button>
            <Button type="button" variant="ghost" size="sm"
              disabled={pos < 0 || pos === list.length - 1}
              aria-label="Next song"
              onClick={() => change(pos + 1)}
            >
              <SkipForward size={20} />
            </Button>
          </div>
        </header>
        <div
          ref={host}
          className="aspect-video min-h-[200px] overflow-hidden rounded-panel bg-navy [&_iframe]:h-full [&_iframe]:w-full"
        />
        {failed && (
          <Notice state="error" onRetry={() => navigate(0)}>
            Could not play the embedded video.{' '}
            <a
              className="underline"
              target="_blank"
              rel="noreferrer"
              href={'https://www.youtube.com/watch?v=' + id}
            >
              Open YouTube
            </a>{' '}
            or choose the next song.
          </Notice>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2 py-1">
          <Button type="button" variant="ghost" size="sm"
            disabled={!ready}
            onClick={() => {
              setLoop(-1);
              player.current?.seekTo(Math.max(0, player.current.getCurrentTime() - 5), true);
            }}
          >
            <RotateCcw size={16} />5 sec
          </Button>
          <Button type="button" variant="ghost" size="sm"
            className="aria-pressed:bg-soft aria-pressed:text-accent"
            aria-pressed={loop >= 0}
            disabled={!ready || (active < 0 && loop < 0)}
            onClick={() => {
              if (loop >= 0) setLoop(-1);
              else {
                setLoop(active);
                play(active);
              }
            }}
          >
            <Repeat1 size={18} />
            {loop >= 0 ? 'Stop looping' : 'Loop sentence'}
          </Button>
          <Button type="button" variant="ghost" size="sm"
            className="aria-pressed:bg-soft aria-pressed:text-accent"
            aria-pressed={follow}
            onClick={() => setFollow(!follow)}
          >
            Auto-scroll
          </Button>
        </div>
        {loop >= 0 && (
          <div className="flex flex-wrap items-center gap-2 px-3 pb-2 text-sm">
            <span>Loop from line {loop + 1} to</span>
            <AriaSelect
              label="End line for loop"
              className="w-full sm:w-auto sm:flex-1"
              value={String(loopEnd)}
              options={cues.slice(loop).map((cue, i) => ({
                value: String(loop + i),
                label: `${loop + i + 1}. ${cue.en.slice(0, 36)}`,
              }))}
              onChange={(value) => setLoopEnd(Number(value))}
            />
          </div>
        )}
        <div className="flex justify-center flex-wrap gap-x-4 text-sm">
          {(Object.keys(options) as (keyof typeof options)[]).map((k) => (
            <label key={k} className="flex gap-1.5 items-center min-h-9 cursor-pointer">
              <input
                className="accent-accent size-4"
                type="checkbox"
                checked={prefs[k]}
                onChange={() => {
                  const next = { ...prefs, [k]: !prefs[k] };
                  setPrefs(next);
                  store('music.options', next);
                }}
              />
              {options[k]}
            </label>
          ))}
        </div>
      </section>
      <section className="rounded-panel bg-surface overflow-hidden border-2 border-divider">
        <div
          ref={panel}
          onWheel={() => setFollow(false)}
          onTouchMove={() => setFollow(false)}
          className="relative overflow-y-auto h-[max(14rem,calc(100dvh-35rem))] lg:h-[calc(100dvh-15rem)] lg:min-h-96 overscroll-contain p-2"
        >
          {cues.map((c, i) => (
            <button
              key={i}
              disabled={!ready}
              aria-current={active === i ? 'true' : undefined}
              onClick={() => play(i)}
              className="block w-full rounded-control py-3 px-4 hover:bg-soft aria-current:bg-soft aria-current:text-accent text-center"
            >
              <span lang="en" className="block font-bold text-lg lg:text-xl">
                {c.en}
              </span>
              {prefs.lineIpa && c.lineIpa && (
                <span className="block text-sm italic mt-1">{c.lineIpa}</span>
              )}
              {prefs.vi && <span className="block text-muted mt-1">{c.vi}</span>}
              {prefs.explanation && (
                <span className="block text-left text-sm mt-2">{c.explanation}</span>
              )}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted text-center py-3 border-t border-divider">
          Select a line to replay it · Lyrics from LyrLoop
        </p>
      </section>
    </div>
  );
}
