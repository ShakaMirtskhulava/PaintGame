import type { ScreenId } from '../types';

type RenderFn = (root: HTMLElement) => void | (() => void);

const screens = new Map<ScreenId, RenderFn>();
let currentCleanup: (() => void) | null = null;
let rootEl: HTMLElement | null = null;

export function registerScreen(id: ScreenId, render: RenderFn): void {
  screens.set(id, render);
}

export function mountApp(root: HTMLElement): void {
  rootEl = root;
}

export function navigate(id: ScreenId): void {
  if (!rootEl) throw new Error('App not mounted');
  currentCleanup?.();
  currentCleanup = null;
  rootEl.innerHTML = '';
  rootEl.dataset.screen = id;
  const render = screens.get(id);
  if (!render) throw new Error(`Unknown screen: ${id}`);
  const cleanup = render(rootEl);
  if (typeof cleanup === 'function') currentCleanup = cleanup;
}
