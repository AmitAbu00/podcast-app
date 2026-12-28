"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useChoices } from "@/controller/choices";
import { MIN_TOPICS } from "@/controller/rules";
import { Screen } from "./parts";

// "/": coming back opens straight on your episode; otherwise setup starts.
export function Start() {
  const saved = useChoices();
  const router = useRouter();
  useEffect(() => {
    if (!saved) return;
    router.replace(saved.topics.length < MIN_TOPICS ? "/topics" : saved.minutes === null ? "/drive" : "/episode");
  }, [saved, router]);
  return <Screen />;
}
