import { add, format } from "date-fns";
import textlintTester from "textlint-tester";
import rule from "../src/index.ts";

// textlint-tester is CommonJS and exposes the class as `exports.default`, which
// Node's ESM interop surfaces as a property of the default import.
const TextLintTester = textlintTester.default;

const tester = new TextLintTester();
const today = new Date();
const todayText = format(today, "MM/dd");
const tomorrowText = format(add(today, { days: 1 }), "MM/dd");

tester.run("If no text is checked, should pass", rule, {
  valid: [
    {
      text: "sample text",
      options: { lang: "ja", markers: [] },
    },
  ],
});

tester.run("If text is normal, should pass", rule, {
  valid: [
    {
      text: "吾輩は猫である。名前はまだない。",
      options: { lang: "ja", markers: [{ str: "今日", format: "MM/dd" }] },
    },
  ],
});

tester.run("If text is bracketed with harf-width bracket, should pass", rule, {
  valid: [
    {
      text: "今日(09/09)対応予定",
      options: { lang: "ja", markers: [{ str: "今日", format: "MM/dd" }] },
    },
  ],
});

tester.run("If text is bracketed with full-width bracket, should pass", rule, {
  valid: [
    {
      text: "今日（09/09）対応予定",
      options: { lang: "ja", markers: [{ str: "今日", format: "MM/dd" }] },
    },
  ],
});

tester.run("If text is unmatched with rule, should pass", rule, {
  valid: [
    {
      text: "今日対応予定",
      options: { lang: "ja", markers: [{ str: "明日", format: "MM/dd" }] },
    },
  ],
});

tester.run("If text is matched but it is not date text, should pass", rule, {
  valid: [
    {
      text: "今日子さん",
      options: { lang: "ja", markers: [{ str: "今日", format: "MM/dd" }] },
    },
  ],
});

tester.run("If text has date without actual date, should fail", rule, {
  invalid: [
    {
      text: "今日対応予定",
      options: {
        lang: "ja",
        markers: [{ str: "今日", format: "MM/dd" }],
      },
      errors: [
        {
          loc: {
            start: { line: 1, column: 1 },
            end: { line: 1, column: 3 },
          },
        },
      ],
    },
  ],
});

tester.run("If text is matched multiply, should fail multiply", rule, {
  invalid: [
    {
      text: "今日と明日",
      options: {
        lang: "ja",
        markers: [
          { str: "今日", format: "MM/dd" },
          { str: "明日", format: "MM/dd", duration: { days: 1 } },
        ],
      },
      errors: [
        {
          loc: {
            start: { line: 1, column: 1 },
            end: { line: 1, column: 3 },
          },
        },
        {
          loc: {
            start: { line: 1, column: 4 },
            end: { line: 1, column: 6 },
          },
        },
      ],
    },
  ],
});

tester.run(
  "If replace option is not specified, should keep relative word",
  rule,
  {
    invalid: [
      {
        text: "今日対応予定",
        options: {
          lang: "ja",
          markers: [{ str: "今日", format: "MM/dd" }],
        },
        errors: [
          {
            loc: {
              start: { line: 1, column: 1 },
              end: { line: 1, column: 3 },
            },
          },
        ],
        output: `今日(${todayText})対応予定`,
      },
    ],
  },
);

tester.run(
  "If top-level replace option is true, should replace relative word",
  rule,
  {
    invalid: [
      {
        text: "今日対応予定",
        options: {
          lang: "ja",
          replace: true,
          markers: [{ str: "今日", format: "MM/dd" }],
        },
        errors: [
          {
            loc: {
              start: { line: 1, column: 1 },
              end: { line: 1, column: 3 },
            },
          },
        ],
        output: `${todayText}対応予定`,
      },
    ],
  },
);

tester.run(
  "If marker replace option is true, should replace relative word",
  rule,
  {
    invalid: [
      {
        text: "今日と明日",
        options: {
          lang: "ja",
          markers: [
            { str: "今日", format: "MM/dd", replace: true },
            { str: "明日", format: "MM/dd", duration: { days: 1 } },
          ],
        },
        errors: [
          {
            loc: {
              start: { line: 1, column: 1 },
              end: { line: 1, column: 3 },
            },
          },
          {
            loc: {
              start: { line: 1, column: 4 },
              end: { line: 1, column: 6 },
            },
          },
        ],
        output: `${todayText}と明日(${tomorrowText})`,
      },
    ],
  },
);

tester.run("If marker replace option overrides top-level option", rule, {
  invalid: [
    {
      text: "今日と今週",
      options: {
        lang: "ja",
        replace: true,
        markers: [
          { str: "今日", format: "MM/dd", replace: false },
          { str: "今週", format: "MM/dd週", convertToWeekStart: true },
        ],
      },
      errors: [
        {
          loc: {
            start: { line: 1, column: 1 },
            end: { line: 1, column: 3 },
          },
        },
        {
          loc: {
            start: { line: 1, column: 4 },
            end: { line: 1, column: 6 },
          },
        },
      ],
      output: `今日(${todayText})と${format(add(today, { days: -(Number(format(today, "i")) - 1) }), "MM/dd週")}`,
    },
  ],
});
