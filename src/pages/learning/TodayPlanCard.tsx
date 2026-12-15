import { Link, useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useLearningPlan, useStartCurriculumUnit } from '@/hooks/useApi';
import type { CurriculumUnit } from '@/types';
import { todayListeningHref } from '../listening/podcast/todayListening';
import { AudioTypeBadge } from '../listening/podcast/AudioTypeBadge';
import podcastCatalog from '../listening/podcast/catalog.json';

function taskHref(unit: CurriculumUnit, taskId: string) {
  return unit.skill === 'reading'
    ? `/learning/reading/${taskId}`
    : todayListeningHref({ id: taskId, episodeId: unit.episodeId });
}

export function TodayPlanCard() {
  const { data, isError, refetch } = useLearningPlan();
  const start = useStartCurriculumUnit();
  const navigate = useNavigate();
  const next = data?.units.find(({ id }) => id === data.nextUnitId);

  return (
    <Card padding="lg" className="space-y-4 border border-lime-300 bg-lime-50 dark:border-lime-800 dark:bg-lime-950">
      <h2 className="flex items-center gap-2 text-xl font-black"><BookOpen aria-hidden="true" size={20} /> Hôm nay</h2>
      {!data && (
        <>
          <p>{isError ? 'Không tải được lộ trình.' : 'Đang tải lộ trình…'}</p>
          {isError && <Button size="sm" onClick={() => void refetch()}>Thử lại</Button>}
        </>
      )}
      {data && (
        <>
          <p className="text-sm font-semibold">
            A1 · Nơi ở · {data.completedThisWeek} buổi hoàn thành tuần này
          </p>
          {data.state === 'finished' && <p className="font-bold">Đã hoàn thành 2 buổi A1 thử nghiệm</p>}
          {data.state === 'done-today' && <p className="font-bold">Xong buổi hôm nay</p>}
          {data.state === 'in-progress' && !data.isStudyDay && <p>Hôm nay là ngày nghỉ theo lịch. Bạn có thể tiếp tục buổi đang dở.</p>}
          {data.state === 'rest-day' && <p>Hôm nay là ngày nghỉ theo lịch.</p>}
          <ol className="space-y-2">
            {data.units.map((unit, index) => (
              <li key={unit.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-lime-200 p-3 dark:border-lime-800">
                <div>
                  <p className="text-sm">Buổi {index + 1} · {unit.skill === 'listening' ? 'Nghe' : 'Đọc'}{unit.completedOn && ' · Đã nộp'}</p>
                  <p lang="en" className="font-bold">{unit.title}</p>
                  {unit.skill === 'listening' && (
                    <AudioTypeBadge audioType={podcastCatalog.find(({ id }) => id === unit.episodeId)?.audioType} />
                  )}
                  {unit.firstScore && <p className="text-sm">Lượt đầu · {unit.firstScore.score}/{unit.firstScore.total}</p>}
                  {unit.id === next?.id && unit.startedOn && unit.startedOn < data.localDate && (
                    <p className="text-sm">Tiếp tục buổi đã mở ngày {unit.startedOn.split('-').reverse().join('/')}</p>
                  )}
                </div>
                {unit.taskId && (
                  <Link className="font-bold underline" to={taskHref(unit, unit.taskId)}>
                    {unit.completedOn ? 'Xem kết quả' : 'Tiếp tục buổi học'}
                  </Link>
                )}
                {unit.id === next?.id && !unit.taskId && (
                  <Button
                    disabled={start.isPending}
                    onClick={() => start.mutate(unit.id, {
                      onSuccess: ({ taskId }) => navigate(taskHref(unit, taskId)),
                    })}
                  >
                    {start.isPending ? 'Đang mở…' : data.state === 'done-today' ? 'Học buổi kế tiếp' : data.state === 'rest-day' ? 'Học thêm hôm nay' : 'Bắt đầu buổi học'}
                  </Button>
                )}
              </li>
            ))}
          </ol>
          {start.isError && <p role="alert">Chưa mở được buổi học. Hãy thử lại.</p>}
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <Link to="/review" className="underline">Ôn từ đến hạn</Link>
            <Link to="/listening/podcasts" className="underline">Nghe thêm theo sở thích</Link>
            {data.legacyTaskId && (
              <Link to={todayListeningHref({ episodeId: 'voa-hello-im-anna', id: data.legacyTaskId })} className="underline">
                Xem kết quả VOA bản thử
              </Link>
            )}
          </div>
        </>
      )}
    </Card>
  );
}
