// Real paths ("/docs/async#cancelling"): the build writes every page to a
// file, so search engines and bots that run no JavaScript read it too. In the
// browser a link to another page changes the path without a reload.
import { useSyncExternalStore } from "react";

export type Route = { path: string; anchor?: string };

const listeners = new Set<() => void>();

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  window.addEventListener("popstate", onChange);
  window.addEventListener("hashchange", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("hashchange", onChange);
  };
};

/** "/docs/async.html" and "/docs/async/" are the page "/docs/async". */
const normalize = (pathname: string) =>
  pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";

// The build renders one path at a time; the browser reads its own location.
let serverPath = "/";
export const setServerPath = (path: string) => {
  serverPath = path;
};

const currentUrl = () =>
  typeof window === "undefined"
    ? serverPath
    : normalize(window.location.pathname) + window.location.hash;

const parse = (url: string): Route => {
  const [path, anchor] = url.split("#");
  return { path, anchor: anchor || undefined };
};

export const useRoute = (): Route =>
  parse(useSyncExternalStore(subscribe, currentUrl, currentUrl));

export const href = (path: string) => path;

const navigate = (url: string) => {
  window.history.pushState(null, "", url);
  listeners.forEach((notify) => notify());
};

const isPlainClick = (event: MouseEvent) =>
  event.button === 0 &&
  !event.defaultPrevented &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey;

/** The link a click should open without a reload, if it is one of ours. */
const pageLink = (event: MouseEvent) => {
  const link = (event.target as Element | null)?.closest?.("a");
  if (!link || link.target || link.hasAttribute("download")) return null;
  if (link.origin !== window.location.origin) return null;
  // Files ("/docs/async.md", "/llms.txt") are for the browser to open.
  if (/\.[a-z0-9]+$/i.test(link.pathname)) return null;
  // A heading of this page: the browser scrolls to it itself.
  const here = normalize(link.pathname) === normalize(window.location.pathname);
  return here && link.hash ? null : link;
};

/** Turns clicks on links to other pages into route changes. */
export const followLinks = () => {
  const onClick = (event: MouseEvent) => {
    if (!isPlainClick(event)) return;
    const link = pageLink(event);
    if (!link) return;
    event.preventDefault();
    navigate(normalize(link.pathname) + link.hash);
  };
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
};

/** The path of an old hash link ("#/docs/async#cancelling"), if it is one. */
export const legacyPath = (hash: string) =>
  hash.startsWith("#/") ? hash.slice(1) : undefined;
