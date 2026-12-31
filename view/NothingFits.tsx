"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useState } from "react";
import { type LangChoice, longest, shortest, type Suggestion } from "@/controller/rules";
import { Marked, Screen } from "./parts";
import { t } from "./strings";

type Props = { drive: number; lang: LangChoice; chosen: number; offers: Suggestion[]; pills: ReactNode; onAdd: (ids: number[]) => void };

// Nothing fits (board NoMatch8): say why, and offer topics that do have an episode of this length.
export function NothingFits({ drive, lang, chosen, offers, pills, onAdd }: Props) {
  // As on the board, the topic with the most episodes comes highlighted.
  const [on, setOn] = useState<number[]>(offers[0] ? [offers[0].topic.id] : []);
  const lo = shortest(drive), hi = longest(drive);

  return (
    <Screen>
      {pills}
      <h1 className="title-56 q-in">{t.nothing.title(drive)}</h1>
      <p className="body-17">{offers.length ? t.nothing.body(chosen, lo, hi, t.nothing.langWord[lang]) : t.nothing.bodyNone(lo, hi, t.nothing.langWord[lang])}</p>

      {offers.length > 0 && (
        <div role="group" aria-label={t.nothing.group} className="offer-list">
          {offers.map(({ topic, count }) => {
            const is = on.includes(topic.id);
            return (
              <button
                key={topic.id}
                type="button"
                className="offer"
                aria-pressed={is}
                onClick={() => setOn(is ? on.filter((x) => x !== topic.id) : [...on, topic.id])}
              >
                <Marked on={is}>{topic.name}</Marked>
                <span className="count">{t.nothing.count(count)}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="grow" />
      <div className="row">
        <Link href="/drive" className="btn outline q-press">
          {t.nothing.changeTime}
        </Link>
        {offers.length > 0 &&
          (on.length > 0 ? (
            <button type="button" className="btn green q-press" onClick={() => onAdd(on)}>
              {t.nothing.show}
            </button>
          ) : (
            <span className="btn grey" aria-disabled="true">
              {t.nothing.pick}
            </span>
          ))}
      </div>
    </Screen>
  );
}
