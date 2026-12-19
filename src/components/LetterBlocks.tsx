import { core, sound } from '../lib/trail';
import type { WordChain, WordEntry } from '../types';

interface LetterBlocksProps {
  chain: WordChain;
  current: WordEntry;
}

export function LetterBlocks({ chain, current }: LetterBlocksProps) {
  const coreText = current.spellingParts
    .filter((part) => part.core)
    .map((part) => part.text)
    .join('');

  return (
    <section className="blocks-block" aria-labelledby="blocks-title">
      <div className="block-heading">
        <div>
          <p className="eyebrow">字母积木</p>
          <h2 id="blocks-title">
            {sound(current) === chain.anchor ? '找出核心音' : '注意读音例外'}
          </h2>
        </div>
        <span className="anchor-inline">{sound(current)}</span>
      </div>

      <div
        className="spelling-blocks"
        role="img"
        aria-label={`${current.word} 的字母积木，核心拼写 ${coreText}`}
      >
        {current.spellingParts.map((part, index) => (
          <span
            className={`spelling-block ${
              part.core ? 'spelling-block--core' : 'spelling-block--shell'
            }`}
            key={`${part.text}-${index}`}
          >
            {part.text}
          </span>
        ))}
      </div>

      <div className="core-family">
        <span className="core-family__label">同色家族</span>
        <span className="core-family__items">{core(current)}</span>
        <span className="core-family__arrow" aria-hidden="true">
          →
        </span>
        <span className="core-family__sound">{sound(current)}</span>
      </div>

      <p className="blocks-caption">
        这里的 <strong>{core(current)}</strong> 读作{' '}
        <strong>{sound(current)}</strong>。
        {coreText === 'ight' ? '末尾的 t 读 /t/。' : ''}
      </p>
    </section>
  );
}
