import { PRIORITY_META } from '@/constants';
import type { TaskPriority } from '@/types';

interface PriorityIconProps {
  priority: TaskPriority;
  size?: number;
}

const BARS = [
  { x: 1.5, y: 8.5, height: 4 },
  { x: 5.5, y: 5.5, height: 7 },
  { x: 9.5, y: 2.5, height: 10 },
] as const;

export const PriorityIcon = ({ priority, size = 14 }: PriorityIconProps) => {
  const { color, rank } = PRIORITY_META[priority];

  if (priority === 'critical') {
    return (
      <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden focusable="false">
        <rect x="1" y="1" width="12" height="12" rx="3.5" fill={color} />
        <path d="M7 3.8v4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="7" cy="10.2" r="0.9" fill="#fff" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden focusable="false">
      {BARS.map((bar, index) => (
        <rect
          key={bar.x}
          x={bar.x}
          y={bar.y}
          width="3"
          height={bar.height}
          rx="1"
          fill={color}
          opacity={index < rank ? 1 : 0.25}
        />
      ))}
    </svg>
  );
};
