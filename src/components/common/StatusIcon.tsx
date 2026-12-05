import { STATUS_META } from '@/constants';
import type { TaskStatus } from '@/types';

interface StatusIconProps {
  status: TaskStatus;
  size?: number;
}

/** Linear-style progress glyph: empty -> half -> three-quarter -> check. */
export const StatusIcon = ({ status, size = 14 }: StatusIconProps) => {
  const color = STATUS_META[status].color;

  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden focusable="false">
      <circle
        cx="7"
        cy="7"
        r="6"
        stroke={color}
        strokeWidth="1.5"
        strokeDasharray={status === 'todo' ? '2 2' : undefined}
        fill={status === 'completed' ? color : 'none'}
      />
      {status === 'in_progress' && <path d="M7 7V3.5A3.5 3.5 0 0 1 7 10.5Z" fill={color} />}
      {status === 'review' && <path d="M7 7V3.5A3.5 3.5 0 1 1 3.5 7Z" fill={color} />}
      {status === 'completed' && (
        <path
          d="M4.4 7.2 6.2 9l3.4-3.8"
          stroke="#fff"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};
