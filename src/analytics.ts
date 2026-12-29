interface UmamiTracker {
  track: (
    eventOrPayload?:
      | string
      | ((props: Record<string, unknown>) => Record<string, unknown>),
    data?: Record<string, string | number>,
  ) => void;
}

declare global {
  interface Window {
    umami?: UmamiTracker;
  }
}

/**
 * Convert a hash route into a clean virtual URL path for analytics.
 * Strips query parameters (e.g. `#explore?q=...`) so user search terms
 * are never recorded as page URLs.
 */
export function normalizeAnalyticsPath(hash: string): string {
  const withoutHash = hash.replace(/^#/, "");
  const withoutQuery = withoutHash.split("?")[0] ?? "";
  const cleaned = withoutQuery.replace(/^\/+/, "").replace(/\/+$/, "");
  if (!cleaned || cleaned === "world") return "/#world";
  return `/#${cleaned.slice(0, 180)}`;
}

/** Bucket active visible reading seconds into human-friendly Umami ranges. */
export function durationBucket(seconds: number): string {
  if (seconds < 5) return "<5s";
  if (seconds < 15) return "5-15s";
  if (seconds < 30) return "15-30s";
  if (seconds < 60) return "30-60s";
  if (seconds < 180) return "1-3m";
  if (seconds < 600) return "3-10m";
  return "10m+";
}

function isAnalyticsBlocked(): boolean {
  if (location.protocol !== "http:" && location.protocol !== "https:") return true;
  if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
    return true;
  }
  try {
    return localStorage.getItem("umami.disabled") === "1";
  } catch {
    return false;
  }
}

let initialized = false;

/**
 * Initialize first-party, cookie-free Umami SPA pageview and active-time tracking.
 * Safe no-op on local/offline origins, when Do Not Track or `umami.disabled` is set,
 * or if `/u/script.js` is blocked/unavailable.
 */
export function initAnalytics(): void {
  if (initialized || isAnalyticsBlocked()) return;
  initialized = true;

  let ready = false;
  let currentPath = normalizeAnalyticsPath(location.hash);
  let lastSentPath = "";
  let activeMs = 0;
  let visibleSince: number | null =
    document.visibilityState === "visible" ? performance.now() : null;
  let flushedForCurrent = false;

  const pauseTimer = () => {
    if (visibleSince !== null) {
      activeMs += Math.max(0, performance.now() - visibleSince);
      visibleSince = null;
    }
  };

  const resumeTimer = () => {
    if (document.visibilityState === "visible" && visibleSince === null) {
      visibleSince = performance.now();
    }
  };

  const sendPageview = (path: string) => {
    if (!ready || !window.umami?.track || isAnalyticsBlocked()) return;
    if (path === lastSentPath) return;
    lastSentPath = path;
    try {
      window.umami.track((props) => ({
        ...props,
        url: path,
        title: document.title,
      }));
    } catch {
      // Never interrupt atlas interaction if analytics fails.
    }
  };

  const flushEngagement = () => {
    pauseTimer();
    const seconds = Math.round(activeMs / 1000);
    if (ready && window.umami?.track && !isAnalyticsBlocked() && seconds >= 5 && !flushedForCurrent) {
      flushedForCurrent = true;
      try {
        window.umami.track("engaged_time", {
          page: currentPath,
          seconds,
          bucket: durationBucket(seconds),
        });
      } catch {
        // Ignore analytics delivery errors.
      }
    }
    activeMs = 0;
  };

  window.addEventListener("hashchange", () => {
    const nextPath = normalizeAnalyticsPath(location.hash);
    if (nextPath === currentPath) return;
    flushEngagement();
    currentPath = nextPath;
    flushedForCurrent = false;
    resumeTimer();
    // Allow view title updates to settle before logging the virtual pageview.
    setTimeout(() => sendPageview(nextPath), 120);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      flushEngagement();
    } else {
      flushedForCurrent = false;
      resumeTimer();
    }
  });

  window.addEventListener("pagehide", flushEngagement);

  const deadline = Date.now() + 5000;
  const waitForUmami = () => {
    if (isAnalyticsBlocked()) return;
    if (window.umami?.track) {
      ready = true;
      sendPageview(currentPath);
      return;
    }
    if (Date.now() < deadline) {
      setTimeout(waitForUmami, 100);
    }
  };
  waitForUmami();
}
