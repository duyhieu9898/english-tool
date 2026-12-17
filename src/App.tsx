import { migrateLibraryUrl, skillKeys, skills } from './libraryRoutes';
import { legacyStudyUrl, paths } from './navigation';
import React, { Suspense, lazy } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  Link,
  useParams,
  useLocation,
} from 'react-router-dom';
import { LazyMotion, domMax } from 'framer-motion';
import { useSettings } from './hooks/useApi';
import { AppLayout } from './components/layout/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { LoginPage } from './pages/auth/LoginPage';
import { useAuthSession } from './services/auth';
import { Notice } from './components/ui/Notice';

// Lazy load components
const CurriculumPage = lazy(() => import('./pages/learning/CurriculumPage'));
const VocabSession = lazy(() =>
  import('./pages/vocabulary/VocabSession').then((m) => ({ default: m.VocabSession })),
);
const GrammarDetail = lazy(() =>
  import('./pages/grammar/GrammarDetail').then((m) => ({ default: m.GrammarDetail })),
);
const ReadingDetail = lazy(() =>
  import('./pages/reading/ReadingDetail').then((m) => ({ default: m.ReadingDetail })),
);
const ListeningDetail = lazy(() =>
  import('./pages/listening/ListeningDetail').then((m) => ({ default: m.ListeningDetail })),
);
const LibraryPage = lazy(() => import('./pages/library/LibraryPage'));
const SongPlayer = lazy(() => import('./pages/library/SongPlayer'));
const Reader = lazy(() => import('./pages/library/Reader'));
const PodcastPage = lazy(() =>
  import('./pages/listening/podcast/PodcastPage').then((m) => ({ default: m.PodcastPage })),
);
const AssignedReadingPage = lazy(() =>
  import('./pages/learning/AssignedReadingPage').then((m) => ({ default: m.AssignedReadingPage })),
);
const ChapterReviewPage = lazy(() => import('./pages/review/ChapterReviewPage'));
const DailyReview = lazy(() =>
  import('./pages/review/DailyReview').then((m) => ({ default: m.DailyReview })),
);
const WordReview = lazy(() => import('./pages/review/WordReview'));
const PhraseRound = lazy(() =>
  import('./pages/review/PhraseRound').then((m) => ({ default: m.PhraseRound })),
);
const ProgressPage = lazy(() =>
  import('./pages/progress/ProgressPage').then((m) => ({ default: m.ProgressPage })),
);
const SettingsPage = lazy(() =>
  import('./pages/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);
const SearchVocab = lazy(() =>
  import('./pages/search/SearchVocab').then((m) => ({ default: m.SearchVocab })),
);

// Loading component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-slate-50">
    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

function LegacyLibraryLink() {
  const { pathname, search, state } = useLocation();
  return <Navigate replace state={state} to={migrateLibraryUrl(pathname + search)} />;
}
const practicePages = {
  vocabulary: VocabSession,
  grammar: GrammarDetail,
  reading: ReadingDetail,
  listening: ListeningDetail,
};

function LegacyReadingLink() {
  const { taskId } = useParams();
  return <Navigate replace to={'/progress/trials/reading/' + encodeURIComponent(taskId!)} />;
}
function LegacyStudyLink() {
  const { chapterId, sessionKey, unitId } = useParams();
  const { search, hash, state } = useLocation();
  const target = chapterId && sessionKey && legacyStudyUrl(chapterId, sessionKey, unitId);
  if (!target) return <MissingPage />;
  return <Navigate replace state={state} to={target + search + hash} />;
}

function MissingPage() {
  const root = useLocation().pathname.split('/')[1];
  const section = root === 'study' ? 'curriculum' : root;
  const parent = new Map([
    ['library', 'Library'],
    ['review', 'Review'],
    ['curriculum', 'Curriculum'],
    ['progress', 'Progress'],
  ]).get(section);
  return (
    <section className="mx-auto max-w-xl space-y-4 px-5 py-12">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link className="font-bold text-accent" to={parent ? '/' + section : '/'}>
        Back to {parent ?? 'Today'} →
      </Link>
    </section>
  );
}
function Workspace() {
  const { data: settings } = useSettings();

  // Sync theme with settings
  React.useEffect(() => {
    if (settings?.theme) {
      document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    }
  }, [settings?.theme]);

  return <AppLayout />;
}

function RequireLogin() {
  const location = useLocation();
  const auth = useAuthSession();
  if (auth.isPending) return <PageLoader />;
  if (auth.isError)
    return (
      <main className="mx-auto max-w-md p-6">
        <Notice state="error" onRetry={() => void auth.refetch()}>
          Could not check your session.
        </Notice>
      </main>
    );
  if (!auth.data.username)
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search + location.hash }}
      />
    );
  return <Outlet />;
}

function App() {
  return (
    <LazyMotion features={domMax} strict>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<RequireLogin />}>
              <Route element={<Workspace />}>
                <Route path="/" element={<Dashboard />} />
                <Route path={paths.unit} element={<CurriculumPage />} />
                <Route path={paths.session} element={<CurriculumPage />} />
                <Route path={paths.curriculum} element={<CurriculumPage />} />
                <Route path={paths.legacyUnit} element={<LegacyStudyLink />} />
                <Route path={paths.legacySession} element={<LegacyStudyLink />} />
                <Route path="/learning/reading/:taskId" element={<LegacyReadingLink />} />
                <Route path="/progress/trials/reading/:taskId" element={<AssignedReadingPage />} />

                {skillKeys.map((skill) => (
                  <Route
                    key={skill}
                    path={'/' + skill + '/:level?/:lessonId?'}
                    element={<LegacyLibraryLink />}
                  />
                ))}
                {skillKeys.map((skill) => {
                  const Page = practicePages[skill];
                  return (
                    <Route
                      key={skill}
                      path={'/library/' + skills[skill][0] + '/:level/:lessonId'}
                      element={<Page />}
                    />
                  );
                })}
                <Route path="/library/listen/:episodeId" element={<PodcastPage />} />
                <Route path="/progress/trials/listening/:taskId" element={<PodcastPage />} />
                <Route path="/library" element={<LibraryPage />} />
                <Route path="/library/music/:id" element={<SongPlayer />} />
                <Route path="/library/read/:id" element={<Reader />} />
                <Route path={paths.review} element={<ChapterReviewPage />} />
                <Route path="/review" element={<DailyReview />} />
                <Route
                  path="/review/general"
                  element={<Navigate replace to="/review/words?mode=general" />}
                />
                <Route path="/review/words" element={<WordReview />} />
                <Route path="/review/phrases" element={<PhraseRound />} />

                <Route path="*" element={<MissingPage />} />
                <Route path="/progress/sessions/:sessionKey" element={<ProgressPage />} />
                <Route path="/progress" element={<ProgressPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/search" element={<SearchVocab />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </LazyMotion>
  );
}

export default App;
