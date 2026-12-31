import { describe, expect, it } from "vitest";
import { parseChoices } from "./choices";
import { parsePlayed } from "./played";

describe("saved choices", () => {
  it("reads what was saved", () => {
    expect(parseChoices('{"topics":[1,3,8],"minutes":35}')).toEqual({ topics: [1, 3, 8], minutes: 35, lang: "both" });
    expect(parseChoices('{"topics":[1],"minutes":35,"lang":"he"}')).toEqual({ topics: [1], minutes: 35, lang: "he" });
  });

  it("starts empty when nothing is saved or the value is broken", () => {
    expect(parseChoices(null)).toEqual({ topics: [], minutes: null, lang: "both" });
    expect(parseChoices("{not json")).toEqual({ topics: [], minutes: null, lang: "both" });
  });

  it("drops unknown topics, repeats and odd minute counts", () => {
    expect(parseChoices('{"topics":[1,1,99,"x",3],"minutes":37}')).toEqual({ topics: [1, 3], minutes: null, lang: "both" });
    expect(parseChoices('{"topics":[],"minutes":100}')).toEqual({ topics: [], minutes: null, lang: "both" });
    expect(parseChoices('{"topics":[2],"minutes":10}')).toEqual({ topics: [2], minutes: 10, lang: "both" });
    expect(parseChoices('{"topics":[2],"minutes":10,"lang":"fr"}')).toEqual({ topics: [2], minutes: 10, lang: "both" });
  });
});

describe("played episodes (change 4)", () => {
  it("reads the saved ids and drops anything odd", () => {
    expect(parsePlayed("[4,9,4,0,-2,1.5,\"x\",12]")).toEqual([4, 9, 12]);
    expect(parsePlayed(null)).toEqual([]);
    expect(parsePlayed("{oops")).toEqual([]);
  });
});
