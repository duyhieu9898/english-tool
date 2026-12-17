import { useState } from 'react';
import { load, store } from '@/pages/library/storage';

// Keep the choice tied to its question while the server restores the lesson index.
export function useQuizDraft(id: string, index: number) {
  const key = 'quiz.choice.' + id + '.' + index;
  const [local, save] = useState<{ key: string; value: string | null } | null>(null);
  const selectedOption = local?.key === key ? local.value : load<string | null>(key, null);
  function setSelectedOption(value: string | null) {
    save({ key, value });
    store(key, value);
  }
  return { selectedOption, setSelectedOption };
}
