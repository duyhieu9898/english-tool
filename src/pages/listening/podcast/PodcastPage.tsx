import { AriaSelect } from '@/components/ui/AriaSelect';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { StudyBar } from '@/components/layout/StudyBar';
import {libraryBack,listenUrl} from '@/libraryRoutes';
import {saveFree,useFreePosition} from '@/hooks/freePosition';
import {load,store} from '@/pages/library/storage'
import {PhraseEditor} from '@/pages/library/PhraseEditor'
import { useRef, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RotateCcw } from 'lucide-react';
import { Link, useParams,useLocation } from 'react-router-dom';
import { PageContainer } from '@/components/layout/PageContainer';
import { Card } from '@/components/ui/Card';
import { useAllLessonWords, useLearningAssignment } from '@/hooks/useApi';
import type { LearningAssignment } from '@/types';
import { readPosition, savePosition } from './freeListening';
import episodes from './catalog.json';
import { AudioTypeBadge } from './AudioTypeBadge';
import { AssignedPractice } from '@/pages/learning/AssignedPractice';

const topics = [
  { id: 'fiction', label: 'Fiction' },
  { id: 'true-stories', label: 'True stories' },
  { id: 'everyday-curiosities', label: 'Everyday curiosities' },
  { id: 'psychology', label: 'Psychology' },
  { id: 'history', label: 'History' },
  { id: 'technology', label: 'Technology' },
  { id: 'science', label: 'Science and space' },
];

