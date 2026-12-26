import { useRef, useState, type KeyboardEvent } from 'react';
import { useMessaging } from '../context';
import { useConversationMessages } from './ConversationProvider';

export function Composer() {
  const { labels, features } = useMessaging();
  const { send, sendTyping } = useConversationMessages();
  const [value, setValue] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const noteTyping = () => {
    if (!features.typingIndicators) return;
    sendTyping(true);
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => sendTyping(false), 2500);
  };

  const submit = async () => {
    const body = value.trim();
    if (!body || sending) return;
    setSending(true);
    setError(null);
    try {
      await send(body);
      setValue('');
      sendTyping(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(false);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submit();
    }
  };

  return (
    <div className="border-t p-3" style={{ borderColor: 'var(--ncm-border)' }}>
      {error && (
        <div className="mb-2 text-xs" style={{ color: 'var(--ncm-danger)' }}>
          {error}
        </div>
      )}
      <div className="flex items-end gap-2">
        <textarea
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            noteTyping();
          }}
          onKeyDown={onKeyDown}
          placeholder={labels.composerPlaceholder}
          rows={1}
          className="max-h-32 min-h-[38px] flex-1 resize-none border bg-transparent px-3 py-2 text-sm outline-none focus:ring-1"
          style={{
            borderRadius: 'var(--ncm-radius)',
            borderColor: 'var(--ncm-border)',
          }}
        />
        <button
          type="button"
          onClick={() => void submit()}
          disabled={!value.trim() || sending}
          className="h-[38px] shrink-0 px-4 text-sm font-medium disabled:opacity-50"
          style={{
            borderRadius: 'var(--ncm-radius)',
            background: 'var(--ncm-accent)',
            color: 'var(--ncm-accent-foreground)',
          }}
        >
          {labels.send}
        </button>
      </div>
    </div>
  );
}
