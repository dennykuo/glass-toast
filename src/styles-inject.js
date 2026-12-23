// 執行期樣式注入：只有主入口（與 /auto、UMD）會 import 本檔。
// 內嵌的 CSS 字串集中在這裡，/core 的模組圖碰不到它。

import cssText from './styles.css?inline';

/**
 * 確保套件樣式已載入（冪等；SSR 無 document 時 no-op）。
 * 顯式 import style.css 的專案可在自己的 <link> / <style> 加 data-glass-toast
 * 屬性讓本函式跳過注入，或呼叫 register({ injectStyles: false }) 全面停用；
 * 更好的做法是改用 '@dennykuo/glass-toast/core'，bundle 裡就不會有這份 CSS。
 */
export function ensureStyles() {
  if (typeof document === 'undefined') return;
  if (document.querySelector('style[data-glass-toast], link[data-glass-toast]')) return;

  const style = document.createElement('style');
  style.setAttribute('data-glass-toast', '');
  style.textContent = cssText;
  // prepend 讓消費端 stylesheet（含 --gt-* 變數覆蓋）排在本套件之後而勝出；
  // 注入 <head> 而非 <body>，避開 Astro ViewTransitions 等 SPA 的 body swap
  document.head.prepend(style);
}
