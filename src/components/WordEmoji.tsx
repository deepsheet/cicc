import type { WordEntry } from '../types';

const TONE_COUNT = 6;

interface WordEmojiProps {
  word: WordEntry;
  index: number;
  className?: string;
  animate?: boolean;
}

/**
 * 每个单词的图形贴纸：颜色与倾斜方向由词序决定，同一个词在各页面保持同一套配色。
 */
export function WordEmoji({
  word,
  index,
  className = '',
  animate = false,
}: WordEmojiProps) {
  const classes = [
    'word-emoji',
    `word-emoji--tone-${index % TONE_COUNT}`,
    animate ? 'word-emoji--pop' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} aria-hidden="true">
      <span className="word-emoji__glyph">{word.emoji}</span>
    </span>
  );
}
