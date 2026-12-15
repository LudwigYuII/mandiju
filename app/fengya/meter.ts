export type Group = [string, string, string];
export type Pattern = [string, string, string, [string, string][]];
export function dictionary(groups: Group[]) {
  const map = new Map<string, Group[]>();
  for (const group of groups)
    for (const c of group[2]) {
      const options = map.get(c) || [];
      options.push(group);
      map.set(c, options);
    }
  return map;
}
export function poem(
  size: number,
  verse: boolean,
  flat: boolean,
  first: boolean,
): Pattern {
  const basic = ["仄仄平平仄", "平平仄仄平", "平平平仄仄", "仄仄仄平平"];
  const order = flat === (size === 5) ? [2, 3, 0, 1] : [0, 1, 2, 3];
  if (first) order[0] = order[0] === 0 ? 3 : 1;
  const lines = Array.from(
    { length: verse ? 8 : 4 },
    (_, i): [string, string] => {
      const n = i === 4 ? (order[1] === 3 ? 2 : 0) : order[i % 4];
      const s = basic[n];
      return [
        (size === 7 ? (s[0] === "平" ? "仄仄" : "平平") : "") + s,
        (i === 0 && first) || i % 2 === 1 ? "韵" : "句",
      ];
    },
  );
  return [
    (size === 5 ? "五" : "七") + (verse ? "律" : "绝"),
    "",
    (flat ? "平" : "仄") + "起" + (first ? "首句入韵" : "首句不入韵"),
    lines,
  ];
}
export const poems = [5, 7].flatMap((n) =>
  [false, true].flatMap((v) =>
    [false, true].flatMap((p) => [false, true].map((r) => poem(n, v, p, r))),
  ),
);
export function scan(
  letters: string[],
  dict: Map<string, Group[]>,
  pattern: Pattern | undefined,
  choices: Record<string, string>,
) {
  const points = letters.map((line, i) =>
    [...line].map((c, j) => {
      const key = i + "-" + j + "-" + line,
        options = dict.get(c) || [],
        one =
          options.find((r) => r[0] === choices[key]) ||
          (options.length === 1 ? options[0] : undefined);
      const tone =
        one?.[1] ||
        (options.length && options.every((r) => r[1] === options[0][1])
          ? options[0][1]
          : options.length
            ? "多"
            : "?");
      const want = pattern?.[3][i]?.[0][j];
      return {
        key,
        options,
        one,
        tone,
        want,
        c,
        wrong:
          !!want &&
          want !== "中" &&
          ["平", "仄"].includes(tone) &&
          tone !== want,
      };
    }),
  );
  const feet = points.map((line, i) =>
    pattern?.[3][i]?.[1] === "韵" ? line.at(-1)?.one?.[0] : undefined,
  );
  const ends = pattern?.[3]
    .filter(([, tag]) => tag === "韵")
    .map(([s]) => s.at(-1));
  const compare =
    ends &&
    new Set(ends).size === 1 &&
    !pattern?.[3].some(([, tag]) => !["句", "韵", "读", "叠"].includes(tag)) &&
    !/[换叶转]/.test(pattern?.[2] || "");
  const base = feet.find(Boolean);
  return points.map((row, i) => ({
    row,
    mismatch: !!compare && !!feet[i] && feet[i] !== base,
  }));
}
