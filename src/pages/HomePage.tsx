import { useRef, useState } from 'react';
import { chains } from '../data/dictionary';
import { paths } from '../hooks/useHashRoute';
import { ResetDialog } from '../components/ResetDialog';
import { StageBadge } from '../components/StageBadge';
import { WordChainMap } from '../components/WordChainMap';
import {
  ArrowRightIcon,
  ReplayIcon,
  MapIcon,
  SpeakerIcon,
  XIcon,
  HomeIcon,
} from '../components/Icons';
import { Scene } from '../components/Scenes';
import { speakWord } from '../lib/speech';
import { startOf, batchSize } from '../lib/trail';
import { filterChainByStage } from '../lib/stageFilter';
import type { StageFilter } from '../lib/stageFilter';
import { WORD_STAGES } from '../types';
import type { WordChain } from '../types';

interface HomePageProps {
  resume: import('../types').ProgressState['resume'];
  attempts: import('../types').Attempt[];
  stageFilter: StageFilter;
  onStageFilterChange: (stage: StageFilter) => void;
  autoSpeak: boolean;
  totalMastered: number;
  due: string[];
  isMastered: (id: string, word: string) => boolean;
  getMasteredCount: (id: string) => number;
  onToggleAutoSpeak: () => void;
  onResetProgress: () => void;
}

const words = chains.flatMap((c) => c.words.map((w) => ({ ...w, id: c.id })));
const filters = ['全部', '学习中', '未开始', '已完成'];
const stageFilters: Array<{ value: StageFilter; label: string }> = [
  { value: 'all', label: '不分' },
  ...WORD_STAGES.map((stage) => ({ value: stage, label: stage })),
];
const getDeckStageCounts = (chain: WordChain) =>
  WORD_STAGES.map((stage) => ({
    stage,
    count: chain.words.filter((word) => word.stage === stage).length,
  })).filter((item) => item.count > 0);
