import { resolveAtlasRoute } from "./atlas-catalog";
import { worldRoute } from "./world-model";

/**
 * Interpret the URL before mounting any view. The hash selects a surface,
 * while its query items can frame a map without changing the active tab.
 */
export function describeAtlasRoute(rawHash: string, activeRegion: "americas" | "pacific") {
  const route = rawHash || "#world";
  const queryStart = route.indexOf("?");
  const hash = queryStart < 0 ? route : route.slice(0, queryStart);
  const hashParams = queryStart < 0 ? null : new URLSearchParams(route.slice(queryStart + 1));
  const plannedAtlas = resolveAtlasRoute(hash);
  const worldDestination = worldRoute(hash);
  const topicRoute = hash.startsWith("#topic/");
  const storyRoute = hash.startsWith("#story/");
  const diveRoute = hash === "#dives" || hash.startsWith("#dives/") ||
    hash === "#sites" || hash === "#topics" || hash.startsWith("#topics/") || topicRoute;
  const mapRoute = hash === "#map" || hash === "#movie" || hash === "#explore" || hash === "#atlas/pacific";

  function navigationTab(): string {
    if (worldDestination === "world") return "#world";
    if (hash === "#atlas/pacific" || worldDestination === "pacific") return "#atlas/pacific";
    if (worldDestination === "africa" || worldDestination === "africa-early") return "#atlas/africa";
    if (plannedAtlas === "europe" || worldDestination === "europe") return "#atlas/europe";
    if (worldDestination === "asia-pacific") return "#atlas/asia-pacific";
    if (worldDestination === "origins" || worldDestination?.startsWith("study:") || diveRoute) return "#dives";
    if (hash === "#explore" || hash === "#about") return hash;
    if (hash === "#physical" || hash.startsWith("#physical/")) return "#physical";
    if (hash === "#map" || hash === "#movie" || storyRoute) {
      return storyRoute && activeRegion === "pacific" ? "#atlas/pacific" : "#movie";
    }
    return "#library";
  }

  return { hash, hashParams, diveRoute, mapRoute, plannedAtlas, worldDestination, activeNav: navigationTab() };
}
