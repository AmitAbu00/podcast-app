import { describe, expect, it } from "vitest";
import { parseChoices } from "./choices";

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
