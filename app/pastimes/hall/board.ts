export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const pick = <T>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
export function shuffle<T>(xs: T[]) {
  let a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const initial =
  "車馬象士將士象馬車......... .砲.....砲. 卒.卒.卒.卒.卒 ......... ......... 兵.兵.兵.兵.兵 .炮.....炮. ......... 俥傌相仕帥仕相傌俥".replaceAll(
    " ",
    "",
  );
const red = "俥傌相仕帥炮兵",
  black = "車馬象士將砲卒";
export const side = (p: string) =>
  red.includes(p) ? 1 : black.includes(p) ? -1 : 0;
export const move = (b: string, i: number, j: number) => {
  let a = b.split("");
  a[j] = a[i];
  a[i] = ".";
  return a.join("");
};
function attacks(b: string, i: number, j: number) {
  let s = side(b[i]),
    x = i % 9,
    y = Math.floor(i / 9),
    u = j % 9,
    v = Math.floor(j / 9),
    dx = u - x,
    dy = v - y,
    a = Math.abs(dx),
    d = Math.abs(dy);
  if (!s || i === j || side(b[j]) === s) return false;
  const k = (s === 1 ? red : black).indexOf(b[i]),
    home = (r: number) => (s === 1 ? r >= 5 : r <= 4);
  if (k === 6) return (!dx && dy === -s) || (!home(y) && !dy && a === 1);
  if (k === 1)
    return a * d === 2 && b[i + (a === 2 ? dx / 2 : (9 * dy) / 2)] === ".";
  if (k === 2) return a === 2 && d === 2 && home(v) && b[(i + j) / 2] === ".";
  if (k === 3 || (k === 4 && !(a === 0 && "帥將".includes(b[j]))))
    return (
      u >= 3 &&
      u <= 5 &&
      (s === 1 ? v >= 7 : v <= 2) &&
      (k === 3 ? a * d === 1 : a + d === 1)
    );
  if (a && d) return false;
  let count = 0,
    step = Math.sign(j - i) * (a ? 1 : 9);
  for (let z = i + step; z !== j; z += step) if (b[z] !== ".") count++;
  return count === (k === 5 && b[j] !== "." ? 1 : 0);
}
export function check(b: string, s: number) {
  let king = b.indexOf(s === 1 ? "帥" : "將");
  return (
    king < 0 || range(90).some((i) => side(b[i]) === -s && attacks(b, i, king))
  );
}
export function legal(b: string, s: number) {
  return range(90)
    .filter((i) => side(b[i]) === s)
    .flatMap((i) =>
      range(90)
        .filter((j) => attacks(b, i, j) && !check(move(b, i, j), s))
        .map((j) => ({ i, j })),
    );
}
export function value(p: string) {
  return (
    [90, 42, 22, 22, 999, 45, 12][(side(p) === 1 ? red : black).indexOf(p)] || 0
  );
}

// Each player measures distance from their own gate. 0 is entry, end is home.
export type Race = {
  men: number[][];
  turn: number;
  dice: number[];
  last: string;
};
export function roll(short: boolean) {
  if (!short) return [range(6).reduce((n) => n + pick([0, 1]), 0) || 6];
  let a = 1 + pick(range(6)),
    b = 1 + pick(range(6));
  return a === b ? [a, a, a, a] : [a, b];
}
export function start(short: boolean): Race {
  return {
    men: [0, 1].map(() => (short ? [1, 1, 5, 8, 8] : Array(6).fill(0))),
    turn: 0,
    dice: roll(short),
    last: "",
  };
}
export function steps(r: Race, short: boolean) {
  const { turn: t, dice } = r,
    end = short ? 13 : 17,
    me = r.men[t],
    opp = r.men[1 - t];
  return [...new Set(me)].flatMap((from) =>
    [...new Set(dice)].flatMap((d) => {
      if (from === end || (short && me.includes(0) && from !== 0)) return [];
      let to = from + d;
      if (
        short &&
        to >= end &&
        (Math.min(...me) < 10 || (to > end && from !== Math.min(...me)))
      )
        return [];
      if (!short && to > end) return [];
      to = Math.min(to, end);
      const enemies = to === end ? 0 : opp.filter((x) => x === end - to).length;
      if (enemies >= 2 || (!short && to !== end && me.includes(to))) return [];
      let men = r.men.map((row) => row.slice());
      men[t][me.indexOf(from)] = to;
      if (enemies) men[1 - t][opp.indexOf(end - to)] = 0;
      let rest = dice.slice();
      rest.splice(rest.indexOf(d), 1);
      return [{ from, to, d, men, rest, hit: !!enemies }];
    }),
  );
}
export function options(r: Race, short: boolean): ReturnType<typeof steps> {
  const moves = steps(r, short);
  if (!short || r.dice.length < 2 || !moves.length) return moves;
  const both = moves.filter(
    (m) => steps({ ...r, men: m.men, dice: m.rest }, short).length,
  );
  return both.length
    ? both
    : moves.filter((m) => m.d === Math.max(...moves.map((x) => x.d)));
}
