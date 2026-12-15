import type { LearningTask } from '@/types';

export function todayListeningHref(task: Pick<LearningTask, 'id' | 'episodeId'>) {
  const params = new URLSearchParams({ episode: task.episodeId, practice: 'today', task: task.id });
  return `/listening/podcasts?${params}`;
}
