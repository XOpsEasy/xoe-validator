// After the two Vite builds: writes every page of the site to its own HTML
// file, so a page is readable without JavaScript, and the files that tell
// search engines and AI tools what is here (sitemap.xml, llms.txt, the
// Markdown of the docs).
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

type Server = typeof import("../src/entry-server.tsx");

const site = fileURLToPath(new URL("..", import.meta.url));
const repoRoot = resolve(site, "..");
const docsDir = join(repoRoot, "docs");
const dist = join(site, "dist");
const serverDir = join(site, ".prerender");

const server: Server = await import(
  pathToFileURL(join(serverDir, "entry-server.js")).href
);
const { SITE_URL, SITE_NAME, SITE_DESCRIPTION, REPOSITORY } = server;

const { version } = JSON.parse(
  await readFile(join(repoRoot, "package.json"), "utf8"),
) as { version: string };

const template = await readFile(join(dist, "index.html"), "utf8");
const ROOT = '<div id="root"></div>';
const TITLE = /<title>[^<]*<\/title>/;
if (!template.includes(ROOT) || !TITLE.test(template)) {
  throw new Error("index.html has no empty #root or no <title> to fill in.");
}

const write = async (file: string, text: string) => {
  const target = join(dist, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, text);
};

// "/docs" is also a folder of pages: a static host answers "/docs" with the
// index of the folder, so that page has to be "docs/index.html".
const fileOf = (path: string) => {
  if (path === "/") return "index.html";
  return server.isIndex(path)
    ? `${path.slice(1)}/index.html`
    : `${path.slice(1)}.html`;
};

const writePage = async (path: string) => {
  const head = await server.headOf(path);
  const html = await server.renderPage(path);
  // A function as the replacement: "$" in the code samples stays as it is.
  const page = template
    .replace(TITLE, () => server.headTags(head, version))
    .replace(ROOT, () => `<div id="root">${html}</div>`);
  await write(fileOf(path), page);
};

/** The repository file of a docs page; "getting-started" is the README. */
const sourceOf = (slug: string) =>
  slug === "getting-started"
    ? join(repoRoot, "README.md")
    : join(docsDir, `${slug}.md`);

const markdownUrl = (slug: string) => `${SITE_URL}/docs/${slug}.md`;

/** A relative link of a Markdown file, as a URL that works from the site. */
const linkTarget = (target: string, file: string) => {
  if (/^([a-z]+:|#)/i.test(target)) return target;
  const [path, anchor] = target.split("#");
  const absolute = resolve(dirname(file), path);
  const suffix = anchor ? `#${anchor}` : "";
  const inRepo = relative(repoRoot, absolute);
  if (inRepo === "README.md") return markdownUrl("getting-started") + suffix;
  if (dirname(absolute) === docsDir && extname(absolute) === ".md") {
    return markdownUrl(basename(absolute, ".md")) + suffix;
  }
  const kind = extname(absolute) ? "blob" : "tree";
  return `${REPOSITORY}/${kind}/main/${inRepo}`;
};

const markdownOf = async (slug: string) => {
  const file = sourceOf(slug);
  const text = await readFile(file, "utf8");
  return text.replace(
    /\]\(([^)\s]+)\)/g,
    (_, target: string) => `](${linkTarget(target, file)})`,
  );
};

const docs = server.docGroups.flatMap((group) => group.pages);

const writeMarkdown = async () => {
  const pages = await Promise.all(
    [...docs.map((page) => page.slug), "README"].map(async (slug) => ({
      slug,
      text: await markdownOf(slug),
    })),
  );
  await Promise.all(
    pages.map((page) => write(`docs/${page.slug}.md`, page.text)),
  );
  // Everything in one file, for a tool that wants the whole documentation.
  const all = pages.filter((page) => page.slug !== "README");
  await write(
    "llms-full.txt",
    all.map((page) => page.text).join("\n\n---\n\n"),
  );
};

const llmsSection = (title: string, lines: string[]) =>
  [`## ${title}`, "", ...lines, ""].join("\n");

/** llms.txt (https://llmstxt.org): what the site holds, as Markdown links. */
const writeLlms = async () => {
  const docLines = await Promise.all(
    docs.map(async ({ slug, title }) => {
      const { description } = await server.headOf(`/docs/${slug}`);
      return `- [${title}](${markdownUrl(slug)}): ${description}`;
    }),
  );
  const exampleLines = server.exampleGroups.flatMap((group) =>
    group.examples.map(
      (example) =>
        `- [${example.title}](${SITE_URL}/examples/${example.slug}): ${example.summary}`,
    ),
  );
  const text = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `The current version is ${version}. The source is at ${REPOSITORY}.`,
    "",
    llmsSection("Docs", docLines),
    llmsSection("Examples", exampleLines),
    llmsSection("Optional", [
      `- [The whole documentation in one file](${SITE_URL}/llms-full.txt)`,
    ]),
  ].join("\n");
  await write("llms.txt", text);
};

const writeSitemap = () => {
  const urls = server.routes.map(
    (path) => `  <url><loc>${server.urlOf(path)}</loc></url>`,
  );
  return write(
    "sitemap.xml",
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls,
      "</urlset>",
      "",
    ].join("\n"),
  );
};

// One page at a time: the router of the build holds one path.
for (const path of [...server.routes, server.MISSING]) {
  await writePage(path);
}
await Promise.all([writeMarkdown(), writeLlms(), writeSitemap()]);
await rm(serverDir, { recursive: true });

console.log(`Wrote ${server.routes.length} pages to dist/.`);
