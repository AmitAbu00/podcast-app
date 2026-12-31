"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { played as playedStore } from "@/controller/played";
import type { Ranked } from "@/controller/rules";
import { topicById } from "@/model/topics";
import { PlayIcon } from "./icons";
import { PlaySheet } from "./PlaySheet";
import { Screen } from "./parts";
import { t } from "./strings";

type Props = { ep: Ranked; index: number; total: number; drive: number; played: boolean; pills: ReactNode; onAnother: () => void };

// The show's initials, for the placeholder when an episode has no picture: "Planet Money" -> "PM".
export const initials = (show: string) =>
  show
    .split(/\s+/)
    .filter((w) => /^[\p{L}\p{N}]/u.test(w))
    .slice(0, 2)
    .map((w) => [...w][0]!.toUpperCase())
    .join("");

// Change 1: the episode's cover picture, or a placeholder with the show's initials if there is none or it fails to load.
function Cover({ src, show }: { src: string; show: string }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) {
    return (
      <div className="cover cover-ph" role="img" aria-label={t.episode.art(show)}>
        <span>{initials(show)}</span>
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- a static export: next/image would need an image server
  return <img className="cover" src={src} alt={t.episode.art(show)} width={600} height={600} onError={() => setBroken(true)} />;
}

// Change 5: the time now, refreshed every 15 seconds, for "Start now and it ends at 08:47".
function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

const clock = (d: Date) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

// Screen 3 · Your episode (board Episode8)
export function EpisodeCard({ ep, index, total, drive, played, pills, onAnother }: Props) {
  const [sheet, setSheet] = useState(false);
  const now = useNow();
  const dir = ep.lang === "he" ? "rtl" : "ltr";
  const topic = topicById.get(ep.topic_id)?.name.toUpperCase() ?? "";
  const ends = clock(new Date(now.getTime() + ep.minutes * 60_000));

  return (
    <Screen locked={sheet}>
      {pills}
      <div className="eyebrow">
        <span>{t.episode.eyebrow}</span>
        <span>{t.episode.pos(index + 1, total)}</span>
      </div>

      <article key={ep.id} className="episode">
        <div className="minutes-card q-in">
          <Cover key={ep.id} src={ep.artwork} show={ep.show} />
          <div className="mins">
            <span className="n">{ep.minutes}</span>
            <span className="u">{t.episode.minutes}</span>
          </div>
        </div>
        <div className="tags">
          <span>{topic}</span>
          <span className="lang">{t.episode.lang[ep.lang]}</span>
          {played && <span className="lang played">{t.episode.played}</span>}
        </div>
        <h1 className={ep.title.length > 60 ? "ep-title long q-in" : "ep-title q-in"} dir={dir}>
          {ep.title}
        </h1>
        <span className="ep-show q-in2" dir={dir}>
          {ep.show}
        </span>
        <div className="grow" />
        <div className="fit">
          <span>{t.episode.fit(ep.minutes, drive)}</span>
          <div className="track" aria-hidden="true">
            <div className="q-fill" style={{ transform: `scaleX(${Math.min(1, ep.minutes / drive)})` }} />
          </div>
          <span className="ends">{t.episode.endsAt(ends)}</span>
        </div>
      </article>

      <div className="actions">
        <button type="button" className="btn outline q-press" disabled={total < 2} onClick={onAnother}>
          {t.episode.another}
        </button>
        <button type="button" className="btn green play q-press" onClick={() => setSheet(true)}>
          <PlayIcon />
          {t.episode.play}
        </button>
      </div>

      <PlaySheet
        open={sheet}
        title={ep.title}
        show={ep.show}
        url={ep.url}
        onClose={() => setSheet(false)}
        onPlayed={() => playedStore.mark(ep.id)}
      />
    </Screen>
  );
}
