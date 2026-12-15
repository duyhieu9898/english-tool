import { useRef, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Headphones, RotateCcw } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageContainer } from '@/components/layout/PageContainer';
import { Card } from '@/components/ui/Card';
import { useAllLessonWords, useLearningAssignment } from '@/hooks/useApi';
import type { LearningAssignment } from '@/types';
import episodes from './catalog.json';
import { AudioTypeBadge } from './AudioTypeBadge';
import { AssignedPractice } from '@/pages/learning/AssignedPractice';

const topics = [
  { id: 'fiction', label: 'Truyện hư cấu' },
  { id: 'true-stories', label: 'Chuyện có thật' },
  { id: 'everyday-curiosities', label: 'Điều lạ đời thường' },
  { id: 'psychology', label: 'Tâm lý' },
  { id: 'history', label: 'Lịch sử' },
  { id: 'technology', label: 'Công nghệ' },
  { id: 'science', label: 'Khoa học và vũ trụ' },
];

interface PodcastEntry {
  id: string;
  topic?: string;
  level: string;
  title: string;
  titleVi: string;
  audio: string;
  audioType: string;
  source?: string;
  sourceName?: string;
}

interface PodcastContent {
  cues: { start: number; end: number; en: string; vi: string }[];
  glossary: Record<string, string>;
}

const catalog: PodcastEntry[] = episodes;
const library = catalog.filter(({ topic }) => topic);
const contentLoaders = import.meta.glob<PodcastContent>('./content/*.json', { import: 'default' });
const control = 'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold dark:border-gray-600 dark:bg-gray-900';

