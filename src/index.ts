import type { TextlintRuleModule } from "@textlint/types";
import { add, format } from "date-fns";
import { isOption, type Marker, type MatchedText } from "./types.ts";

const fix = (marker: string, rule: Marker, replace: boolean): string => {
  const today = new Date();
  const delta = rule.convertToWeekStart ? Number(format(today, "i")) - 1 : 0;
  const targetDate = add(today, { days: -delta });
  const actualDate = format(add(targetDate, rule.duration ?? {}), rule.format);
  return replace ? actualDate : `${marker}(${actualDate})`;
};

const detect = (
  text: string,
  locale: string,
  markers: Marker[],
): MatchedText[] => {
  const segmenter = new Intl.Segmenter(locale, { granularity: "word" });
  const matches: MatchedText[] = [];
  if (markers.some((m) => RegExp(`(${m.str})[^\(（].*[^\)）]`).test(text))) {
    for (const s of segmenter.segment(text)) {
      if (markers.some((m) => s.segment === m.str)) {
        matches.push({
          text: s.segment,
          index: {
            start: s.index,
            end: s.index + s.segment.length,
          },
        });
      }
    }
  }
  return matches;
};

const reporter: TextlintRuleModule = (
  context,
  options: Record<string, unknown> = {},
) => {
  const { getSource, RuleError, Syntax, report, fixer, locator } = context;

  if (!isOption(options)) {
    throw new Error(
      [
        "Specified option is invalid format:",
        `${JSON.stringify(options, undefined, 2)}`,
      ].join("\n"),
    );
  }

  return {
    [Syntax.Str](node) {
      const text = getSource(node);
      const matches = detect(text, options.lang, options.markers);
      for (const matched of matches) {
        const marker = options.markers.find(
          (e) => e.str === matched.text,
        ) as Marker;
        const replace = marker.replace ?? options.replace ?? false;
        report(
          node,
          new RuleError(`${matched.text} must has actual date within.`, {
            padding: locator.range([matched.index.start, matched.index.end]),
            fix: fixer.replaceTextRange(
              [matched.index.start, matched.index.end],
              fix(matched.text, marker, replace),
            ),
          }),
        );
      }
    },
  };
};

export default { linter: reporter, fixer: reporter };
