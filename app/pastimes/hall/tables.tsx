import { BoardArt } from "./BoardArt";
import { useState, useEffect, useMemo } from "react";
import {
  initial,
  side,
  legal,
  move,
  value,
  check,
  range,
  roll,
  start,
  options,
  pick,
  shuffle,
} from "./board";
import { useT } from "./words";

export function Chess() {
  const t = useT(),
    [skill, level] = useState(1),
    [history, set] = useState([initial]),
    [sel, select] = useState(-1),
    [last, mark] = useState(-1);
  const b = history[history.length - 1],
    s = history.length % 2 ? 1 : -1;
  const moves = useMemo(() => legal(b, s), [b, s]);
  const draw =
    history.filter((x, i) => x === b && i % 2 === (history.length - 1) % 2)
      .length >= 3 || history.length > 200;
  function play(i: number, j: number) {
    set((h) => [...h, move(b, i, j)]);
    select(-1);
    mark(j);
  }
  useEffect(() => {
    if (s === 1 || !moves.length || draw) return;
    let timer = setTimeout(() => {
      let best = -Infinity,
        chosen = moves[0];
      for (const m of moves) {
        const next = move(b, m.i, m.j),
          reply = legal(next, 1);
        let score =
          value(b[m.j]) -
          Math.max(0, ...reply.map((x) => value(next[x.j]))) +
          (reply.length ? 0 : 10000) +
          (check(next, 1) ? 5 : 0) +
          Math.random() * (skill === 2 ? 0.1 : 4);
        if (score > best) {
          best = score;
          chosen = m;
        }
      }
      if (skill === 0) chosen = pick(moves);
      play(chosen.i, chosen.j);
    }, 320);
    return () => clearTimeout(timer);
  }, [b, s, moves, draw, skill]);
  return (
    <>
      <label>
        {t("棋力 ")}
        <select
          className="input"
          value={skill}
          onChange={(e) => level(+e.target.value)}
        >
          {["入门", "切磋", "慎弈"].map((x, i) => (
            <option value={i} key={x}>
              {t(x)}
            </option>
          ))}
        </select>
      </label>
      <p role="status">
        {t(
          !moves.length
            ? s === 1
              ? "黑方胜"
              : "红方胜"
            : draw
              ? "和棋"
              : s < 0
                ? "黑方思考中…"
                : check(b, s)
                  ? "将军，请应将"
                  : "红方行棋 · 点棋子，再点落处",
        )}
      </p>
      <div className="xq">
        <BoardArt />
        {b.split("").map((p, i) => (
          <button
            key={i}
            aria-label={t(
              (p === "." ? "空" : p) +
                " " +
                ((i % 9) + 1) +
                " · " +
                (Math.floor(i / 9) + 1),
            )}
            className={side(p) > 0 ? "red" : ""}
            data-on={sel === i || last === i}
            onClick={() => {
              if (s < 0 || draw || !moves.length) return;
              if (side(p) > 0) select(i);
              else if (moves.some((m) => m.i === sel && m.j === i))
                play(sel, i);
            }}
          >
            {p !== "." && <b>{p}</b>}
            {moves.some((m) => m.i === sel && m.j === i) && <i />}
          </button>
        ))}
      </div>
      <button
        disabled={history.length === 1}
        onClick={() => {
          set(history.slice(0, s < 0 ? -1 : -2));
          mark(-1);
          select(-1);
        }}
      >
        {t("悔棋")}
      </button>
    </>
  );
}

