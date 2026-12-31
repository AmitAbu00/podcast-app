"use client";

import { useEffect, useRef } from "react";
import { Chevron } from "./icons";
import { spotifySearch, t } from "./strings";

type Props = { open: boolean; title: string; show: string; url: string; onClose: () => void; onPlayed: () => void };

// Screen 4 · Play it in: the sheet over the episode (board Listen8).
export function PlaySheet({ open, title, show, url, onClose, onPlayed }: Props) {
  // Opening the episode in either app counts as played (change 4).
  const go = () => {
    onPlayed();
    onClose();
  };
  const first = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    first.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      <div className={open ? "scrim on" : "scrim"} onClick={onClose} aria-hidden="true" />
      <div className={open ? "sheet on" : "sheet"} role="dialog" aria-modal="true" aria-label={t.sheet.title} inert={!open}>
        <span className="handle" aria-hidden="true" />
        <h2>{t.sheet.title}</h2>
        <p>{t.sheet.line}</p>
        <a ref={first} className="app-link q-press" href={url} target="_blank" rel="noopener noreferrer" onClick={go}>
          <span>
            <b>{t.sheet.apple}</b>
            <small>{t.sheet.appleLine}</small>
          </span>
          <Chevron />
        </a>
        <a className="app-link q-press" href={spotifySearch(title, show)} target="_blank" rel="noopener noreferrer" onClick={go}>
          <span>
            <b>{t.sheet.spotify}</b>
            <small>{t.sheet.spotifyLine}</small>
          </span>
          <Chevron />
        </a>
        <button type="button" className="not-now" onClick={onClose}>
          {t.sheet.notNow}
        </button>
      </div>
    </>
  );
}
