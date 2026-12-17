import { navigationFor } from '@/navigation';
import { Link, useLocation } from 'react-router-dom';
import { House, Map, Library, Layers, ChartNoAxesColumn } from 'lucide-react';
import { cn } from '@/utils/cn';

const items = [
  { to: '/', label: 'Today', icon: House },
  { to: '/curriculum', label: 'Curriculum', icon: Map },
  { to: '/library', label: 'Library', icon: Library },
  { to: '/review', label: 'Review', icon: Layers },
  { to: '/progress', label: 'Progress', icon: ChartNoAxesColumn },
];

export function Navigation({ mobile = false }: { mobile?: boolean }) {
  const { pathname } = useLocation();
  const { group } = navigationFor(pathname);
  const style = (active: boolean) =>
    cn(
      'flex min-h-11 items-center justify-center rounded-control font-semibold hover:bg-soft',
      mobile
        ? 'min-w-0 flex-col gap-1 py-2 text-[clamp(.6875rem,3vw,.8125rem)]'
        : 'gap-2 px-3 py-3',
      active ? 'text-accent bg-soft' : 'text-muted',
    );
  return (
    <nav
      aria-label="Main navigation"
      className={
        mobile
          ? 'fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-divider bg-surface px-1 pt-1 pb-[max(.5rem,env(safe-area-inset-bottom))] lg:hidden'
          : 'hidden lg:flex gap-1'
      }
    >
      {items.map(({ to, icon: Icon, label }) => {
        const content = (
          <>
            <Icon size={21} aria-hidden />
            <span>{label}</span>
          </>
        );
        return (
          <Link
            key={to}
            to={to}
            aria-current={group === to ? 'page' : undefined}
            className={style(group === to)}
          >
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
export function BottomNav() {
  return <Navigation mobile />;
}