export function RaceTable({ short }: { short: boolean }) {
  const t = useT(),
    [r, set] = useState(() => start(short)),
    end = short ? 13 : 17;
  const moves = useMemo(() => options(r, short), [r, short]),
    won = r.men.findIndex((row) => row.every((x) => x === end));
  const name = (v: number) => (v === 0 ? "营" : v === end ? "归" : String(v));
  function play(m?: (typeof moves)[number]) {
    const more = m && m.rest.length > 0,
      turn = more ? r.turn : 1 - r.turn;
    set({
      turn,
      men: m ? m.men : r.men,
      dice: more ? m.rest : roll(short),
      last:
        (r.turn ? "墨" : "朱") +
        (m
          ? name(r.turn && m.from ? end - m.from : m.from) +
            " → " +
            name(r.turn && m.to !== end ? end - m.to : m.to) +
            (m.hit ? " · 击退" : "")
          : "无路，停一手"),
    });
  }
  useEffect(() => {
    if (!r.turn || won !== -1) return;
    let timer = setTimeout(
      () =>
        play(pick(moves.filter((x) => x.hit || x.to === end)) || pick(moves)),
      750,
    );
    return () => clearTimeout(timer);
  }, [r, moves, won]);
  return (
    <>
      <p>{t("朱从 1 往大数走，墨从最大格往回走。")}</p>
      <div
        className="track"
        style={{ gridTemplateColumns: "repeat(" + (end - 1) / 2 + ",1fr)" }}
      >
        {range(end - 1).map((i) => {
          let n = i < (end - 1) / 2 ? i + 1 : end - 1 - (i - (end - 1) / 2);
          return (
            <div key={n}>
              {n}
              <strong className="red">
                {"●".repeat(r.men[0].filter((x) => x === n).length)}
              </strong>
              <strong>
                {"●".repeat(r.men[1].filter((x) => x === end - n).length)}
              </strong>
            </div>
          );
        })}
      </div>
      {r.men.map((a, i) => (
        <span key={i}>
          {t(
            (i ? "墨" : "朱") +
              " · 营 " +
              a.filter((x) => x === 0).length +
              " / 归 " +
              a.filter((x) => x === end).length +
              "　",
          )}
        </span>
      ))}
      <p role="status">
        {t(r.last)}　
        {t(
          won !== -1
            ? won
              ? "墨胜"
              : "朱胜"
            : (r.turn ? "墨" : "朱") +
                (short ? " · 骰 " : " · 箸 ") +
                r.dice.join("、"),
        )}
      </p>
      <div className="choices">
        {won === -1 &&
          !r.turn &&
          (moves.length ? (
            moves.map((m) => (
              <button key={m.from + "-" + m.d} onClick={() => play(m)}>
                {t(name(m.from) + " → " + name(m.to) + (m.hit ? " 击" : ""))} ·{" "}
                {m.d}
              </button>
            ))
          ) : (
            <button onClick={() => play()}>{t("停一手")}</button>
          ))}
      </div>
    </>
  );
}

type Tile = number[];
const pip = (a: Tile) => a.join("｜");
const total = (a: Tile[]) => a.flat().reduce((x, y) => x + y, 0);
export function Bones() {
  const t = useT(),
    [g, set] = useState(() => {
      const deck = shuffle(
        range(6).flatMap((x) => range(6 - x).map((y) => [x + 1, x + y + 1])),
      );
      return {
        hands: [deck.slice(0, 7), deck.slice(7, 14)],
        chain: deck.slice(14, 15),
        turn: 0,
      };
    });
  const { chain, hands, turn } = g,
    l = chain[0][0],
    r = chain[chain.length - 1][1];
  const can = (a: Tile) => a.includes(l) || a.includes(r);
  const over = hands.some((h) => !h.length) || !hands.flat().some(can),
    diff = total(hands[0]) - total(hands[1]);
  function play(a?: Tile, left = false) {
    const tile =
      a && (left ? a[1] === l : a[0] === r) ? a : a?.slice().reverse();
    set({
      hands: hands.map((h, i) => (i === turn ? h.filter((x) => x !== a) : h)),
      chain: tile ? (left ? [tile, ...chain] : [...chain, tile]) : chain,
      turn: 1 - turn,
    });
  }
  useEffect(() => {
    if (!turn || over) return;
    let id = setTimeout(() => {
      let a = hands[1].filter(can).sort((a, b) => total([b]) - total([a]))[0];
      play(a, a?.includes(l));
    }, 600);
    return () => clearTimeout(id);
  }, [g]);
  return (
    <>
      <p role="status">
        {t(
          over
            ? (diff === 0 ? "平局" : diff < 0 ? "你赢了" : "墨方胜") +
                " · 余点 " +
                total(hands[0]) +
                " / " +
                total(hands[1])
            : (turn ? "墨方出牌" : "请接牌") +
                " · 对方余 " +
                hands[1].length +
                " 张",
        )}
      </p>
      <div className="choices">
        {chain.map((a, i) => (
          <b className="tile" key={i}>
            {pip(a)}
          </b>
        ))}
      </div>
      <p>{t("左端 ") + l + "　" + t("右端 ") + r}</p>
      <div className="choices">
        {hands[0].map((a) => (
          <div key={pip(a)}>
            <div className="tile">{pip(a)}</div>
            {[l, r].map((n, i) => (
              <button
                key={i}
                disabled={!!turn || over || !a.includes(n)}
                onClick={() => play(a, !i)}
              >
                {i ? "右" : "左"}
              </button>
            ))}
          </div>
        ))}
      </div>
      {!turn && !over && !hands[0].some(can) && (
        <button onClick={() => play()}>{t("过牌")}</button>
      )}
    </>
  );
}
