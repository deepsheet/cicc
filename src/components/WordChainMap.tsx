import { groupWordsByCoreSpelling } from '../lib/chainMap';
import { paths } from '../hooks/useHashRoute';
import type { WordChain } from '../types';
import { StageBadge } from './StageBadge';
import { WordEmoji } from './WordEmoji';

interface WordChainMapProps {
  chain: WordChain;
  id: string;
}

export function WordChainMap({ chain, id }: WordChainMapProps) {
  const groups = groupWordsByCoreSpelling(chain);
  const total = chain.words.length;

  return (
    <section
      className="chain-map"
      id={id}
      aria-label={`${chain.title} 词图总览，共 ${total} 个词`}
    >
      <div className="chain-map__root">
        <span className="chain-map__anchor">{chain.anchor}</span>
        <div className="chain-map__summary">
          <span className="chain-map__label">词图 · 核心发音</span>
          <strong>
            共 {total} 个词，从 01 到 {String(total).padStart(2, '0')}
          </strong>
          <span>
            {groups.length} 组相近拼写：
            {groups.map((group) => group.key).join(' / ')}
          </span>
        </div>
      </div>

      <div className="chain-map__tree">
        {groups.map((group) => (
          <div className="chain-branch" key={group.key}>
            <div className="chain-branch__node">
              <span className="chain-branch__core">{group.key}</span>
              <span className="chain-branch__meta">
                拼写家族 · {group.words.length} 个词
              </span>
            </div>

            <ol className="chain-branch__words">
              {group.words.map(({ word, index }) => (
                <li className="chain-leaf" key={word.word}>
                  <a
                    className="chain-leaf__link"
                    href={paths.word(chain.id, word.word)}
                    aria-label={`学习第 ${index + 1} 个词 ${word.word}，${word.meaning}`}
                  >
                    <span className="chain-leaf__top">
                      <span className="chain-leaf__order" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <WordEmoji
                        word={word}
                        index={index}
                        className="chain-leaf__emoji"
                      />
                    </span>
                    <span className="sr-only">第 {index + 1} 个词：</span>
                    <span className="chain-leaf__wordline">
                      <strong
                        className={`chain-leaf__word ${
                          word.word.length >= 9
                            ? 'chain-leaf__word--long'
                            : ''
                        }`.trim()}
                      >
                        {word.word}
                      </strong>
                      <StageBadge stage={word.stage} />
                    </span>
                    <span className="chain-leaf__meaning">
                      {word.meaning}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <p className="chain-map__hint">点任意单词，直接进入这个词的学习</p>
    </section>
  );
}
