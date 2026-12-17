import { chapterForSession, lessonBack, navigationFor, studyRoute } from '@/navigation';
import { syncPositions } from '@/hooks/freePosition';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowLeft, AudioLines, CircleCheck, Search, Settings } from 'lucide-react';
import { BottomNav, Navigation } from './BottomNav';

export function AppLayout() {
  const { pathname, search, state, key } = useLocation();
  const notice = typeof state?.studyNotice === 'string' ? state.studyNotice : undefined;
  const [dismissedNotice, dismissNotice] = useState<string>();
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => dismissNotice(key), 3500);
    return () => window.clearTimeout(timer);
  }, [key, notice]);
  const sessionKey = studyRoute(pathname)?.params.sessionKey;
  const back = sessionKey && lessonBack(
    new URLSearchParams(search).has('day') ? 'today' : state?.origin,
    chapterForSession(sessionKey),
  );
  useEffect(() => {
    const savePosition = () => syncPositions();
    window.addEventListener('online', savePosition);
    window.addEventListener('pagehide', savePosition);
    document.addEventListener('visibilitychange', savePosition);
    return () => {
      window.removeEventListener('online', savePosition);
      window.removeEventListener('pagehide', savePosition);
      document.removeEventListener('visibilitychange', savePosition);
    };
  }, []);
  const study = navigationFor(pathname).focus;
  useEffect(() => {
    syncPositions();
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:p-3">
        Skip to main content
      </a>
      <header
        className={`border-b border-divider bg-surface pt-[env(safe-area-inset-top)] ${study ? 'hidden lg:block' : ''}`}
      >
        <div className="mx-auto flex max-w-[86rem] items-center justify-between gap-2 px-4 py-3 md:px-8 lg:py-5">
          <Link
            to="/"
            className="flex min-h-11 items-center gap-2 text-xl font-bold tracking-tight lg:text-2xl"
          >
            <span className="grid size-10 place-items-center rounded-control bg-navy text-action lg:size-12">
              <AudioLines aria-hidden size={28} />
            </span>
            LingoMe
          </Link>
          <Navigation />
          <div className="flex items-center gap-1 text-muted">
            {!study && (
              <NavLink
                to="/search"
                aria-label="Look up a word"
                className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control hover:bg-soft aria-[current=page]:text-accent sm:px-3"
              >
                <Search size={21} />
                <span className="hidden font-semibold sm:inline">Look up a word</span>
              </NavLink>
            )}
            <NavLink
              to="/settings"
              aria-label="Settings"
              className="grid size-11 place-items-center rounded-control hover:bg-soft aria-[current=page]:text-accent"
            >
              <Settings size={22} />
            </NavLink>
          </div>
        </div>
      </header>
      {back && (
        <div className="border-b border-divider bg-surface px-4 pt-[env(safe-area-inset-top)] lg:hidden">
          <Link to={back.url} className="inline-flex min-h-11 items-center gap-2 font-semibold text-accent">
            <ArrowLeft size={18} aria-hidden />
            {back.label}
          </Link>
        </div>
      )}
      <main
        id="main"
        tabIndex={-1}
        className={`relative flex min-w-0 flex-1 flex-col focus:outline-none ${study ? 'pb-[env(safe-area-inset-bottom)] ' + (back ? '' : 'pt-[env(safe-area-inset-top)]') : 'pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-0'}`}
      >
        <div className="flex-1">
          <Outlet />
        </div>
      </main>
      {!study && <BottomNav />}
      {notice && dismissedNotice !== key && (
        <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-50 mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center gap-2 rounded-control border-2 border-divider bg-surface px-4 py-3 font-semibold text-positive shadow-lg lg:bottom-6">
          <CircleCheck size={18} aria-hidden />
          {notice}
        </div>
      )}
    </div>
  );
}
