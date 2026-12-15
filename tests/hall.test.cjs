const test = require("node:test");
const assert = require("node:assert/strict");
const {
  initial,
  legal,
  move,
  check,
  options,
} = require("../app/pastimes/hall/board.ts");
test("Xiangqi opening, cannon screen, facing generals and horse leg", () => {
  assert.equal(legal(initial, 1).length, 44);
  assert(legal(initial, 1).some((m) => m.i === 64 && m.j === 1));
  assert(!legal(initial, 1).some((m) => m.i === 64 && m.j === 19));
  const a = Array(90).fill(".");
  a[4] = "將";
  a[85] = "帥";
  a[49] = "俥";
  a[82] = "傌";
  a[73] = "兵";
  assert(check(move(a.join(""), 49, 50), 1));
  assert(
    !legal(a.join(""), 1).some(
      (m) => (m.i === 49 && m.j === 50) || (m.i === 82 && m.j === 63),
    ),
  );
});
test("Short race must reenter, cannot land on a pair, and uses larger die for last exit", () => {
  let m = options(
    {
      turn: 0,
      men: [
        [0, 5],
        [12, 12, 11],
      ],
      dice: [1, 2],
    },
    true,
  );
  assert.equal(m.length, 1);
  assert.equal(m[0].from, 0);
  assert.deepEqual(m[0].men[1], [12, 12, 0]);
  assert.deepEqual(
    options({ turn: 0, men: [[12, 13], [2]], dice: [2, 5] }, true).map(
      (x) => x.d,
    ),
    [5],
  );
});
test("Six sticks exact finish and no friendly stacks", () => {
  let r = { turn: 0, men: [[14, 16], [4]], dice: [2] };
  assert.equal(options(r, false).length, 0);
  assert(options({ ...r, dice: [1] }, false).some((x) => x.to === 17));
});
