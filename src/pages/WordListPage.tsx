import { useReading } from '../hooks/useReading';
import { batchSize } from '../lib/trail';
import { useMemo } from 'react';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  CheckIcon,
  InfoIcon,
  SpeakerIcon,
} from '../components/Icons';
import { Phonetic } from '../components/Phonetic';
import { StageBadge } from '../components/StageBadge';
import { WordEmoji } from '../components/WordEmoji';
import { paths } from '../hooks/useHashRoute';
import { groupWordsByCoreSpelling } from '../lib/chainMap';
import { isSpeechSupported } from '../lib/speech';
import type { StageFilter } from '../lib/stageFilter';
import type { WordChain } from '../types';

interface WordListPageProps {
  chain: WordChain;
  stageFilter: StageFilter;
  due: string[];
  isMastered: (chainId: string, word: string) => boolean;
}

/** 说明这一组相对上一组的拼写变化，如「igh 后面加 t」。 */
function describeGroupShift(
  previousKey: string | undefined,
  key: string,
): string {
  if (!previousKey) return '起点';
  if (key.startsWith(previousKey)) {
    return `${previousKey} 后面加 ${key.slice(previousKey.length)}`;
  }
  if (previousKey.startsWith(key)) {
    return `${previousKey} 去掉 ${previousKey.slice(key.length)}`;
  }
  return `${previousKey} → ${key}`;
}

