import { advance, fresh, view, type Game } from "./engine";
import { pick, range, legal, check, value, move } from "./board";
import { placeStone } from "../../../lib/go-rules";

export type Choice = { index: number; power: number; angle: number };
type Pending = { seat: number; version: number; choice: Choice };
export type Table = Game & {
  together?: boolean;
  pending?: Pending;
  lastShared?: { seat: number; options: string[]; round: number };
};
export function newTable(id: number, chosen: number, together: boolean): Table {
  return { ...fresh(id, chosen), together };
}
export function kind(g: Table) {
  if (!g.together) return "turn";
  if ([0, 1, 2, 4, 10].includes(g.id)) return "team";
  if (g.id === 3 || g.id === 7 || (g.id === 5 && g.flowers)) return "pair";
  return "open";
}
export function canPlay(g: Table, seat: number) {
  return !g.over && (g.together ? g.pending?.seat !== seat : g.turn === seat);
}
function threat(grid: string, i: number, past: Set<string>) {
  try {
    return (
      grid.split("2").length - placeStone(grid, i, 1, past).split("2").length
    );
  } catch {
    return 0;
  }
}
function computer(g: Game) {
  const choices = view(g).buttons;
  if (
    g.skill === 0 &&
    (g.id === 0 || g.id === 10) &&
    !g.passes &&
    choices.length > 1
  )
    return pick(range(choices.length - (g.id === 10 ? 1 : 0)));
  if (g.id === 0) {
    const moves = legal(g.grid, -1);
    let best = -Infinity,
      choice = 0;
    moves.forEach(({ i, j }, n) => {
      const b = move(g.grid, i, j),
        answers = legal(b, 1);
      const rating =
        value(g.grid[j]) -
        Math.max(0, ...answers.map((a) => value(b[a.j]))) +
        (answers.length ? 0 : 10000) +
        (check(b, 1) ? 5 : 0) +
        Math.random() * (g.skill === 2 ? 0.1 : 3);
      if (rating > best) {
        best = rating;
        choice = n;
      }
    });
    return choice;
  }
  if (g.id === 10) {
    if (g.passes || choices.length === 1) return choices.length - 1;
    const size = Math.sqrt(g.grid.length);
    const past = new Set(g.history);
    let best = -Infinity,
      choice = 0;
    choices.slice(0, -1).forEach((v, k) => {
      const i = Number(v),
        b = placeStone(g.grid, i, 2, past);
      const captured = g.grid.split("1").length - b.split("1").length;
      const near = [
        i - size,
        i + size,
        ...(i % size ? [i - 1] : []),
        ...(i % size < size - 1 ? [i + 1] : []),
      ].filter((x) => x >= 0 && x < g.grid.length);
      const free = near.filter((x) => b[x] === "0").length;
      const edge = Math.min(
        i % size,
        size - 1 - (i % size),
        Math.floor(i / size),
        size - 1 - Math.floor(i / size),
      );
      const defense =
        g.skill === 2 && near.some((x) => g.grid[x] === "2")
          ? threat(g.grid, i, past)
          : 0;
      const score =
        (g.skill === 2
          ? defense * 18 + Math.min(3, edge) * 1.5 - (free === 0 ? 8 : 0)
          : 0) +
        captured * 30 +
        free +
        (near.some((x) => b[x] === "1") ? 2 : 0) -
        (near.every((x) => b[x] === "2") ? 20 : 0) +
        Math.random() * 2;
      if (score > best) {
        choice = k;
        best = score;
      }
    });
    return choice;
  }
  const priority = range(choices.length).filter((i) =>
    /[归击]/.test(choices[i]),
  );
  return pick(priority.length ? priority : range(choices.length));
}
export function teamMove(state: Table, index: number): Table {
  let g = advance(state, index);
  const first = g.log;
  const replies: string[] = [];
  while (g.turn === 1 && !g.over) {
    g = advance(g, computer(g));
    replies.push(g.log);
  }
  g.log = [first, ...replies].join("　");
  return g;
}

function paired(
  g: Table,
  seat: number,
  choice: Choice,
  version: number,
): Table {
  const apply = (c: Choice, t: number) =>
    advance({ ...g, turn: t }, c.index, c.power, c.angle);
  if (!g.pending) {
    // Validate before storing. Only the choice is committed, not the answer or score.
    apply(choice, seat);
    return { ...g, pending: { seat, choice, version } };
  }
  const [red, black] =
    seat === 0 ? [choice, g.pending.choice] : [g.pending.choice, choice];
  const a = apply(red, 0);
  const b =
    g.id === 3
      ? advance(a, black.index, black.power, black.angle)
      : apply(black, 1);
  const next: Table = b;
  delete next.pending;
  if (g.id === 5 || g.id === 7) {
    next.misses[g.round] = a.misses[g.round] || b.misses[g.round];
  }
  if (g.id === 7) {
    const left = a.score[0] - g.score[0],
      right = b.score[0] - g.score[0];
    next.awards = [left, right];
    next.score = [g.score[0] + left, g.score[1] + right];
    next.log = "朱 · " + a.log + "\n墨 · " + b.log;
    next.review = [...g.review, next.log];
  } else {
    next.score = [a.score[0], b.score[1]];
    next.log = a.log + "\n" + b.log;
  }
  if (next.over)
    next.over =
      next.score[0] === next.score[1]
        ? "平局"
        : next.score[0] > next.score[1]
          ? "朱胜"
          : "墨胜";
  return next;
}

// A stale index must never be applied to a different button.
export function submit(
  g: Table,
  seat: number,
  choice: Choice,
  expected: number,
  rev: number,
): Table | null {
  if (!canPlay(g, seat)) return null;
  const mode = kind(g);
  let k = choice.index;
  if (expected !== rev) {
    if (expected !== rev - 1) return null;
    if (mode === "pair") {
      if (g.pending?.version !== expected || g.pending.seat === seat)
        return null;
    } else if (
      mode === "open" &&
      g.lastShared &&
      g.lastShared.seat !== seat &&
      g.lastShared.round === g.round
    ) {
      const label = g.lastShared.options[k];
      if (!label || g.id === 8 || (g.id === 9 && !label.startsWith("查阅 · ")))
        return null;
      k = view(g).buttons.indexOf(label);
      if (k < 0) return null;
    } else return null;
  }
  if (mode === "turn") return advance(g, k, choice.power, choice.angle);
  if (mode === "team") return teamMove(g, k);
  if (mode === "pair") return paired(g, seat, choice, rev);
  const next: Table = advance({ ...g, turn: seat }, k);
  next.lastShared = {
    seat,
    round: g.round,
    options: g.id === 8 ? [] : view(g).buttons,
  };
  if (g.id === 5 && next.over) next.over = "两人已接完本卷全部诗句";
  return next;
}
