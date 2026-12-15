const test = require("node:test");
const assert = require("node:assert/strict");
const { dictionary, poems, scan } = require("../app/fengya/meter.ts");
const { ps, cl } = require("../public/hanmo/rhyme.json");
const dict = dictionary(ps);
test("Historical rhyme tables include entering tones and preserve alternatives", () => {
  assert.equal(new Set(ps.map((g) => g[0])).size, 106);
  assert(ps.some((g) => g[0] === "上声三讲"));
  assert.equal(new Set(cl.map((g) => g[0].split("部")[0])).size, 19);
  assert.equal(dict.get("白")[0][1], "仄");
  const point = scan(["重"], dict, undefined, {})[0].row[0];
  assert.equal(point.tone, "多");
  assert.equal(
    scan(["重"], dict, undefined, { [point.key]: "上平二冬" })[0].row[0].tone,
    "平",
  );
});
test("Regular forms retain the fifth line and mark even rhyme positions", () => {
  assert.equal(poems.length, 16);
  for (const [name, , desc, lines] of poems) {
    assert.equal(lines.length, name.endsWith("律") ? 8 : 4);
    assert.equal(lines[0][0][0], desc[0]);
    assert.equal(lines[0][1] === "韵", !desc.includes("不"));
    lines.forEach(([s, end], i) => {
      assert.equal(s.length, name.startsWith("五") ? 5 : 7);
      if (i) assert.equal(end, i % 2 ? "韵" : "句");
    });
    if (lines.length === 8) assert.equal(lines[4][1], "句");
  }
});
test("Do not flag unknown characters or changes of rhyme", () => {
  const pattern = [
    "",
    "",
    "",
    [
      ["平", "韵"],
      ["平", "韵"],
    ],
  ];
  assert(scan(["东", "江"], dict, pattern, {})[1].mismatch);
  pattern[2] = "换韵";
  assert(!scan(["东", "江"], dict, pattern, {})[1].mismatch);
  assert(!scan(["字"], new Map(), pattern, {})[0].row[0].wrong);
});
