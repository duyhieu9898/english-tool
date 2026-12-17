import { Link } from 'react-router-dom';
import { Notice } from '@/components/ui/Notice';
export function PracticeError({
  back,
  retry,
}: {
  back: { url: string; label: string };
  retry: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl space-y-4 p-6">
      <Link className="inline-block py-3 font-semibold text-accent" to={back.url}>
        ← {back.label}
      </Link>
      <Notice state="error" onRetry={retry}>
        Could not load this activity. It may have moved.
      </Notice>
    </div>
  );
}
