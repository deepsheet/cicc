import type { CSSProperties } from 'react';
import { diffWords } from '../lib/diff';
import { core } from '../lib/trail';
import type { WordEntry } from '../types';

// Corresponding kept letters move from their old column to their new column.
// The same width is used throughout the transition, including insertion/deletion.
export function MorphWord({ from, to }: { from?: WordEntry; to: WordEntry }) {
  const before = from?.word ?? '';
  const diff = diffWords(before, to.word);
  const common = diff.previous.flatMap((l, i) =>
    l.status === 'kept' ? [i] : [],
  );
  const width = Math.max(before.length, to.word.length);
  const base = to.word.indexOf(core(to));
  return (
    <div
      className="morph"
      aria-label={to.word}
      style={{ '--cols': width } as CSSProperties}
    >
      {diff.previous.map(
        (l, i) =>
          l.status === 'removed' && (
            <span
              aria-hidden
              key={'out' + i}
              className="leaving"
              style={{ left: i - before.length / 2 + 'em' }}
            >
              {l.char}
            </span>
          ),
      )}
      {diff.current.map((l, i) => {
        const j = common[0];
        const shift =
          l.status === 'kept'
            ? common.shift()! - i + (to.word.length - before.length) / 2
            : 0;
        const changed = from && l.status !== 'kept';
        return (
          <span
            aria-hidden
            key={i}
            className={
              (changed ? 'arrive' : 'kept') +
              (i >= base && i < base + core(to).length ? ' nucleus' : '')
            }
            style={
              {
                left: i - to.word.length / 2 + 'em',
                '--shift': shift + 'em',
              } as CSSProperties
            }
          >
            {l.status === 'kept' && before[j] !== l.char ? (
              <>
                <i className="old-case">{before[j]}</i>
                <i className="new-case">{l.char}</i>
              </>
            ) : (
              l.char
            )}
          </span>
        );
      })}
    </div>
  );
}
