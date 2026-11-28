import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./styles.css";
import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { legacyPath } from "./lib/router.ts";

const root = document.getElementById("root");
const moved = legacyPath(window.location.hash);
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

if (moved) {
  // An old "#/docs/async" link: open the page that has its own file now.
  window.location.replace(moved);
} else if (root?.hasChildNodes()) {
  // The build wrote the page into the file: take it over as it is.
  hydrateRoot(root, app);
} else if (root) {
  createRoot(root).render(app);
}
