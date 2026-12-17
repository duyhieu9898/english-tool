import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import http from '@/services/http';
import type { Curriculum, ChapterDetail, GuidedWork, StudyValues } from '@/types/curriculum';

const planKey = ['learning', 'curriculum', 'A1'] as const;

export function useCurriculum() {
  return useQuery({
    queryKey: planKey,
    queryFn: async () => (await http.get<Curriculum>('/learning/curriculum')).data,
    staleTime: 0,
  });
}
export function useChapter(id: string) {
  return useQuery({
    queryKey: ['learning', 'chapter', id],
    queryFn: async () =>
      (await http.get<ChapterDetail>('/learning/curriculum/chapters/' + encodeURIComponent(id)))
        .data,
  });
}
export function useSessionAction() {
  const client = useQueryClient();
  return useMutation({
    networkMode: 'always',
    mutationFn: ({
      key,
      action,
      unitId,
      answer,
    }: {
      key: string;
      action: 'start' | 'complete' | 'unit';
      unitId?: string;
      answer?: string;
    }) => {
      const path = '/learning/curriculum/sessions/' + encodeURIComponent(key);
      return action === 'unit'
        ? http.put(path + '/unit', { unitId, confirmed: true, answer })
        : http.put(path, { action });
    },
    onSettled: () => client.invalidateQueries({ queryKey: planKey }),
  });
}

const workKey = (key: string) => ['learning', 'guided', '1.2', key] as const;
const workPath = (key: string) =>
  '/learning/curriculum/sessions/' + encodeURIComponent(key) + '/work';
export function useGuidedWork(key: string, enabled = true) {
  return useQuery({
    queryKey: workKey(key),
    queryFn: async () => (await http.get<GuidedWork>(workPath(key))).data,
    enabled,
    staleTime: 0,
  });
}
export function useSaveStep(key: string) {
  const client = useQueryClient();
  return useMutation({
    networkMode: 'always',
    mutationFn: (entry: {
      stepId: string;
      attemptId: string;
      values: StudyValues;
      retry: boolean;
    }) => http.put(workPath(key), entry),
    onSettled: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: workKey(key) }),
        client.invalidateQueries({ queryKey: planKey }),
      ]);
    },
  });
}
export function useSaveReview() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      sessionKey,
      offset,
      remembered,
      help,
      minutes,
    }: {
      sessionKey?: string;
      offset: number;
      remembered?: number;
      help: boolean;
      minutes?: number;
    }) =>
      http.put('/learning/curriculum/reviews/' + offset, {
        sessionKey,
        remembered,
        help,
        minutes,
        confirmed: true,
      }),
    onSettled: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: workKey('A1.1.s3') }),
        client.invalidateQueries({ queryKey: planKey }),
      ]);
    },
  });
}
