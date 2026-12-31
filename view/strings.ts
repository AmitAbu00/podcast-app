// Every word on screen, copied from canvas v8. Change copy here, not in the screens.

const mins = (n: number) => `${n} ${n === 1 ? "minute" : "minutes"}`;

export const t = {
  appName: "A podcast for the drive",
  appLine: "Pick topics once, say how long the drive is, and get one episode that ends around when you park.",
  step: (n: number) => `${n} of 2`,

  topics: {
    title: "What are you into?",
    lede: "Tap a word to highlight it. Three or more.",
    group: "Topics",
    mixNone: "Nothing highlighted yet.",
    mix: (names: string[]) => `Your mix: ${names.join(", ")}`,
    pickAll: "Pick 3 topics",
    pickMore: (n: number) => `Pick ${n} more`,
    go: "Continue",
    goLabel: "Continue to your drive",
  },

  drive: {
    my: "My drive",
    takes: "takes",
    minutes: "minutes.",
    label: (m: number) => `${m} minutes`,
    less: "5 minutes less",
    more: "5 minutes more",
    mirror: (lo: number, hi: number) => `We'll look for episodes of ${lo} to ${hi} minutes, so they end around when you park.`,
    back: "Back to topics",
    lang: "Language",
    langs: [
      ["both", "Both"],
      ["en", "English"],
      ["he", "Hebrew"],
    ] as const,
    find: "Find my episode",
  },

  pills: {
    drive: (m: number) => `${m} min drive`,
    driveLabel: (m: number) => `Your drive, ${m} minutes. Change it`,
    topics: (n: number) => `${n} topics`,
    topicsLabel: (n: number) => `${n} topics. Change them`,
  },

  episode: {
    eyebrow: "YOUR EPISODE",
    pos: (i: number, n: number) => `${i} OF ${n}`,
    minutes: "minutes",
    lang: { en: "ENGLISH", he: "HEBREW" } as const,
    fit: (minutes: number, drive: number) => {
      const gap = drive - minutes;
      if (gap > 0) return `Ends ${mins(gap)} before you park`;
      if (gap === 0) return "Ends right as you park";
      return `Runs ${mins(-gap)} past your drive`;
    },
    another: "Another",
    play: "Play",
    played: "PLAYED",
    art: (show: string) => `Cover of ${show}`,
    endsAt: (time: string) => `Start now and it ends at ${time}`,
  },

  sheet: {
    title: "Play it in",
    line: "Start it before you set off.",
    apple: "Apple Podcasts",
    appleLine: "Opens this episode",
    spotify: "Spotify",
    spotifyLine: "Searches for it by name",
    notNow: "Not now",
  },

  finding: (m: number) => `Finding your ${m} minutes`,

  error: {
    title: "The episodes didn't load.",
    body: "Check your connection and try again. Your topics and your drive time are saved on this phone.",
    retry: "Try again",
  },

  nothing: {
    title: (m: number) => `Nothing fits ${m} minutes.`,
    body: (n: number, lo: number, hi: number, lang = "") =>
      `Your ${n} topics have no ${lang}episode of ${lo} to ${hi} minutes. These ones do. Tap one to add it.`,
    bodyNone: (lo: number, hi: number, lang = "") =>
      `No topic has ${lang ? `a ${lang}` : "an "}episode of ${lo} to ${hi} minutes. Try a different drive time${lang ? " or language" : ""}.`,
    langWord: { both: "", en: "English ", he: "Hebrew " } as const,
    group: "Topics that have an episode",
    count: (n: number) => `${n} ${n === 1 ? "episode" : "episodes"}`,
    changeTime: "Change time",
    show: "Show my episode",
    pick: "Pick a topic",
  },

  notFound: {
    title: "This page doesn't exist.",
    body: "Let's get you to your episode.",
    start: "Start",
  },
};

export const spotifySearch = (title: string, show: string) =>
  `https://open.spotify.com/search/${encodeURIComponent(`${title} ${show}`)}`;
