import { trialUrl } from '@/libraryRoutes';
import type { LearningTask } from '@/types';

export function todayListeningHref(task: Pick<LearningTask, 'id' | 'episodeId'>) {
  return trialUrl(task.id);
}
