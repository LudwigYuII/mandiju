const test = require("node:test");
const assert = require("node:assert/strict");
const { fresh, view, advance } = require("../app/pastimes/hall/engine.ts");
const { newTable, submit } = require("../app/pastimes/hall/together.ts");
const { bank } = require("../app/pastimes/hall/canon.ts");

test("Rehearsal cards are unavailable until settlement, including old tables", () => {
  for (const id of [5, 6, 7]) {
    let g = fresh(id);
    delete g.misses;
    delete g.awards;
    while (!g.over) {
      const v = view(g);
      assert.deepEqual(v.practice, []);
      const index =
        id === 6
          ? v.buttons.indexOf(
              g.riddles[g.round].hidden.find((x) => !g.used.includes(x)),
            )
          : 0;
      g = advance(g, index);
    }
    const cards = view(g).practice;
    assert.equal(cards.length, id === 5 ? 10 : id === 6 ? 3 : 5);
    for (const c of cards) {
      assert(c.choices.includes(c.answer));
      assert(c.url.startsWith("/fengya?"));
      if (id === 6) assert(!c.prompt.includes(c.answer));
    }
  }
});
test("Either seat's mistake counts once after both have submitted", () => {
  for (const id of [5, 7]) {
    let g = newTable(id, -1, true);
    while (!g.over) {
      const row = bank[id === 5 ? g.flowers[g.round].n : g.deck[g.round].n];
      const options = view(g).buttons;
      const k = options.indexOf(id === 5 ? row[3].split("，")[1] : row[1]);
      const rev = g.round * 2 + 1;
      const a = submit(g, 1, { index: k }, rev, rev);
      assert.deepEqual(view(a), view(g));
      g = submit(
        a,
        0,
        { index: g.round % 2 ? k : (k + 1) % options.length },
        rev,
        rev + 1,
      );
    }
    view(g).practice.forEach((c, i) => assert.equal(c.missed, i % 2 === 0));
  }
});
