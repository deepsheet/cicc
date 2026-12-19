import assert from 'node:assert/strict';
import { createServer } from 'vite';
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
});
try {
  const { chains } = await server.ssrLoadModule('/src/data/dictionary.ts');
  const { example, core, sound, startOf, batchSize } =
    await server.ssrLoadModule('/src/lib/trail.ts');
  const { filterChainByStage } = await server.ssrLoadModule(
    '/src/lib/stageFilter.ts',
  );
  const { WORD_STAGES } = await server.ssrLoadModule('/src/types.ts');
  const { getListeningOptions } = await server.ssrLoadModule(
    '/src/lib/practice.ts',
  );
  const { sanitizeProgress } = await server.ssrLoadModule(
    '/src/lib/storage.ts',
  );
  const keys = new Set();
  for (const chain of chains) {
    for (const w of chain.words) {
      assert(!keys.has(w.word), w.word);
      keys.add(w.word);
      assert.equal(w.spellingParts.map((p) => p.text).join(''), w.word);
      assert.equal(
        '/' + w.phoneticParts.map((p) => p.text).join('') + '/',
        w.phonetic,
        w.word,
      );
      assert.equal(
        sound(w),
        w.word === 'shall' ? '/æl/' : chain.anchor,
        w.word,
      );
      assert(w.word.includes(core(w)) && core(w), w.word);
      assert.match(example(w), new RegExp('\\b' + w.word + '\\b', 'i'), w.word);
    }
    for (const stage of ['all', ...WORD_STAGES]) {
      const filtered = filterChainByStage(chain, stage);
      if (!filtered.words.length) continue;
      assert.equal(filtered.words[0].relationType, 'start');
      filtered.words.forEach((w, i) => {
        assert(stage === 'all' || w.stage === stage);
        const choices = getListeningOptions(filtered, i);
        assert.equal(
          filtered.words.filter(
            (x) => choices.includes(x.word) && x.phonetic === w.phonetic,
          ).length,
          1,
        );
        const offset = startOf(filtered.words, (word) => word !== w.word);
        assert(i >= offset && i < offset + batchSize);
      });
    }
  }
  const old = sanitizeProgress({
    version: 1,
    chains: { 'chain-i-ai': { mastered: ['I', 'hi', 'hi', 'unknown'] } },
    settings: { autoSpeak: false },
  });
  assert.deepEqual(old.chains['chain-i-ai'].mastered, ['I', 'hi']);
  assert(!old.settings.autoSpeak);
  console.log(
    'Verified',
    chains.length,
    'chains,',
    keys.size,
    'unique words, spelling, IPA, examples, stage filters, listening options and legacy progress.',
  );
} finally {
  await server.close();
}
