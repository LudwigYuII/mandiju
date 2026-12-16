const test = require("node:test"),
  assert = require("node:assert/strict");
const { start, step } = require("../app/lanting/stream.ts");
test("Solo, six seats, turn enforcement, retained quote indices, end of scroll", () => {
  for (const seats of [1, 2, 3, 6]) {
    let g = { ...start(), seats };
    assert.equal(step(g, 0, "write", "  "), null);
    assert.equal(step(g, 0, "write", "字".repeat(121)), null);
    for (let i = 0; i < 60; i++) {
      assert.equal(step(g, g.cup + 1, "pass", ""), null);
      g = step(g, i % seats, ["write", "page", "pass"][i % 3], "青山");
    }
    assert.equal(g.lines.length, 20);
    assert.equal(g.lines[1].page, 1);
    assert.equal(step(g, g.cup, "page", ""), null);
  }
});
