import { EstimatedDuration } from '@/components/ui/EstimatedDuration';
import {
  tabs,
  tabKeys,
  tabKey,
  levels,
  modes,
  skillUrl,
  listenUrl,
  migrateLibraryUrl,
  type Skill,
  type Tab,
} from '@/libraryRoutes';
import { useLessonProgressAll } from '@/hooks/useApi';
import { useEffect, useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  CircleCheck,
  Disc3,
  KeyRound,
  BookOpen,
  Layers,
  Headphones,
  NotebookText,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Field';
import { AriaSelect } from '@/components/ui/AriaSelect';
import { Notice } from '@/components/ui/Notice';
import { api } from '@/services/api';
import http from '@/services/http';
import episodes from '../listening/podcast/catalog.json';
import { readPosition } from '../listening/podcast/freeListening';
import { load, store, phrases, paragraphs } from './storage';

const icons = [Headphones, BookOpen, Disc3, Layers, NotebookText];
const topics: Record<string, string> = {
  fiction: 'Fiction',
  'true-stories': 'True stories',
  'everyday-curiosities': 'Everyday curiosities',
  psychology: 'Psychology',
  history: 'History',
  technology: 'Technology',
  science: 'Science and space',
};

type Item = {
  title: string;
  url: string;
  category: string;
  detail: string;
  type: number;
  minutes?: number;
  skill?: Skill;
  id?: string;
  slug?: string;
};
async function catalog(tab: Tab, level: string, mode: string): Promise<Item[]> {
  switch (tab) {
    case 'read':
      if (mode === 'quiz')
        return (await api.getReadingLessonsByLevel(level))
          .filter((l) => l.questions?.length)
          .map((l) => ({
            type: 1,
            skill: 'reading',
            id: l.id,
            slug: l.slug,
            title: l.title,
            category: l.topic,
            url: skillUrl('reading', level, l.id),
            detail: level.toUpperCase() + ' · Reading quiz',
            minutes: l.practiceMinutes ?? l.estimatedMinutes,
          }));
      return (await api.getReadingLessonsByLevel(level)).map((l) => ({
        type: 1,
        title: l.title,
        url: '/library/read/' + l.id,
        category: l.topic,
        detail: level.toUpperCase() + ' · ' + paragraphs(l.content ?? '').length + ' sections',
        minutes: l.estimatedMinutes ?? Math.ceil((l.content?.split(/\s+/).length ?? 0) / 80),
      }));
    case 'music':
      return (
        await http.get<{ id: string; artist: string; title: string; estimatedMinutes: number }[]>(
          '/learning/songs',
        )
      ).data.map((s) => ({
        type: 2,
        minutes: s.estimatedMinutes,
        title: s.title,
        url: '/library/music/' + encodeURIComponent(s.id),
        category: s.artist,
        detail: 'English · Vietnamese · IPA',
      }));
    case 'vocab':
      return (await api.getLessonsByLevel(level)).map((l) => ({
        type: 3,
        minutes: l.estimatedMinutes,
        title: l.name,
        skill: 'vocabulary',
        id: l.id,
        slug: l.slug,
        url: skillUrl('vocabulary', level, l.id),
        category: level.toUpperCase(),
        detail: (l.words?.length ?? 0) + ' words',
      }));
    case 'grammar':
      return (await api.getGrammarLessonsByLevel(level)).map((l) => ({
        type: 4,
        minutes: l.estimatedMinutes,
        title: l.title,
        skill: 'grammar',
        id: l.id,
        slug: l.slug,
        url: skillUrl('grammar', level, l.id),
        category: level.toUpperCase(),
        detail: l.description,
      }));
    case 'saved':
      return [];
    default:
      if (mode === 'dictation')
        return (await api.getListeningLessonsByLevel(level)).map((l) => ({
          type: 0,
          skill: 'listening',
          id: l.id,
          slug: l.slug,
          title: l.title,
          category: l.topic || 'Dictation',
          url: skillUrl('listening', level, l.id),
          detail: level.toUpperCase() + ' · Dictation',
          minutes: l.estimatedMinutes,
        }));
      return episodes
        .filter((e) => e.topic)
        .map((e) => ({
          type: 0,
          title: e.title,
          url: listenUrl(e.id),
          category: topics[e.topic!] ?? e.topic!,
          detail: e.level + ' · ' + e.titleVi,
          minutes: e.estimatedMinutes,
        }));
  }
}
export default function LibraryPage() {
  const [params, set] = useSearchParams();
  const tab = tabKey(params.get('tab'));
  const choices = tab === 'listen' || tab === 'read' || tab === 'saved' ? modes[tab] : undefined;
  const mode = choices && params.get('mode') === choices[0] ? choices[0] : '';
  const hasLevel = ['read', 'vocab', 'grammar'].includes(tab) || mode === 'dictation';
  const selected = String(params.get('level') ?? load('level.' + tab, 'a1')).toLowerCase();
  const level = levels.includes(selected) ? selected : 'a1';
  const normalized = new URLSearchParams(params);
  normalized.set('tab', tab);
  if (hasLevel) normalized.set('level', level);
  const search = normalized.toString();
  const state = { librarySearch: search };
  const { data: progress = [] } = useLessonProgressAll();
  const done = new Set(progress.map((p) => p.type + ':' + p.id));
  const q = params.get('q') ?? '';
  const timed = ['read', 'listen', 'music'].includes(tab);
  const topic = timed ? (params.get('topic') ?? '') : '';
  const short = timed && params.has('short');
  const [saved, update] = useState(() =>
    load<Item[]>('bookmarks', []).map((item) => {
      const url = migrateLibraryUrl(item.url);
      const [, , kind, , id] = url.split('/');
      const skill = kind === 'vocab' ? 'vocabulary' : kind === 'grammar' ? 'grammar' : undefined;
      return {
        ...item,
        ...(skill && !item.skill ? { skill, id } : {}),
        url,
        ...(item.type === 2 ? { detail: 'English · Vietnamese · IPA' } : {}),
      };
    }),
  );
  const [error, setError] = useState(false);
  const query = useQuery({
    queryKey: ['library', tab, level, mode],
    queryFn: () => catalog(tab, level, mode),
  });
  const items = tab === 'saved' ? saved : (query.data ?? []);
  const results = items.filter(
    (i) =>
      (!topic || i.category === topic) &&
      (!short || (i.minutes ?? Infinity) <= 3) &&
      [i.title, i.detail, i.category].join(' ').toLowerCase().includes(q.trim().toLowerCase()),
  );
  const resume = readPosition();
  const episode = resume?.episode ?? episodes[0];
  const time = resume?.seconds ?? 0;
  useEffect(() => {
    store('library.filters.' + tab, search);
    if (hasLevel) store('level.' + tab, level);
  }, [tab, search, level, hasLevel]);
  function switchTab(t: Tab) {
    const next = new URLSearchParams(load('library.filters.' + t, ''));
    next.set('tab', t);
    set(next);
  }
  function filter(k: string, v: string) {
    const next = new URLSearchParams(search);
    if (v) next.set(k, v);
    else next.delete(k);
    if (k === 'level' || (k === 'mode' && tab !== 'read')) next.delete('topic');
    if (k === 'mode') {
      next.delete('short');
      if (tab === 'listen' && !v) next.delete('level');
    }
    set(next, { replace: true });
  }
  const activeTab = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const button = activeTab.current;
    const strip = button?.parentElement;
    if (button && strip)
      strip.scrollLeft = button.offsetLeft - (strip.clientWidth - button.offsetWidth) / 2;
  }, [tab]);
  const scrollKey = 'scroll.' + search;
  useEffect(() => {
    if (!query.isSuccess) return;
    const position = load(scrollKey, 0);
    const frame = requestAnimationFrame(() => {
      window.scrollTo(0, position);
      const target = load('focus.' + scrollKey, '');
      if (target) {
        const link = Array.from(
          document.querySelectorAll<HTMLAnchorElement>('a[data-library-item]'),
        ).find((a) => a.getAttribute('href') === target);
        link?.focus({ preventScroll: true });
        store('focus.' + scrollKey, '');
      }
    });
    const remember = () => store(scrollKey, window.scrollY);
    window.addEventListener('scroll', remember);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', remember);
    };
  }, [scrollKey, query.isSuccess]);
  return (
    <div className="mx-auto max-w-[84rem] space-y-6 px-4 py-6 sm:px-8 lg:py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-heading font-bold tracking-tight">Library</h1>
          <p className="mt-2 text-muted">
            Listen to a story, read a few pages, or revisit a favorite.
          </p>
        </div>
        <Input
          variant="compact"
          className="max-w-sm border-transparent bg-surface"
          aria-label="Search the library"
          type="search"
          placeholder="Search by title, topic, or artist…"
          value={q}
          onChange={(e) => filter('q', e.target.value)}
        />
      </header>
      <div
        className="relative flex gap-2 overflow-x-auto pb-1"
        role="group"
        aria-label="Material type"
      >
        {tabKeys.map((t) => (
          <Button type="button" size="sm" variant="ghost"
            key={t}
            ref={tab === t ? activeTab : undefined}
            className="shrink-0 bg-surface px-4 aria-pressed:bg-navy aria-pressed:text-white "
            aria-pressed={tab === t}
            onClick={() => switchTab(t)}
          >
            {tabs[t]}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {choices && (
          <div role="group" aria-label="Mode" className="flex rounded-control bg-surface p-1">
            {['', choices[0]].map((value, i) => (
              <Button type="button" size="sm" variant="ghost"
                key={value}
                aria-pressed={mode === value}
                onClick={() => filter('mode', value)}
                className="text-muted aria-pressed:bg-soft aria-pressed:text-accent"
              >
                {choices[i + 1]}
              </Button>
            ))}
          </div>
        )}
        {hasLevel && (
          <AriaSelect
            label="Level"
            value={level}
            options={levels.map((value) => ({ value, label: value.toUpperCase() }))}
            onChange={(value) => filter('level', value)}
          />
        )}
        {timed && (
          <>
            <AriaSelect
              label="Topic"
              value={topic}
              options={[
                { value: '', label: 'All topics' },
                ...[...new Set(items.map((item) => item.category).concat(topic ? [topic] : []))].map(
                  (value) => ({ value, label: value }),
                ),
              ]}
              onChange={(value) => filter('topic', value)}
            />
            {(!mode || short || items.some((i) => i.minutes && i.minutes <= 3)) && (
              <Button type="button" size="sm" variant="ghost"
                className=" aria-pressed:bg-soft"
                aria-pressed={short}
                onClick={() => filter('short', short ? '' : '1')}
              >
                ≤ 3 min
              </Button>
            )}
          </>
        )}
      </div>
      {tab === 'listen' && !mode && !topic && !q && !short && (
        <Link
          state={state}
          to={listenUrl(episode.id)}
          className="flex items-center gap-5 rounded-panel bg-highlight p-6 md:gap-10 md:p-9"
        >
          <KeyRound
            className="size-14 shrink-0 -rotate-12 text-red-500 md:size-24"
            strokeWidth={3}
          />
          <div>
            <p className="font-bold text-positive">
              {time ? 'Resume listening' : 'Today\'s suggestion'} · {episode.level}
            </p>
            <h2 className="my-3 text-2xl font-bold md:text-3xl">{episode.title}</h2>
            <span className="inline-block rounded-control bg-navy px-5 py-3 font-bold text-white">
              {time
                ? 'Resume at ' + Math.floor(time / 60) + ':' + String(time % 60).padStart(2, '0')
                : 'Open listening activity'}{' '}
              →
            </span>
          </div>
          <div className="ml-auto hidden w-2/5 items-center gap-1 md:flex" aria-hidden>
            {Array.from({ length: 60 }, (_, i) => (
              <span
                key={i}
                className="flex-1 rounded-full bg-accent"
                style={{
                  height: 8 + Math.abs(Math.sin(i * 4) * Math.cos(i * 0.14)) * 55,
                  opacity: 1 - i / 80,
                }}
              />
            ))}
          </div>
        </Link>
      )}
      {error && <Notice state="error">Could not save the bookmark on this device.</Notice>}
      {mode === 'phrases' ? (
        <SavedPhrases q={q} />
      ) : query.isPending ? (
        <Notice state="loading">Loading the library…</Notice>
      ) : query.isError ? (
        <Notice state="error" onRetry={() => void query.refetch()}>
          Could not load the list.
        </Notice>
      ) : !results.length ? (
        <Notice state="empty">
          {tab === 'saved' && !saved.length
            ? 'Bookmark a favorite to find it here.'
            : 'No matching materials.'}
        </Notice>
      ) : (
        <>
          <h2 className="text-xl font-bold">
            {tabs[tab]}
            {mode && choices ? ' · ' + choices[2] : ''} · {results.length} results
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((i) => {
              const Icon = icons[i.type];
              const active = saved.some((b) => b.url === i.url);
              const complete =
                i.skill && (done.has(i.skill + ':' + i.id) || done.has(i.skill + ':' + i.slug));
              const label = (
                <>
                  <span
                    className={
                      'mb-3 grid size-10 place-items-center rounded-control ' +
                      [
                        'bg-soft text-accent',
                        'bg-highlight text-positive',
                        'bg-soft text-accent',
                        'bg-soft text-accent',
                        'bg-highlight text-positive',
                      ][i.type]
                    }
                  >
                    <Icon size={22} aria-hidden />
                  </span>
                  <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                    {complete && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-positive px-2.5 py-1 text-xs font-bold text-surface">
                        <CircleCheck size={15} aria-hidden />
                        Completed
                      </span>
                    )}
                    <span className="text-accent">{i.category}</span>
                  </span>
                  <div className="my-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <strong className="min-w-0 text-lg">{i.title}</strong>
                    {!!i.minutes && <EstimatedDuration minutes={i.minutes} />}
                  </div>
                  <span className="line-clamp-2 text-muted">{i.detail}</span>
                </>
              );
              return (
                <Card
                  key={i.url}
                  padding="sm"
                  hoverable
                  data-completed={complete ? true : undefined}
                  className="relative border-2 border-l-4 border-transparent data-[completed=true]:border-positive/65 data-[completed=true]:border-l-positive"
                >
                  <Link
                    data-library-item=""
                    onClick={() => {
                      store(scrollKey, window.scrollY);
                      store('focus.' + scrollKey, i.url);
                    }}
                    data-testid="e2e-start-play-btn"
                    className="block"
                    state={state}
                    to={i.url}
                  >
                    {label}
                  </Link>
                  <Button type="button" size="sm" variant="ghost"
                    className="absolute top-3 right-3 size-11 p-0 text-muted aria-pressed:text-accent"
                    aria-label={(active ? 'Remove bookmark for ' : 'Bookmark ') + i.title}
                    aria-pressed={active}
                    onClick={() => {
                      const next = active ? saved.filter((b) => b.url !== i.url) : [i, ...saved];
                      const ok = store('bookmarks', next);
                      setError(!ok);
                      if (ok) update(next);
                    }}
                  >
                    <Bookmark fill={active ? 'currentColor' : 'none'} size={20} />
                  </Button>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function SavedPhrases({ q }: { q: string }) {
  const [params] = useSearchParams();
  const list = phrases().filter((p) =>
    [p.text, p.meaning, p.source].join(' ').toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Saved · {list.length} phrases</h2>
        {!!list.length && (
          <Link
            className="font-bold text-accent"
            state={{ librarySearch: params.toString() }}
            to="/review/phrases"
          >
            Review saved phrases →
          </Link>
        )}
      </div>
      {!list.length && (
        <Notice state="empty">
          {q ? 'No matching phrases.' : 'Save cụm từ khi nghe hoặc đọc để xem lại tại đây.'}
        </Notice>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <Card className="break-words space-y-2" key={p.text}>
            <h3 className="font-bold text-xl">{p.text}</h3>
            <p>{p.meaning}</p>
            <p className="text-muted">{p.context}</p>
            <p className="text-sm text-accent">{p.source}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