interface PodcastEntry {
  estimatedMinutes: number;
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
const control = 'inline-flex min-h-11 items-center gap-2 rounded-control bg-soft px-3 text-sm font-semibold text-accent';

function timestamp(seconds: number) {
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export function PodcastPlayer({
  episode,
  content,
  freeListening = false, resume,
  attemptId,
  captionsAvailable = true,
  children,
}: {
  episode: PodcastEntry;
  content: PodcastContent;
  freeListening?: boolean; resume?:number|null;
  attemptId?:string;
  captionsAvailable?: boolean;
  children?: ReactNode;
}) {
  const positionKey=attemptId?'guidedAudio.'+attemptId:undefined
  const [loop,setLoop]=useState<number|null>(null)
  const savedSecond = useRef(0);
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
    if(index!==cueIndex)setLookedUp('');
    setCueIndex(index);
  }

  function playFrom(index: number) {
    const audio = audioRef.current;
    if (!audio || !cues[index]) return;
    setAudioError('');
    if(loop!==null)setLoop(index)
    audio.currentTime = cues[index].start;
    if(index!==cueIndex)setLookedUp('');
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
                ? <a className="underline" href={episode.source} target="_blank" rel="noreferrer">{episode.sourceName ? `${episode.sourceName} · Bài gốc` : 'Original source'}</a>
                : episode.sourceName}
            </p>
          )}
        </div>

        {captionsAvailable && <div className="min-h-32 rounded-xl bg-highlight px-4 py-5">
          {cue && showEnglish && (
            <p lang="en" className="text-xl font-bold leading-relaxed">
              {cue.en.split(/([A-Za-z]+(?:['’][A-Za-z]+)*)/).map((part, index) => (
                index % 2 === 1 ? (
                  <button
                    key={index}
                    type="button"
                    onClick={() => lookUp(part)}
                    aria-label={`Tra từ ${part}`}
                    className="rounded px-0.5 underline decoration-accent/50 underline-offset-4 hover:bg-highlight focus-visible:bg-highlight"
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
              const saved = freeListening ? {seconds:resume??readPosition(episode.id)?.seconds??0}: positionKey?{seconds:load(positionKey,0)}:null;
              if (saved && saved.seconds < event.currentTarget.duration) {
                event.currentTarget.currentTime = saved.seconds;
              }
              syncCaption();
            }}
            onTimeUpdate={({ currentTarget }) => {
              if(freeListening&&!currentTarget.paused&&!currentTarget.seeking){
                if(loop!==null&&currentTarget.currentTime>=cues[loop].end)currentTarget.currentTime=cues[loop].start
              }
              syncCaption();
              const second = Math.floor(currentTarget.currentTime);
              if ((freeListening||positionKey) && !currentTarget.paused && savedSecond.current !== second) {
                savedSecond.current = second;
                if(freeListening){ savePosition(episode.id, currentTarget);saveFree('listen:'+episode.id,second)}
                else if(positionKey)store(positionKey,second)
              }
            }}
            onEnded={({ currentTarget }) => {
              if(loop!==null){playFrom(loop);return}
              if (freeListening){ savePosition(episode.id, currentTarget);saveFree('listen:'+episode.id,0)}
              else if(positionKey)store(positionKey,0)
            }}
            onSeeking={syncCaption}
            onSeeked={syncCaption}
            onError={() => setAudioError('Không tải được audio của bài này.')}
          />
          {freeListening&&<>
            <Button type="button" size="sm" variant="secondary" aria-pressed={loop!==null} disabled={!cue&&loop===null} onClick={()=>{if(loop!==null)setLoop(null);else {setLoop(cueIndex);playFrom(cueIndex)}}}>{loop===null?'Loop sentence':'Stop looping'}</Button>
            {cue && <PhraseEditor onOpen={()=>audioRef.current?.pause()} key={cueIndex+lookedUp} source={episode.title} context={cue.en} text={lookedUp||cue.en} meaning={lookedUp?definition??'':cue.vi}/>}
          </>}
          {audioError && <p role="alert" className="text-sm text-danger">{audioError}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={() => playFrom(captionsAvailable && cueIndex >= 0 ? cueIndex : 0)}>
              <RotateCcw aria-hidden="true" size={16} /> {captionsAvailable ? 'Play from this sentence' : 'Play from the beginning'}
            </Button>
            <div className="flex items-center gap-2 text-sm font-semibold">
              <span>Speed</span>
              <AriaSelect
                label="Playback speed"
                value={String(rate)}
                options={[0.7, 0.85, 1].map((value) => ({ value: String(value), label: value + '×' }))}
                onChange={(value) => {
                  const nextRate = Number(value);
                  if (audioRef.current) audioRef.current.playbackRate = nextRate;
                  setRate(nextRate);
                }}
              />
            </div>
            {captionsAvailable && <label className={`${control} inline-flex items-center gap-2`}>
              <input type="checkbox" checked={showEnglish} onChange={(event) => setShowEnglish(event.currentTarget.checked)} />
              English
            </label>}
            {captionsAvailable && <label className={`${control} inline-flex items-center gap-2`}>
              <input type="checkbox" checked={showVietnamese} onChange={(event) => setShowVietnamese(event.currentTarget.checked)} />
              Vietnamese
            </label>}
          </div>
          {!captionsAvailable && <p className="text-sm text-gray-600 dark:text-gray-300">Phụ đề Anh–Việt sẽ mở sau khi bạn nộp lượt đầu.</p>}
        </div>

        {captionsAvailable && <div className="space-y-2 border-t border-gray-200 pt-4 dark:border-gray-700">
          <h3 className="font-bold">Tra từ và cụm từ</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300">Bấm vào từ trong phụ đề tiếng Anh hoặc chọn một cụm bên dưới.</p>
          <div className="flex flex-wrap gap-2">
            {Object.keys(glossary).map((term) => (
              <Button key={term} lang="en" type="button" size="sm" variant="outline" onClick={() => lookUp(term)} aria-pressed={lookedUp === term} className="aria-pressed:border-accent aria-pressed:bg-soft">
                {term}
              </Button>
            ))}
          </div>
          <div role="status" className={lookedUp ? 'rounded-control bg-soft px-3 py-2' : ''}>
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
        <h3 className="text-lg font-bold">Transcript</h3>
        <p className="text-sm text-gray-600 dark:text-gray-300">Chọn một dòng để nghe từ câu đó.</p>
        <ol className="space-y-1">
          {cues.map(({ start, en, vi }, index) => (
            <li key={start}>
              <button
                type="button"
                aria-current={cueIndex === index ? 'true' : undefined}
                onClick={() => playFrom(index)}
                className="flex w-full gap-3 rounded-control px-3 py-2 text-left hover:bg-soft aria-[current=true]:bg-highlight"
              >
                <span className="shrink-0 font-mono text-sm">{timestamp(start)}</span>
                <span>
                  {showEnglish && <span lang="en" className="block font-semibold">{en}</span>}
                  {showVietnamese && <span className="block text-sm">{vi}</span>}
                  {!showEnglish && !showVietnamese && <span>Question {index + 1}</span>}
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
  const state=useLocation().state
  const {episodeId,taskId}=useParams();
  const [topic, setTopic] = useState('');
  const practice=!!taskId;
  const back=practice?{url:'/progress?trials=1',label:'Về bài học thử'}:libraryBack(state,'/library?tab=listen');
  const assignment = useLearningAssignment(taskId, practice);
  const selected = catalog.find(item=>item.id===(practice?assignment.data?.task.episodeId:episodeId));
  const resume=useFreePosition('listen:'+selected?.id,!practice&&!!selected)
  const visible = topic ? library.filter((item) => item.topic === topic) : library;
  const { data: content, isError, refetch } = useQuery({
    queryKey: ['podcast-content', selected?.id],
    queryFn: () => {
      if(!selected) throw new Error("Missing episode");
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
      <StudyBar back={back} title={selected?.title??'Bài nghe'} progress={practice?'Bài nghe thử':'Free listening'}/>
      <div className={`grid min-w-0 items-start gap-5 ${practice ? '' : 'md:grid-cols-[15rem_minmax(0,1fr)]'}`}>
        {!practice && <Card padding="md" className="space-y-3">
          <div className="space-y-2">
            <span className="block text-sm font-semibold">Topic</span>
            <AriaSelect
              label="Topic"
              className="w-full"
              value={topic}
              options={[{ value: '', label: 'All' }, ...topics.map(({ id, label }) => ({ value: id, label }))]}
              onChange={setTopic}
            />
          </div>
          <nav aria-label="Danh sách bài nghe">
            <ul className="grid grid-cols-2 gap-1 md:grid-cols-1">
              {visible.map((episode) => (
                <li key={episode.id}>
                  <Link
                    state={state} to={listenUrl(episode.id)}
                    aria-current={selected?.id === episode.id ? 'page' : undefined}
                    className="block rounded-control px-3 py-2 hover:bg-soft aria-[current=page]:bg-highlight"
                  >
                    <span lang="en" className="block text-sm font-bold">{episode.title}</span>
                    <span className="block text-sm text-gray-600 dark:text-gray-300">{episode.titleVi} · ~{episode.estimatedMinutes} phút</span>
                    <AudioTypeBadge audioType={episode.audioType} />
                  </Link>
                </li>
              ))}
            </ul>
            {visible.length === 0 && <p className="text-sm">Chưa có bài nghe cho chủ đề này.</p>}
          </nav>
        </Card>}
        <section aria-label="Bài nghe đang chọn" className="min-w-0 space-y-5 max-md:order-first">
          {!practice && !selected ? <Card role="alert">Không tìm thấy bài nghe.</Card> : practice && !selected ? (
            assignment.isError || assignment.data ? (
              <Notice state="error" onRetry={assignment.isError ? () => void assignment.refetch() : undefined}>
                Could not load the assigned activity.
              </Notice>
            ) : (
              <Notice state="loading">Loading the assigned activity…</Notice>
            )
          ) : content && selected && (practice||!resume.isPending) ? (
            practice && assignment.data
              ? <AssignedListening key={assignment.data.task.id} assignment={assignment.data} episode={selected} content={content} />
              : <PodcastPlayer freeListening resume={resume.data} key={selected.id} episode={selected} content={content} />
          ) : (
            isError ? (
              <Notice state="error" onRetry={() => void refetch()}>
                Could not load the transcript.
              </Notice>
            ) : (
              <Notice state="loading">Loading listening activity…</Notice>
            )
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
