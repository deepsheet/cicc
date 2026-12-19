# 词串串 · 用熟词带出生词

React 18、Vite 5、TypeScript，纯前端。当前词库共 8 条词串、179 个单词。词串围绕共同读音或拼写组织，拼写变化用于记忆，不代表词源或构词关系。

## 两条学习路径

- 从「开始串学」进入连续学习。每段最多 5 个词，先听当前词、观察字母变化，再根据中文和变化线索预测下一个词。薄荷色标出核心拼写。相邻词可对比朗读，整段可连读。以 all 结尾的 shall 单独标注读音例外。
- 每段结束后，用中文提示正序或倒序重建词串，再随机拼写。可选择例句填空、首字母与发音提示。拼错、看答案或依赖提示的词进入待复习，可即时重练。猜词和重建不计入独立拼写成绩。
- 从「自由选词」进入按拼写分组的词表，支持整串连读、指定段落、选词精学、跟读录音和三种单词练习。学段筛选会重算相邻关系和段落。
- 浏览器提供朗读与录音能力。录音需要麦克风授权，语音质量因系统、浏览器和已安装的声音而异。

## 进度和学习效果

进度保存在当前浏览器的 word-chain-progress-v1，保留原有数据格式。mastered 表示已学，不作为独立拼对的证据。保存最近一次串学的词串、学段、段落、步骤和词位。回到重建或乱序时会重新开始该步骤。单词本区分串学自测与复习，保留最近 1500 次拼写结果，不保存用户输入的原文。

新学词默认一天后到期，按期成功复习后依次安排 3、7、14、30、60 天的间隔。忘记后立即到期，重练成功后从一天开始。提醒显示在应用内。

如需验证教学效果，可在同等难度、相同学习时长下分别用自由选词和串学练习，轮换两组测试顺序。记录每段耗时、进入和完成的人数、首次无提示答对数与提示次数。24 小时和 7 天后用相同的随机独立测试复测，记录期间额外接触次数。按无提示答对数除以应测词数比较，另列缺测人数。当前应用没有自动组织对照实验。

运行 `node tests/trail.mjs` 检查词典拆分、音标拼接、例句覆盖、同音干扰项、学段过滤以及旧进度兼容。

## 启动命令

```bash
./start.sh        # 一键启动并在浏览器打开（已在运行则直接打开）
./deploy.sh       # 构建并部署到服务器 121.40.238.36:8082
npm install       # 安装依赖
npm run dev       # 启动开发服务器，默认 http://localhost:5173
npm run build     # TypeScript 检查并构建到 dist/
npm run preview   # 本地预览构建产物
```

本地测试没问题后执行 `./deploy.sh`，会自动完成构建、上传到服务器 `/alidata/www/cicc`、重载 Nginx 并做健康检查；线上地址：http://121.40.238.36:8082/

构建产物是纯静态文件，可部署到任意静态托管服务或本地打开预览。

## 目录结构

```text
.
├── index.html                  # 页面入口与 favicon
├── package.json
├── tsconfig.json
├── vite.config.ts
├── public/
│   └── favicon.svg
└── src/
    ├── main.tsx                # React 挂载入口
    ├── App.tsx                 # 路由与页面装配
    ├── types.ts                # 词串串、进度等类型定义
    ├── styles.css              # 样式总入口
    ├── data/
    │   ├── dictionary.ts       # 唯一词典入口：汇总全部词串串（新增词串串在这里注册）
    │   ├── more.ts             # sea / day / moon / cat 词串
    │   └── allChain.ts         # all 词串：100 个 -all 单词、学段标注、自动生成变形关系
    ├── lib/
    │   ├── diff.ts             # LCS 字母差异：保留 / 删除 / 新增 / 替换
    │   ├── speech.ts           # 语音朗读封装与音色选择
    │   ├── practice.ts         # 练习选项生成与工具
    │   ├── chainMap.ts         # 词图分组：按核心拼写归类、保持学习顺序
    │   └── storage.ts          # localStorage 读写与数据清洗
    ├── hooks/
    │   ├── useProgress.ts      # 进度状态、持久化、跨标签同步
    │   └── useHashRoute.ts     # hash 路由与路径常量
    ├── components/
    │   ├── Icons.tsx           # 内联 SVG 图标
    │   ├── WordEmoji.tsx       # 单词图形贴纸（撞色、倾斜、装饰与弹出/晃动动画）
    │   ├── Phonetic.tsx        # 音标展示（核心发音高亮）
    │   ├── StageBadge.tsx      # 学段徽章（小学 / 初中 / 高中 / 大学）
    │   ├── LetterTransformation.tsx  # 逐字母变形动画
    │   ├── LetterBlocks.tsx    # 字母积木与核心拼写家族
    │   ├── WordChainMap.tsx    # 词图总览（树状脑图：核心音 → 拼写家族 → 单词）
    │   ├── FollowReadButton.tsx      # 录音跟读与回放
    │   ├── PracticePanel.tsx   # 三种掌握练习
    │   └── ResetDialog.tsx     # 重置进度的二次确认弹窗
    ├── pages/
    │   ├── HomePage.tsx        # 首页：词串串卡片、词图弹窗、单词本与设置
    │   ├── WordListPage.tsx    # 整组单词表：学习入口，点单词再进入学习页
    │   ├── LearnPage.tsx       # 单词学习页：单词卡、变形、积木、练习
    │   ├── CompletePage.tsx    # 完成页：本链单词回顾与下一步
    │   ├── TrailPage.tsx       # 串学、重建、乱序回忆与结果
    │   ├── ReviewPage.tsx      # 复习页，优先提取到期单词
    │   └── NotFoundPage.tsx    # 无效词串串提示
    └── styles/
        ├── base.css            # 颜色变量、重置、通用按钮、弹窗、降级动效
        ├── home.css            # 首页样式
        ├── learn.css           # 学习页样式与动画
        ├── pages.css           # 完成页、复习页、404 样式
        └── wordlist.css        # 整组单词表样式
```

