// 公開 API（純淨入口：不碰 window、可 tree-shake；顯示通知時自動注入樣式）
// 需要 window.toast + 自動樣式的專案改 import '@dennykuo/glass-toast/auto'；
// 已自行載入 style.css 的專案改 import '@dennykuo/glass-toast/core'，bundle 不含內嵌 CSS
import * as core from './toast.js';
import { dismissAll, resume } from './toast.js';
import { ensureStyles } from './styles-inject.js';

let autoInjectStyles = true;
const injectStyles = () => { if (autoInjectStyles) ensureStyles(); };

// 用包裝函式接上注入，而非在模組頂層把 injector 塞進 toast.js：本檔不在 sideEffects
// 白名單，bundler 可能略過頂層敘述、把 re-export 直接改綁到 toast.js，主入口就靜默不注入
export const show = /* @__PURE__ */ core.withRenderHook(injectStyles, core.show);
export const success = /* @__PURE__ */ core.withRenderHook(injectStyles, core.success);
export const error = /* @__PURE__ */ core.withRenderHook(injectStyles, core.error);
export const warning = /* @__PURE__ */ core.withRenderHook(injectStyles, core.warning);
export const info = /* @__PURE__ */ core.withRenderHook(injectStyles, core.info);
export { dismissAll, resume, ensureStyles };

/** @type {import('./toast.js').ToastApi} */
const api = { show, success, error, warning, info, dismissAll, resume };

/** @type {typeof core.register} */
export const register = (options = {}) => {
  ({ injectStyles: autoInjectStyles = true } = options);
  injectStyles();
  return core.mount(options, api);
};
