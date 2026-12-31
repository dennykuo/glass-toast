import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    css: true, // 讓 styles.css?inline 回真實內容（預設被存根成空字串）
    // .claude/worktrees 內是其他分支的完整副本，不屬於這份 checkout 的測試
    exclude: [...configDefaults.exclude, 'test/browser/**', '.claude/**'],
  },
});
