export function shouldForceReload(state: unknown): boolean {
  return (
    typeof state !== "object" ||
    state === null ||
    typeof (state as { index?: unknown }).index !== "number"
  );
}

let initialized = false;

export function initHistoryNavigationFallback(): void {
  if (initialized) return;
  initialized = true;

  window.addEventListener("popstate", () => {
    // Read history.state, not event.state: Astro's ClientRouter dispatches a synthetic
    // popstate for same-page hash navigation (`new PopStateEvent("popstate")`, no state
    // passed), so event.state is always null there even though history.state was just
    // correctly restored via replaceState a line earlier in Astro's router.
    //
    // Read it one task later: Firefox 162 also dispatches a real popstate from inside the router's
    // `location.href = …` for that jump, while history.state is still null. The router restores the
    // state in the same task, so a state that is still invalid afterwards is a genuine untracked entry.
    setTimeout(() => {
      if (shouldForceReload(history.state)) window.location.reload();
    }, 0);
  });
}
