import { type KeyboardEvent, useId, useRef, useState } from "react";
import type { SourceFile } from "../lib/content.ts";

/** The tab an arrow key moves to; Home and End go to the ends. */
const nextTab = (key: string, active: number, count: number) => {
  if (key === "ArrowRight") return (active + 1) % count;
  if (key === "ArrowLeft") return (active - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return undefined;
};

/** Highlighted source files, one tab per file. */
export const Code = ({ files }: { files: readonly SourceFile[] }) => {
  const id = useId();
  const tabs = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);
  const active = Math.min(selected, files.length - 1);
  const file = files[active];

  const onKeyDown = (event: KeyboardEvent) => {
    const next = nextTab(event.key, active, files.length);
    if (next === undefined) return;
    event.preventDefault();
    setSelected(next);
    tabs.current?.querySelectorAll("button")[next]?.focus();
  };

  return (
    <div className="code">
      <div
        ref={tabs}
        className="code-tabs"
        role="tablist"
        aria-label="Source files"
        onKeyDown={onKeyDown}
      >
        {files.map((item, index) => (
          <button
            key={item.name}
            id={`${id}-tab-${index}`}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-controls={`${id}-panel`}
            // Arrow keys move between the tabs, Tab goes on to the code.
            tabIndex={index === active ? 0 : -1}
            className="code-tab"
            onClick={() => setSelected(index)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div
        id={`${id}-panel`}
        className="code-body"
        role="tabpanel"
        aria-labelledby={`${id}-tab-${active}`}
        tabIndex={0}
        // Built from this repository's own files by plugins/content.ts.
        dangerouslySetInnerHTML={{ __html: file.html }}
      />
      <button type="button" className="copy" data-copy>
        <span>Copy</span>
        <span className="visually-hidden"> {file.name}</span>
      </button>
    </div>
  );
};