function timestamp(seconds: number) {
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function PodcastPlayer({
  episode,
  content,
  captionsAvailable = true,
  children,
}: {
  episode: PodcastEntry;
  content: PodcastContent;
  captionsAvailable?: boolean;
  children?: ReactNode;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [cueIndex, setCueIndex] = useState(0);
  const [rate, setRate] = useState(0.85);
  const [showEnglish, setShowEnglish] = useState(true);
  const [showVietnamese, setShowVietnamese] = useState(true);
  const [lookedUp, setLookedUp] = useState('');
  const [audioError, setAudioError] = useState('');
  const { data: words = [], isFetching } = useAllLessonWords();
  const { cues, glossary } = content;
  const cue = cues[cueIndex];
  const definition = Object.entries(glossary).find(([term]) => term === lookedUp)?.[1]
    ?? words.find((word) => word.term.toLowerCase() === lookedUp && word.meaning)?.meaning;

  function syncCaption() {
    const audio = audioRef.current;
    if (!audio) return;
    const index = cues.findIndex(({ start, end }) => audio.currentTime >= start && audio.currentTime < end);
    setCueIndex(index);
  }

  function playFrom(index: number) {
    const audio = audioRef.current;
    if (!audio || !cues[index]) return;
    setAudioError('');
    audio.currentTime = cues[index].start;
    setCueIndex(index);
    void audio.play().catch((error: DOMException) => {
      if (error.name !== 'AbortError') setAudioError('Chưa phát được audio. Hãy thử bấm Phát lại.');
    });
  }

  function lookUp(word: string) {
    audioRef.current?.pause();
    setLookedUp(word.toLowerCase().replaceAll('’', "'"));
  }

  return (
    <>
      <Card padding="lg" className="space-y-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">
              {episode.level}{episode.topic && ` · ${topics.find(({ id }) => id === episode.topic)?.label ?? episode.topic}`}
            </p>
            <AudioTypeBadge audioType={episode.audioType} />
          </div>
          <h2 lang="en" className="mt-1 text-2xl font-black sm:text-3xl">{episode.title}</h2>
          <p className="text-gray-600 dark:text-gray-300">{episode.titleVi}</p>
          {episode.source && (captionsAvailable || episode.sourceName) && (
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
              {captionsAvailable
                ? <a className="underline" href={episode.source} target="_blank" rel="noreferrer">{episode.sourceName ? `${episode.sourceName} · Bài gốc` : 'Bài gốc'}</a>
                : episode.sourceName}
            </p>
          )}
        </div>

        {captionsAvailable && <div className="min-h-32 rounded-xl bg-lime-100 px-4 py-5 dark:bg-lime-950">
          {cue && showEnglish && (
            <p lang="en" className="text-xl font-bold leading-relaxed">
              {cue.en.split(/([A-Za-z]+(?:['’][A-Za-z]+)*)/).map((part, index) => (
                index % 2 === 1 ? (
                  <button
                    key={index}
                    type="button"
                    onClick={() => lookUp(part)}
                    aria-label={`Tra từ ${part}`}
                    className="rounded px-0.5 underline decoration-lime-600/50 underline-offset-4 hover:bg-lime-200 focus-visible:bg-lime-200 dark:hover:bg-lime-800 dark:focus-visible:bg-lime-800"
                  >
                    {part}
                  </button>
                ) : part
              ))}
            </p>
          )}
          {cue && showVietnamese && <p className="mt-1 text-base">{cue.vi}</p>}
          {!showEnglish && !showVietnamese && <p className="text-sm">Phụ đề đang tắt.</p>}
        </div>}

        <div className="space-y-3">
          <audio
            ref={audioRef}
            className="w-full"
            aria-label={`Audio ${episode.title}`}
            src={import.meta.env.BASE_URL + episode.audio}
            preload="metadata"
            controls
            onLoadedMetadata={(event) => {
              event.currentTarget.playbackRate = rate;
              syncCaption();
            }}
            onTimeUpdate={syncCaption}
            onSeeking={syncCaption}
            onSeeked={syncCaption}
            onError={() => setAudioError('Không tải được audio của bài này.')}
          />
          {audioError && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{audioError}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => playFrom(captionsAvailable && cueIndex >= 0 ? cueIndex : 0)} className={`${control} inline-flex items-center gap-1.5`}>
              <RotateCcw aria-hidden="true" size={16} /> {captionsAvailable ? 'Phát lại từ câu này' : 'Nghe lại từ đầu'}
            </button>
            <label className={`${control} flex items-center gap-2`}>
              Tốc độ
              <select
                value={rate}
                className="rounded bg-transparent font-bold"
                onChange={(event) => {
                  const nextRate = Number(event.currentTarget.value);
                  if (audioRef.current) audioRef.current.playbackRate = nextRate;
                  setRate(nextRate);
                }}
              >
                <option value={0.7}>0.7×</option>
                <option value={0.85}>0.85×</option>
                <option value={1}>1×</option>
              </select>
            </label>
            {captionsAvailable && <label className={`${control} inline-flex items-center gap-2`}>
              <input type="checkbox" checked={showEnglish} onChange={(event) => setShowEnglish(event.currentTarget.checked)} />
              Tiếng Anh
            </label>}
            {captionsAvailable && <label className={`${control} inline-flex items-center gap-2`}>
              <input type="checkbox" checked={showVietnamese} onChange={(event) => setShowVietnamese(event.currentTarget.checked)} />
              Tiếng Việt
            </label>}
          </div>
          {!captionsAvailable && <p className="text-sm text-gray-600 dark:text-gray-300">Phụ đề Anh–Việt sẽ mở sau khi bạn nộp lượt đầu.</p>}
        </div>

        {captionsAvailable && <div className="space-y-2 border-t border-gray-200 pt-4 dark:border-gray-700">
          <h3 className="font-bold">Tra từ và cụm từ</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300">Bấm vào từ trong phụ đề tiếng Anh hoặc chọn một cụm bên dưới.</p>
          <div className="flex flex-wrap gap-2">
            {Object.keys(glossary).map((term) => (
              <button key={term} lang="en" type="button" onClick={() => lookUp(term)} aria-pressed={lookedUp === term} className={`${control} aria-pressed:border-lime-700 aria-pressed:bg-lime-100 dark:aria-pressed:bg-lime-950`}>
                {term}
              </button>
            ))}
          </div>
          <div role="status" className={lookedUp ? 'rounded-lg bg-gray-100 px-3 py-2 dark:bg-gray-800' : ''}>
            {lookedUp && (
              <>
                <strong lang="en">{lookedUp}</strong>
                <span> · {definition ?? (isFetching ? 'Đang tra từ…' : 'Chưa có nghĩa cho từ này trong từ điển của app.')}</span>
              </>
            )}
          </div>
        </div>}
      </Card>

      {children}
      {captionsAvailable && <Card padding="lg" className="space-y-3">
        <h3 className="text-lg font-bold">Lời thoại</h3>
        <p className="text-sm text-gray-600 dark:text-gray-300">Chọn một dòng để nghe từ câu đó.</p>
        <ol className="space-y-1">
          {cues.map(({ start, en, vi }, index) => (
            <li key={start}>
              <button
                type="button"
                aria-current={cueIndex === index ? 'true' : undefined}
                onClick={() => playFrom(index)}
                className="flex w-full gap-3 rounded-lg px-3 py-2 text-left hover:bg-gray-100 aria-[current=true]:bg-lime-100 dark:hover:bg-gray-800 dark:aria-[current=true]:bg-lime-950"
              >
                <span className="shrink-0 font-mono text-sm">{timestamp(start)}</span>
                <span>
                  {showEnglish && <span lang="en" className="block font-semibold">{en}</span>}
                  {showVietnamese && <span className="block text-sm">{vi}</span>}
                  {!showEnglish && !showVietnamese && <span>Câu {index + 1}</span>}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </Card>}
    </>
  );
}

export function PodcastPage() {
  const [params] = useSearchParams();
  const [topic, setTopic] = useState('');
  const practice = params.get('practice') === 'today';
  const assignment = useLearningAssignment(params.get('task') ?? undefined, practice);
  const episodeId = practice ? assignment.data?.task.episodeId : params.get('episode');
  const selected = catalog.find((item) => item.id === episodeId) ?? (practice ? undefined : library[0]);
  const visible = topic ? library.filter((item) => item.topic === topic) : library;
  const { data: content, isError, refetch } = useQuery({
    queryKey: ['podcast-content', selected?.id],
    queryFn: () => {
      const load = contentLoaders[`./content/${selected.id}.json`];
      if (!load) throw new Error(`Missing podcast content for ${selected.id}`);
      return load();
    },
    enabled: Boolean(selected),
    staleTime: Infinity,
    retry: false,
  });

  return (
    <PageContainer className="space-y-5">
      <header className="space-y-2">
        <Link to={practice ? '/' : '/listening'} className="inline-flex items-center gap-2 text-sm font-semibold hover:underline">
          <ArrowLeft aria-hidden="true" size={16} /> {practice ? 'Về Dashboard' : 'Listening'}
        </Link>
        <h1 className="flex items-center gap-3 text-3xl font-black">
          <Headphones aria-hidden="true" className="shrink-0" /> {practice ? 'Hôm nay' : 'Nghe theo chủ đề'}
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          {practice ? 'Làm quen và nghe thông tin về nơi ở.' : 'Bài nghe A1 với phụ đề Anh–Việt đồng bộ.'}
        </p>
      </header>
      <div className={`grid min-w-0 items-start gap-5 ${practice ? '' : 'md:grid-cols-[15rem_minmax(0,1fr)]'}`}>
        {!practice && <Card padding="md" className="space-y-3">
          <label className="block space-y-1 font-semibold">
            <span>Chủ đề</span>
            <select value={topic} onChange={(event) => setTopic(event.currentTarget.value)} className={`${control} block w-full`}>
              <option value="">Tất cả</option>
              {topics.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
            </select>
          </label>
          <nav aria-label="Danh sách bài nghe">
            <ul className="grid grid-cols-2 gap-1 md:grid-cols-1">
              {visible.map((episode) => (
                <li key={episode.id}>
                  <Link
                    to={`?episode=${encodeURIComponent(episode.id)}`}
                    aria-current={selected?.id === episode.id ? 'page' : undefined}
                    className="block rounded-lg px-3 py-2 hover:bg-gray-100 aria-[current=page]:bg-lime-100 dark:hover:bg-gray-800 dark:aria-[current=page]:bg-lime-950"
                  >
                    <span lang="en" className="block text-sm font-bold">{episode.title}</span>
                    <span className="block text-sm text-gray-600 dark:text-gray-300">{episode.titleVi}</span>
                    <AudioTypeBadge audioType={episode.audioType} />
                  </Link>
                </li>
              ))}
            </ul>
            {visible.length === 0 && <p className="text-sm">Chưa có bài nghe cho chủ đề này.</p>}
          </nav>
        </Card>}
        <section aria-label="Bài nghe đang chọn" className="min-w-0 space-y-5">
          {practice && !selected ? (
            <Card role={assignment.isError || assignment.data ? 'alert' : 'status'} className="space-y-2">
              <p>{assignment.isError || assignment.data ? 'Không tải được nhiệm vụ học.' : 'Đang tải nhiệm vụ học…'}</p>
              {assignment.isError && <button type="button" className={control} onClick={() => void assignment.refetch()}>Thử lại</button>}
            </Card>
          ) : content && selected ? (
            practice && assignment.data
              ? <AssignedListening key={assignment.data.task.id} assignment={assignment.data} episode={selected} content={content} />
              : <PodcastPlayer key={selected.id} episode={selected} content={content} />
          ) : (
            <Card role={isError ? 'alert' : 'status'} className="space-y-2">
              <p>{isError ? 'Không tải được phụ đề của bài này.' : 'Đang tải bài nghe…'}</p>
              {isError && <button type="button" className={control} onClick={() => void refetch()}>Thử lại</button>}
            </Card>
          )}
        </section>
      </div>
    </PageContainer>
  );
}

function AssignedListening({
  assignment,
  episode,
  content,
}: {
  assignment: LearningAssignment;
  episode: PodcastEntry;
  content: PodcastContent;
}) {
  return (
    <AssignedPractice
      assignment={assignment}
      renderLesson={({ reviewing, formVersion, quiz }) => (
        <>
          {!reviewing && (
            <Card>
              <h2 className="font-black">Ôn nhanh trước khi nghe</h2>
              <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                {assignment.task.warmup.map((term) => (
                  <li key={term}><strong lang="en">{term}</strong> · {content.glossary[term]}</li>
                ))}
              </ul>
            </Card>
          )}
          <PodcastPlayer key={formVersion} episode={episode} content={content} captionsAvailable={reviewing}>
            {quiz}
          </PodcastPlayer>
        </>
      )}
    />
  );
}
