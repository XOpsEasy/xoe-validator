# The xoe-validator website

The documentation and the live form examples, as a static site.

- The documentation pages are the Markdown files of [`docs/`](../docs) and the
  root [README](../README.md), turned into HTML at build time
  (`plugins/content.ts`). Edit them there.
- Every example is a folder in `src/examples/` with a `Form.tsx` and the files
  shown under the demo. The page shows the files themselves, so the code on
  the page is the code that runs. Add an example to `src/examples/index.ts`.
- The library runs from `../src`, so the site always shows the current code.

It has its own `package.json`: the library's CI doesn't install or build it.

```sh
npm install
npm run dev      # http://localhost:5173
npm run verify   # type check and build to dist/
npm run preview  # serves dist/ as the host will
```

## Pages, search engines and AI tools

Every page has its own path (`/docs/async`, `/examples/login`) and its own
file in `dist/`. The build runs in three steps (`npm run build`):

1. `vite build` makes the scripts and the styles.
2. `vite build --ssr` builds `src/entry-server.tsx`, which renders a page to
   HTML.
3. `scripts/prerender.ts` writes every page to `dist/<path>.html`, with the
   content in the HTML and the tags of the page in `<head>`. In the browser
   React takes the page over (`hydrateRoot`), and links to other pages change
   the path without a reload.

So a search engine, a link preview or an AI tool that runs no JavaScript reads
the whole page. The build also writes:

- `<head>` of every page (`src/lib/meta.ts`, `src/entry-server.tsx`): title,
  description, canonical URL, Open Graph and Twitter tags, and structured data
  (JSON-LD: the site and the library on the home page, an article and a trail
  of links elsewhere).
- `sitemap.xml`, and `robots.txt` (in `public/`) that points to it and allows
  every crawler.
- `llms.txt`, a list of the docs and the examples for AI tools
  (https://llmstxt.org), `llms-full.txt` with all the docs in one file, and
  the Markdown of every docs page at `/docs/<page>.md`.
- `404.html`, which the host serves for unknown paths.

The site has to be served from the root of its domain (`SITE_URL` in
`src/lib/meta.ts`). Old links with a hash (`/#/docs/async`) open the new page.

The picture of shared links is `public/og.png` (1200 x 630), made from
`og/og.html`; `public/apple-touch-icon.png` is made from `og/icon.html`. To
make them again after a change, take a screenshot of the page at that size,
e.g. with Chrome:

```sh
chrome --headless --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --allow-file-access-from-files \
  --screenshot=public/og.png og/og.html
```

## Themes and forms

The site has a light and a dark theme (`src/styles.css`). A script in
`index.html` picks one before the first paint: the choice of the reader
(the "Dark theme" button, kept in `localStorage`), or else the setting of the
system.

The form fields (`src/ui/fields.tsx`) follow WCAG 2.2 AA: a visible label
above every box, a box edge and a focus ring with a contrast of 3:1 or more,
messages with an icon and text (not only a colour) that are linked to their
field, and targets of at least 24 px. Keep that when you change them.

## Hosting

The site is served at https://validator.xopseasy.org by Cloudflare Pages. The
repository holds only the source: the workflow
[`.github/workflows/site.yml`](../.github/workflows/site.yml) builds the site
and uploads `dist/` when a version tag (`v1.2.3`) is pushed, so the site shows
the released version. To deploy without a release, run the workflow by hand
(Actions, Site, Run workflow).

One-time setup:

1. In Cloudflare, under Workers & Pages, create a Pages project named
   `xoe-validator` with "Upload your static files" (Direct Upload), not a Git
   connection. Skip the upload: the workflow makes the first deployment.
2. Add the custom domain `validator.xopseasy.org` to the project.
3. Create an API token with the permission Account, Cloudflare Pages, Edit.
4. Add the repository secrets `CLOUDFLARE_API_TOKEN` and
   `CLOUDFLARE_ACCOUNT_ID`.

A different project name goes in `PAGES_PROJECT` in the workflow.

## Logo

`public/logo.svg` is the mark: the x of xoe, made of a check (a valid value)
drawn over the stroke that crosses out a wrong one, on the yellow of the output
sheet. `public/favicon.svg` is a copy of it. The name next to it is text, set
in Archivo at a width of 66% and a weight of 900.
