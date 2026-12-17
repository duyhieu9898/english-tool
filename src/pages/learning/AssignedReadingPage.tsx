import { StudyBar } from '@/components/layout/StudyBar';
import { useParams } from 'react-router-dom';
import { PageContainer } from '@/components/layout/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useLearningAssignment } from '@/hooks/useApi';
import { AssignedPractice } from './AssignedPractice';

export function AssignedReadingPage() {
  const { taskId } = useParams();
  const { data, isError, refetch } = useLearningAssignment(taskId, Boolean(taskId));
  const task = data?.task;
  return (
    <PageContainer className="space-y-5">
      <StudyBar
        title={task?.title ?? 'Bài đọc thử'}
        back={{ url: '/progress?trials=1', label: 'Về bài học thử' }}
      />
      {isError && (
        <Card>
          <p>Không tải được bài đọc.</p>
          <Button onClick={() => void refetch()}>Try again</Button>
        </Card>
      )}
      {!task && !isError && <p>Đang tải bài đọc…</p>}
      {task && task.skill !== 'reading' && <p>Đây không phải liên kết của bài đọc.</p>}
      {data && task?.skill === 'reading' && (
        <>
          <h1 lang="en" className="text-3xl font-black">
            {task.title}
          </h1>
          <AssignedPractice
            key={task.id}
            assignment={data}
            renderLesson={({ reviewing, quiz }) => (
              <>
                <Card padding="lg" className="space-y-4">
                  <div lang="en" className="whitespace-pre-line leading-relaxed">
                    {task.passage}
                  </div>
                  {reviewing && task.translation && (
                    <details>
                      <summary className="cursor-pointer font-semibold">
                        Bản dịch tiếng Việt
                      </summary>
                      <p className="mt-2 whitespace-pre-line">{task.translation}</p>
                    </details>
                  )}
                </Card>
                {quiz}
              </>
            )}
          />
        </>
      )}
    </PageContainer>
  );
}
