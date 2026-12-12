/**
 * The boot sequence overlay hides the page on first visit. Effects that should
 * play in view of the user (scramble text, reveals) wait for it to finish.
 *
 * `booted` is set on <html> either by the inline head script (repeat visit in
 * the same session, or its failsafe timer) or by the BootLoader on exit.
 */

export const BOOT_EVENT = "axg:booted";
export const BOOT_STORAGE_KEY = "axg-booted";

export function onBooted(callback: () => void): () => void {
  if (document.documentElement.classList.contains("booted")) {
    callback();
    return () => {};
  }
  const handler = () => callback();
  window.addEventListener(BOOT_EVENT, handler, { once: true });
  return () => window.removeEventListener(BOOT_EVENT, handler);
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Runs before first paint (inlined in <head>). Keep it tiny and ES5. */
export const bootHeadScript = `(function(){var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('${BOOT_STORAGE_KEY}'))d.classList.add('booted')}catch(e){}setTimeout(function(){if(!d.classList.contains('booted')){d.classList.add('booted');window.dispatchEvent(new Event('${BOOT_EVENT}'))}},6000)})();`;
