// @vitest-environment jsdom
// /core 入口：已自行載入 style.css 的專案用。行為同主入口，但從不注入樣式。
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { publicExports } from './helpers/api-surface.js';

const injected = () => document.head.querySelectorAll('style[data-glass-toast]');

const originalAnimate = Element.prototype.animate;

beforeEach(() => {
  document.body.innerHTML = '';
  injected().forEach((node) => node.remove());
  delete window.toast;
  vi.resetModules();
  Element.prototype.animate = () => ({ cancel() {} });
});

afterEach(() => {
  if (originalAnimate) Element.prototype.animate = originalAnimate;
  else delete Element.prototype.animate;
});

describe('/core', () => {
  it('匯出主入口除 ensureStyles 以外的同名 API', async () => {
    const core = await import('../src/core.js');
    const expected = (await publicExports()).filter((name) => name !== 'ensureStyles');

    expect(Object.keys(core).sort()).toEqual(expected.sort());
  });

  it.each(['show', 'success', 'error', 'warning', 'info'])('%s() 顯示通知但不注入樣式', async (name) => {
    const core = await import('../src/core.js');
    core[name]('Saved', { persistent: true });

    expect(document.querySelector('.glass-toast')).not.toBeNull();
    expect(injected()).toHaveLength(0);
  });

  it('register() 預設值也不注入，並掛上同一組 core API', async () => {
    const core = await import('../src/core.js');
    const api = core.register();
    window.toast.success('Saved', { persistent: true });

    expect(injected()).toHaveLength(0);
    expect(window.toast).toBe(api);
    expect(api.show).toBe(core.show);
    expect(api.success).toBe(core.success);
  });

  it('register() 接受 injectStyles 但不起作用，其餘選項照常生效', async () => {
    const { register, show } = await import('../src/core.js');
    register({ global: false, injectStyles: true, closeLabel: '關閉通知' });
    show('Saved', { persistent: true });

    expect(window.toast).toBeUndefined();
    expect(injected()).toHaveLength(0);
    expect(document.querySelector('.glass-toast__close').getAttribute('aria-label')).toBe('關閉通知');
  });

  it('與主入口共用狀態：主入口的 dismissAll() 也清掉 core 顯示的通知', async () => {
    const core = await import('../src/core.js');
    const main = await import('../src/index.js');
    core.show('From core', { persistent: true });
    main.dismissAll({ suppress: true });

    expect(document.querySelector('.glass-toast')).toBeNull();
    expect(core.show('Blocked')).toBeTypeOf('function');
    expect(document.querySelector('.glass-toast')).toBeNull();
    main.resume();
  });

  it('同頁混用時，主入口照樣注入，core 的 show() 不補注入', async () => {
    const core = await import('../src/core.js');
    const main = await import('../src/index.js');
    main.show('From main', { persistent: true });
    expect(injected()).toHaveLength(1);

    injected().forEach((node) => node.remove());
    core.show('From core', { persistent: true });
    expect(injected()).toHaveLength(0);
  });
});

describe('主入口', () => {
  // 注入點在 show() 的前置檢查之後：不會顯示的呼叫不該留下 <style>
  it('show() 被 dismissAll({ suppress: true }) 擋下時不注入', async () => {
    const main = await import('../src/index.js');
    main.dismissAll({ suppress: true });
    main.success('Blocked');

    expect(injected()).toHaveLength(0);
    main.resume();
  });

  it('show() 傳入未開啟的 dialog 時不注入', async () => {
    const main = await import('../src/index.js');
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    main.error('Hidden', { dialog });

    expect(document.querySelector('.glass-toast')).toBeNull();
    expect(injected()).toHaveLength(0);
  });

  it('register() 掛上的 API 與具名 export 是同一組函式，經由它顯示也會注入', async () => {
    const main = await import('../src/index.js');
    const api = main.register({ global: false });
    injected().forEach((node) => node.remove());
    api.warning('Careful', { persistent: true });

    expect(api.show).toBe(main.show);
    expect(api.warning).toBe(main.warning);
    expect(injected()).toHaveLength(1);
  });
});