## 如何新增词串串

所有词串串都来自唯一词典文件 `src/data/dictionary.ts` 的 `chains` 数组。在数组末尾追加一个符合 `WordChain` 类型的对象，保存后首页标题「N 条词串串」、总词数、词串卡片、词图、学习页、完成页（「下一条链」循环顺序）、复习页和进度记录都会自动读取并列出，不需要改动任何组件或页面文案。

> 若只想新增词串，不要改 `HomePage.tsx` 等页面文件；数量、顺序、总词数都由 `chains` 数组长度自动计算。字典里只有一条词串时，完成页会自动隐藏「下一条链」。

```ts
{
  id: 'chain-e-eh',                 // 唯一 id，用于路由与进度存储
  anchor: '/e/',                    // 核心发音（带斜杠，用于展示）
  title: 'e 词串串：从 bed 到 red',
  coreSpellings: 'e · ea',          // 字母积木下方的核心拼写家族
  words: [
    {
      word: 'bed',
      stage: '小学',            // 必填：小学 / 初中 / 高中 / 大学 / 其他
      phonetic: '/bed/',
      // 只写斜杠内部，界面会自动补 / /；highlight 标出核心发音
      phoneticParts: [
        { text: 'b', highlight: false },
        { text: 'e', highlight: true },
        { text: 'd', highlight: false },
      ],
      meaning: '床',
      emoji: '🛏️',                  // 见下方「如何替换 emoji」
      relation: '起点',             // 原样展示的变形关系文案
      relationType: 'start',        // 首词用 start，其余见下方枚举
      note: '最基础的 /e/ 发音',    // 辅助记忆提示
      // 字母积木拆块：core: true 的块用核心色高亮
      spellingParts: [
        { text: 'b', core: false },
        { text: 'e', core: true },
        { text: 'd', core: false },
      ],
    },
    {
      word: 'red',
      phonetic: '/red/',
      phoneticParts: [
        { text: 'r', highlight: false },
        { text: 'e', highlight: true },
        { text: 'd', highlight: false },
      ],
      meaning: '红色',
      emoji: '🔴',
      relation: '把 b 换成 r',
      relationType: 'replace-prefix',
      note: 'r + ed，仍读 /red/',
      spellingParts: [
        { text: 'r', core: false },
        { text: 'e', core: true },
        { text: 'd', core: false },
      ],
    },
    // ……继续添加 10 个左右的单词，顺序即学习顺序
  ],
}
```

字段与规则说明：

- `relationType` 可选值：`start`（起点）、`add-prefix`、`add-suffix`、`replace-prefix`、`replace-spelling`、`replace-letter`、`replace-and-add`。它决定变形区右上角的小标签，逐字母差异由 `src/lib/diff.ts` 根据相邻两个 `word` 自动计算，不需要手写保留/新增/替换标记。
- 第一个单词使用 `relation: '起点'` 与 `relationType: 'start'`。
- `stage` 为必填字段，取值为 `'小学' | '初中' | '高中' | '大学' | '其他'`；标记后会在学习页、单词表、词图、完成页、复习页与单词本中显示学段徽章，并参与首页的学段筛选。
- `phoneticParts` 文本拼接后应与 `phonetic` 去掉斜杠后的内容一致，核心元音/辅音标为 `highlight: true`。
- `spellingParts` 拼接后应与 `word` 一致（大小写也一致）。词图与整组单词表会按其中 `core: true` 的核心拼写自动分组，核心拼写相同的词排在同一分支/同一组。
- 复习页、首页统计、完成页都会自动读取新词串串；旧的 `localStorage` 进度会自动清洗并保留，无需迁移。

## 如何替换 emoji

每个单词的图形只来自 `src/data/dictionary.ts` 中对应单词的 `emoji` 字段（例如 `emoji: '🛏️'`）。把它替换成任意 emoji 即可，界面会直接渲染为统一风格的图形贴纸，不需要改组件或样式。

- 直接改 `src/data/dictionary.ts` 里对应单词的 `emoji` 字符串，保存后页面热更新。
- 贴纸的外观（配色、倾斜、放射纹、粗描边、硬阴影、星光圆点）由 `src/components/WordEmoji.tsx` 与 `src/styles/base.css` 的 `.word-emoji` 体系统一控制，配色按单词在词串中的序号每 6 个循环一次。
- 建议一个图形 emoji（可带肤色、ZWJ 组合，如 `😮‍💨`、`🛏️`）；学习页与复习页贴纸为 96px / 94px（手机端 84px / 82px），足够清晰。
- 该 emoji 作为词义提示出现在学习页词卡、看图回忆、完成页回顾、复习页题面与首页词图中，不影响变形动画、跟读和进度记录。

## 浏览器与降级说明

- 推荐使用最新版 Chrome / Edge / Safari。语音朗读依赖 `speechSynthesis`，优先英式音色（en-GB），其次美式（en-US）。
- 若浏览器不支持语音朗读，「朗读 / 慢速」会禁用并显示提示，学习、练习与进度记录仍可使用。
- 若浏览器不支持麦克风或 `MediaRecorder`、或用户拒绝授权，「跟读」会降级为播放标准发音或提示对照音标自读，不会崩溃。
- 浏览器不支持 `MediaRecorder` 时跟读按钮显示为「听标准音」。
- 当系统开启「减少动态效果」（`prefers-reduced-motion: reduce`）时，变形动画与图形贴纸的弹出/晃动动画时长会被压缩到接近 0，页面切换滚动改为即时。
