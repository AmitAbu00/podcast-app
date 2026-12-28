"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchEpisodes } from "@/model/episodes";
import { TOPICS } from "@/model/topics";
import type { Episode } from "@/model/types";

export type Load = { status: "loading" } | { status: "error" } | { status: "ready"; episodes: Episode[] };

const topicIds = new Set(TOPICS.map((t) => t.id));
// One download per visit: going back and forth between screens doesn't load the file again.
let cached: Promise<Episode[]> | null = null;

export function useEpisodes(): Load & { retry: () => void } {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    cached ??= fetchEpisodes(topicIds);
    cached.then(
      (episodes) => live && setLoad({ status: "ready", episodes }),
      () => {
        cached = null;
        if (live) setLoad({ status: "error" });
      },
    );
    return () => {
      live = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setLoad({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  return { ...load, retry };
}
