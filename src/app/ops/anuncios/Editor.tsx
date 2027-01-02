"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState } from "react";

import {
  EFFECTS,
  LAYOUTS,
  LIMITS,
  PLACES,
  cleanLink,
  conflictKey,
  consequences,
  dateProblems,
  fromLocal,
  missing,
  publicView,
  toLocal,
} from "@/domain/announcement";
import { PANEL_IMAGES, imageSource } from "@/domain/announcement/image";
import { saveAnnouncementAction } from "@/server/ops/announcements";

import { ANNOUNCEMENTS } from "../copy";
import panel from "../ops.module.css";
import styles from "./anuncios.module.css";
import { Preview } from "./Preview";
import { uploadImage } from "./upload";
import { clashes, moment, sentence } from "./words";

import type {
  Announcement,
  AnnouncementContent,
  AnnouncementLayout,
  AnnouncementStatus,
  AnnouncementText,
  EffectId,
  EffectPlace,
} from "@/domain/announcement";

type Other = Pick<Announcement, "id" | "name" | "state" | "startsAt" | "endsAt" | "publishedAt">;
type Intent = "draft" | "publish" | "save";

const NO_WORDS: AnnouncementText = { title: "", message: "", ctaLabel: "", imageAlt: "" };
const EMPTY: AnnouncementContent = {
  ...NO_WORDS,
  layout: "cover",
  ctaHref: "",
  image: null,
  en: null,
};
const LAYOUT_NAMES: Record<AnnouncementLayout, string> = {
  cover: "Foto con texto",
  photo: "Solo foto",
  text: "Solo texto",
};
const has = (t: AnnouncementText) => Object.values(t).some(Boolean);

/**
 * WRITE IT, SEE IT, DECIDE WHEN. One page for a new announcement and for an
 * existing one; what its buttons say follows from what the announcement is.
 *
 * Everything is checked here so a mistake is said at once, and again by the
 * server, which is the one that decides. Nothing typed is lost when it refuses.
 */
