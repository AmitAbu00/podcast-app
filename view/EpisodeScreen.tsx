"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { choices, useChoices } from "@/controller/choices";
import { MIN_TOPICS, pickEpisodes, playedLast, suggestTopics } from "@/controller/rules";
import { played } from "@/controller/played";
import { useEpisodes } from "@/controller/useEpisodes";
import { TOPICS } from "@/model/topics";
import { EpisodeCard } from "./EpisodeCard";
import { Finding, LoadError } from "./States";
import { NothingFits } from "./NothingFits";
import { Pills, Screen } from "./parts";

// Screen 3 · Your episode, and every state it can be in (boards Episode8, Loading8, Error8, NoMatch8, Listen8).
export function EpisodeScreen() {
  const saved = useChoices();
  const router = useRouter();
  const load = useEpisodes();
  // Change 4: what this phone already played, read once so the list doesn't reshuffle while the user is on it.
  const [heard] = useState(played.ids);

  const go = saved === null ? null : saved.topics.length < MIN_TOPICS ? "/topics" : saved.minutes === null ? "/drive" : null;
  useEffect(() => {
    if (go) router.replace(go);
  }, [go, router]);

  const drive = saved?.minutes ?? 0;
  const topics = saved?.topics ?? [];
  const lang = saved?.lang ?? "both";
  const episodes = load.status === "ready" ? load.episodes : null;
  const topicKey = topics.join(",");
  const ranked = useMemo(
    () =>
      episodes ? playedLast(pickEpisodes(episodes, topicKey ? topicKey.split(",").map(Number) : [], drive, lang), heard) : [],
    [episodes, topicKey, drive, lang, heard],
  );

  if (!saved || go) return <Screen />;

  const pills = <Pills drive={drive} topics={topics.length} />;

  if (load.status === "loading") return <Finding drive={drive} pills={pills} />;
  if (load.status === "error") return <LoadError pills={pills} onRetry={load.retry} />;

  if (ranked.length === 0) {
    const offers = suggestTopics(load.episodes, TOPICS, topics, drive, lang);
    return (
      <NothingFits
        key={`${topicKey}|${drive}|${lang}`}
        drive={drive}
        lang={lang}
        chosen={topics.length}
        offers={offers}
        pills={pills}
        onAdd={(ids) => choices.addTopics(ids)}
      />
    );
  }

  // A new ranking (other topics or minutes) starts again at its best episode.
  return <Ranked key={`${topicKey}|${drive}|${lang}`} ranked={ranked} drive={drive} pills={pills} heard={heard} />;
}

type RankedProps = { ranked: ReturnType<typeof pickEpisodes>; drive: number; pills: React.ReactNode; heard: ReadonlySet<number> };

function Ranked({ ranked, drive, pills, heard }: RankedProps) {
  const [i, setI] = useState(0);
  const ep = ranked[i % ranked.length]!;
  return (
    <EpisodeCard
      ep={ep}
      index={i % ranked.length}
      total={ranked.length}
      drive={drive}
      pills={pills}
      played={heard.has(ep.id)}
      onAnother={() => setI((n) => (n + 1) % ranked.length)}
    />
  );
}
