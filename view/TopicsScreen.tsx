"use client";

import { useRouter } from "next/navigation";
import { choices, useChoices } from "@/controller/choices";
import { MIN_TOPICS } from "@/controller/rules";
import { TOPICS } from "@/model/topics";
import { Tick } from "./icons";
import { Marked, Progress, Screen } from "./parts";
import { t } from "./strings";

// Screen 1 · Topics (board Topics8)
export function TopicsScreen() {
  const saved = useChoices();
  const router = useRouter();
  if (!saved) return <Screen />;

  const picked = saved.topics;
  const n = picked.length;
  const names = TOPICS.filter((topic) => picked.includes(topic.id)).map((topic) => topic.name);
  const canGo = n >= MIN_TOPICS;
  const cta = canGo ? t.topics.go : n === 0 ? t.topics.pickAll : t.topics.pickMore(MIN_TOPICS - n);

  return (
    <Screen>
      <Progress step={1} />
      <h1 className="title-30">{t.topics.title}</h1>
      <p className="lede">{t.topics.lede}</p>

      <div role="group" aria-label={t.topics.group} className="topic-list">
        {TOPICS.map((topic, i) => {
          const on = picked.includes(topic.id);
          return (
            <button key={topic.id} type="button" className="topic" aria-pressed={on} onClick={() => choices.toggleTopic(topic.id)}>
              <span className="q-rise" style={{ animationDelay: `${60 + i * 45}ms` }}>
                <Marked on={on}>{topic.name}</Marked>
              </span>
              <span className={on ? "tick q-tick on" : "tick q-tick"} aria-hidden="true">
                <Tick />
              </span>
            </button>
          );
        })}
      </div>

      <div className="grow" />
      <p className="mix" aria-live="polite">
        {n ? t.topics.mix(names) : t.topics.mixNone}
      </p>
      <button
        type="button"
        className="fill-cta"
        disabled={!canGo}
        aria-label={canGo ? t.topics.goLabel : undefined}
        onClick={() => router.push("/drive")}
      >
        <span className="fill q-fill" aria-hidden="true" style={{ transform: `scaleX(${Math.min(n, MIN_TOPICS) / MIN_TOPICS})` }} />
        <span className="label">{cta}</span>
      </button>
    </Screen>
  );
}
