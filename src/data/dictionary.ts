import {allChain} from './allChain';
import {more} from './more';
import type { WordChain } from '../types';

/**
 * 唯一词典文件：所有词串串都写在这里。
 * 在下面的 chains 数组里追加一个 WordChain 对象，首页的数量、词串列表、词图、
 * 学习页、完成页、复习页、进度统计就会自动读取并列出全部词串，无需改任何组件。
 *
 * 字段约定：
 * - 每个单词都必须标注 stage（小学 / 初中 / 高中 / 大学 / 其他）。
 * - phoneticParts 只保存斜杠内部的音标，渲染时会自动补上 / /。
 * - spellingParts 用来把拼写拆成“外壳”和“核心拼写”两块，core: true 的块参与词图分组。
 */
export const chains: WordChain[] = [
  {
    id: 'chain-i-ai',
    anchor: '/aɪ/',
    title: '从 I 到 bright',
    coreSpellings: 'i · igh · ight',
    words: [
      {
        word: 'I',
        stage: '小学',
        phonetic: '/aɪ/',
        phoneticParts: [{ text: 'aɪ', highlight: true }],
        meaning: '我',
        emoji: '🙋',
        relation: '起点',
        relationType: 'start',
        note: '最基础的 /aɪ/ 发音',
        spellingParts: [{ text: 'I', core: true }],
      },
      {
        word: 'hi',
        stage: '小学',
        phonetic: '/haɪ/',
        phoneticParts: [
          { text: 'h', highlight: false },
          { text: 'aɪ', highlight: true },
        ],
        meaning: '打招呼',
        emoji: '👋',
        relation: '前面加 h',
        relationType: 'add-prefix',
        note: 'h + I，仍读 /haɪ/',
        spellingParts: [
          { text: 'h', core: false },
          { text: 'i', core: true },
        ],
      },
      {
        word: 'high',
        stage: '小学',
        phonetic: '/haɪ/',
        phoneticParts: [
          { text: 'h', highlight: false },
          { text: 'aɪ', highlight: true },
        ],
        meaning: '高的',
        emoji: '⛰️',
        relation: '后面加 gh',
        relationType: 'add-suffix',
        note: 'gh 不发音，核心仍是 /aɪ/',
        spellingParts: [
          { text: 'h', core: false },
          { text: 'igh', core: true },
        ],
      },
      {
        word: 'thigh',
        stage: '高中',
        phonetic: '/θaɪ/',
        phoneticParts: [
          { text: 'θ', highlight: false },
          { text: 'aɪ', highlight: true },
        ],
        meaning: '大腿',
        emoji: '🦵',
        relation: '前面加 t',
        relationType: 'add-prefix',
        note: 'high 前面加 t，读 /θaɪ/',
        spellingParts: [
          { text: 'th', core: false },
          { text: 'igh', core: true },
        ],
      },
      {
        word: 'sigh',
        stage: '高中',
        phonetic: '/saɪ/',
        phoneticParts: [
          { text: 's', highlight: false },
          { text: 'aɪ', highlight: true },
        ],
        meaning: '叹气',
        emoji: '😮‍💨',
        relation: '把 th 换成 s',
        relationType: 'replace-prefix',
        note: 's + igh，仍读 /saɪ/',
        spellingParts: [
          { text: 's', core: false },
          { text: 'igh', core: true },
        ],
      },
      {
        word: 'sight',
        stage: '初中',
        phonetic: '/saɪt/',
        phoneticParts: [
          { text: 's', highlight: false },
          { text: 'aɪ', highlight: true },
          { text: 't', highlight: false },
        ],
        meaning: '视力；景象',
        emoji: '👀',
        relation: '后面加 t',
        relationType: 'add-suffix',
        note: 'sigh 后面加 t，igh 变成 ight，核心仍是 /aɪ/',
        spellingParts: [
          { text: 's', core: false },
          { text: 'ight', core: true },
        ],
      },
      {
        word: 'light',
        stage: '小学',
        phonetic: '/laɪt/',
        phoneticParts: [
          { text: 'l', highlight: false },
          { text: 'aɪ', highlight: true },
          { text: 't', highlight: false },
        ],
        meaning: '光；轻的',
        emoji: '💡',
        relation: '把 s 换成 l',
        relationType: 'replace-prefix',
        note: 'l + ight，仍读 /laɪt/',
        spellingParts: [
          { text: 'l', core: false },
          { text: 'ight', core: true },
        ],
      },
      {
        word: 'night',
        stage: '小学',
        phonetic: '/naɪt/',
        phoneticParts: [
          { text: 'n', highlight: false },
          { text: 'aɪ', highlight: true },
          { text: 't', highlight: false },
        ],
        meaning: '夜晚',
        emoji: '🌃',
        relation: '把 l 换成 n',
        relationType: 'replace-prefix',
        note: 'n + ight，仍读 /naɪt/',
        spellingParts: [
          { text: 'n', core: false },
          { text: 'ight', core: true },
        ],
      },
      {
        word: 'right',
        stage: '小学',
        phonetic: '/raɪt/',
        phoneticParts: [
          { text: 'r', highlight: false },
          { text: 'aɪ', highlight: true },
          { text: 't', highlight: false },
        ],
        meaning: '右边；正确的',
        emoji: '➡️',
        relation: '把 n 换成 r',
        relationType: 'replace-prefix',
        note: 'r + ight，仍读 /raɪt/',
        spellingParts: [
          { text: 'r', core: false },
          { text: 'ight', core: true },
        ],
      },
      {
        word: 'bright',
        stage: '小学',
        phonetic: '/braɪt/',
        phoneticParts: [
          { text: 'br', highlight: false },
          { text: 'aɪ', highlight: true },
          { text: 't', highlight: false },
        ],
        meaning: '明亮的；聪明的',
        emoji: '☀️',
        relation: '前面加 b',
        relationType: 'add-prefix',
        note: 'right 前面加 b，仍读 /braɪt/',
        spellingParts: [
          { text: 'br', core: false },
          { text: 'ight', core: true },
        ],
      },
    ],
  },
  {
    id: 'chain-o-eu',
    anchor: '/əʊ/',
    title: '从 go 到 flow',
    coreSpellings: 'o · ow',
    words: [
      {
        word: 'go',
        stage: '小学',
        phonetic: '/ɡəʊ/',
        phoneticParts: [
          { text: 'ɡ', highlight: false },
          { text: 'əʊ', highlight: true },
        ],
        meaning: '去',
        emoji: '🚶',
        relation: '起点',
        relationType: 'start',
        note: '最基础的 /əʊ/ 发音',
        spellingParts: [{ text:'g',core:false },{ text: 'o', core: true }],
      },
      {
        word: 'so',
        stage: '小学',
        phonetic: '/səʊ/',
        phoneticParts: [
          { text: 's', highlight: false },
          { text: 'əʊ', highlight: true },
        ],
        meaning: '所以；如此',
        emoji: '💡',
        relation: '把 g 换成 s',
        relationType: 'replace-prefix',
        note: 's + o，仍读 /səʊ/',
        spellingParts: [
          { text: 's', core: false },
          { text: 'o', core: true },
        ],
      },
      {
        word: 'no',
        stage: '小学',
        phonetic: '/nəʊ/',
        phoneticParts: [
          { text: 'n', highlight: false },
          { text: 'əʊ', highlight: true },
        ],
        meaning: '不',
        emoji: '🚫',
        relation: '把 s 换成 n',
        relationType: 'replace-prefix',
        note: 'n + o，仍读 /nəʊ/',
        spellingParts: [
          { text: 'n', core: false },
          { text: 'o', core: true },
        ],
      },
      {
        word: 'low',
        stage: '小学',
        phonetic: '/ləʊ/',
        phoneticParts: [
          { text: 'l', highlight: false },
          { text: 'əʊ', highlight: true },
        ],
        meaning: '低的',
        emoji: '⬇️',
        relation: '把 n 换成 l，并加 w',
        relationType: 'replace-and-add',
        note: 'ow 读 /əʊ/',
        spellingParts: [
          { text: 'l', core: false },
          { text: 'ow', core: true },
        ],
      },
      {
        word: 'slow',
        stage: '小学',
        phonetic: '/sləʊ/',
        phoneticParts: [
          { text: 'sl', highlight: false },
          { text: 'əʊ', highlight: true },
        ],
        meaning: '慢的',
        emoji: '🐢',
        relation: '在 low 前加 s',
        relationType: 'add-prefix',
        note: 'sl + ow，仍读 /sləʊ/',
        spellingParts: [
          { text: 'sl', core: false },
          { text: 'ow', core: true },
        ],
      },
      {
        word: 'snow',
        stage: '小学',
        phonetic: '/snəʊ/',
        phoneticParts: [
          { text: 'sn', highlight: false },
          { text: 'əʊ', highlight: true },
        ],
        meaning: '雪',
        emoji: '❄️',
        relation: '把 slow 的 l 换成 n',
        relationType: 'replace-letter',
        note: 'sn + ow，仍读 /snəʊ/',
        spellingParts: [
          { text: 'sn', core: false },
          { text: 'ow', core: true },
        ],
      },
      {
        word: 'grow',
        stage: '小学',
        phonetic: '/ɡrəʊ/',
        phoneticParts: [
          { text: 'ɡr', highlight: false },
          { text: 'əʊ', highlight: true },
        ],
        meaning: '生长',
        emoji: '🌱',
        relation: '把 snow 的 sn 换成 gr',
        relationType: 'replace-prefix',
        note: 'gr + ow，仍读 /ɡrəʊ/',
        spellingParts: [
          { text: 'gr', core: false },
          { text: 'ow', core: true },
        ],
      },
      {
        word: 'show',
        stage: '小学',
        phonetic: '/ʃəʊ/',
        phoneticParts: [
          { text: 'ʃ', highlight: false },
          { text: 'əʊ', highlight: true },
        ],
        meaning: '展示',
        emoji: '🎭',
        relation: '把 grow 的 gr 换成 sh',
        relationType: 'replace-prefix',
        note: 'sh + ow，仍读 /ʃəʊ/',
        spellingParts: [
          { text: 'sh', core: false },
          { text: 'ow', core: true },
        ],
      },
      {
        word: 'blow',
        stage: '初中',
        phonetic: '/bləʊ/',
        phoneticParts: [
          { text: 'bl', highlight: false },
          { text: 'əʊ', highlight: true },
        ],
        meaning: '吹',
        emoji: '💨',
        relation: '把 show 的 sh 换成 bl',
        relationType: 'replace-prefix',
        note: 'bl + ow，仍读 /bləʊ/',
        spellingParts: [
          { text: 'bl', core: false },
          { text: 'ow', core: true },
        ],
      },
      {
        word: 'flow',
        stage: '初中',
        phonetic: '/fləʊ/',
        phoneticParts: [
          { text: 'fl', highlight: false },
          { text: 'əʊ', highlight: true },
        ],
        meaning: '流动',
        emoji: '🌊',
        relation: '把 blow 的 b 换成 f',
        relationType: 'replace-prefix',
        note: 'fl + ow，仍读 /fləʊ/',
        spellingParts: [
          { text: 'fl', core: false },
          { text: 'ow', core: true },
        ],
      },
    ],
  },
  ...more,
  allChain,
];

export const getChain = (chainId: string): WordChain | undefined =>
  chains.find((chain) => chain.id === chainId);
