import type { ReactNode } from 'react';

/** Splits a string into per-word spans for the word-mask reveal. */
export function wmWords(text: string): ReactNode[] {
  return text.split(/(\s+)/).map((part, i) =>
    /\s/.test(part) ? (
      part
    ) : (
      <span key={i} className='wm-word'>
        {part}
      </span>
    ),
  );
}
