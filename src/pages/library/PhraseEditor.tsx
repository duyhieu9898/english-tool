import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { savePhrase, type Phrase } from './storage';
export function PhraseEditor({
  text,
  meaning,
  context,
  source,
  onOpen,
}: Phrase & { onOpen?: () => void }) {
  const [status, setStatus] = useState('');
  return (
    <details
      onToggle={(e) => {
        if (e.currentTarget.open) onOpen?.();
      }}
      className="rounded-control bg-soft p-4"
    >
      <summary className="cursor-pointer font-bold text-accent">Save phrase to your word set</summary>
      <form
        className="mt-3 grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          setStatus(
            savePhrase({
              text: String(data.get('phrase')),
              meaning: String(data.get('meaning')),
              context,
              source,
            })
              ? 'Saved on this device.'
              : 'Chưa lưu được. Kiểm tra cụm từ và bộ nhớ trình duyệt.',
          );
        }}
      >
        <label>
          Phrases
          <Input name="phrase" required defaultValue={text} onChange={() => setStatus('')} />
        </label>
        <label>
          Nghĩa hoặc ghi chú
          <Input name="meaning" defaultValue={meaning} />
        </label>
        <Button size="sm">Save phrase</Button>
        <span role="status">{status}</span>
      </form>
    </details>
  );
}
