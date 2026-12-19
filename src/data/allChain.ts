import { WORD_STAGES } from '../types';
import type {
  PhoneticPart,
  RelationType,
  SpellingPart,
  WordChain,
  WordEntry,
  WordStage,
} from '../types';

const SOUND = 'ɔːl';
const ANCHOR = `/${SOUND}/`;

/**
 * -all 词族：按“字母数量与结构相近、同类词相邻、由简到繁”排列。
 * 每行依次为：单词|学段|英式音标|释义|emoji|提示
 */
const rows = `
all|小学|ɔːl|全部；所有的|🌐|起点：最基础的 /ɔːl/ 发音
ball|小学|bɔːl|球|⚽|all 开头加 b
call|小学|kɔːl|打电话；呼叫|📞|ball 的 b 换成 c
fall|小学|fɔːl|落下；跌倒；秋天|🍂|call 的 c 换成 f
hall|初中|hɔːl|大厅；礼堂|🏛️|fall 的 f 换成 h
mall|初中|mɔːl|购物中心；商场|🛍️|hall 的 h 换成 m
tall|小学|tɔːl|高的|🦒|mall 的 m 换成 t
wall|小学|wɔːl|墙|🧱|tall 的 t 换成 w
gall|大学|ɡɔːl|胆汁；怨气；厚颜无耻|🧪|wall 的 w 换成 g，词义更抽象
pall|大学|pɔːl|棺罩；遮盖物；使乏味|🪦|gall 的 g 换成 p
small|小学|smɔːl|小的|🐜|pall 的 p 换成 sm，增加字母
shall|小学|ʃæl|将要；……好吗|🙋|small 的 m 换成 h，读音例外 /ʃæl/
stall|高中|stɔːl|货摊；摊位；熄火|🎪|shall 的 h 换成 t
squall|大学|skwɔːl|飑；尖叫声|🌪️|stall 的 t 换成 qu
thrall|大学|θrɔːl|奴役；束缚|⛓️|squall 的 squ 换成 thr
recall|高中|rɪˈkɔːl|回忆起；召回|🔁|re + call，前缀派生词
befall|大学|bɪˈfɔːl|降临；发生（书面）|🌩️|be + fall，前缀派生词
appall|大学|əˈpɔːl|使惊骇；使震惊|😱|ap + pall（美式拼写；英式 appal）
install|高中|ɪnˈstɔːl|安装；设置|💻|in + stall，前缀派生词
overall|高中|ˌəʊvərˈɔːl|全面的；总体的|🧭|over + all，半合成过渡词
miscall|大学|ˌmɪsˈkɔːl|叫错；误称|❌|mis + call，前缀派生词
enthrall|大学|ɪnˈθrɔːl|迷住；使着迷|🤩|en + thrall，前缀派生词
overcall|大学|ˌəʊvəˈkɔːl|争叫（桥牌）|🃏|over + call，前缀派生词
forestall|大学|fɔːˈstɔːl|预先阻止|🛑|fore + stall，前缀派生词
reinstall|大学|ˌriːɪnˈstɔːl|重新安装|🔄|re + install，比 install 更复杂
eyeball|高中|ˈaɪbɔːl|眼球|👁️|eye + ball，合成词
pinball|高中|ˈpɪnbɔːl|弹珠机|🕹️|pin + ball，合成词
gumball|大学|ˈɡʌmbɔːl|口香糖球|🍬|gum + ball，合成词
netball|大学|ˈnetbɔːl|无板篮球|🏐|net + ball，合成词
oddball|大学|ˈɒdbɔːl|古怪的人|🤪|odd + ball，合成词
lowball|大学|ˈləʊbɔːl|故意报低价|📉|low + ball，合成词
snowball|小学|ˈsnəʊbɔːl|雪球|❄️|snow + ball，合成词
baseball|小学|ˈbeɪsbɔːl|棒球|⚾|base + ball，合成词
football|小学|ˈfʊtbɔːl|足球|🥅|foot + ball，合成词
meatball|初中|ˈmiːtbɔːl|肉丸|🍖|meat + ball，合成词
softball|高中|ˈsɒftbɔːl|垒球|🥎|soft + ball，合成词
handball|高中|ˈhændbɔːl|手球|🤾|hand + ball，合成词
fireball|高中|ˈfaɪəbɔːl|火球|🔥|fire + ball，合成词
kickball|大学|ˈkɪkbɔːl|踢球游戏|🦵|kick + ball，合成词
mothball|大学|ˈmɒθbɔːl|樟脑丸；封存|🧴|moth + ball，合成词
puffball|大学|ˈpʌfbɔːl|马勃菌；蓬松球|🍄|puff + ball，合成词
hairball|大学|ˈheəbɔːl|毛球|🐈|hair + ball，合成词
fuzzball|大学|ˈfʌzbɔːl|绒毛球|🧶|fuzz + ball，合成词
blowball|大学|ˈbləʊbɔːl|蒲公英绒球|🌼|blow + ball，合成词
fastball|大学|ˈfɑːstbɔːl|快球|💨|fast + ball，合成词
hardball|大学|ˈhɑːdbɔːl|硬式棒球；强硬手段|🥊|hard + ball，合成词
cornball|大学|ˈkɔːnbɔːl|陈腐的；感伤的|🌽|corn + ball，合成词
goofball|大学|ˈɡuːfbɔːl|傻瓜；怪人|🤡|goof + ball，合成词
spitball|大学|ˈspɪtbɔːl|湿纸团|💧|spit + ball，合成词
highball|大学|ˈhaɪbɔːl|高球酒|🥃|high + ball，合成词
dodgeball|高中|ˈdɒdʒbɔːl|躲避球|🏃|dodge + ball，合成词
paintball|大学|ˈpeɪntbɔːl|彩弹射击|🎯|paint + ball，合成词
trackball|大学|ˈtrækbɔːl|轨迹球|🖲️|track + ball，合成词
curveball|大学|ˈkɜːvbɔːl|曲线球；意外难题|🌀|curve + ball，合成词
screwball|大学|ˈskruːbɔːl|古怪的人；曲线球|🙃|screw + ball，合成词
blackball|大学|ˈblækbɔːl|投票否决|🗳️|black + ball，合成词
floorball|大学|ˈflɔːbɔːl|旱地冰球|🏑|floor + ball，合成词
broomball|大学|ˈbruːmbɔːl|冰上扫帚球|🧹|broom + ball，合成词
basketball|小学|ˈbɑːskɪtbɔːl|篮球|🏀|basket + ball，合成词
volleyball|小学|ˈvɒlibɔːl|排球|🏐|volley + ball，合成词
cannonball|高中|ˈkænənbɔːl|炮弹|💣|cannon + ball，合成词
butterball|大学|ˈbʌtəbɔːl|胖子；黄油球|🧈|butter + ball，合成词
cheeseball|大学|ˈtʃiːzbɔːl|俗气的人或物|🧀|cheese + ball，合成词
tetherball|大学|ˈteðəbɔːl|绳球|🪢|tether + ball，合成词
pickleball|大学|ˈpɪklbɔːl|匹克球|🥒|pickle + ball，合成词
paddleball|大学|ˈpædlbɔːl|板球游戏|🏓|paddle + ball，合成词
knuckleball|大学|ˈnʌklbɔːl|指节球|✊|knuckle + ball，合成词
racquetball|大学|ˈrækɪtbɔːl|短柄壁球|🎾|racquet + ball，合成词
pitfall|高中|ˈpɪtfɔːl|陷阱；隐患|🕳️|pit + fall，合成词
icefall|大学|ˈaɪsfɔːl|冰瀑；冰崩|🧊|ice + fall，合成词
outfall|大学|ˈaʊtfɔːl|排水口；河口|🚰|out + fall，合成词
rainfall|高中|ˈreɪnfɔːl|降雨（量）|🌧️|rain + fall，合成词
snowfall|高中|ˈsnəʊfɔːl|降雪（量）|🌨️|snow + fall，合成词
downfall|高中|ˈdaʊnfɔːl|垮台；衰落|🏚️|down + fall，合成词
windfall|大学|ˈwɪndfɔːl|意外之财；风吹落的果子|💰|wind + fall，合成词
footfall|大学|ˈfʊtfɔːl|脚步声|👣|foot + fall，合成词
landfall|大学|ˈlændfɔːl|登陆；着陆|🏝️|land + fall，合成词
rockfall|大学|ˈrɒkfɔːl|落石；岩崩|🪨|rock + fall，合成词
deadfall|大学|ˈdedfɔːl|倒木；陷阱|🪵|dead + fall，合成词
pratfall|大学|ˈprætfɔːl|屁股着地的摔倒；出丑|🤕|prat + fall，合成词
evenfall|大学|ˈiːvənfɔːl|傍晚（书面）|🌆|even + fall，合成词
waterfall|初中|ˈwɔːtəfɔːl|瀑布|🏞️|water + fall，合成词
nightfall|高中|ˈnaɪtfɔːl|黄昏；傍晚|🌃|night + fall，合成词
shortfall|大学|ˈʃɔːtfɔːl|缺口；差额|📊|short + fall，合成词
drywall|大学|ˈdraɪwɔːl|石膏板|🏗️|dry + wall，合成词
seawall|大学|ˈsiːwɔːl|海堤；防波堤|🌊|sea + wall，合成词
paywall|大学|ˈpeɪwɔːl|付费墙|💳|pay + wall，合成词
firewall|高中|ˈfaɪəwɔːl|防火墙|🛡️|fire + wall，合成词
sidewall|大学|ˈsaɪdwɔːl|侧壁；胎侧|🚗|side + wall，合成词
stonewall|大学|ˈstəʊnwɔːl|石墙；阻挠；拖延|🚧|stone + wall，合成词
catcall|大学|ˈkætkɔːl|嘘声；起哄|😾|cat + call，合成词
birdcall|大学|ˈbɜːdkɔːl|鸟鸣；拟鸟鸣|🐦|bird + call，合成词
robocall|大学|ˈrəʊbəʊkɔːl|自动语音电话|🤖|robo + call，合成词
nutgall|大学|ˈnʌtɡɔːl|五倍子；没食子|🌰|nut + gall，合成词
holdall|大学|ˈhəʊldɔːl|大旅行袋|🎒|hold + all，合成词
bookstall|大学|ˈbʊkstɔːl|书摊；书亭|📚|book + stall，合成词
catchall|大学|ˈkætʃɔːl|包罗万象的；杂物袋|🧺|catch + all，合成词
coverall|大学|ˈkʌvərɔːl|连体工作服|👷|cover + all，合成词
carryall|大学|ˈkæriɔːl|大提包；旅行车|🧳|carry + all，合成词
guildhall|大学|ˈɡɪldhɔːl|市政厅；会馆|🏰|guild + hall，合成词
`;

