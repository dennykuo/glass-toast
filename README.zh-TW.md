# @dennykuo/glass-toast

[English](README.md) | **繁體中文**

[文件站](https://dennykuo.github.io/glass-toast/) · [互動 Demo](https://dennykuo.github.io/glass-toast/demo.html)

毛玻璃質感的 toast 通知元件 — vanilla JS、零 runtime 相依、不需要 Tailwind 或任何框架，開箱即用。

- 4 種變體（success / error / warning / info）：彩色圖示藥丸 + 進場 glow ring 脈衝 + 倒數進度條
- 3 個位置（top-right / bottom-right / bottom-center），各自獨立堆疊容器
- 毛玻璃外殼（backdrop-filter + 多層陰影），dismiss 時堆疊平滑坍縮回流
- 滑鼠移上或鍵盤焦點進入時暫停倒數，按 `Esc` 可關閉聚焦中的通知。
- 內建 dark 外觀（**深色毛玻璃 + 淺字**，保留玻璃身分、避免夜間眩光），自動命中 `prefers-color-scheme` / `[data-theme="dark"]` / `.dark` 三種慣例
- `prefers-reduced-motion` 完整降級（純淡入、無位移、無 glow；倒數進度條保留，仍提供時間指示）
- a11y：`role="status"`（一般）/ `role="alert"`（error）+ 對應 `aria-live`（error 為 assertive，其餘 polite），圖示對藥丸底達 ≥3:1 對比；關閉按鈕名稱可用 `closeLabel` 在地化
- 內嵌 `action` 按鈕（如「重試」）；error 未指定時停留較久（10s），同位置最多同時 4 則、超量自動收合最舊
- SPA 友善：容器與樣式在 body/head 被替換後自動重建（Astro ViewTransitions 實測）

## 安裝

```bash
npm install @dennykuo/glass-toast@0.2.0
```

## 快速開始

### 1. side-effect 入口（最省事）

```js
import '@dennykuo/glass-toast/auto';

// 樣式已注入、window.toast 已掛載
toast.success('儲存成功');
toast.error('連線失敗', { position: 'bottom-center' });
```

`/auto` 是 ES 模組。在支援的 Node 版本（22.x 自 22.13 起，或 24 以上），CommonJS 也可以用 `require()` 載入。有瀏覽器 DOM 時才會掛載全域與注入樣式。

### 2. 具名 import（可 tree-shake、不碰 window）

```js
import { success, show } from '@dennykuo/glass-toast';

success('儲存成功');                 // 首次使用時自動注入樣式
show('自訂', { type: 'warning', duration: 8000 });
```

### 3. 自行載入樣式：`/core`（CSP / SSR 建議做法）

```js
import '@dennykuo/glass-toast/style.css';
import { register, success } from '@dennykuo/glass-toast/core';

register({ global: false, closeLabel: '關閉通知' }); // 可省略，選項與主入口相同
success('儲存成功');                                // 從不注入樣式
```

`/core` 的 API 與主入口相同，只少了 `ensureStyles`。它從不注入樣式，bundle 裡也沒有內嵌的 CSS 字串，你自己載入的樣式表（如上的 import、`<link>` 或 CSS `@import`）就是唯一一份。`register({ injectStyles })` 照收但不起作用。主入口搭配 `register({ injectStyles: false })` 仍然可用，只是會多打包約 6 kB（gzip 後 1.8 kB）用不到的 CSS。

### 4. `<script>` 直接引入（UMD，全域 `GlassToast`）

```html
<script src="https://unpkg.com/@dennykuo/glass-toast@0.2.0"></script>
<!-- 也可以改用 jsDelivr
<script src="https://cdn.jsdelivr.net/npm/@dennykuo/glass-toast@0.2.0"></script>
-->
<script>
  GlassToast.register(); // 掛 window.toast + 注入樣式
  toast.info('哈囉');
</script>
```

## API

### `show(message, options?) => dismiss`

回傳手動關閉函式。快捷方法 `success` / `error` / `warning` / `info` 同簽名（省略 `type`）。

| option | 型別 | 預設 | 說明 |
|---|---|---|---|
| `type` | `'success' \| 'error' \| 'warning' \| 'info'` | `'info'` | 變體 |
| `position` | `'top-right' \| 'bottom-right' \| 'bottom-center'` | `'top-right'` | 顯示位置 |
| `persistent` | `boolean` | `false` | `true` 時不自動消失、無進度條 |
| `duration` | `number` | `error` 為 `10000`、其餘 `5500` | 非有限值使用預設。有指定有限值時，≤ 0 視為 `persistent`，正值上限為 2,147,483,647 毫秒。 |
| `action` | `{ label, onClick }` | — | 一次執行一個操作，成功後關閉。未指定有限的 `duration` 時，通知會持續顯示。 |
| `dialog` | `HTMLDialogElement` | — | 在已開啟的原生對話框內顯示與宣告通知。關閉對話框會清除其中的通知。 |

訊息走 `textContent`，不解析 HTML，塞什麼字串都安全（`action.label` 亦然）。

```js
import { error } from '@dennykuo/glass-toast';

error('上傳失敗，是否重試？', {
  action: { label: '重試', onClick: () => retryUpload() },
});
```

`onClick` 回傳 Promise 時，通知會暫停倒數，等操作成功才關閉。回呼拋錯或 Promise 被拒絕時，套件會把錯誤記到 console 並允許重試。應用程式可自行向使用者顯示失敗原因。

短螢幕上可捲動堆疊查看較早的通知。使用 Tab 聚焦按鈕時，瀏覽器會將它捲入可見範圍。

### `dismissAll(options?)`

清空所有 toast。**預設只清空、不影響後續 `show()`**。若要鎖住後續 toast（供「session 過期 → 硬導航登入頁」情境，避免 redirect 與 unload 之間閃現新 toast）傳 `{ suppress: true }`；整頁重載後自動解鎖，SPA 不重載時用 `resume()` 解鎖：

```js
dismissAll();                   // 只清空（預設）
dismissAll({ suppress: true }); // 清空並鎖住後續 show()（硬導航前）
resume();                       // SPA 不重載時手動解鎖
```

### `register(options?) => api`

掛載全域 + 注入樣式（`/auto` 入口等價於無參數呼叫本函式）。

| option | 預設 | 說明 |
|---|---|---|
| `global` | `true` | 掛 `target.toast` |
| `injectStyles` | `true` | `false` 時全面停用自動樣式注入。`/core` 從不注入，此選項不起作用 |
| `target` | `window` | 全域掛載目標 |
| `closeLabel` | `'Close'` | 關閉按鈕的 `aria-label`；非英語介面請換成在地語言，例如 `register({ closeLabel: '關閉通知' })` |

### `ensureStyles()`

冪等注入樣式（`show()` 每次都會 cheap re-check，SPA 換頁把 `<head>` 注入的樣式拔掉也會自我修復）。SSR（無 `document`）為 no-op。`/core` 不提供此函式。

## 樣式客製（CSS 變數）

所有顏色走 `--gt-*` custom properties，scope 在 `.glass-toast` 上、不污染 `:root`。在你的 stylesheet 覆蓋即可：

```css
.glass-toast { --gt-text: #333; --gt-radius: 0.5rem; }
.glass-toast--success { --gt-icon: #0a7d4f; --gt-ring: 10, 125, 79; }
```

| 變數 | 預設（light） | 說明 |
|---|---|---|
| `--gt-bg` | `rgba(255,255,255,.8)` | 外殼底色 |
| `--gt-bg-opaque` | `rgba(255,255,255,.96)` | backdrop-filter 不支援時的後備底色 |
| `--gt-border` | `rgba(229,231,235,.4)` | 外殼邊線 |
| `--gt-text` | `#4a5565` | 訊息文字 |
| `--gt-blur` | `24px` | 毛玻璃模糊半徑 |
| `--gt-radius` | `1rem` | 外殼圓角 |
| `--gt-shadow` | 多層陰影 | 外殼陰影（glow ring 疊加其上） |
| `--gt-close-*` | gray 系 | 關閉鈕 bg / border / text（含 `-hover`） |
| `--gt-focus-ring` | `#2563eb`（dark `#93c5fd`） | 關閉鈕 / action 鈕 focus-visible ring |
| `--gt-action-*` | 隨外觀調整 | action 鈕 bg / border / text（含 `-bg-hover`）；淺色使用變體文字色（error 為 red-700），深色使用訊息文字色與中性 hover 底色 |
| `--gt-pill-bg` / `--gt-icon` / `--gt-bar` | 依變體 | 圖示藥丸底 / 圖示色 / 進度條色 |
| `--gt-ring` | 依變體 | glow ring 的 `R, G, B` 三元組（餵給 `el.animate()`） |

### Dark 外觀

dark 為**深色毛玻璃**（低亮度半透明底 `rgba(28,28,30,.72)` + 淺字），保留玻璃身分、避免夜間白卡眩光；變體藥丸／圖示沿用 base。除外殼、關閉鈕與 focus ring 外，action 改用訊息文字色與中性 hover 底色，維持小字的可讀性。

以下三種慣例任一成立即套用（頁面明示 `data-theme="light"` / `.light` 時 OS 深色讓路）：

1. `@media (prefers-color-scheme: dark)`
2. `<html data-theme="dark">`
3. `<html class="dark">`（Tailwind 慣例）

dark 覆寫全部走 `:where()` 壓成與 base 相同的 specificity，你的覆蓋規則永遠不需要跟套件比權重。

## CSP / SSR 註記

若通知是取得重要訊息或執行操作的唯一方式，請使用 `persistent: true`，或另外提供可在通知關閉後使用的管道。參考 [WCAG 2.2.1 計時可調整](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)。

- 嚴格 CSP（禁 inline `<style>`）：自行載入 `'@dennykuo/glass-toast/style.css'`，並改從 `'@dennykuo/glass-toast/core'` import；`/core` 不會插入 inline `<style>`
- 已自行載入 style.css：改用 `/core`，bundle 只會有你載入的那一份。若仍使用主入口，在你的 `<link>` / `<style>` 加 `data-glass-toast` 屬性即可被偵測跳過注入
- SSR：沒有 DOM 時，`show()` 回傳空的關閉函式。要顯示通知請在瀏覽器呼叫。

使用原生 modal 時，可傳入已開啟的 `dialog`，讓通知和按鈕留在對話框內。傳入尚未開啟或已從頁面移除的對話框時，不會顯示通知。

```js
import { error } from '@dennykuo/glass-toast';

const dialog = document.querySelector('#upload-dialog');
dialog.showModal();
error('上傳失敗', { dialog, persistent: true });
```

## 開發

建議使用 Node 24（`nvm use`；CI 讀取 `.nvmrc`）。22.x 系列最低為 Node 22.13。

```bash
npm ci --ignore-scripts # 依 lockfile 安裝，不執行依賴的生命週期腳本
npx playwright install chromium firefox webkit # 首次安裝瀏覽器
npm run dev         # 文件站：/ 文件、/demo.html 互動 playground
npm test            # vitest + jsdom（含文件覆蓋率與 bundle 守門）
npm run test:browser # Chromium、Firefox、WebKit，涵蓋桌機與手機寬度
npm run lint        # ESLint，含文件站腳本
npm run build       # dist/：ESM + UMD + /core 的 CommonJS + CSS + .d.ts / .d.cts
npm run check:package  # 檢查 tarball 並用乾淨安裝驗證 README 範例型別
npm run build:docs  # dist-docs/：文件站靜態檔（相對路徑，可直接部署到 GitHub Pages）
```

文件站整個放在 `docs/`：

```
docs/
  index.html        文件（首頁）
  demo.html         互動 playground
  partials/         共用 HTML 片段，由 vite.config.js 在建置時插入
  site.css          共用樣式
  index.js          文件首頁互動
  demo.js           Demo 互動
  site.js           共用腳本
  public/appearance.js  首次繪製前套用外觀
  scrollspy.js      文件目錄的捲動同步判斷（純函式，test/scrollspy.test.js）
  vite.config.js    文件站設定（vite docs 自動讀取）
```

頁面一律平放在 `docs/` 根目錄，partial 裡的站內連結都寫 `./`；套件名稱與版本以 `%PKG_NAME%` 等從 `package.json` 帶入。

CI 檢查 `main`、`develop` 的推送和 PR。`main` 會先在乾淨專案從公開 npm 安裝指定版本，再部署文件站。若因版本未發布而略過部署，發布後可在 `main` 手動執行 **CI**。部署完成後，CI 會打開正式站驗證版號、CDN 腳本和 Demo 的重試操作，並在檢查階段核對兩份 README 的版號。

ESLint 10.15.0 已直接採用修補後的 `minimatch`，lockfile 解析為 11.0.22。
因此已移除先前為 [GHSA-g3hv-75wg-m249](https://github.com/isaacs/minimatch/security/advisories/GHSA-g3hv-75wg-m249) 設定的暫時 override。

文件覆蓋率由測試守門，從原始碼掃出公開 API、`show()` / `register()` 選項與所有 `--gt-*` 變數：

- `test/docs.test.js`：逐一確認 `docs/index.html` 有對應的 `data-doc` 條目
- `test/readme.test.js`：確認 `README.md`（英文）與 `README.zh-TW.md` 都提到每個 export 與選項，且互相連結

新增 API 時記得每一份都要補。

## License

MIT © Denny
