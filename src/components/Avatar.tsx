import type { Participant } from '../types';

export function Avatar({ participant, size = 36 }: { participant?: Partial<Participant>; size?: number }) {
  const name = participant?.displayName ?? participant?.externalUserId ?? '?';
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  if (participant?.avatarUrl) {
    return (
      <img
        src={participant.avatarUrl}
        alt={name}
        width={size}
        height={size}
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full text-xs font-semibold"
      style={{
        width: size,
        height: size,
        background: 'var(--ncm-bg-incoming)',
        color: 'var(--ncm-muted)',
      }}
      aria-hidden
    >
      {initials}
    </div>
  );
}
