/**
 * THE PAGE STANDS STILL under an open window. `<html data-held>` stops it from
 * scrolling (`styles`), and the last window to close lets it go. An attribute
 * and not `html:has(dialog[open])`: see CONVENTIONS §4.
 *
 * Returns the release, so an effect can return it.
 */
let holders = 0;

export function holdPage(): () => void {
  let holding = true;
  holders += 1;
  document.documentElement.dataset.held = "";
  return () => {
    if (!holding) return;
    holding = false;
    holders -= 1;
    if (holders === 0) delete document.documentElement.dataset.held;
  };
}