function describe(
  from: string,
  to: string,
): { text: string; type: RelationType } {
  let start = 0;
  let end = 0;
  while (start < Math.min(from.length, to.length) && from[start] === to[start])
    start += 1;
  while (
    end < Math.min(from.length, to.length) - start &&
    from.at(-end - 1) === to.at(-end - 1)
  )
    end += 1;
  const oldPart = from.slice(start, from.length - end);
  const nextPart = to.slice(start, to.length - end);

  if (!oldPart) {
    if (start === 0)
      return { text: `开头加 ${nextPart}`, type: 'add-prefix' };
    if (end === 0) return { text: `末尾加 ${nextPart}`, type: 'add-suffix' };
    return { text: `中间加 ${nextPart}`, type: 'replace-spelling' };
  }
  if (!nextPart) return { text: `去掉 ${oldPart}`, type: 'replace-spelling' };

  const text = `把 ${oldPart} 换成 ${nextPart}`;
  if (start === 0) return { text, type: 'replace-prefix' };
  if (end > 0 && oldPart.length === 1 && nextPart.length === 1)
    return { text, type: 'replace-letter' };
  return { text, type: nextPart.length > oldPart.length ? 'replace-and-add' : 'replace-spelling' };
}

function splitPhonetic(word: string, ipa: string): PhoneticPart[] {
  const sound = word === 'shall' ? 'æl' : SOUND;
  const [before, after] = ipa.split(sound);
  if (after === undefined) return [{ text: ipa, highlight: true }];
  return [before, sound, after]
    .map((text, index) => ({ text, highlight: index === 1 }))
    .filter((part) => part.text);
}

