import Link from "next/link";
import type { ReactNode } from "react";
import { Screen } from "./parts";
import { t } from "./strings";

// Finding your episode (board Loading8): the episodes file is on its way.
export function Finding({ drive, pills }: { drive: number; pills: ReactNode }) {
  return (
    <Screen>
      {pills}
      <div className="eyebrow">
        <span>{t.episode.eyebrow}</span>
      </div>
      <div className="ghost-card">
        <p role="status">{t.finding(drive)}</p>
      </div>
      <div className="ghost-lines" aria-hidden="true">
        <i style={{ width: 110, height: 16, borderRadius: 8 }} />
        <i style={{ width: 330, height: 34, borderRadius: 12 }} />
        <i style={{ width: 230, height: 34, borderRadius: 12 }} />
        <i style={{ width: 150, height: 18, borderRadius: 9 }} />
      </div>
      <div className="grow" />
      <div className="track" aria-hidden="true">
        <div className="q-bar" />
      </div>
      <div className="ghost-row" aria-hidden="true">
        <i style={{ flex: 1 }} />
        <i style={{ flex: 1.4 }} />
      </div>
    </Screen>
  );
}

// The episodes didn't load (board Error8): try again without setting up twice.
export function LoadError({ pills, onRetry }: { pills: ReactNode; onRetry: () => void }) {
  return (
    <Screen>
      {pills}
      <h1 className="title-56 q-in">{t.error.title}</h1>
      <p className="body-17">{t.error.body}</p>
      <div className="grow" />
      <button type="button" className="btn dark q-press" onClick={onRetry}>
        {t.error.retry}
      </button>
    </Screen>
  );
}

// Not found: not on the canvas, built in the Error8 layout.
export function NotFound() {
  return (
    <Screen>
      <h1 className="title-56 q-in" style={{ marginTop: 92 }}>{t.notFound.title}</h1>
      <p className="body-17">{t.notFound.body}</p>
      <div className="grow" />
      <Link href="/" className="btn dark q-press">
        {t.notFound.start}
      </Link>
    </Screen>
  );
}
