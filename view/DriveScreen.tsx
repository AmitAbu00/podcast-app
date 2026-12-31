"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { choices, useChoices } from "@/controller/choices";
import { clampDrive, DEFAULT_DRIVE, DRIVE_STEP, longest, MAX_DRIVE, MIN_DRIVE, MIN_TOPICS, shortest } from "@/controller/rules";
import { Back, Minus, Plus } from "./icons";
import { Marked, Progress, Screen } from "./parts";
import { t } from "./strings";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ROW = 176;

function Strip({ value }: { value: number }) {
  return (
    <div className="digit" aria-hidden="true">
      <div className="q-strip" style={{ transform: `translateY(${-value * ROW}px)` }}>
        {DIGITS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
    </div>
  );
}

// Screen 2 · Your drive (board Drive8)
export function DriveScreen() {
  const saved = useChoices();
  const router = useRouter();
  const missingTopics = saved !== null && saved.topics.length < MIN_TOPICS;

  useEffect(() => {
    if (missingTopics) router.replace("/topics");
  }, [missingTopics, router]);

  if (!saved || missingTopics) return <Screen />;

  const m = saved.minutes ?? DEFAULT_DRIVE;
  const step = (by: number) => () => choices.setMinutes(clampDrive(m + by));
  const find = () => {
    choices.setMinutes(m); // keeps the default 35 if it was never changed
    router.push("/episode");
  };

  return (
    <Screen>
      <Progress step={2} />
      <div className="drive-head">
        <span className="q-line" style={{ marginLeft: -10 }}>
          <span className="q-rise">
            <Marked on className="big">{t.drive.my}</Marked>
          </span>
        </span>
        <span className="q-line">
          <span className="q-rise takes" style={{ animationDelay: "60ms" }}>{t.drive.takes}</span>
        </span>
        <div className="digits" role="img" aria-label={t.drive.label(m)}>
          <Strip value={Math.floor(m / 10)} />
          <Strip value={m % 10} />
        </div>
        <span className="q-line">
          <span className="q-rise unit" style={{ animationDelay: "180ms" }}>{t.drive.minutes}</span>
        </span>
      </div>

      <div className="grow" />
      {/* Change 3: which language to hear. A sliding pill, like the canvas's segmented controls. */}
      <div role="group" aria-label={t.drive.lang} className="seg">
        <span
          className="seg-pill"
          aria-hidden="true"
          style={{ transform: `translateX(${t.drive.langs.findIndex(([v]) => v === saved.lang) * 100}%)` }}
        />
        {t.drive.langs.map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={saved.lang === value}
            className={saved.lang === value ? "on" : ""}
            onClick={() => choices.setLang(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="stepper">
        <button type="button" className="round outline q-press" aria-label={t.drive.less} disabled={m <= MIN_DRIVE} onClick={step(-DRIVE_STEP)}>
          <Minus />
        </button>
        <div className="track" aria-hidden="true">
          <div className="q-fill" style={{ transform: `scaleX(${(m - MIN_DRIVE) / (MAX_DRIVE - MIN_DRIVE)})` }} />
        </div>
        <button type="button" className="round solid q-press" aria-label={t.drive.more} disabled={m >= MAX_DRIVE} onClick={step(DRIVE_STEP)}>
          <Plus />
        </button>
      </div>
      <p className="mirror" aria-live="polite">{t.drive.mirror(shortest(m), longest(m))}</p>

      <div className="row">
        <Link href="/topics" className="round outline" aria-label={t.drive.back}>
          <Back />
        </Link>
        <button type="button" className="pill-cta dark grow" onClick={find}>{t.drive.find}</button>
      </div>
    </Screen>
  );
}
