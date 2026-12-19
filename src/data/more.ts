import { WORD_STAGES } from '../types';
import type { WordChain, WordStage } from '../types';

function describe(from: string, to: string) {
  let start = 0,
    end = 0;
  while (start < Math.min(from.length, to.length) && from[start] === to[start])
    start++;
  while (
    end < Math.min(from.length, to.length) - start &&
    from.at(-end - 1) === to.at(-end - 1)
  )
    end++;
  const old = from.slice(start, from.length - end),
    next = to.slice(start, to.length - end);
  if (!old) return (start ? '末尾' : '开头') + '加 ' + next;
  if (!next) return '去掉 ' + old;
  return '把 ' + old + ' 换成 ' + next;
}
// 每行依次为单词、学段、核心拼写、音标、释义、图标和例句。
function makeChain(id: string, sound: string, rows: string): WordChain {
  const entries = rows
    .trim()
    .split('\n')
    .map((row) => row.split(' '));
  const words = entries.map(
    ([word, stage, core, ipa, meaning, emoji, ...example], i) => {
      if (!WORD_STAGES.includes(stage as WordStage))
        throw new Error(`无效学段：${word} → ${stage}`);
      const [left, right] = word.split(core);
      const [before, after] = ipa.split(sound);
      return {
        word,
        stage: stage as WordStage,
        meaning,
        emoji,
        phonetic: '/' + ipa + '/',
        note: example.join(' '),
        relation: i ? describe(entries[i - 1][0], word) : '起点',
        relationType: i ? ('replace-spelling' as const) : ('start' as const),
        spellingParts: [left, core, right]
          .map((text, j) => ({ text, core: j === 1 }))
          .filter((p) => p.text),
        phoneticParts: [before, sound, after]
          .map((text, j) => ({ text, highlight: j === 1 }))
          .filter((p) => p.text),
      };
    },
  );
  return {
    id,
    anchor: '/' + sound + '/',
    title: '从 ' + words[0].word + ' 到 ' + words.at(-1)!.word,
    coreSpellings: [...new Set(entries.map((e) => e[2]))].join(' · '),
    words,
  };
}
export const more = [
  makeChain(
    'sea',
    'iː',
    `
sea 小学 ea siː 大海 🌊 The sea is calm.
tea 小学 ea tiː 茶 🍵 Would you like some tea?
eat 小学 ea iːt 吃 🍴 We eat together.
seat 小学 ea siːt 座位 💺 Take a seat.
meat 小学 ea miːt 肉 🥩 I rarely eat meat.
meet 小学 ee miːt 见面 🤝 Let’s meet at noon.
feet 小学 ee fiːt 脚（复数） 🦶 My feet are cold.
feel 小学 ee fiːl 感觉 💗 I feel much better.
free 初中 ee friː 自由的；免费的 🕊️ Entry is free.
tree 小学 ee triː 树 🌳 Birds sing in the tree.`,
  ),
  makeChain(
    'day',
    'eɪ',
    `
day 小学 ay deɪ 一天 ☀️ What a lovely day!
say 小学 ay seɪ 说 💬 Say it again.
stay 小学 ay steɪ 停留 🏠 Stay here with me.
play 小学 ay pleɪ 玩；演奏 🎸 I play the guitar.
way 小学 ay weɪ 道路；方式 🛤️ This way, please.
wait 小学 ai weɪt 等待 ⏳ Wait for me.
rain 小学 ai reɪn 雨 🌧️ I love the rain.
train 小学 ai treɪn 火车 🚂 We took the train.
brain 初中 ai breɪn 大脑 🧠 Sleep helps your brain.
grain 初中 ai ɡreɪn 谷粒 🌾 A grain of rice fell.`,
  ),
  makeChain(
    'moon',
    'uː',
    `
moon 小学 oo muːn 月亮 🌙 The moon is bright.
noon 小学 oo nuːn 正午 🕛 See you at noon.
soon 小学 oo suːn 很快 ⏱️ I’ll be back soon.
spoon 小学 oo spuːn 勺子 🥄 Use a spoon.
pool 小学 oo puːl 水池 🏊 The pool is open.
cool 小学 oo kuːl 凉爽的 🧊 The air feels cool.
food 小学 oo fuːd 食物 🍱 We need more food.
mood 初中 oo muːd 心情 😊 I’m in a good mood.
zoo 小学 oo zuː 动物园 🦁 We visited the zoo.
blue 小学 ue bluː 蓝色的 💙 The sky is blue.`,
  ),
  makeChain(
    'cat',
    'æ',
    `
cat 小学 a kæt 猫 🐱 The cat is asleep.
hat 小学 a hæt 帽子 🎩 I like your hat.
bat 小学 a bæt 蝙蝠 🦇 A bat flew past.
bag 小学 a bæɡ 包 🎒 My bag is heavy.
flag 小学 a flæɡ 旗帜 🚩 Raise the flag.
flat 初中 a flæt 平坦的 📏 The road is flat.
map 小学 a mæp 地图 🗺️ Look at the map.
cap 小学 a kæp 鸭舌帽 🧢 He wore a red cap.
tap 小学 a tæp 轻敲 👆 Tap the screen.
clap 小学 a klæp 拍手 👏 Clap your hands.`,
  ),
  makeChain(
    'y-ai',
    'aɪ',
    `
by 小学 y baɪ 被；由；在…旁 📍 Come and sit by me.
my 小学 y maɪ 我的 🙋 This is my book.
cry 小学 y kraɪ 哭；喊叫 😢 Don’t cry, little one.
dry 小学 y draɪ 干的；弄干 🌵 The towel is dry now.
fly 小学 y flaɪ 飞；苍蝇 🕊️ Birds fly high.
fry 小学 y fraɪ 油炸；小鱼 🍟 Let’s fry some eggs.
ply 高中 y plaɪ 从事；折叠；层 🧵 They ply their trade here.
pry 高中 y praɪ 撬开；打听 🪛 Don’t pry into my life.
shy 小学 y ʃaɪ 害羞的 🫣 She is shy with strangers.
sky 小学 y skaɪ 天空 ☁️ Look at the blue sky.
sly 初中 y slaɪ 狡猾的 🦊 The fox is very sly.
spy 初中 y spaɪ 间谍；侦察 🕵️ He works as a spy.
sty 高中 y staɪ 猪圈；麦粒肿 🐖 The pigs are in the sty.
thy 高中 y ðaɪ 你的（古语） 📜 Love thy neighbour.
try 小学 y traɪ 尝试 🎯 Try it again.
why 小学 y waɪ 为什么 ❓ Why are you late?
wry 高中 y raɪ 扭曲的；嘲讽的 😏 He gave a wry smile.
scry 大学 y skraɪ 占卜；凝视水晶球 🔮 She tried to scry the future.
spry 高中 y spraɪ 敏捷的 🏃 My grandpa is still spry.`,
  ),
];
