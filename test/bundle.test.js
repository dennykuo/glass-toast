// @vitest-environment node
// Bundle 守門：/core 整張圖不得夾帶內嵌 CSS 字串（已自行載入 style.css 的專案才不會出貨兩份）。
// 用根目錄 vite.config.js 在記憶體裡跑一次 npm run build 的三段 JS build，
// 從 package.json exports 指到的檔案沿 import（含動態 import）走完所有 chunk。
// 主入口那張圖必須含 CSS，作為正向對照：起點或走訪寫錯時這裡會跟著紅，不會恆綠。
import { beforeAll, describe, expect, it } from 'vitest';
import { basename, resolve } from 'node:path';
import { build } from 'vite';
import { ROOT, read } from './helpers/api-surface.js';

const { exports: entries } = JSON.parse(read('package.json'));

// 與 package.json 的 build script 一致：ESM、UMD、/core 的 CJS
const MODES = ['production', 'umd', 'cjs'];

// 只在 styles.css 出現、JS 不會寫出來的字串（toast.js 用的 class 名稱不帶前導點）
const CSS_MARKERS = ['.glass-toast-container', 'backdrop-filter'];

const chunks = new Map();

beforeAll(async () => {
  for (const mode of MODES) {
    const result = await build({
      root: ROOT,
      configFile: resolve(ROOT, 'vite.config.js'),
      mode,
      logLevel: 'silent',
      build: { write: false, emptyOutDir: false },
    });
    for (const { output } of [result].flat()) {
      for (const chunk of output) if (chunk.type === 'chunk') chunks.set(chunk.fileName, chunk);
    }
  }
}, 60_000);

/** exports 條目在某個條件下的檔案：條件值可能是字串，也可能再分 types / default */
const targetOf = (subpath, condition) => {
  const value = entries[subpath]?.[condition];
  return typeof value === 'string' ? value : value?.default;
};

/** 從 exports 條目指到的檔案出發，回傳整張圖每個 chunk 的檔名與程式碼 */
function graphOf(subpath, condition) {
  const start = targetOf(subpath, condition);
  expect(start, `package.json exports["${subpath}"].${condition}`).toBeTypeOf('string');
  const pending = [basename(start)];
  const seen = new Map();
  while (pending.length) {
    const fileName = pending.pop();
    if (seen.has(fileName)) continue;
    const chunk = chunks.get(fileName);
    expect(chunk, `build 產物缺 ${fileName}`).toBeDefined();
    seen.set(fileName, chunk.code);
    pending.push(...chunk.imports, ...chunk.dynamicImports);
  }
  return seen;
}

const filesWithCss = (graph) =>
  [...graph].filter(([, code]) => CSS_MARKERS.some((marker) => code.includes(marker))).map(([name]) => name);

describe('bundle 圖', () => {
  it.each(['import', 'require'])('/core 的 %s 整張圖不含內嵌 CSS', (condition) => {
    const graph = graphOf('./core', condition);

    expect(filesWithCss(graph)).toEqual([]);
    // 確認真的走進了核心實作，而不是只看了入口那幾行 re-export
    expect([...graph.values()].some((code) => code.includes('glass-toast-announcer'))).toBe(true);
  });

  it.each([
    ['.', 'import'],
    ['.', 'require'],
    ['./auto', 'import'],
  ])('正向對照：%s 的 %s 整張圖含內嵌 CSS', (subpath, condition) => {
    const code = [...graphOf(subpath, condition).values()].join('\n');

    for (const marker of CSS_MARKERS) expect(code).toContain(marker);
  });
});
