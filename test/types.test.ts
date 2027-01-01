import { ok } from "node:assert";
import { describe, it } from "node:test";
import { isOption } from "../src/types.ts";

describe("test about isOption", () => {
  it("should return true if it receive valid option schema", () => {
    const option = {
      lang: "ja",
      markers: [
        { str: "今日", format: "MM/dd" },
        { str: "明日", format: "MM/dd", duration: { days: 1 } },
        { str: "今週", format: "MM/dd週", convertToWeekStart: true },
        { str: "昨日", format: "MM/dd", replace: true },
      ],
      replace: true,
    };
    ok(isOption(option));
  });

  it("should return false if replace is not a boolean", () => {
    const option = {
      lang: "ja",
      replace: "true",
      markers: [{ str: "今日", format: "MM/dd", replace: "yes" }],
    };
    ok(!isOption(option));
  });

  it("should return false if it receive invalid option schema", () => {
    const option = {
      language: "ja",
      marker: [],
    };
    ok(!isOption(option));
  });
});
