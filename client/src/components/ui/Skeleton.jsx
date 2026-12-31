import { cn } from '../../utils/cn';

export function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn('skeleton-shimmer rounded-xl', className)}
    />
  );
}
