const test = require("node:test");
const assert = require("node:assert/strict");
const { fresh, view, advance } = require("../app/pastimes/hall/engine.ts");
const { bank, grade, explain } = require("../app/pastimes/hall/canon.ts");
const { newTable, submit } = require("../app/pastimes/hall/together.ts");
test("Ink draws five authors and opens source links after both answers", () => {
  let g = newTable(7, -1, true);
  assert.equal(new Set(g.deck.map((q) => bank[q.n][1])).size, 5);
  for (const q of g.deck) {
    assert.equal(new Set(q.names).size, 8);
    const rev = g.round * 2 + 1;
    const right = q.names.indexOf(bank[q.n][1]);
    assert(right >= 0);
    const first = submit(g, 0, { index: right }, rev, rev);
    assert.deepEqual(view(first), view(g));
    g = submit(first, 1, { index: (right + 1) % 8 }, rev, rev + 1);
    assert.equal(view(g).readings.length, g.round);
    assert.match(g.log, /时代 \+\d+/);
  }
  assert.equal(g.score[0], 500);
  assert(g.score[1] < 500);
});
test("Each itemized award agrees with the score", () => {
  const s = grade("王维", "孟浩然");
  const parts = explain("王维", "孟浩然").match(/\+\d+/g).map(Number);
  assert.equal(
    parts.reduce((a, b) => a + b),
    s.points,
  );
  for (const id of [5, 6, 7]) {
    const g = fresh(id);
    assert.deepEqual(view(g).readings, []);
    const next = advance(g, 0);
    if (id !== 6) assert.equal(view(next).readings.length, 1);
  }
});
