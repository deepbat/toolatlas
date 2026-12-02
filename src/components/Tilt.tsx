import type { ReactNode } from 'react';

/* The 3D tilt effect was retired with the new flat look; kept as a plain
   wrapper so existing pages keep working. */
export default function Tilt({ children, className = '' }: { children: ReactNode; className?: string; max?: number }) {
  return <div className={className}>{children}</div>;
}
