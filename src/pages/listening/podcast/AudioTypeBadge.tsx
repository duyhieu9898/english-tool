import { Badge } from '@/components/ui/Badge';

const labels = new Map<string, { text: string; color: 'teal' | 'blue' | 'yellow' }>([
  ['human-dialogue', { text: 'Hội thoại thu âm', color: 'teal' }],
  ['human-narration', { text: 'Người thật đọc', color: 'blue' }],
  ['synthetic', { text: 'Giọng tổng hợp', color: 'yellow' }],
]);

export function AudioTypeBadge({ audioType }: { audioType?: string }) {
  const label = audioType ? labels.get(audioType) : undefined;
  if (!label) return null;
  return <Badge size="sm" color={label.color} shadow={false} className="normal-case tracking-normal">{label.text}</Badge>;
}
