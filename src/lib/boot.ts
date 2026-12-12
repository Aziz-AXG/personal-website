/**
 * The boot sequence overlay hides the page on first visit. Effects that should
 * play in view of the user (scramble text, reveals) wait for it to finish.
 *
 * `booted` is set on <html> either by the inline head script (repeat visit in
 * the same session, or its failsafe timer) or by the BootLoader on exit.
 *
 * The footer's reboot replays the sequence in place (no reload, which would
 * restore the old scroll position or jump back to a #hash): see requestReboot.
 */

export const BOOT_EVENT = "axg:booted";
export const REBOOT_EVENT = "axg:reboot";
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

/**
 * Runs `setup` once the page has booted, and again after every reboot. The
 * function `setup` returns is called when a reboot starts and on dispose,
 * so effects can reset themselves and replay.
 */
export function onEachBoot(setup: () => (() => void) | void): () => void {
  let teardown: (() => void) | void;
  const arm = () =>
    onBooted(() => {
      teardown = setup();
    });
  let stopWaiting = arm();

  const reboot = () => {
    stopWaiting();
    teardown?.();
    teardown = undefined;
    stopWaiting = arm();
  };
  window.addEventListener(REBOOT_EVENT, reboot);

  return () => {
    window.removeEventListener(REBOOT_EVENT, reboot);
    stopWaiting();
    teardown?.();
  };
}

/** Replays the boot sequence from the top of the page. */
export function requestReboot() {
  const root = document.documentElement;
  try {
    sessionStorage.removeItem(BOOT_STORAGE_KEY);
  } catch {
    /* storage may be blocked; the in-place replay still works */
  }
  if (location.hash) {
    history.replaceState(
      history.state,
      "",
      location.pathname + location.search,
    );
  }
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
  // Re-assert for a few frames: a smooth scroll still in flight (wheel
  // momentum, a nav jump) can otherwise nudge the page back down.
  const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  toTop();
  requestAnimationFrame(() => {
    toTop();
    requestAnimationFrame(toTop);
  });
  window.setTimeout(toTop, 160);
  root.classList.remove("booted");
  window.dispatchEvent(new Event(REBOOT_EVENT));
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Runs before first paint (inlined in <head>). Keep it tiny and ES5. */
export const bootHeadScript = `(function(){var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('${BOOT_STORAGE_KEY}'))d.classList.add('booted')}catch(e){}setTimeout(function(){if(!d.classList.contains('booted')){d.classList.add('booted');window.dispatchEvent(new Event('${BOOT_EVENT}'))}},6000)})();`;
