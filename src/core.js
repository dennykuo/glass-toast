// 不注入樣式的入口：已自行載入 style.css（<link> 或 CSS @import）的專案用這個，
// 模組圖不含內嵌 CSS 字串，也不需要 CSP 放行 inline <style>。
// API 與主入口相同，只少了 ensureStyles；register({ injectStyles }) 照收但不起作用。
export { show, success, error, warning, info, dismissAll, resume, register } from './toast.js';
