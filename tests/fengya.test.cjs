const test = require("node:test");
const assert = require("node:assert/strict");
const { newTable, submit } = require("../app/pastimes/hall/together.ts");
const { view } = require("../app/pastimes/hall/engine.ts");
const { stops } = require("../app/pastimes/hall/su.ts");
const { sample, images } = require("../app/fengya/atlas.ts");
test("Only fixed writing prompts can enter the composer", () => {
  assert.equal(sample(""), "");
  assert.equal(sample("abc"), "");
  assert.equal(sample("12"), "");
  images.forEach((a, i) => assert.ok(sample(String(i)).includes(a[0])));
});
test("Both paths in all seven chapters support alternating and shared play", () => {
  for (const together of [true, false])
    for (const branch of [0, 1]) {
      let g = newTable(11, -1, together),
        rev = 1;
      for (const stop of stops) {
        const seat = together ? 1 : 0;
        g = submit(g, seat, { index: branch }, rev, rev++);
        const index = view(g).buttons.indexOf(stop[4 + 6 * branch]);
        assert(index >= 0);
        assert.equal(submit(g, 1 - seat, { index: 0 }, rev - 1, rev), null);
        g = submit(g, 1 - seat, { index }, rev, rev++);
      }
      assert.equal(g.review.length, 7);
      assert.equal(g.bag.length, 7);
      assert.equal(view(g).buttons.length, 0);
      assert(g.over);
    }
});
