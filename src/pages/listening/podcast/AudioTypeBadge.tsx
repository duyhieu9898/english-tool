import { Badge } from '@/components/ui/Badge';

const labels = new Map<string, { text: string; color: 'teal' | 'blue' | 'yellow' }>([
  ['human-dialogue', { text: 'Recorded conversation', color: 'teal' }],
  ['human-narration', { text: 'Human narration', color: 'blue' }],
  ['synthetic', { text: 'Synthetic speech', color: 'yellow' }],
]);

export function AudioTypeBadge({ audioType }: { audioType?: string }) {
  const label = audioType ? labels.get(audioType) : undefined;
  if (!label) return null;
  return <Badge size="sm" color={label.color} shadow={false} className="normal-case tracking-normal">{label.text}</Badge>;
}