export function WordListPage({
  chain,
  stageFilter,
  due,
  isMastered,
}: WordListPageProps) {
  const speechSupported = useMemo(() => isSpeechSupported(), []);
  const { play, playing, stop, error } = useReading();
  const groups = groupWordsByCoreSpelling(chain);
  const total = chain.words.length;
  const masteredCount = chain.words.filter((word) =>
    isMastered(chain.id, word.word),
  ).length;
  const allMastered = total > 0 && masteredCount === total;
  const percent = total ? Math.round((masteredCount / total) * 100) : 0;

  return (
    <div className="page page--wordlist">
      <header className="wl-header">
        <div className="wl-topbar">
          <a className="back-link" href={paths.home} aria-label="返回首页">
            <ArrowLeftIcon size={18} />
            <span>首页</span>
          </a>
          <span className="wl-count">
            已学 <strong>{masteredCount}</strong> / {total}
          </span>
        </div>

        {total > 0 && (
          <>
            <div className="rowplay">
              <a
                className="button button--primary"
                href={paths.trail(chain.id)}
              >
                连续串学
              </a>
              <button
                disabled={!speechSupported}
                className="button button--secondary"
                onClick={() =>
                  playing
                    ? stop()
                    : play(
                        chain.words.map((w) => w.word),
                        0.85,
                      )
                }
              >
                <SpeakerIcon size={16} />
                {playing ? '停止 · ' + playing : '整串连读'}
              </button>
            </div>
            {error && <p>朗读暂不可用，请检查浏览器语音设置。</p>}
            {total > batchSize && (
              <details className="chapters">
                <summary>
                  选择串学段落 · 共 {Math.ceil(total / batchSize)} 段
                </summary>
                {chain.words.map(
                  (w, i) =>
                    i % batchSize === 0 && (
                      <a key={w.word} href={paths.trail(chain.id, i)}>
                        第 {i / batchSize + 1} 段　{w.word} →{' '}
                        {
                          chain.words[Math.min(total - 1, i + batchSize - 1)]
                            .word
                        }
                      </a>
                    ),
                )}
              </details>
            )}
          </>
        )}
        <div className="wl-hero">
          <div className="wl-hero__title">
            <span className="wl-anchor">{chain.anchor}</span>
            <div>
              <p className="eyebrow">整组单词表</p>
              <h1>{chain.title}</h1>
            </div>
          </div>
          <p className="wl-hero__tip">
            {stageFilter !== 'all' ? (
              <>
                当前筛选：<strong>{stageFilter}</strong> 学段，只显示该学段的{' '}
                {total} 个单词。
              </>
            ) : (
              <>
                先扫一眼整组单词：<strong>已经会了的直接跳过</strong>
                ，遇到不懂的词，点进去单独学。
              </>
            )}
          </p>
          <div
            className="wl-progress"
            role="progressbar"
            aria-label={`已学 ${masteredCount} / ${total}`}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={masteredCount}
          >
            <span style={{ width: `${percent}%` }} />
          </div>
        </div>
      </header>

      <main className="wl-main">
        {total === 0 ? (
          <section className="wl-done" aria-label="当前学段没有单词">
            <InfoIcon size={22} />
            <div>
              <strong>当前学段下没有这条词串的单词</strong>
              <span>返回首页切换其他学段，或选择「不分」查看整组单词。</span>
            </div>
            <a className="button button--primary" href={paths.home}>
              返回首页
            </a>
          </section>
        ) : null}
        {allMastered ? (
          <section className="wl-done" aria-label="本组已完成">
            <CheckCircleIcon size={22} />
            <div>
              <strong>这组词已经全部学完</strong>
              <span>想巩固的话，可以再点开任意单词，或去复习页练一轮。</span>
            </div>
            <a
              className="button button--primary"
              href={paths.complete(chain.id)}
            >
              查看回顾
              <ArrowRightIcon size={17} />
            </a>
          </section>
        ) : null}

        <div className="wl-groups">
          {groups.map((group, groupIndex) => {
            const previousKey = groups[groupIndex - 1]?.key;
            return (
              <section
                className="wl-group"
                key={group.key}
                aria-label={`拼写家族 ${group.key}`}
              >
                <div className="wl-group__head">
                  <span className="wl-group__core">{group.key}</span>
                  <span className="wl-group__meta">
                    <strong>
                      {describeGroupShift(previousKey, group.key)}
                    </strong>{' '}
                    · {group.words.length} 个词
                  </span>
                </div>

                <ol className="wl-rows">
                  {group.words.map(({ word, index }) => {
                    const mastered = isMastered(chain.id, word.word);
                    const dueNow = mastered && due.includes(word.word);
                    const statusLabel = dueNow
                      ? '待复习'
                      : mastered
                        ? '已学'
                        : '未学';
                    return (
                      <li
                        className={
                          playing === word.word ? 'wl-row reading' : 'wl-row'
                        }
                        key={word.word}
                      >
                        <a
                          className="wl-row__open"
                          href={paths.word(chain.id, word.word)}
                          aria-label={`学习第 ${index + 1} 个词 ${word.word}，${word.meaning}，${statusLabel}`}
                        >
                          <span className="wl-row__order" aria-hidden="true">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <WordEmoji
                            word={word}
                            index={index}
                            className="wl-row__emoji"
                          />
                          <span className="wl-row__copy">
                            <span className="wl-row__wordline">
                              <strong
                                className={
                                  word.word.length >= 9
                                    ? 'wl-row__word wl-row__word--long'
                                    : 'wl-row__word'
                                }
                              >
                                {word.word}
                              </strong>
                              <StageBadge stage={word.stage} />
                              <Phonetic
                                parts={word.phoneticParts}
                                phonetic={word.phonetic}
                                className="phonetic--row"
                              />
                            </span>
                            <span className="wl-row__meaning">
                              {word.meaning}
                            </span>
                          </span>
                          <span
                            className={[
                              'wl-status',
                              mastered ? 'wl-status--done' : '',
                              dueNow ? 'wl-status--due' : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                          >
                            {mastered ? <CheckIcon size={12} /> : null}
                            {statusLabel}
                          </span>
                          <ArrowRightIcon size={17} className="wl-row__arrow" />
                        </a>
                        <button
                          type="button"
                          className="wl-row__speak"
                          aria-label={`朗读 ${word.word}`}
                          onClick={() => play([word.word])}
                          disabled={!speechSupported}
                        >
                          <SpeakerIcon size={17} />
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
        </div>

        <p className="wl-note">
          {total === 0 ? null : '点单词进入学习；学完会自动回到这张词表。'}
          {total > 0 && masteredCount === 0 && chain.words[0] ? (
            <>
              {' '}
              不确定从哪开始？从{' '}
              <a href={paths.word(chain.id, chain.words[0].word)}>
                第 1 个词 {chain.words[0].word}
              </a>{' '}
              开始。
            </>
          ) : null}
        </p>
      </main>
    </div>
  );
}
