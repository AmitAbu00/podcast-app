import requests, pandas as pd, time

shows = ["Planet Money", "Stuff You Should Know", "עושים היסטוריה"]
rows = []
for name in shows:
    found = requests.get("https://itunes.apple.com/search", timeout=20, params={
        "term": name, "media": "podcast", "country": "IL", "limit": 1})
    found.raise_for_status()
    if not found.json()["results"]:
        print("Not found:", name)
        continue
    show = found.json()["results"][0]
    time.sleep(3)
    eps = requests.get("https://itunes.apple.com/lookup", timeout=20, params={
        "id": show["collectionId"], "entity": "podcastEpisode",
        "country": "IL", "limit": 50})
    eps.raise_for_status()
    for ep in eps.json()["results"]:
        if ep.get("kind") == "podcast-episode":
            rows.append({"show": show["collectionName"], "title": ep.get("trackName"),
                         "ms": ep.get("trackTimeMillis"), "date": ep.get("releaseDate"),
                         "url": ep.get("trackViewUrl")})
    time.sleep(3)

df = pd.DataFrame(rows, columns=["show", "title", "ms", "date", "url"])
df["minutes"] = (pd.to_numeric(df["ms"]) / 60000).round()
print("Episodes:", len(df))
if len(df):
    print("With a length:", round(df["minutes"].notna().mean() * 100), "percent")
    print(df.groupby("show")["minutes"].describe()[["count", "min", "50%", "max"]])
df.head(10)
