/** A source file as highlighted HTML (plugins/content.ts, `?code`). */
export type SourceFile = { name: string; html: string };

/** A Markdown page as HTML (plugins/content.ts, `?doc`). */
export type DocPage = {
  title: string;
  /** The first paragraph as plain text, for the page description. */
  description: string;
  html: string;
  headings: { id: string; text: string }[];
};
