// The build renders every page with this file (scripts/prerender.ts): the
// HTML of the page, and the tags of its <head>.
import { StrictMode } from "react";
import { prerender } from "react-dom/static";
import { App } from "./App.tsx";
import { docGroups, loadDoc } from "./docs.ts";
import { exampleGroups, findExample } from "./examples/index.ts";
import {
  DOCS_INDEX,
  docHead,
  exampleHead,
  examplesHead,
  type Head,
  homeHead,
  isIndex,
  missingHead,
  REPOSITORY,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  urlOf,
} from "./lib/meta.ts";
import { setServerPath } from "./lib/router.ts";

export { exampleGroups, docGroups };
export { isIndex, REPOSITORY, SITE_DESCRIPTION, SITE_NAME, SITE_URL, urlOf };

/** The page of unknown paths; the host serves it with the status 404. */
export const MISSING = missingHead.path;

const OG_IMAGE = { path: "/og.png", width: 1200, height: 630 };
const OG_IMAGE_ALT =
  "xoe-validator: type-safe validation for forms and APIs. A yellow sheet with a parsed output and a pink sheet with two issues.";

const docSlugs = docGroups.flatMap((group) =>
  group.pages.map((page) => page.slug),
);

/** Every page of the site, in the order of the sitemap. */
export const routes: string[] = [
  homeHead.path,
  examplesHead.path,
  ...exampleGroups.flatMap((group) =>
    group.examples.map((example) => `/examples/${example.slug}`),
  ),
  "/docs",
  ...docSlugs.map((slug) => `/docs/${slug}`),
];

const sectionHead = async (section: string, slug: string | undefined) => {
  if (section === "examples") {
    const example = slug ? findExample(slug) : undefined;
    return slug ? example && exampleHead(example) : examplesHead;
  }
  if (section !== "docs") return undefined;
  const page = await loadDoc(slug ?? DOCS_INDEX);
  return page && docHead(slug ?? DOCS_INDEX, page);
};

export const headOf = async (path: string): Promise<Head> => {
  if (path === homeHead.path) return homeHead;
  const [, section, slug] = path.split("/");
  return (await sectionHead(section, slug)) ?? missingHead;
};

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const website = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  description: SITE_DESCRIPTION,
  inLanguage: "en",
};

const library = (version: string) => ({
  "@type": "SoftwareSourceCode",
  "@id": `${SITE_URL}/#library`,
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  url: `${SITE_URL}/`,
  codeRepository: REPOSITORY,
  programmingLanguage: "TypeScript",
  runtimePlatform: ["Node.js", "Bun", "Web browsers"],
  license: "https://opensource.org/licenses/MIT",
  version,
});

const crumbsOf = (head: Head) => [
  { name: SITE_NAME, path: "/" },
  ...(head.section === "Examples" ? [examplesHead] : []),
  ...(head.section === "Documentation"
    ? [{ name: "Docs", path: "/docs" }]
    : []),
  head,
];

const breadcrumbs = (head: Head) => ({
  "@type": "BreadcrumbList",
  itemListElement: crumbsOf(head).map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.name,
    item: urlOf(crumb.path),
  })),
});

const article = (head: Head) => ({
  "@type": "TechArticle",
  headline: head.name,
  description: head.description,
  url: urlOf(head.path),
  inLanguage: "en",
  isPartOf: { "@id": website["@id"] },
  about: { "@id": `${SITE_URL}/#library` },
});

/** Structured data: the site and the library on the home, an article elsewhere. */
const structuredData = (head: Head, version: string) => {
  const graph =
    head.path === homeHead.path
      ? [website, library(version)]
      : [website, ...(head.section ? [article(head)] : []), breadcrumbs(head)];
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  });
  // "<" can't end the script element early.
  return json.replace(/</g, "\\u003c");
};

const meta = (key: "name" | "property", name: string, content: string) =>
  `<meta ${key}="${name}" content="${escapeHtml(content)}" />`;

/** The tags of <head> that differ per page. */
export const headTags = (head: Head, version: string): string => {
  const missing = head.path === MISSING;
  const url = urlOf(head.path);
  const image = SITE_URL + OG_IMAGE.path;
  const tags = [
    `<title>${escapeHtml(head.title)}</title>`,
    meta("name", "description", head.description),
    missing
      ? meta("name", "robots", "noindex")
      : `<link rel="canonical" href="${url}" />`,
    meta("property", "og:site_name", SITE_NAME),
    meta("property", "og:type", head.section ? "article" : "website"),
    meta("property", "og:locale", "en_US"),
    meta("property", "og:title", head.title),
    meta("property", "og:description", head.description),
    meta("property", "og:url", url),
    meta("property", "og:image", image),
    meta("property", "og:image:type", "image/png"),
    meta("property", "og:image:width", String(OG_IMAGE.width)),
    meta("property", "og:image:height", String(OG_IMAGE.height)),
    meta("property", "og:image:alt", OG_IMAGE_ALT),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", head.title),
    meta("name", "twitter:description", head.description),
    meta("name", "twitter:image", image),
    meta("name", "twitter:image:alt", OG_IMAGE_ALT),
    // The Markdown of a docs page, for tools that read it instead of HTML.
    head.section === "Documentation"
      ? `<link rel="alternate" type="text/markdown" href="${url}.md" />`
      : "",
    `<script type="application/ld+json">${structuredData(head, version)}</script>`,
  ];
  return tags.filter(Boolean).join("\n    ");
};

/** The HTML of a page, with everything that loads lazily in the browser. */
export const renderPage = async (path: string): Promise<string> => {
  setServerPath(path);
  const { prelude } = await prerender(
    <StrictMode>
      <App />
    </StrictMode>,
    // Never leave a "Loading" in the file with the content hidden after it:
    // without JavaScript nothing would swap them.
    { progressiveChunkSize: Number.MAX_SAFE_INTEGER },
  );
  return new Response(prelude).text();
};
