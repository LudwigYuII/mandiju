import { classics } from "../fengya/atlas";
export type Scroll = {
  seats: number;
  cup: number;
  page: number;
  turn: number;
  lines: { author: number; text: string; page: number }[];
};
export const start = (): Scroll => ({
  seats: 1,
  cup: 0,
  page: 0,
  turn: 0,
  lines: [],
});
export function step(s: Scroll, seat: number, op: string, line: string) {
  if (
    !Number.isInteger(seat) ||
    seat < 0 ||
    seat >= s.seats ||
    seat !== s.cup ||
    s.turn >= 60
  )
    return null;
  const next = { ...s, turn: s.turn + 1, cup: (seat + 1) % s.seats };
  if (op === "page") return { ...next, page: (s.page + 1) % classics.length };
  if (op === "pass") return next;
  if (
    op !== "write" ||
    typeof line !== "string" ||
    !line.trim() ||
    line.length > 120
  )
    return null;
  return {
    ...next,
    lines: [...s.lines, { page: s.page, author: seat, text: line.trim() }],
  };
}
