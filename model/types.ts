// The two tables the notebook writes (public/data/topics.json and episodes.json).

export type Lang = "en" | "he";

export type Topic = {
  id: number;
  slug: string;
  name: string;
};

export type Episode = {
  id: number;
  topic_id: number;
  title: string;
  show: string;
  minutes: number;
  published: string; // YYYY-MM-DD
  score: number; // 0 to 100, computed in the notebook
  url: string; // the episode's Apple Podcasts page
  lang: Lang;
  artwork: string; // the cover picture's address, or "" when there is none (the app draws a placeholder)
};
