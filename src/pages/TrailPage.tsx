import { useRef, useLayoutEffect, useState, useEffect, useMemo } from 'react';
import type { WordEntry, WordChain } from '../types';
import type { ProgressApi } from '../hooks/useProgress';
import { paths } from '../hooks/useHashRoute';
import { useReading } from '../hooks/useReading';
import {
  batchSize,
  startOf,
  shuffle,
  core,
  sound,
  example,
} from '../lib/trail';
import { MorphWord } from '../components/MorphWord';
import { FollowReadButton } from '../components/FollowReadButton';
import { Phonetic } from '../components/Phonetic';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  SpeakerIcon,
  ReplayIcon,
  CheckCircleIcon,
  MapIcon,
} from '../components/Icons';

type Phase = 'learn' | 'build' | 'recall' | 'done';
type Props = {
  stage: string;
  chain: WordChain;
  start: number;
  progress: ProgressApi;
};
const labels = ['听音串学', '重建词串', '乱序回忆'];
const names: Phase[] = ['learn', 'build', 'recall', 'done'];
export function TrailPage({ chain, start, progress, stage }: Props) {
  const { id, words } = chain;
  const [saved] = useState(() => {
    const r = progress.progress.resume;
    return r &&
      r.id === id &&
      r.stage === stage &&
      (start === -1 || r.offset === start) &&
      r.offset >= 0 &&
      r.offset % batchSize === 0 &&
      r.index >= 0 &&
      r.index < batchSize &&
      r.offset + r.index < words.length
      ? r
      : undefined;
  });
  const [offset] = useState(
    () =>
      saved?.offset ??
      (Number.isInteger(start) && start >= 0 && start < words.length
        ? start - (start % batchSize)
        : startOf(words, (w) => progress.isMastered(id, w))),
  );
  const batch = words.slice(offset, offset + batchSize);
  const [phase, setPhase] = useState<Phase>(saved?.phase ?? 'learn');
  const [index, setIndex] = useState(
    () =>
      saved?.index ??
      (start === -1
        ? Math.max(
            0,
            batch.findIndex((w) => !progress.isMastered(id, w.word)),
          )
        : 0),
  );
  const [furthest, setFurthest] = useState(index);
  const [picked, setPicked] = useState('');
  const [replay, setReplay] = useState(0);
  const [reverse, setReverse] = useState(false);
  const [answers, setAnswers] = useState<string[]>([]);
  const [miss, setMiss] = useState<string[]>([]);
  const [order, setOrder] = useState<WordEntry[]>(() =>
    saved?.phase === 'recall' ? shuffle(batch) : [],
  );
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState(false);
  const [hint, setHint] = useState(false);
  const [heard, setHeard] = useState(false);
  const [context, setContext] = useState(false);
  const [results, setResults] = useState<Record<string, string>>({});
  const [begin, setBegin] = useState(Date.now);
  const [elapsed, setElapsed] = useState(0);
  useLayoutEffect(() => {
    progress.checkpoint(
      phase === 'done' ? undefined : { id, offset, index, stage, phase },
    );
  }, [phase, index, id, stage, offset, progress.checkpoint]);
  const { playing, play, stop, error, supported } = useReading();
  const rail = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = rail.current;
    const node =
      el?.querySelector<HTMLElement>('.sounding') ??
      el?.querySelector<HTMLElement>('.here');
    if (el && node && el.scrollWidth > el.clientWidth)
      el.scrollLeft +=
        node.getBoundingClientRect().left -
        el.getBoundingClientRect().left -
        (el.clientWidth - node.offsetWidth) / 2;
  }, [index, phase, playing]);
  const current = batch[index],
    prev = words[offset + index - 1],
    next = batch[index + 1];
  const last = index === batch.length - 1;
  const lead = reverse ? [...batch].reverse() : batch;
  const target = lead[answers.length];
  const question = order[Object.keys(results).length];
  const choices = useMemo(() => {
    const list = words.slice(offset, offset + batchSize);
    return shuffle(list);
  }, [id, offset, reverse, phase]);
  const options = useMemo(() => {
    const goal = words[offset + index + 1];
    if (!goal) return [];
    const pool = words.filter(
      (w) => w.word !== current.word && w.word !== goal.word,
    );
    return shuffle([goal, ...shuffle(pool).slice(0, 2)]);
  }, [id, index, offset]);
  const correct =
    !!question && typed.trim().toLowerCase() === question.word.toLowerCase();
  const say = (w: WordEntry) => play([w.word]);
  useEffect(() => {
    if (phase !== 'learn' || !progress.autoSpeak || !supported) return;
    const timer = setTimeout(() => play([current.word]), 200);
    const clear = () => clearTimeout(timer);
    window.addEventListener('pointerdown', clear, { once: true });
    return () => {
      clear();
      window.removeEventListener('pointerdown', clear);
    };
  }, [current.word, phase, progress.autoSpeak, supported, play]);
  function resetView() {
    stop();
    setPicked('');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function visit(i: number) {
    resetView();
    setFurthest((f) => Math.max(i, f));
    setIndex(i);
  }
  function record(w: WordEntry, weak: boolean) {
    progress.markMastered(id, w.word);
    if (weak) progress.rate(w.word, false);
  }
  function build(back = false) {
    resetView();
    setAnswers([]);
    setReverse(back);
    setPhase('build');
  }
  function advance(weak = false) {
    record(current, weak);
    if (last) {
      build();
      return;
    }
    visit(index + 1);
  }
  function recall(items: WordEntry[]) {
    resetView();
    setOrder(shuffle(items));
    setTyped('');
    setContext(false);
    setHeard(false);
    setHint(false);
    setChecked(false);
    setResults({});
    setPhase('recall');
  }
  function choose(w: WordEntry) {
    setPicked(w.word);
    if (w.word !== target.word) {
      setMiss((m) => [...new Set([...m, target.word])]);
      return;
    }
    if (progress.autoSpeak) say(w);
    setAnswers([...answers, w.word]);
    setPicked('');
  }
  function finishQuestion() {
    const status = !correct ? '待巩固' : hint ? '提示后拼对' : '独立拼对';
    const updated = { ...results, [question.word]: status };
    progress.attempt(
      question.word,
      !correct ? 'miss' : hint ? 'hint' : 'independent',
      false,
    );
    setResults(updated);
    record(question, status !== '独立拼对');
    if (status === '独立拼对' && progress.due.includes(question.word))
      progress.rate(question.word, true);
    setTyped('');
    setContext(false);
    setHeard(false);
    setHint(false);
    setChecked(false);
    resetView();
    if (Object.keys(updated).length === order.length) {
      setElapsed(Math.max(1, Math.round((Date.now() - begin) / 1000)));
      setPhase('done');
    }
  }
  const weak = order.filter((w) => results[w.word] !== '独立拼对');
  const caption = example(current);
  return (
    <main className="trail">
      <header className="tbar">
        <a href={paths.home}>
          <ArrowLeftIcon size={18} />
          首页
        </a>
        <strong>
          {phase !== 'recall' && <em>{chain.anchor}</em>}{' '}
          {phase === 'recall'
            ? '独立回忆'
            : phase === 'build'
              ? '重建词串'
              : chain.title}
        </strong>
        <a href={paths.learn(id)}>
          <MapIcon size={17} />
          词表
        </a>
      </header>
      <nav className="phases" aria-label="学习步骤">
        {labels.map((l, i) => (
          <div
            key={l}
            className={
              phase === names[i]
                ? 'active'
                : names.indexOf(phase) > i
                  ? 'past'
                  : ''
            }
          >
            <b>{i + 1}</b>
            {l}
          </div>
        ))}
      </nav>
      {phase === 'learn' && (
        <>
          <section className="trailmap">
            <div className="trow">
              <b>
                第 {offset / batchSize + 1} /{' '}
                {Math.ceil(words.length / batchSize)} 段　
                <span>
                  {index + 1} / {batch.length} 词
                </span>
              </b>
              <button
                disabled={!supported}
                onClick={() =>
                  playing
                    ? stop()
                    : play(
                        batch.map((w) => w.word),
                        0.85,
                      )
                }
              >
                <SpeakerIcon size={16} />
                {playing ? '停止' : '整段连读'}
              </button>
            </div>
            <div
              ref={rail}
              className={
                'nodes ' +
                (batch.some((w) => w.word.length > 6) ? 'longnodes' : '')
              }
            >
              {batch.map((w, i) => (
                <button
                  key={w.word}
                  className={
                    (index === i ? 'here ' : i <= furthest ? 'seen ' : '') +
                    (playing === w.word ? 'sounding' : '')
                  }
                  disabled={i > furthest}
                  onClick={() => visit(i)}
                >
                  {i <= furthest ? w.word : '?'}
                </button>
              ))}
            </div>
          </section>
          <div className="workspace">
            <section className="focusbox">
              <div className="paper">
                <div className="trow">
                  <b>{prev ? '字母变形' : '起点词'}</b>
                  {prev && (
                    <button
                      onClick={() => {
                        setReplay(replay + 1);
                        if (supported) play([prev.word, current.word], 0.85);
                      }}
                    >
                      <ReplayIcon size={16} />
                      回放变形
                    </button>
                  )}
                </div>
                {prev ? (
                  <p className="oldword">
                    <button disabled={!supported} onClick={() => say(prev)}>
                      {prev.word} <SpeakerIcon size={15} />
                    </button>
                    <span>{current.relation}</span>
                  </p>
                ) : (
                  <p className="oldword">
                    先读一遍，记住 <b>{sound(current)}</b> 这个音
                  </p>
                )}
                <MorphWord
                  key={current.word + replay}
                  from={prev}
                  to={current}
                />
                <Phonetic
                  parts={current.phoneticParts}
                  phonetic={current.phonetic}
                  className="phonetic--hero"
                />
                <h1>
                  <span>{current.emoji}</span> {current.meaning}
                </h1>
                <p className="rule">
                  {sound(current) !== chain.anchor
                    ? '读音例外 · '
                    : prev?.phonetic === current.phonetic
                      ? '同音不同义 · '
                      : ''}
                  <b>{core(current)}</b> 在这里读 <b>{sound(current)}</b>
                  {prev &&
                  sound(prev) === sound(current) &&
                  prev.phonetic !== current.phonetic
                    ? '，核心音不变'
                    : ''}
                </p>
              </div>
              <div className="listen">
                {caption && (
                  <button
                    className="sentence"
                    disabled={!supported}
                    onClick={() => play([caption])}
                  >
                    {caption}
                    <SpeakerIcon size={16} />
                  </button>
                )}
                <div className="audio-actions">
                  <button
                    className="audio-button"
                    disabled={!supported}
                    onClick={() => say(current)}
                  >
                    <SpeakerIcon size={17} />
                    朗读
                  </button>
                  <button
                    className="audio-button"
                    disabled={!supported}
                    onClick={() =>
                      prev
                        ? play([prev.word, current.word], 0.8)
                        : play([current.word], 0.7)
                    }
                  >
                    {prev ? '对比朗读' : '慢速 0.7×'}
                  </button>
                  <FollowReadButton
                    key={current.word}
                    word={current.word}
                    speechSupported={supported}
                    onSpeakStandard={() => say(current)}
                  />
                </div>
              </div>
            </section>
            <aside className="predict">
              <div className="trow">
                <b>{last ? '段落回顾' : '猜下一个词'}</b>
                <span>{last ? '准备重建' : next.stage}</span>
              </div>
              {!last ? (
                <>
                  <h2>{next.meaning}</h2>
                  <p>
                    从 <b>{current.word}</b> 出发，{next.relation}。<br />
                    {options.length === 1
                      ? '先读出来，再点下面的词听发音。'
                      : '先试着读出来，再选出它的拼写。'}
                  </p>
                  <div className="pick">
                    {options.map((w) => (
                      <button
                        key={w.word}
                        disabled={!!picked}
                        className={
                          picked
                            ? w.word === next.word
                              ? 'yes'
                              : picked === w.word
                                ? 'no'
                                : ''
                            : ''
                        }
                        onClick={() => {
                          setPicked(w.word);
                          if (progress.autoSpeak || options.length === 1)
                            say(next);
                        }}
                      >
                        {w.word}
                        {picked && w.word === next.word && (
                          <CheckCircleIcon size={19} />
                        )}
                      </button>
                    ))}
                  </div>
                  <p role="status">
                    {picked
                      ? (picked === next.word
                          ? '拼写正确！'
                          : '答案是 ' + next.word + '。') +
                        ' ' +
                        next.phonetic +
                        (current.phonetic === next.phonetic
                          ? '，和上一个词同音。'
                          : '')
                      : ''}
                  </p>
                </>
              ) : (
                <>
                  <h2>试着一口气读完</h2>
                  <p>下一步会收起英文。看看你能从中文想起几个词。</p>
                  <div className="miniwords">
                    {batch.map((w) => (
                      <button
                        key={w.word}
                        onClick={() => say(w)}
                        disabled={!supported}
                      >
                        <b>{w.word}</b>
                        {w.meaning}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <button className="primary" onClick={() => advance()}>
                {last ? '重建词串' : picked ? '看下一词的变形' : '直接看变形'}
                <ArrowRightIcon size={18} />
              </button>
              <button className="laterword" onClick={() => advance(true)}>
                把 {current.word} 加入待复习并继续
              </button>
            </aside>
          </div>
        </>
      )}
      {phase === 'build' && (
        <section className="challenge">
          <div className="trow">
            <b>
              已连接 {answers.length} / {batch.length}
            </b>
            <button onClick={() => build(!reverse)}>
              <ReplayIcon size={16} />
              {reverse ? '改为正序' : '挑战倒序'}
            </button>
          </div>
          <h1>
            {!target
              ? '词串接好了！'
              : reverse
                ? '从最后一个词倒着接'
                : '把这些词重新串起来'}
          </h1>
          <p>
            {target
              ? '按高亮的中文提示，从下方选出对应单词。'
              : '接下来会打乱顺序，试试不看选项能否拼出来。'}
          </p>
          <div className="slots">
            {lead.map((w, i) => (
              <div
                key={w.word}
                className={
                  i === answers.length
                    ? 'here'
                    : i < answers.length
                      ? 'seen'
                      : ''
                }
              >
                <strong>{answers[i] || '· · ·'}</strong>
                {w.meaning}
              </div>
            ))}
          </div>
          {target ? (
            <>
              <div className="bank">
                {choices.map((w) => (
                  <button
                    key={w.word}
                    disabled={answers.includes(w.word)}
                    className={picked === w.word ? 'no' : ''}
                    onClick={() => choose(w)}
                  >
                    {w.word}
                  </button>
                ))}
              </div>
              <p role="status">
                {picked &&
                  '再想想，' +
                    picked +
                    ' 的意思是「' +
                    batch.find((w) => w.word === picked)?.meaning +
                    '」。'}
              </p>
            </>
          ) : (
            <button className="primary" onClick={() => recall(batch)}>
              开始乱序回忆 <ArrowRightIcon size={18} />
            </button>
          )}
        </section>
      )}
      {phase === 'recall' && question && (
        <section className="challenge">
          <div className="trow">
            <b>乱序拼写</b>
            <span>
              {Object.keys(results).length + 1} / {order.length}
            </span>
          </div>
          <h1>
            {question.emoji} {question.meaning}
          </h1>
          <p>试着独立拼写，使用提示会单独记录。</p>
          {context && !checked && (
            <p className="cloze">
              {example(question).replace(
                new RegExp('\\b' + question.word + '\\b', 'gi'),
                '____',
              )}
            </p>
          )}
          <form
            key={question.word}
            onSubmit={(e) => {
              e.preventDefault();
              if (checked) finishQuestion();
              else {
                setChecked(true);
                if (progress.autoSpeak) say(question);
              }
            }}
          >
            <input
              className="spell"
              aria-label="英文拼写"
              value={typed}
              readOnly={checked}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="输入英文单词"
              onChange={(e) => setTyped(e.target.value)}
            />
            {!checked ? (
              <>
                <div className="cuebuttons">
                  <button
                    className="hint"
                    type="button"
                    onClick={() => {
                      setContext(true);
                      setHint(true);
                    }}
                  >
                    看例句填空
                  </button>
                  <button
                    type="button"
                    className="hint"
                    onClick={() => {
                      setHint(true);
                      setHeard(true);
                      if (supported) say(question);
                    }}
                  >
                    {heard
                      ? question.phonetic + ' · 首字母 ' + question.word[0]
                      : '听音提示'}
                  </button>
                </div>
                <button className="primary" type="submit">
                  {typed.trim() ? '核对拼写' : '想不起来，查看答案'}
                </button>
              </>
            ) : (
              <>
                <div
                  className={'answerbox ' + (correct ? 'yes' : 'no')}
                  role="status"
                >
                  {correct ? '拼对了' : '正确答案'}{' '}
                  <strong>{question.word}</strong> {question.phonetic}
                  <p>{example(question)}</p>
                </div>
                <button className="primary" type="submit">
                  {Object.keys(results).length + 1 === order.length
                    ? '查看结果'
                    : '下一个'}
                  <ArrowRightIcon size={18} />
                </button>
              </>
            )}
          </form>
        </section>
      )}
      {phase === 'done' && (
        <section className="challenge">
          <div className="trow">
            <b>第 {offset / batchSize + 1} 段 · 本次结果</b>
            <span>用时 {elapsed} 秒</span>
          </div>
          <h1>
            独立拼对 {order.length - weak.length} / {order.length} 个词
          </h1>
          <p>
            {weak.length
              ? '提示后拼对或没想起来的词已加入待复习。'
              : '所有词都独立拼对了，隔一天再试试。'}
          </p>
          <div className="miniwords">
            {order.map((w) => (
              <button key={w.word} onClick={() => say(w)} disabled={!supported}>
                <b>{w.word}</b>
                {w.meaning}
                <span>{results[w.word]}</span>
              </button>
            ))}
          </div>
          {miss.length > 0 && <p>重建时卡住的词　{miss.join(' · ')}</p>}
          {weak.length > 0 && (
            <button
              className="primary"
              onClick={() => {
                setBegin(Date.now());
                recall(weak);
              }}
            >
              重练薄弱词
            </button>
          )}
          <a
            className="primary"
            href={
              offset + batch.length < words.length
                ? paths.trail(id, offset + batch.length)
                : paths.learn(id)
            }
          >
            {offset + batch.length < words.length
              ? '进入下一段'
              : '回到整组词表'}
            <ArrowRightIcon size={18} />
          </a>
          <div className="trow endtools">
            <button
              onClick={() => {
                setBegin(Date.now());
                build(true);
              }}
            >
              倒序重建
            </button>
            <a href={paths.home}>返回首页</a>
          </div>
        </section>
      )}
      {(!supported || error) && (
        <p role="status" className="audioerr">
          当前无法朗读，可以对照音标继续学习。
        </p>
      )}
    </main>
  );
}