export function Editor({
  id,
  saved,
  status,
  others,
  pages,
  openedAt,
}: {
  id: string;
  saved: Announcement | null;
  status: AnnouncementStatus;
  others: readonly Other[];
  pages: readonly { href: string; label: string }[];
  openedAt: number;
}) {
  const start = saved?.content ?? EMPTY;
  const [name, setName] = useState(saved?.name ?? "");
  const [content, setContent] = useState<AnnouncementContent>(start);
  const [en, setEn] = useState<AnnouncementText>(start.en ?? NO_WORDS);
  const over = status === "finished" || status === "disabled";
  const [startMode, setStartMode] = useState<"now" | "at">(saved?.startsAt && !over ? "at" : "now");
  const [startsAt, setStartsAt] = useState(saved?.startsAt && !over ? toLocal(saved.startsAt) : "");
  const [endMode, setEndMode] = useState<"never" | "at">(saved?.endsAt && !over ? "at" : "never");
  const [endsAt, setEndsAt] = useState(saved?.endsAt && !over ? toLocal(saved.endsAt) : "");

  const [now, setNow] = useState(openedAt);
  useEffect(() => {
    const clock = setInterval(() => setNow(Date.now()), 20_000);
    return () => clearInterval(clock);
  }, []);

  const [answer, send, pending] = useActionState(saveAnnouncementAction, { errors: {}, at: 0 });
  const [local, setLocal] = useState<Record<string, string>>({});
  const errors = Object.keys(local).length > 0 ? local : answer.errors;

  const form = useRef<HTMLFormElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [intent, setIntent] = useState<Intent>("draft");
  const ids = useId();

  /* What is wrong is brought to the person, not left above the fold. */
  useEffect(() => {
    if (Object.keys(errors).length === 0) return;
    dialog.current?.close();
    const first = form.current?.querySelector<HTMLElement>("[aria-invalid='true'], [role='alert']");
    first?.closest("details")?.setAttribute("open", "");
    first?.focus({ preventScroll: true });
    first?.scrollIntoView({ block: "center" });
  }, [errors, answer.at]);

  /* Leaving with something unsaved asks first. */
  const draftNow = JSON.stringify([name, content, en, startMode, startsAt, endMode, endsAt]);
  const [clean] = useState(draftNow);
  const sending = useRef(false);
  useEffect(() => {
    if (draftNow === clean) return;
    const ask = (event: BeforeUnloadEvent) => {
      if (!sending.current) event.preventDefault();
    };
    /* A link of the panel changes page without unloading this one. */
    const leave = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a[href]");
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
      if (window.confirm("Hay cambios sin guardar. ¿Salir sin guardarlos?")) return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("beforeunload", ask);
    document.addEventListener("click", leave, true);
    return () => {
      window.removeEventListener("beforeunload", ask);
      document.removeEventListener("click", leave, true);
    };
  }, [draftNow, clean]);

  /* ------------------------------------------------------------ the dates */
  const live = status === "active" || status === "scheduled";
  const inForce = status === "active" ? saved!.startsAt : null;
  const dates = {
    startsAt: inForce ?? (startMode === "now" ? null : (fromLocal(startsAt) ?? undefined)),
    endsAt: endMode === "never" ? null : (fromLocal(endsAt) ?? undefined),
  };
  const dated =
    Object.keys(dateProblems(dates, now, inForce)).length === 0
      ? { startsAt: dates.startsAt!, endsAt: dates.endsAt! }
      : null;
  const effects = dated ? consequences({ id, ...dated }, others, now) : null;
  const clash = effects ? clashes(effects, now) : [];
  const whole: AnnouncementContent = { ...content, en: has(en) ? en : null };
  const alone = content.layout === "photo";
  /* What this layout does not use is kept, in case it is changed back. */
  const kept = (name: string, value: string) => (
    <input key={name} type="hidden" name={name} value={value} />
  );

  const summary = dated
    ? sentence(
        `${inForce ? "Se ve" : dated.startsAt ? `Se verá desde el ${moment(dated.startsAt, now)}` : "Se verá desde que lo publiques"} ${
          dated.endsAt ? `hasta el ${moment(dated.endsAt, now)}` : "hasta que lo desactives"
        }.`,
      )
    : null;

  /* ------------------------------------------------------------- sending */
  const submit = (confirmed: boolean, as: Intent) => {
    const data = new FormData(form.current!);
    data.set("intent", as);
    data.set("seen", effects ? conflictKey(effects) : "");
    if (confirmed) data.set("confirm", "yes");
    sending.current = true;
    startTransition(() => send(data));
  };
  useEffect(() => {
    sending.current = false;
  }, [answer]);

  const press = (as: Intent) => {
    setIntent(as);
    setLocal({});
    if (as === "draft") return submit(false, as);
    /* Its shape only: whether that page exists is the server's to say. */
    const link = cleanLink(content.ctaHref, { hosts: [], isPage: () => true });
    const problems = {
      ...missing(whole),
      ...(link.ok ? {} : { ctaHref: link.reason }),
      ...dateProblems(dates, now, inForce),
    };
    if (Object.keys(problems).length > 0) return setLocal(problems as Record<string, string>);
    if (as === "save" && clash.length === 0) return submit(false, as);
    dialog.current?.showModal();
  };

  const change = (part: Partial<AnnouncementContent>) => {
    setLocal({});
    setContent((c) => ({ ...c, ...part }));
  };
  /* The preview goes to where the effect just changed is seen. */
  const [look, setLook] = useState<{ place: "window" | "home"; at: number }>({
    place: "window",
    at: 0,
  });
  const placed = new Map((content.effects ?? []).map((e) => [e.id, e.place]));
  const setEffect = (id: EffectId, place: EffectPlace | null) => {
    const next = new Map(placed);
    if (place) next.set(id, place);
    else next.delete(id);
    change({
      effects: EFFECTS.filter((e) => next.has(e)).map((e) => ({ id: e, place: next.get(e)! })),
    });
    if (place) setLook((l) => ({ place: place === "home" ? "home" : "window", at: l.at + 1 }));
  };
  const say = (field: string) =>
    errors[field] ? (ANNOUNCEMENTS.problems[errors[field]] ?? errors[field]) : null;
  /** What every field shares: its words, its limits, and what is wrong with it. */
  const field = (key: string, hint?: string) => ({
    id: `${ids}${key}`,
    name: key,
    className: panel.input,
    "aria-invalid": errors[key] ? (true as const) : undefined,
    "aria-describedby":
      [errors[key] ? `${ids}${key}-error` : "", hint ? `${ids}${key}-hint` : ""]
        .filter(Boolean)
        .join(" ") || undefined,
  });
  const wrong = (key: string) =>
    say(key) ? (
      <p id={`${ids}${key}-error`} className={styles.wrong}>
        {say(key)}
      </p>
    ) : null;

  const main = live
    ? "Guardar cambios"
    : startMode === "at"
      ? "Programar"
      : saved?.publishedAt
        ? "Publicar otra vez"
        : "Publicar ahora";

  return (
    <form
      ref={form}
      className={styles.editor}
      /* Nothing is sent by the Enter key: each button says what it does. */
      onSubmit={(event) => event.preventDefault()}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="version" value={saved?.version ?? 0} />
      <input type="hidden" name="layout" value={content.layout} />
      <input type="hidden" name="imageId" value={content.image?.id ?? ""} />
      {inForce ? null : <input type="hidden" name="startMode" value={startMode} />}
      <input type="hidden" name="endMode" value={endMode} />

      <div className={styles.fields}>
        <noscript>
          <p className={panel.flash} data-tone="error">
            Activa JavaScript en el navegador para escribir un anuncio.
          </p>
        </noscript>
        {say("form") ? (
          <p className={panel.flash} data-tone="error" role="alert" tabIndex={-1}>
            {say("form")}
          </p>
        ) : null}

        <fieldset className={`${panel.choices} ${styles.layouts}`}>
          <legend className={`${panel.panelTitle} ${styles.sectionTitle}`}>Cómo es</legend>
          {LAYOUTS.map((l) => (
            <label key={l} className={panel.choice}>
              <input
                type="radio"
                name={`${ids}layout`}
                checked={content.layout === l}
                onChange={() => change({ layout: l })}
              />
              <span className={panel.choiceTitle}>{LAYOUT_NAMES[l]}</span>
            </label>
          ))}
        </fieldset>

        {content.layout === "text" ? null : (
          <ImageField
            image={content.image}
            alone={alone}
            alt={content.imageAlt}
            altField={field("imageAlt", "hint")}
            altWrong={wrong("imageAlt")}
            altHintId={`${ids}imageAlt-hint`}
            wrong={say("image")}
            onImage={(image) => change({ image })}
            onAlt={(imageAlt) => change({ imageAlt })}
          />
        )}

        {alone ? (
          [
            kept("title", content.title),
            kept("message", content.message),
            kept("ctaLabel", content.ctaLabel),
          ]
        ) : (
          <section className={panel.panel} aria-labelledby={`${ids}what`}>
            <h2 id={`${ids}what`} className={`${panel.panelTitle} ${styles.sectionTitle}`}>
              Qué dice
            </h2>
            <div className={`${panel.panelBody} ${styles.stack}`}>
              <div className={panel.label}>
                <label className={panel.labelText} htmlFor={`${ids}title`}>
                  Título
                </label>
                <input
                  {...field("title")}
                  value={content.title}
                  maxLength={LIMITS.title}
                  autoComplete="off"
                  onChange={(e) => change({ title: e.target.value })}
                />
                {wrong("title")}
              </div>
              <div className={panel.label}>
                <label className={panel.labelText} htmlFor={`${ids}message`}>
                  Mensaje
                </label>
                <textarea
                  {...field("message", "hint")}
                  className={panel.textarea}
                  rows={6}
                  value={content.message}
                  maxLength={LIMITS.message}
                  onChange={(e) => change({ message: e.target.value })}
                />
                <p id={`${ids}message-hint`} className={panel.hint}>
                  Deja un renglón vacío para empezar otro párrafo.
                </p>
                {wrong("message")}
              </div>
            </div>
          </section>
        )}

        <section className={panel.panel} aria-labelledby={`${ids}cta`}>
          <h2 id={`${ids}cta`} className={`${panel.panelTitle} ${styles.sectionTitle}`}>
            {alone ? "Al tocar la foto" : "Botón"} <span className={styles.optional}>opcional</span>
          </h2>
          <div className={`${panel.panelBody} ${styles.pair}`}>
            {alone ? null : (
              <div className={panel.label}>
                <label className={panel.labelText} htmlFor={`${ids}ctaLabel`}>
                  Texto del botón
                </label>
                <input
                  {...field("ctaLabel")}
                  value={content.ctaLabel}
                  maxLength={LIMITS.ctaLabel}
                  placeholder="Ver productos"
                  autoComplete="off"
                  onChange={(e) => change({ ctaLabel: e.target.value })}
                />
                {wrong("ctaLabel")}
              </div>
            )}
            <div className={panel.label}>
              <label className={panel.labelText} htmlFor={`${ids}ctaHref`}>
                A dónde lleva
              </label>
              <input
                {...field("ctaHref", "hint")}
                value={content.ctaHref}
                maxLength={LIMITS.ctaHref}
                list={`${ids}pages`}
                placeholder="/productos"
                inputMode="url"
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
                onChange={(e) => change({ ctaHref: e.target.value })}
              />
              <datalist id={`${ids}pages`}>
                {pages.map((p) => (
                  <option key={p.href} value={p.href}>
                    {p.label}
                  </option>
                ))}
              </datalist>
              <p id={`${ids}ctaHref-hint`} className={panel.hint}>
                Escribe para buscar un producto, o pega el enlace.
              </p>
              {wrong("ctaHref")}
            </div>
          </div>
        </section>

        <section className={panel.panel} aria-labelledby={`${ids}effects`}>
          <h2 id={`${ids}effects`} className={`${panel.panelTitle} ${styles.sectionTitle}`}>
            Efectos <span className={styles.optional}>opcional</span>
          </h2>
          <div className={`${panel.panelBody} ${styles.stack}`}>
            <p className={panel.hint}>
              En el anuncio se ven mientras la ventana está abierta. En la portada siguen todo el
              tiempo que el anuncio esté activo, también para quien ya lo cerró.
            </p>
            <ul className={styles.effects}>
              {EFFECTS.map((id) => {
                const place = placed.get(id);
                const name = ANNOUNCEMENTS.effects[id];
                return (
                  <li key={id} className={styles.effect}>
                    <label className={styles.effectName}>
                      <input
                        type="checkbox"
                        role="switch"
                        className={styles.switch}
                        checked={place !== undefined}
                        onChange={(e) => setEffect(id, e.target.checked ? "window" : null)}
                      />
                      {name}
                    </label>
                    {place ? (
                      <fieldset className={styles.places}>
                        <legend className="sr-only">Dónde se ve: {name}</legend>
                        {PLACES.map((p) => (
                          <label key={p} className={styles.place}>
                            <input
                              type="radio"
                              className="sr-only"
                              name={`${ids}place-${id}`}
                              checked={place === p}
                              onChange={() => setEffect(id, p)}
                            />
                            {ANNOUNCEMENTS.places[p]}
                          </label>
                        ))}
                        <input type="hidden" name="effect" value={`${id}:${place}`} />
                      </fieldset>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className={panel.panel} aria-labelledby={`${ids}when`}>
          <h2 id={`${ids}when`} className={`${panel.panelTitle} ${styles.sectionTitle}`}>
            Cuándo se ve
          </h2>
          <div className={`${panel.panelBody} ${styles.stack}`}>
            <p className={panel.hint}>
              Hora del centro de México. Ahora son las{" "}
              <span suppressHydrationWarning>
                {new Date(now).toLocaleTimeString("es-MX", {
                  hour: "numeric",
                  minute: "2-digit",
                  timeZone: "America/Mexico_City",
                })}
              </span>
            </p>
            {inForce ? (
              <p className={panel.sentence}>
                <strong>Empezó</strong> {sentence(`el ${moment(inForce, now)}.`)}
              </p>
            ) : (
              <fieldset className={`${panel.choices} ${styles.two}`}>
                <legend className={panel.labelText}>Empieza</legend>
                <label className={panel.choice}>
                  <input
                    type="radio"
                    name={`${ids}start`}
                    checked={startMode === "now"}
                    onChange={() => setStartMode("now")}
                  />
                  <span className={panel.choiceTitle}>Al publicarlo</span>
                </label>
                <label className={panel.choice}>
                  <input
                    type="radio"
                    name={`${ids}start`}
                    checked={startMode === "at"}
                    onChange={() => setStartMode("at")}
                  />
                  <span className={panel.choiceTitle}>En una fecha</span>
                </label>
              </fieldset>
            )}
            {startMode === "at" && !inForce ? (
              <div className={panel.label}>
                <label className={panel.labelText} htmlFor={`${ids}startsAt`}>
                  Día y hora en que empieza
                </label>
                <input
                  {...field("startsAt")}
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => {
                    setLocal({});
                    setStartsAt(e.target.value);
                  }}
                />
                {wrong("startsAt")}
              </div>
            ) : null}
            <fieldset className={`${panel.choices} ${styles.two}`}>
              <legend className={panel.labelText}>Termina</legend>
              <label className={panel.choice}>
                <input
                  type="radio"
                  name={`${ids}end`}
                  checked={endMode === "never"}
                  onChange={() => setEndMode("never")}
                />
                <span className={panel.choiceTitle}>Cuando lo desactive</span>
              </label>
              <label className={panel.choice}>
                <input
                  type="radio"
                  name={`${ids}end`}
                  checked={endMode === "at"}
                  onChange={() => setEndMode("at")}
                />
                <span className={panel.choiceTitle}>En una fecha</span>
              </label>
            </fieldset>
            {endMode === "at" ? (
              <div className={panel.label}>
                <label className={panel.labelText} htmlFor={`${ids}endsAt`}>
                  Día y hora en que termina
                </label>
                <input
                  {...field("endsAt")}
                  type="datetime-local"
                  value={endsAt}
                  onChange={(e) => {
                    setLocal({});
                    setEndsAt(e.target.value);
                  }}
                />
                {wrong("endsAt")}
              </div>
            ) : null}
            {summary ? (
              <div className={panel.outcome} aria-live="polite">
                {summary}
                {clash.length > 0 ? (
                  <ul className={styles.clash}>
                    {clash.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
            {saved?.publishedAt ? (
              <label className={panel.check}>
                <input type="checkbox" name="again" value="yes" />
                Mostrarlo otra vez a quienes ya lo cerraron
              </label>
            ) : null}
          </div>
        </section>

        <div className={panel.folds}>
          <details className={panel.fold} open={has(start.en ?? NO_WORDS)}>
            <summary>
              <span className={panel.foldText}>
                <span className={panel.foldTitle}>Versión en inglés</span>
                <span className={panel.foldHint}>
                  {alone
                    ? "Solo la descripción. La foto es la misma en los dos sitios."
                    : "Sin ella, el sitio en inglés muestra el texto en español."}
                </span>
              </span>
            </summary>
            <div className={`${panel.foldBody} ${styles.stack}`}>
              {wrong("en")}
              {alone
                ? [
                    kept("titleEn", en.title),
                    kept("messageEn", en.message),
                    kept("ctaLabelEn", en.ctaLabel),
                  ]
                : null}
              {(
                [
                  ["title", "Título en inglés", LIMITS.title],
                  ["message", "Mensaje en inglés", LIMITS.message],
                  ["ctaLabel", "Texto del botón en inglés", LIMITS.ctaLabel],
                  ["imageAlt", "Descripción de la fotografía en inglés", LIMITS.imageAlt],
                ] as const
              )
                .filter(([key]) => (key === "imageAlt" ? content.layout !== "text" : !alone))
                .map(([key, label, max]) => {
                  const shared = {
                    ...field(`${key}En`),
                    lang: "en",
                    value: en[key],
                    maxLength: max,
                    "aria-invalid": errors.en && !en[key] ? (true as const) : undefined,
                    onChange: (e: { target: { value: string } }) => {
                      setLocal({});
                      setEn((t) => ({ ...t, [key]: e.target.value }));
                    },
                  };
                  return (
                    <label key={key} className={panel.label}>
                      <span className={panel.labelText}>{label}</span>
                      {key === "message" ? (
                        <textarea {...shared} className={panel.textarea} rows={5} />
                      ) : (
                        <input {...shared} autoComplete="off" />
                      )}
                    </label>
                  );
                })}
            </div>
          </details>
          <details className={panel.fold}>
            <summary>
              <span className={panel.foldText}>
                <span className={panel.foldTitle}>Nombre en el panel</span>
                <span className={panel.foldHint}>
                  {name || `Si no escribes uno, se usa ${alone ? "la descripción" : "el título"}.`}{" "}
                  Los visitantes no lo ven.
                </span>
              </span>
            </summary>
            <div className={panel.foldBody}>
              <label className={panel.label}>
                <span className={panel.labelText}>Nombre</span>
                <input
                  {...field("name")}
                  value={name}
                  maxLength={LIMITS.name}
                  placeholder="Año nuevo 2027"
                  autoComplete="off"
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
            </div>
          </details>
        </div>
      </div>

      <section className={styles.side} aria-labelledby={`${ids}see`}>
        <h2 id={`${ids}see`} className={panel.panelTitle}>
          Así se verá
        </h2>
        <Preview
          look={look}
          announcement={publicView(
            {
              id,
              edition: 1,
              content: { ...whole, title: whole.title || "Título del anuncio" },
            },
            "es",
          )}
        />
      </section>

      <div className={styles.bar}>
        {live ? null : (
          <button
            type="button"
            className={panel.button}
            data-variant="quiet"
            disabled={pending}
            onClick={() => press("draft")}
          >
            {pending && intent === "draft"
              ? "Un momento…"
              : over
                ? "Guardar sin publicar"
                : "Guardar borrador"}
          </button>
        )}
        <button
          type="button"
          className={panel.button}
          disabled={pending}
          aria-haspopup={live ? undefined : "dialog"}
          onClick={() => press(live ? "save" : "publish")}
        >
          {pending && intent !== "draft" ? "Un momento…" : main}
        </button>
      </div>

      <dialog
        ref={dialog}
        className={panel.dialog}
        aria-labelledby={`${ids}ask`}
        onClick={(event) => {
          if (event.target === event.currentTarget && !pending) event.currentTarget.close();
        }}
      >
        <div className={panel.dialogBody}>
          <h3 id={`${ids}ask`} className={panel.dialogTitle}>
            {live
              ? "¿Guardar estas fechas?"
              : startMode === "at"
                ? "¿Programar este anuncio?"
                : "¿Publicarlo ahora?"}
          </h3>
          <div className={`${panel.dialogText} ${styles.stack}`}>
            <p>{summary}</p>
            {clash.length > 0 ? (
              <>
                <p>
                  <strong>Solo se ve un anuncio a la vez:</strong>
                </p>
                <ul>
                  {clash.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
          <div className={panel.dialogActions}>
            <button
              type="button"
              className={panel.button}
              data-variant="quiet"
              disabled={pending}
              autoFocus
              onClick={() => dialog.current?.close()}
            >
              No, volver
            </button>
            <button
              type="button"
              className={panel.button}
              disabled={pending}
              onClick={() => submit(true, intent)}
            >
              {pending ? "Un momento…" : main}
            </button>
          </div>
        </div>
      </dialog>
    </form>
  );
}

/** Choose, replace or remove the picture, and say what it shows. */
function ImageField({
  image,
  alone,
  alt,
  altField,
  altWrong,
  altHintId,
  wrong,
  onImage,
  onAlt,
}: {
  image: AnnouncementContent["image"];
  alone: boolean;
  alt: string;
  altField: React.ComponentProps<"input">;
  altWrong: React.ReactNode;
  altHintId: string;
  wrong: string | null;
  onImage: (image: AnnouncementContent["image"]) => void;
  onAlt: (alt: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const ids = useId();
  const problem = failed ? ANNOUNCEMENTS.problems[failed] : wrong;

  const choose = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    /* Cleared, so choosing the same file again is a change. */
    input.value = "";
    if (!file) return;
    setBusy(true);
    setFailed(null);
    const result = await uploadImage(file);
    setBusy(false);
    if ("error" in result) setFailed(result.error);
    else onImage(result.image);
  };

  return (
    <section className={panel.panel} aria-labelledby={`${ids}photo`}>
      <h2 id={`${ids}photo`} className={`${panel.panelTitle} ${styles.sectionTitle}`}>
        Fotografía
      </h2>
      <div className={`${panel.panelBody} ${styles.stack}`}>
        <div className={styles.photo}>
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              {...imageSource(image, PANEL_IMAGES)}
              sizes="12rem"
              width={image.width}
              height={image.height}
              alt=""
              className={styles.thumb}
            />
          ) : null}
          <div className={styles.photoActions}>
            <label className={panel.button} data-variant="quiet" data-busy={busy || undefined}>
              {busy ? "Subiendo…" : image ? "Cambiar fotografía" : "Elegir fotografía"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic,image/avif"
                className="sr-only"
                disabled={busy}
                aria-describedby={`${ids}hint`}
                onChange={(e) => void choose(e.currentTarget)}
              />
            </label>
            {image && !busy ? (
              <button type="button" className={panel.linkButton} onClick={() => onImage(null)}>
                Quitar
              </button>
            ) : null}
          </div>
        </div>
        {problem ? (
          <p className={styles.wrong} role="alert" tabIndex={-1}>
            {problem}
          </p>
        ) : null}
        <p id={`${ids}hint`} className={panel.hint}>
          {alone
            ? "Se ve completa, sin recortes. Si lleva letras, que se lean en un teléfono."
            : "Va de fondo y el texto queda encima, abajo al centro. En un teléfono se recortan los lados."}{" "}
          Mejor si mide 1760 píxeles de ancho.
        </p>
        {image ? (
          <div className={panel.label}>
            <label className={panel.labelText} htmlFor={altField.id}>
              Qué se ve en la fotografía
            </label>
            <input
              {...altField}
              value={alt}
              maxLength={LIMITS.imageAlt}
              autoComplete="off"
              onChange={(e) => onAlt(e.target.value)}
            />
            <p id={altHintId} className={panel.hint}>
              {alone
                ? "Se lee en voz alta a quien no puede verla. Si la foto lleva letras, escríbelas aquí."
                : "Se lee en voz alta a quien no puede verla. Por ejemplo: «Un vial de NEOGEN sobre piedra clara»."}
            </p>
            {altWrong}
          </div>
        ) : null}
      </div>
    </section>
  );
}
