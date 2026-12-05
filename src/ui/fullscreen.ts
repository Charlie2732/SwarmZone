/** Showing the page over the whole screen, where the browser allows it. */
type Request = () => unknown;

export interface Page {
  documentElement: { requestFullscreen?: Request; webkitRequestFullscreen?: Request };
  exitFullscreen?: Request;
  webkitExitFullscreen?: Request;
  fullscreenElement?: unknown;
  webkitFullscreenElement?: unknown;
}

/** A refusal changes nothing, and must not stop the game. */
function ask(call: Request): void {
  try {
    const answer = call();
    if (answer instanceof Promise) answer.catch(() => {});
  } catch {
    // stays as it was
  }
}

/** installed: opened from the home screen, where there are no bars to hide. */
export function fullscreen(page: Page, installed = false) {
  const element = page.documentElement;
  const enter = element.requestFullscreen ?? element.webkitRequestFullscreen;
  const full = () => Boolean(page.fullscreenElement ?? page.webkitFullscreenElement);
  return {
    /** Whether the whole screen is used; null when it cannot be. */
    state: (): boolean | null => (enter && !installed ? full() : null),
    toggle() {
      if (!enter) return;
      const leave = page.exitFullscreen ?? page.webkitExitFullscreen;
      if (!full()) ask(() => enter.call(element));
      else if (leave) ask(() => leave.call(page));
    },
  };
}