function splitSpelling(word: string): SpellingPart[] {
  const prefix = word.slice(0, -3);
  return prefix
    ? [
        { text: prefix, core: false },
        { text: 'all', core: true },
      ]
    : [{ text: 'all', core: true }];
}

const parsedRows = rows
  .trim()
  .split('\n')
  .map((line) => line.trim().split('|'));

const words: WordEntry[] = parsedRows.map(
  ([word, stage, ipa, meaning, emoji, note], index) => {
    if (!word.endsWith('all')) throw new Error(`不是 -all 单词：${word}`);
    if (!WORD_STAGES.includes(stage as WordStage))
      throw new Error(`无效学段：${word} → ${stage}`);
    const relation =
      index === 0
        ? { text: '起点', type: 'start' as RelationType }
        : describe(parsedRows[index - 1][0], word);
    return {
      word,
      stage: stage as WordStage,
      phonetic: `/${ipa}/`,
      phoneticParts: splitPhonetic(word, ipa),
      meaning,
      emoji,
      relation: relation.text,
      relationType: relation.type,
      note,
      spellingParts: splitSpelling(word),
    };
  },
);

export const allChain: WordChain = {
  id: 'chain-all',
  anchor: ANCHOR,
  title: '从 all 到 guildhall',
  coreSpellings: 'all',
  words,
};
