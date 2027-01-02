import {
  placeIn,
  postalRegion,
  type PostalPlace,
  type PostalRegion,
} from "@/domain/checkout/postal";
import { digits, isMxPostalCode } from "@/domain/checkout/validate";

/**
 * LOOKING A POSTAL CODE UP, from the browser.
 *
 * The list is NEOGEN's own static files, one per first two digits, so the file
 * is asked for at the second digit and has usually arrived by the fifth. Only
 * those two digits are ever sent.
 */
const GIVE_UP_MS = 8000;
const regions = new Map<string, Promise<PostalRegion>>();

async function read(start: string): Promise<PostalRegion> {
  const response = await fetch(`/postal/${start}.json`, {
    signal: AbortSignal.timeout(GIVE_UP_MS),
  });
  if (!response.ok) throw new Error(`postal ${response.status}`);
  return response.json();
}

function region(start: string): Promise<PostalRegion> {
  const held = regions.get(start);
  if (held) return held;
  const asked = read(start);
  regions.set(start, asked);
  /* Not kept: the next time it is needed it is asked for again. */
  asked.catch(() => regions.delete(start));
  return asked;
}

export interface PostalAnswer {
  cp: string;
  /** Null when it is not on the list, or when the list could not be read. */
  place: PostalPlace | null;
  failed: boolean;
}

/**
 * Tells `hear` what each complete postal code of a form is, and null as soon as
 * it is being changed. An answer to an earlier one is never told.
 */
export function watchPostalCode(
  form: HTMLFormElement,
  hear: (answer: PostalAnswer | null) => void,
): () => void {
  const field = form.elements.namedItem("postalCode");
  if (!(field instanceof HTMLInputElement)) return () => {};
  let asked = "";
  let stopped = false;

  const look = (event?: Event) => {
    if (event && event.target !== field) return;
    const start = postalRegion(field.value);
    if (start) void region(start).catch(() => undefined);
    const cp = isMxPostalCode(field.value) ? digits(field.value) : "";
    if (cp === asked) return;
    asked = cp;
    if (!cp) return hear(null);
    void (start ? region(start) : Promise.resolve<PostalRegion>({}))
      .then(
        (found) => ({ cp, place: placeIn(found, cp), failed: false }),
        () => ({ cp, place: null, failed: true }),
      )
      .then((answer) => {
        if (stopped || asked !== cp) return;
        /* Asked again the next time the field is touched or left. */
        if (answer.failed) asked = "";
        hear(answer);
      });
  };

  form.addEventListener("input", look);
  form.addEventListener("focusout", look);
  look();
  return () => {
    stopped = true;
    form.removeEventListener("input", look);
    form.removeEventListener("focusout", look);
  };
}
