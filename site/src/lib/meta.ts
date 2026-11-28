// What a page says about itself in <head>. The build writes it into the file
// of every page (entry-server.tsx); the browser updates it when the page
// changes without a reload.
import { useEffect } from "react";
import { docTitle } from "../docs.ts";
import type { Example } from "../examples/index.ts";
import type { DocPage } from "./content.ts";

export const SITE_NAME = "xoe-validator";
export const SITE_URL = "https://validator.xopseasy.org";
export const REPOSITORY = "https://github.com/XOpsEasy/xoe-validator";
export const SITE_DESCRIPTION =
  "A TypeScript validation library for forms and APIs. Invalid data never throws: you get the parsed output or a list of issues. Documentation and live form examples.";

export type Head = {
  /** The path of the page, e.g. "/docs/async". */
  path: string;
  title: string;
  description: string;
  /** The part of the site an article belongs to; lists and the home have none. */
  section?: "Examples" | "Documentation";
  /** The name of the page in a trail of links, without the site name. */
  name: string;
};

const titled = (name: string) => `${name} - ${SITE_NAME}`;

export const homeHead: Head = {
  path: "/",
  title: `${SITE_NAME}: TypeScript validation for forms and APIs`,
  description: SITE_DESCRIPTION,
  name: SITE_NAME,
};

export const examplesHead: Head = {
  path: "/examples",
  title: titled("Examples"),
  description:
    "Working forms validated with xoe-validator, from a login to a multi-step application. Each one shows what the validator returns while you type, and its code.",
  name: "Examples",
};

export const missingHead: Head = {
  path: "/404",
  title: titled("Page not found"),
  description: "This page doesn't exist.",
  name: "Page not found",
};

export const exampleHead = (example: Example): Head => ({
  path: `/examples/${example.slug}`,
  title: titled(example.title),
  description: `${example.summary} A working form with the code that runs it.`,
  section: "Examples",
  name: example.title,
});

/** The docs index is docs/README.md, at "/docs". */
export const DOCS_INDEX = "README";

export const docHead = (slug: string, page: DocPage): Head => {
  const name = docTitle(slug) ?? page.title;
  return {
    path: slug === DOCS_INDEX ? "/docs" : `/docs/${slug}`,
    title: titled(name),
    // A page that opens with code has no first paragraph to quote.
    description:
      page.description ||
      `${name}: documentation of ${SITE_NAME}, a TypeScript validation library.`,
    section: slug === DOCS_INDEX ? undefined : "Documentation",
    name,
  };
};

/** The pages that list a folder of pages: the host serves them with a "/". */
const INDEX_PATHS: readonly string[] = [examplesHead.path, "/docs"];

export const isIndex = (path: string) => INDEX_PATHS.includes(path);

/** The address of a page: "/docs/async", but "/docs/" and "/". */
export const urlOf = (path: string) =>
  SITE_URL + (path === "/" || !isIndex(path) ? path : `${path}/`);

const setAttribute = (selector: string, name: string, value: string) =>
  document.head.querySelector(selector)?.setAttribute(name, value);

/** Keeps <head> in step with the page that is shown. */
export const useHead = (head: Head) => {
  const { path, title, description } = head;
  useEffect(() => {
    document.title = title;
    setAttribute('link[rel="canonical"]', "href", urlOf(path));
    setAttribute('meta[property="og:url"]', "content", urlOf(path));
    for (const name of ["og:title", "twitter:title"]) {
      setAttribute(`meta[property="${name}"]`, "content", title);
      setAttribute(`meta[name="${name}"]`, "content", title);
    }
    for (const name of [
      "description",
      "og:description",
      "twitter:description",
    ]) {
      setAttribute(`meta[property="${name}"]`, "content", description);
      setAttribute(`meta[name="${name}"]`, "content", description);
    }
  }, [path, title, description]);
};
