import { diffWords } from '../lib/diff';
import type { RelationType, WordEntry } from '../types';

const relationLabels: Record<RelationType, string> = {
  start: '起点',
  'add-prefix': '新增开头',
  'add-suffix': '新增结尾',
  'replace-prefix': '替换开头',
  'replace-spelling': '替换拼写',
  'replace-letter': '替换字母',
  'replace-and-add': '替换并新增',
};

interface LetterTransformationProps {
  current: WordEntry;
  previous?: WordEntry;
}

export function LetterTransformation({
  current,
  previous,
}: LetterTransformationProps) {
  const currentRowClass =
    current.word.length >= 9 ? 'letter-row letter-row--long' : 'letter-row';

  if (!previous) {
    return (
      <section className="transform-block" aria-labelledby="transform-title">
        <div className="block-heading">
          <div>
            <p className="eyebrow">变形动画</p>
            <h2 id="transform-title">从这里开始长出来</h2>
          </div>
          <span className="relation-tag">{relationLabels.start}</span>
        </div>
        <div className="transform-stage transform-stage--start">
          <div className="transform-side transform-side--placeholder">
            <span className="transform-caption">起点</span>
            <span className="start-marker">最先学会的声音</span>
          </div>
          <span className="transform-arrow" aria-hidden="true">
            →
          </span>
          <div className="transform-side">
            <span className="transform-caption">当前词</span>
            <div className={currentRowClass}>
              {Array.from(current.word).map((letter, index) => (
                <span
                  className="letter letter--start"
                  style={{ animationDelay: `${index * 45}ms` }}
                  key={`${letter}-${index}`}
                  aria-hidden="true"
                >
                  {letter}
                </span>
              ))}
            </div>
          </div>
        </div>
        <p className="transform-relation">
          <strong>{current.relation}</strong>
          <span>{current.note}</span>
        </p>
        <p className="sr-only">
          上一个词：无，当前词 {current.word}。{current.relation}。
        </p>
      </section>
    );
  }

  const diff = diffWords(previous.word, current.word);
  const rowClass =
    Math.max(previous.word.length, current.word.length) >= 9
      ? 'letter-row letter-row--long'
      : 'letter-row';

  return (
    <section className="transform-block" aria-labelledby="transform-title">
      <div className="block-heading">
        <div>
          <p className="eyebrow">变形动画</p>
          <h2 id="transform-title">只变了这些字母</h2>
        </div>
        <span className="relation-tag">
          {relationLabels[current.relationType]}
        </span>
      </div>

      <div
        className="transform-stage"
        key={`${previous.word}-${current.word}`}
      >
        <div className="transform-side">
          <span className="transform-caption">上一个词</span>
          <div className={rowClass}>
            {diff.previous.map((letter, index) => (
              <span
                className={`letter letter--kept letter--${letter.status}`}
                key={`${letter.char}-${index}`}
                aria-hidden="true"
              >
                {letter.char}
              </span>
            ))}
          </div>
        </div>

        <span className="transform-arrow" aria-hidden="true">
          →
        </span>

        <div className="transform-side">
          <span className="transform-caption">当前词</span>
          <div className={rowClass}>
            {diff.current.map((letter, index) => (
              <span
                className={`letter letter--${letter.status}`}
                style={{ animationDelay: `${index * 35}ms` }}
                key={`${letter.char}-${index}`}
                aria-hidden="true"
              >
                {letter.char}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="transform-legend" aria-hidden="true">
        <span>
          <i className="legend-dot legend-dot--kept" />
          保留
        </span>
        <span>
          <i className="legend-dot legend-dot--added" />
          新增
        </span>
        <span>
          <i className="legend-dot legend-dot--replaced" />
          替换
        </span>
      </div>

      <p className="transform-relation">
        <strong>{current.relation}</strong>
        <span>{current.note}</span>
      </p>
      <p className="sr-only">
        上一个词 {previous.word}，当前词 {current.word}。{current.relation}。
        {current.note}。
      </p>
    </section>
  );
}
