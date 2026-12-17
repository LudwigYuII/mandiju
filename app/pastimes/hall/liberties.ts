type Chain = { stones: Set<number>; liberties: Set<number>; color: string };
function topology(n: number) {
  return Array.from({ length: n * n }, (_, i) => [
    ...(i >= n ? [i - n] : []),
    ...(i < n * n - n ? [i + n] : []),
    ...(i % n ? [i - 1] : []),
    ...(i % n < n - 1 ? [i + 1] : []),
  ]);
}
const small = topology(9),
  large = topology(19);
// Each chain is traversed once. The original placement rule still validates the selected move.
export function points(
  grid: string,
  own: "1" | "2",
  past: ReadonlySet<string>,
  rank = false,
) {
  const size = Math.sqrt(grid.length),
    around = size === 19 ? large : small;
  const groups: Chain[] = [];
  for (let i = 0; i < grid.length; i++) {
    if (grid[i] === "0" || groups[i]) continue;
    const chain: Chain = {
      stones: new Set([i]),
      liberties: new Set(),
      color: grid[i],
    };
    for (const p of chain.stones) {
      groups[p] = chain;
      for (const q of around[p]) {
        if (grid[q] === "0") chain.liberties.add(q);
        else if (grid[q] === chain.color) chain.stones.add(q);
      }
    }
  }
  const moves: string[] = [];
  let choice = -1,
    best = -Infinity;
  for (let i = 0; i < grid.length; i++) {
    if (grid[i] !== "0") continue;
    const adjacent = new Set<Chain>();
    let empty = 0;
    for (const q of around[i])
      if (groups[q]) adjacent.add(groups[q]);
      else empty++;
    const removed = new Set<number>();
    let connect = 0,
      rescue = 0,
      attack = 0,
      allies = 0,
      enemy = 0;
    for (const g of adjacent) {
      if (g.color === own) {
        allies++;
        connect += g.liberties.size - 1;
        if (g.liberties.size === 1) rescue += g.stones.size;
      } else {
        enemy++;
        if (g.liberties.size === 1) for (const p of g.stones) removed.add(p);
        if (g.liberties.size === 2) attack += g.stones.size;
      }
    }
    if (!empty && !connect && !removed.size) continue;
    let board = grid.slice(0, i) + own + grid.slice(i + 1);
    if (removed.size) {
      const a = board.split("");
      for (const p of removed) a[p] = "0";
      board = a.join("");
    }
    if (past.has(board)) continue;
    moves.push(String(i));
    if (!rank) continue;
    const libs = new Set(around[i].filter((p) => board[p] === "0"));
    let mass = 1;
    for (const g of adjacent)
      if (g.color === own) {
        mass += g.stones.size;
        for (const p of g.liberties) if (p !== i) libs.add(p);
        if (removed.size)
          for (const q of removed)
            if (around[q].some((p) => groups[p] === g)) libs.add(q);
      }
    const x = i % size,
      y = Math.floor(i / size);
    const edge = Math.min(x, y, size - 1 - x, size - 1 - y);
    const stars = size === 19 ? [3, 15] : [2, 6];
    const corner = stars.includes(x) && stars.includes(y);
    const openCorner =
      corner &&
      !around[i].some((q) => groups[q] || around[q].some((p) => groups[p]));
    const eye = !empty && !enemy && allies === 1;
    const score =
      removed.size * 40 +
      (libs.size >= 2 ? rescue * 34 : 0) +
      Math.min(attack, 4) * 4 +
      (allies > 1 ? 6 : 0) +
      Math.min(libs.size, 5) +
      Math.min(edge, 3) * 1.2 +
      (openCorner ? 10 : 0) -
      (eye ? 100 : 0) -
      (libs.size === 1 ? mass * 24 : 0);
    if (score > best) {
      choice = moves.length - 1;
      best = score;
    }
  }
  return { moves, choice: best < 0 ? moves.length : choice };
}
