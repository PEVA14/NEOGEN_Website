"use client";

import { useEffect, useId, useRef, useState } from "react";

import { imageSource, PUBLIC_IMAGES } from "@/domain/announcement/image";

import { AnnouncementPiece, layoutOf, pictureSizes } from "./AnnouncementPiece";
import styles from "./AnnouncementDialog.module.css";

import type { PublicAnnouncement } from "@/domain/announcement/content";
import type { AnnouncementLabels } from "./AnnouncementPiece";

/** A slow picture is not waited for longer: its place is kept, and it fills in. */
const PICTURE_MS = 4000;
/** Longer than the exit, for a browser that never says it ended. */
const LEAVE_MS = 500;

/**
 * The announcement with its photograph already in the browser, so it opens
 * whole. A picture that cannot be read is left out: the words stand alone, and
 * where there are no words there is nothing to show.
 */
export async function withPicture(a: PublicAnnouncement): Promise<PublicAnnouncement | null> {
  if (!a.image || layoutOf(a) === "text") return a.title ? a : null;
  const alone = a.layout === "photo";
  const { src, srcSet } = imageSource(a.image, PUBLIC_IMAGES);
  const picture = new Image();
  picture.sizes = pictureSizes(a);
  picture.srcset = srcSet;
  picture.src = src;
  const readable = await Promise.race([
    picture.decode().then(
      () => true,
      () => false,
    ),
    new Promise<boolean>((done) => window.setTimeout(() => done(!alone), PICTURE_MS)),
  ]);
  if (readable) return a;
  return alone ? null : { ...a, image: null };
}

/**
 * THE WINDOW AN ANNOUNCEMENT ARRIVES IN — the browser's own modal dialog: it
 * keeps the keyboard and the screen reader inside, answers Escape and gives
 * the focus back. The page behind holds still while it is open.
 *
 * Closing it is remembered at once, before the exit is drawn, so leaving the
 * page in that moment does not bring it back.
 */
export function AnnouncementDialog({
  announcement,
  locale,
  labels,
  onDismiss,
  onClosed,
}: {
  announcement: PublicAnnouncement;
  locale: "es" | "en";
  labels: AnnouncementLabels;
  onDismiss: () => void;
  onClosed: () => void;
}) {
  const id = useId();
  const ids = { title: `${id}-title`, message: `${id}-message` };
  const dialog = useRef<HTMLDialogElement>(null);
  const [leaving, setLeaving] = useState(false);
  const [lost, setLost] = useState(false);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (!node.open) node.showModal();
    node.querySelector<HTMLElement>("[data-announcement-title]")?.focus({ preventScroll: true });
    const page = document.documentElement;
    page.dataset.announcementOpen = "";
    return () => {
      delete page.dataset.announcementOpen;
    };
  }, []);

  useEffect(() => {
    if (!leaving) return;
    /* The page is the visitor's again while the paper fades. */
    delete document.documentElement.dataset.announcementOpen;
    const timer = window.setTimeout(() => dialog.current?.close(), LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  const leave = () => {
    onDismiss();
    setLeaving(true);
  };

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={ids.title}
      aria-describedby={announcement.message ? ids.message : undefined}
      onCancel={(event) => {
        event.preventDefault();
        leave();
      }}
      onClose={() => {
        onDismiss();
        onClosed();
      }}
      onAnimationEnd={(event) => {
        const over = event.target === event.currentTarget.firstElementChild;
        if (leaving && over) event.currentTarget.close();
      }}
    >
      <AnnouncementPiece
        announcement={lost ? { ...announcement, image: null } : announcement}
        imageBase={PUBLIC_IMAGES}
        locale={locale}
        labels={labels}
        ids={ids}
        phase={leaving ? "leave" : "enter"}
        onClose={leave}
        onFollow={leave}
        onPictureLost={() => (announcement.layout === "photo" ? leave() : setLost(true))}
      />
    </dialog>
  );
}
