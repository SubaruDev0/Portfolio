/** Small typed DOM helpers shared by the page scripts. */

export const $ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document): T | null =>
  root.querySelector<T>(selector);

export const $$ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document): T[] =>
  Array.from(root.querySelectorAll<T>(selector));

/** Runs a DOM update inside a View Transition when the browser supports it. */
export function withViewTransition(update: () => void): void {
  if (typeof document.startViewTransition === 'function') {
    // A newer transition skips the running one and rejects its promises; that is expected.
    const transition = document.startViewTransition(update);
    transition.ready.catch(() => {});
    transition.finished.catch(() => {});
  } else {
    update();
  }
}

/** Restarts a CSS animation class on an element. */
export function replayAnimation(element: HTMLElement, className: string): void {
  element.classList.remove(className);
  void element.offsetWidth; // force reflow so the animation starts again
  element.classList.add(className);
}
