import Link from "next/link";
import type { ReactNode } from "react";
import { Pencil } from "./icons";
import { t } from "./strings";

export function Screen({ children, locked = false }: { children?: ReactNode; locked?: boolean }) {
  return <main className={locked ? "screen locked" : "screen"}>{children}</main>;
}

export function Progress({ step }: { step: 1 | 2 }) {
  return (
    <div className="progress">
      <div className="progress-bars" aria-hidden="true">
        <i className="on" />
        <i className={step === 2 ? "on" : ""} />
      </div>
      <span>{t.step(step)}</span>
    </div>
  );
}

// The two pills on top of screen 3: change the drive or the topics.
export function Pills({ drive, topics }: { drive: number; topics: number }) {
  return (
    <div className="pills">
      <Link href="/drive" className="pill" aria-label={t.pills.driveLabel(drive)}>
        {t.pills.drive(drive)} <Pencil />
      </Link>
      <Link href="/topics" className="pill" aria-label={t.pills.topicsLabel(topics)}>
        {t.pills.topics(topics)} <Pencil />
      </Link>
    </div>
  );
}

// A word with the green highlighter behind it.
export function Marked({ on, children, className }: { on: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={className ? `marked ${className}` : "marked"}>
      <span className={on ? "mark q-mark on" : "mark q-mark"} aria-hidden="true" />
      <span className="word">{children}</span>
    </span>
  );
}