function icon(d: string) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}
export function HomePage({
  resume,
  attempts,
  stageFilter,
  onStageFilterChange,
  autoSpeak,
  totalMastered,
  due,
  isMastered,
  getMasteredCount: count,
  onToggleAutoSpeak,
  onResetProgress,
}: HomePageProps) {
  const [reset, setReset] = useState(false);
  const [filter, setFilter] = useState(0);
  const [query, setQuery] = useState('');
  const [view, setView] = useState<WordChain | '设置' | '单词本'>('设置');
  const dialog = useRef<HTMLDialogElement>(null);
  function open(content: typeof view) {
    setView(content);
    setQuery('');
    dialog.current?.showModal();
  }
  const stageChains =
    stageFilter === 'all'
      ? chains
      : chains.filter((c) => c.words.some((w) => w.stage === stageFilter));
  const stageWordCount =
    stageFilter === 'all'
      ? words.length
      : chains.reduce(
          (sum, c) =>
            sum + c.words.filter((w) => w.stage === stageFilter).length,
          0,
        );
  const scopedWordsOf = (c: WordChain) =>
    stageFilter === 'all'
      ? c.words
      : c.words.filter((w) => w.stage === stageFilter);
  const scopedMasteredOf = (c: WordChain) =>
    stageFilter === 'all'
      ? count(c.id)
      : scopedWordsOf(c).filter((w) => isMastered(c.id, w.word)).length;
  const stageMastered =
    stageFilter === 'all'
      ? totalMastered
      : chains.reduce((sum, c) => sum + scopedMasteredOf(c), 0);
  const state = (c: WordChain) => {
    const total = scopedWordsOf(c).length;
    const done = scopedMasteredOf(c);
    return done === 0 ? 2 : done === total ? 3 : 1;
  };
  const list = stageChains.filter((c) => !filter || state(c) === filter);
  const pending =
    resume?.stage === stageFilter
      ? stageChains.find(
          (c) => c.id === resume.id && scopedWordsOf(c).length > resume.offset,
        )
      : undefined;
  const next =
    pending ??
    stageChains.find((c) => state(c) === 1) ??
    stageChains.find((c) => state(c) === 2);
  const upcoming = next ? scopedWordsOf(next) : [];
  const offset =
    pending && resume
      ? resume.offset
      : startOf(upcoming, (w) => !!next && isMastered(next.id, w));
  const batch = upcoming.slice(offset, offset + batchSize);
  const hasStageChains = stageChains.length > 0;
  const stageComplete = !next && stageFilter !== 'all' && hasStageChains;
  const percent = stageWordCount
    ? Math.round((stageMastered / stageWordCount) * 100)
    : 0;
  const activeWords = new Set(
    stageChains.flatMap((c) => scopedWordsOf(c).map((w) => w.word)),
  );
  const history = attempts.filter((a) => activeWords.has(a.word));
  const latest = new Map(history.map((a) => [a.word, a.kind]));
  const results = words.filter(
    (w) =>
      (stageFilter === 'all' || w.stage === stageFilter) &&
      (w.word + w.meaning + w.phonetic)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="dashboard">
      <header>
        <div className="wrap bar">
          <a className="logo" href={paths.home}>
            <img src="/favicon.svg" alt="" />
            词串串
          </a>
          <nav>
            <a href={paths.home}>
              <HomeIcon size={19} />
              学习首页
            </a>
            <a href={paths.review}>
              <ReplayIcon size={19} />
              单词复习{due.length > 0 && <sup>{due.length}</sup>}
            </a>
            <button onClick={() => open('单词本')}>
              {icon('M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15')}单词本
            </button>
          </nav>
          <div className="tools">
            <button
              aria-label="自动朗读"
              title={autoSpeak ? '关闭自动朗读' : '开启自动朗读'}
              aria-pressed={autoSpeak}
              onClick={onToggleAutoSpeak}
            >
              {autoSpeak ? (
                <SpeakerIcon size={21} />
              ) : (
                icon('M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5')
              )}
            </button>
            <button aria-label="学习设置" onClick={() => open('设置')}>
              {icon(
                'M10 2h4l1 3 2 1 3-.4 2 3.5-2 2v2l2 2-2 3.5-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5-2-3.5 2-2v-2l-2-2 2-3.5 3 .4 2-1zM15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1 6.8 0',
              )}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="overview">
          <section className="welcome">
            <img src="/cat.svg" alt="" />
            <div>
              <strong>
                {icon(
                  'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
                )}
                今日学习
              </strong>
              <h1>
                {next ? (
                  <>
                    听一个音，<span>串一串词</span>
                  </>
                ) : !hasStageChains ? (
                  `暂无${stageFilter}学段的词串`
                ) : stageComplete ? (
                  `${stageFilter}学段的词串已学完`
                ) : (
                  '全部词串已完成'
                )}
              </h1>
              <p>
                {next ? (
                  <>
                    {next.anchor}　第 {offset / batchSize + 1} 段 ·{' '}
                    {batch.length} 词 ·{' '}
                    {pending && resume?.phase === 'build'
                      ? '继续重建'
                      : pending && resume?.phase === 'recall'
                        ? '重试乱序回忆'
                        : '听音、变形、回忆'}
                  </>
                ) : !hasStageChains ? (
                  '换一个学段看看，或选择「不分」查看全部词串。'
                ) : stageComplete ? (
                  '切换到其他学段继续探索，或去复习巩固一下。'
                ) : (
                  '来一轮复习，看看还记得多少。'
                )}
              </p>
              {next && (!pending || resume?.phase === 'learn') && (
                <div className="sample">
                  {batch.slice(0, 3).map((w) => (
                    <button
                      key={w.word}
                      title={'听 ' + w.word}
                      onClick={() => speakWord(w.word)}
                    >
                      {w.word}
                    </button>
                  ))}
                </div>
              )}
              <a
                className="go"
                href={next ? paths.trail(next.id) : paths.review}
              >
                {next
                  ? pending || scopedMasteredOf(next)
                    ? '继续串学'
                    : '开始串学'
                  : '去复习'}{' '}
                <ArrowRightIcon />
              </a>
            </div>
          </section>
          <section className="stats">
            <h2>学习进度</h2>
            <div>
              <div
                className="ring"
                style={{
                  background:
                    'conic-gradient(#16ac7a ' + percent + '%,#eaf2ee 0)',
                }}
              >
                <b>
                  {percent}
                  <small>%</small>
                </b>
              </div>
              <div className="numbers">
                <p>
                  已学习{' '}
                  <b>
                    {stageMastered} <small>/ {stageWordCount}</small>
                  </b>
                </p>
                <p>
                  已完成词串{' '}
                  <b>
                    {stageChains.filter((c) => state(c) === 3).length}{' '}
                    <small>/ {stageChains.length}</small>
                  </b>
                </p>
              </div>
            </div>
            <a href={paths.review}>
              <ReplayIcon size={18} />
              待复习 <b>{due.length}</b> 个
              <span>
                {due.length
                  ? '去复习'
                  : totalMastered
                    ? '提前练习'
                    : '查看复习'}
                <ArrowRightIcon size={16} />
              </span>
            </a>
          </section>
        </div>
        <div className="collection">
          <h2>
            探索词串{' '}
            <small>
              {stageChains.length} 组 ·{' '}
              {stageFilter === 'all'
                ? `${words.length} 词`
                : `${stageFilter} ${stageWordCount} 词`}
            </small>
          </h2>
          <div>
            {filters.map((label, i) => (
              <button
                key={label}
                aria-pressed={filter === i}
                onClick={() => setFilter(i)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="stage-filter">
          <span className="stage-filter__label">学段筛选</span>
          <div
            className="stage-filter__options"
            role="group"
            aria-label="按学段过滤词串"
          >
            {stageFilters.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={stageFilter === option.value}
                onClick={() => onStageFilterChange(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className="decks">
          {list.map((c) => {
            const i = chains.indexOf(c);
            const scopedWords = scopedWordsOf(c);
            const scopedTotal = scopedWords.length;
            const scopedMastered = scopedMasteredOf(c);
            const previewWords = scopedWords.slice(0, 4);
            return (
              <article key={c.id} className={'deck tint' + i}>
                <div className="cover">
                  <Scene index={i} />
                  <div>词串 {String(i + 1).padStart(2, '0')}</div>
                  <strong>
                    {c.anchor}
                    <button
                      title={'朗读 ' + scopedWords[0].word}
                      aria-label={'朗读 ' + scopedWords[0].word}
                      onClick={() => speakWord(scopedWords[0].word, 1)}
                    >
                      <SpeakerIcon size={17} />
                    </button>
                  </strong>
                </div>
                <div className="details">
                  <a href={paths.learn(c.id)}>
                    <h3>{filterChainByStage(c, stageFilter).title}</h3>
                    <p>{previewWords.map((w) => w.word).join(' → ')} …</p>
                  </a>
                  <div className="deck-stages" aria-label="学段分布">
                    {getDeckStageCounts(c).map(
                      ({ stage, count: stageCount }) => (
                        <span
                          className={
                            stageFilter === stage
                              ? 'deck-stage deck-stage--match'
                              : 'deck-stage'
                          }
                          key={stage}
                        >
                          <StageBadge stage={stage} />
                          <em>{stageCount}</em>
                        </span>
                      ),
                    )}
                  </div>
                  <div className="meter">
                    <div>
                      <i
                        style={{
                          width: (scopedMastered / scopedTotal) * 100 + '%',
                        }}
                      />
                    </div>
                    {scopedMastered} / {scopedTotal}
                  </div>
                  <div className="decklinks">
                    <button
                      onClick={() =>
                        open(
                          stageFilter === 'all'
                            ? c
                            : filterChainByStage(c, stageFilter),
                        )
                      }
                    >
                      <MapIcon size={17} />
                      词图总览
                    </button>
                    <a href={paths.learn(c.id)}>自由选词</a>
                    <a href={paths.trail(c.id)}>
                      {pending?.id === c.id
                        ? '继续串学'
                        : scopedMastered === 0
                          ? '开始串学'
                          : scopedMastered === scopedTotal
                            ? '再学一遍'
                            : '继续串学'}
                      <ArrowRightIcon size={17} />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {!list.length && (
          <div className="blank">
            暂无
            {stageFilter === 'all' ? '' : `${stageFilter}学段的`}
            词串
            {filter ? `（${filters[filter]}）` : ''}。
            <button
              onClick={() => {
                setFilter(0);
                onStageFilterChange('all');
              }}
            >
              查看全部
            </button>
          </div>
        )}
      </main>
      <dialog
        ref={dialog}
        aria-label={typeof view === 'string' ? view : view.title}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <section>
          <div className="dhead">
            <h2>{typeof view === 'string' ? view : view.title}</h2>
            <button aria-label="关闭" onClick={() => dialog.current?.close()}>
              <XIcon />
            </button>
          </div>
          {view === '设置' ? (
            <>
              <div className="setting-row">
                自动朗读
                <button
                  role="switch"
                  aria-label="自动朗读"
                  aria-checked={autoSpeak}
                  className={'switch ' + (autoSpeak ? 'switch--on' : '')}
                  onClick={onToggleAutoSpeak}
                >
                  <span className="switch__thumb" />
                </button>
              </div>
              <p>学习进度与复习计划仅保存在当前浏览器中。</p>
              <button
                className="erase"
                onClick={() => {
                  dialog.current?.close();
                  setReset(true);
                }}
              >
                重置学习进度
              </button>
            </>
          ) : view === '单词本' ? (
            <>
              <input
                className="spell"
                type="search"
                aria-label="搜索单词"
                placeholder="搜索英文、释义或音标"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <div className="history">
                {[false, true].map((review) => {
                  const log = history.filter((a) => a.review === review);
                  return (
                    <div key={String(review)}>
                      <b>{review ? '复习拼写' : '串学自测'}</b>
                      <p>
                        {log.length
                          ? '独立拼对 ' +
                            log.filter((a) => a.kind === 'independent').length +
                            ' / ' +
                            log.length +
                            ' 次'
                          : '暂无拼写记录'}
                      </p>
                      <small>
                        用过提示并拼对{' '}
                        {log.filter((a) => a.kind === 'hint').length} 次
                      </small>
                    </div>
                  );
                })}
              </div>
              {results.map((w) => (
                <button
                  className="entry"
                  key={w.word}
                  onClick={() => speakWord(w.word, 1)}
                >
                  <SpeakerIcon size={16} />
                  <b>{w.word}</b>
                  <StageBadge stage={w.stage} />
                  {w.phonetic}
                  <span>{w.meaning}</span>
                  <small>
                    {due.includes(w.word)
                      ? '待复习'
                      : latest.has(w.word)
                        ? latest.get(w.word) === 'independent'
                          ? '独立拼对'
                          : latest.get(w.word) === 'hint'
                            ? '提示拼对'
                            : '待巩固'
                        : isMastered(w.id, w.word)
                          ? '已学习'
                          : '未学习'}
                  </small>
                </button>
              ))}
              {!results.length && <p>没有匹配的单词</p>}
            </>
          ) : (
            <>
              <WordChainMap chain={view} id="map" />
              <a className="go" href={paths.learn(view.id)}>
                打开整组单词表
                <ArrowRightIcon />
              </a>
            </>
          )}
        </section>
      </dialog>
      <ResetDialog
        open={reset}
        onCancel={() => setReset(false)}
        onConfirm={() => {
          onResetProgress();
          setFilter(0);
          setReset(false);
        }}
      />
    </div>
  );
}
