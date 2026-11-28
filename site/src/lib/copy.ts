// Copy buttons: any [data-copy] button copies the code next to it. One
// listener serves the buttons React renders and the ones in the docs HTML.
const COPIED_FOR = 2000;

const codeNextTo = (button: Element) =>
  button.parentElement?.querySelector("pre, code")?.textContent;

/** Listens for clicks on copy buttons; `announce` tells screen readers. */
export const copyOnClick = (announce: (message: string) => void) => {
  const onClick = async (event: MouseEvent) => {
    const button = (event.target as Element | null)?.closest?.("[data-copy]");
    const code = button && codeNextTo(button);
    if (!button || !code) return;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      announce("The browser didn't allow copying.");
      return;
    }
    // styles.css swaps the label while the attribute is there.
    button.setAttribute("data-copied", "");
    announce("Copied");
    setTimeout(() => {
      button.removeAttribute("data-copied");
      announce("");
    }, COPIED_FOR);
  };
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
};
