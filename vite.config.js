import { defineConfig } from 'vite';

// ESM 入口（輸出檔名 → 原始碼）
const ENTRIES = {
  'glass-toast': 'src/index.js',
  auto: 'src/auto.js',
  core: 'src/core.js',
};

// 三段 build：
//   vite build              → ESM 多入口（glass-toast.js + auto.js + core.js，共用 chunk 自動拆分）
//   vite build --mode umd   → UMD 單入口（glass-toast.umd.cjs，全域 GlassToast，給 <script> / require）
//   vite build --mode cjs   → /core 的 CommonJS 單入口（core.cjs，給 require）
// UMD / CJS 不走多入口，故拆開；後兩段不清 dist 以保留 ESM 產物
const SINGLE_ENTRY_LIBS = {
  umd: { entry: ENTRIES['glass-toast'], name: 'GlassToast', formats: ['umd'], fileName: 'glass-toast' },
  cjs: { entry: { core: ENTRIES.core }, formats: ['cjs'] },
};

export default defineConfig(({ mode }) => {
  const lib = SINGLE_ENTRY_LIBS[mode];
  if (lib) return { build: { emptyOutDir: false, lib } };

  return {
    build: {
      lib: {
        entry: ENTRIES,
        formats: ['es'],
      },
    },
  };
});
