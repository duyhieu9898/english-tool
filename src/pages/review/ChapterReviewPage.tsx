import { StudyBar } from '@/components/layout/StudyBar';
import { useLocation, useParams, useSearchParams } from 'react-router-dom';
import { useCurriculum, useGuidedWork } from '@/hooks/useCurriculum';
import { staleAssignment } from '@/navigation';
import { Notice } from '@/components/ui/Notice';
import { Card } from '@/components/ui/Card';
import { Review } from '../learning/GuidedLesson';

export default function ChapterReviewPage() {
  const { sessionKey, offset } = useParams();
  const [params] = useSearchParams();
  const day = params.get('day');
  const today = useLocation().state?.origin === 'today' || day !== null;
  const course = useCurriculum();
  const item = course.data?.reviews.find(
    (r) => r.sessionKey === sessionKey && String(r.offset) === offset,
  );
  const work = useGuidedWork(
    'A1.1.s3',
    !!item && sessionKey === 'A1.1.s3' && item.available && !item.result,
  );
  const hints = work.data?.submissions.find((s) => s.stepId === 'recall')?.values.phrases;
  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-6">
      <StudyBar
        back={today ? { url: '/', label: 'Back to Today' } : { url: '/review', label: 'Back to Review' }}
        title={item?.title ?? 'Chapter review'}
        progress={item ? 'Ngày +' + item.offset : undefined}
      />
      <h1 className="text-heading font-bold">Chapter review</h1>
      <Card padding="lg">
        {course.isError || work.isError ? (
          <Notice
            state="error"
            onRetry={() => void (course.isError ? course.refetch() : work.refetch())}
          >
            Không tải được lượt ôn.
          </Notice>
        ) : !course.data || !course.isFetchedAfterMount || work.isLoading ? (
          <Notice state="loading">Đang kiểm tra lịch ôn…</Notice>
        ) : !item ? (
          <Notice state="empty">Lượt ôn chưa được lên lịch hoặc đường dẫn không đúng.</Notice>
        ) : !item.result && staleAssignment(course.data, day, sessionKey + '.review' + offset) ? (
          <Notice state="empty">Lượt ôn này không còn trong kế hoạch hôm nay.</Notice>
        ) : (
          <Review
            key={sessionKey + '-' + offset}
            item={item}
            phrases={Array.isArray(hints) ? hints : []}
            direct
          />
        )}
      </Card>
    </div>
  );
}
