import type { ElementType } from 'react';
/** Splits a heading into words that rise out of a mask when it scrolls into view. Screen readers get the plain sentence. */
export function Words({ children, as: T = 'h2', className = 'h2', now = false }: { children: string; as?: ElementType; className?: string; now?: boolean }) {
  return <T className={className} data-words={now ? undefined : ''}><span className="sr-only">{children}</span><span aria-hidden="true">{children.split(' ').map((w, i) => <span key={i}><span className="w -my-[.16em] inline-block overflow-hidden py-[.16em] align-bottom"><span className="inline-block" style={now ? { animation: `rise 1.1s ${i * 0.07}s var(--ease-silk) backwards` } : undefined}>{w}</span></span>{' '}</span>)}</span></T>;
}
