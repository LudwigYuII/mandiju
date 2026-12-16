import { stops } from "./su";
import { areaScore, placeStone, emptyBoard } from "../../../lib/go-rules";
import { makeFlowers, riddles, winds, flight } from "./challenge";
import {
  range,
  pick,
  shuffle,
  initial,
  legal,
  move,
  start,
  options,
  roll,
  check,
} from "./board";
import { poets, bank, grade, explain, reading, curated } from "./canon";
import { cases, ports, encounters } from "./stories";
const halves = Array.from(
  new Set(
    bank.flatMap((a) => a[3].split(/[，。]/)).filter((x) => x.length >= 4),
  ),
);
const dice = (a: number[]) => a.join("｜");
const byAuthor = poets
  .map(([name]) => {
    const items = range(bank.length).filter((n) => bank[n][1] === name);
    const others = poets
      .map((p) => p[0])
      .filter((x) => x !== name)
      .sort((a, b) => grade(name, b).points - grade(name, a).points);
    return { name, items, others };
  })
  .filter((x) => x.items.length);
function inkDeck() {
  const selected = new Set<string>();
  return [false, true, false, true, true].map((deep) => {
    const available = byAuthor.filter((p) => !selected.has(p.name));
    const candidates = available.filter((p) =>
      p.items.some((n) => n >= curated.length === deep),
    );
    const { name, items, others } = pick(
      candidates.length ? candidates : available,
    );
    selected.add(name);
    const matching = items.filter((n) => n >= curated.length === deep);
    const near = shuffle(others.slice(0, 8)).slice(0, 3);
    return {
      n: pick(matching.length ? matching : items),
      names: shuffle([
        name,
        ...near,
        ...shuffle(others.filter((x) => !near.includes(x))).slice(0, 4),
      ]),
    };
  });
}
export function fresh(id: number, chosen = -1) {
  const opening =
    id === 10
      ? [190, 191, 192].includes(chosen)
        ? "0".repeat(361)
        : emptyBoard
      : initial;
  const pack = shuffle(
    range(6).flatMap((i) => range(6 - i).map((j) => [i + 1, i + j + 1])),
  );
  const index = pick(range(bank.length)),
    text = bank[index][3];
  return {
    id,
    turn: 0,
    round: 0,
    over: "",
    log: "",
    playerShots: [] as ({
      power: number;
      angle: number;
      distance: number;
      wind?: number;
    } | null)[],
    previous: null as null | {
      power: number;
      angle: number;
      distance: number;
      wind?: number;
    },
    score: [0, 0],
    grid: opening,
    skill:
      [0, 10].includes(id) && [90, 91, 92, 190, 191, 192].includes(chosen)
        ? chosen % 10
        : 1,
    passes: 0,
    history: [opening],
    race: start(id === 2),
    distance: 155 + pick(range(101)),
    hands: [pack.slice(0, 7), pack.slice(7, 14)],
    ends: pack[14],
    word: pick([..."月花山风春水"]),
    used: [] as string[],
    index,
    letters: shuffle([
      ...new Set([...text.replace(/，/g, ""), ...halves.slice(0, 3).join("")]),
    ]),
    deck: id === 7 ? inkDeck() : [],
    itinerary:
      id === 11 ? stops.map(() => [shuffle(range(3)), shuffle(range(3))]) : [],
    port: 0,
    time: 24,
    riverEdition: 3,
    flowers: id === 5 && chosen !== 1 ? makeFlowers() : null,
    riddles: id === 6 && chosen !== 1 ? riddles() : null,
    winds: id === 3 ? winds() : [],
    events: [] as number[],
    surprises: shuffle(range(encounters.length)).slice(0, 6),
    bag: [] as string[],
    story:
      Number.isInteger(chosen) && chosen >= 0 && chosen < cases.length
        ? chosen
        : pick(range(cases.length)),
    awards: [] as number[],
    misses: [] as boolean[],
    review: [] as string[],
    route: [0],
    seen: [] as number[],
    order: cases.map((c) => c.questions.map((q) => shuffle(q.slice(1)))),
  };
}
export type Game = ReturnType<typeof fresh>;
export function view(g: Game) {
  const {
    id,
    turn,
    round,
    over,
    log,
    score,
    grid,
    race,
    distance,
    port,
    bag,
    time,
  } = g;
  let body = "",
    buttons: string[] = [],
    detail = "",
    scene = -1;
  if (id === 10) {
    body = turn ? "白方落子" : "黑方落子";
    const past = new Set(g.history);
    if (!over)
      for (let i = 0; i < grid.length; i++) {
        if (grid[i] !== "0") continue;
        try {
          placeStone(grid, i, turn ? 2 : 1, past);
          buttons.push(String(i));
        } catch {
          continue;
        }
      }
    buttons.push("停一手");
  }
  if (id === 0) {
    body = check(grid, turn ? -1 : 1) ? "将军" : "选棋后点落处";
    buttons = legal(grid, turn ? -1 : 1).map((x) => x.i + "-" + x.j);
  }
  if (id === 1 || id === 2) {
    const end = id === 1 ? 17 : 13;
    body = (id === 1 ? "箸 " : "骰 ") + race.dice.join(" · ");
    detail = race.men
      .map(
        (m, i) =>
          (i ? "墨" : "朱") +
          "　" +
          m
            .map((x) => (!x ? "营" : x === end ? "归" : i ? end - x : x))
            .join(" "),
      )
      .join("\n");
    const pos = (x: number) =>
      !x ? "营" : x === end ? "归" : turn ? end - x : x;
    buttons = options(race, id === 2).map(
      (m) =>
        pos(m.from) + " → " + pos(m.to) + " · " + m.d + (m.hit ? " 击" : ""),
    );
    if (!buttons.length) buttons = ["停一手"];
  }
  if (id === 3) body = "第 " + (Math.floor(round / 2) + 1) + " 投";
  if (id === 4) {
    body = "左 " + g.ends[0] + "　右 " + g.ends[1];
    detail = "手牌 " + g.hands[turn].map(dice).join("　");
    buttons = g.hands[turn].flatMap((a) =>
      g.ends.flatMap((e, i) =>
        a.includes(e) ? [(i ? "右 " : "左 ") + dice(a)] : [],
      ),
    );
    if (!buttons.length) buttons = ["过牌"];
  }
  if (id === 5 && g.flowers && !over) {
    const q = g.flowers[round];
    body = bank[q.n][3].split("，")[0] + "，……";
    detail = "第 " + (round + 1) + " / 10 句 · 选出原诗下句";
    buttons = q.choices;
  } else if (id === 5) {
    body = "飞花令 · " + g.word;
    buttons = halves.filter((x) => x.includes(g.word) && !g.used.includes(x));
    detail = g.used.join(" / ");
  }
  if (id === 6 && g.riddles && !over) {
    const q = g.riddles[round];
    body = bank[q.index][3]
      .split("")
      .map((c) => (q.hidden.includes(c) && !g.used.includes(c) ? "□" : c))
      .join("");
    detail = "第 " + (round + 1) + " / 3 关 · 还可错 " + (6 - score[0]) + " 次";
    buttons = q.keys.filter((x) => !g.used.includes(x));
  } else if (id === 6 && !over) {
    body = bank[g.index][3].replace(/[一-鿿]/g, (c) =>
      g.used.includes(c) ? c : "□",
    );
    buttons = g.letters.filter((x) => !g.used.includes(x));
    detail = "共余 " + (6 - g.score[0]) + " 次失误";
  }
  if (id === 7 && !over) {
    const q = g.deck[round];
    body = bank[q.n][3];
    buttons = q.names;
    detail = "第 " + (round + 1) + " / 5 题 · 挑选一位作者";
  }
  if (id === 11) {
    const stop = stops[Math.min(round, stops.length - 1)];
    const n = g.port === 1 ? 2 : 8;
    body = over ? "" : round + 1 + " / " + stops.length + " · " + stop[0];
    detail =
      (over ? "旅札已成" : g.port ? stop[n + 1] : stop[1]) +
      "\n随身 · " +
      (bag.join("、") || "尚无信物");
    if (!over)
      buttons = g.port
        ? g.itinerary[round][g.port - 1].map((i) => stop[n + 2 + i])
        : ["取" + stop[2], "取" + stop[8]];
  }
  if (id === 8) {
    scene = port;
    const p = ports[port];
    body = p[0] + " · 余 " + time + " 刻";
    detail = p[1] + "\n行囊：" + (bag.join("、") || "空");
    buttons = !time
      ? []
      : ports
          .slice(
            0,
            g.riverEdition === 3 ? ports.length : g.riverEdition === 2 ? 12 : 7,
          )
          .map((a) => "往" + a[0])
          .filter((_, i) => i !== port);
    if (
      !bag.includes(p[4]) &&
      (port < 8 ||
        [
          "皮纸",
          "拓谱",
          "合谱",
          "渔灯",
          "",
          "鹭羽",
          "苇笛",
          "雁绸",
          "",
          "铜镜",
          "潮历",
          "",
          "焦桐",
          "水弦",
        ][port - 8]
          .split(" ")
          .every((x) => !x || bag.includes(x))) &&
      (port !== 18 || bag.includes("绣海图")) &&
      (![3, 4, 5].includes(port) ||
        (port === 3
          ? bag.includes("青笺")
          : port === 4
            ? bag.includes("渔灯")
            : bag.includes("半印") && bag.includes("残图")))
    )
      buttons.unshift(p[2]);
  }
  if (id === 9) {
    const c = cases[g.story];
    body =
      c.title + " · 已查 " + g.seen.length + "/5 · 误判 " + score[0] + "/3";
    detail = c.intro;
    buttons = c.clues
      .map((v, i) => (g.seen.includes(i) ? "" : "查阅 · " + v.split("｜")[0]))
      .filter(Boolean);
    if (g.seen.length >= 3 && !over) {
      buttons.push(...g.order[g.story][round]);
    }
  }
  return {
    id,
    turn,
    round,
    over,
    log,
    score,
    body,
    detail,
    raceBoard: id === 1 || id === 2 ? race.men : null,
    wind: id === 3 ? (g.winds?.[Math.floor(round / 2)] ?? 0) : 0,
    challenge: !!(g.flowers || g.riddles),
    previous: g.previous ?? null,
    dossier:
      id === 9
        ? {
            story: g.story,
            seen: g.seen,
            question:
              !over && g.seen.length >= 3
                ? cases[g.story].questions[round][0]
                : "",
          }
        : null,
    awards: g.awards ?? [],
    practice: over ? practice(g) : [],
    readings:
      id === 7
        ? g.deck.slice(0, round).map((q) => reading(q.n))
        : id === 5 && g.flowers
          ? g.flowers.slice(0, round).map((q) => reading(q.n))
          : id === 6 && g.riddles
            ? g.riddles
                .slice(0, round + (over && round < 3 ? 1 : 0))
                .map((q) => reading(q.index))
            : [],
    review: id === 7 || id === 11 ? (g.review ?? []) : [],
    ocean: id === 8 && g.riverEdition === 3,
    expanded: id === 8 && g.riverEdition >= 2,
    events: id === 8 ? (g.events ?? []) : [],
    route: id === 8 ? (g.route ?? [port]) : [],
    bag: id === 8 ? bag : [],
    buttons: over ? [] : buttons,
    grid: id === 0 || id === 10 ? grid : "",
    distance,
    scene,
  };
}
export type Display = ReturnType<typeof view>;
export function advance(state: Game, k: number, power = 0, angle = 0) {
  const g = structuredClone(state),
    { id, turn: t, round: r } = g,
    b = view(g).buttons[k];
  if (g.over || !Number.isInteger(k) || (!b && id !== 3)) throw Error("move");
  const win = (n: number) => (n ? "墨胜" : "朱胜");
  g.turn = 1 - t;
  g.log = (t ? "墨" : "朱") + " · " + b;
  if (id === 10) {
    g.round++;
    const size = Math.sqrt(g.grid.length);
    const pass = b === "停一手",
      i = Number(b);
    g.log =
      (t ? "白" : "黑") +
      (pass
        ? "方停一手"
        : " · " +
          String.fromCharCode(65 + (i % size)) +
          (size - Math.floor(i / size)));
    if (pass) g.passes++;
    else {
      g.grid = placeStone(g.grid, i, t ? 2 : 1, new Set(g.history));
      g.history.push(g.grid);
      g.passes = 0;
    }
    if (g.passes >= 2 || (size === 9 && g.round >= 240)) {
      const { black, white } = areaScore(g.grid, new Set());
      g.over =
        (black > white ? "黑胜" : "白胜") + " · 黑 " + black + " / 白 " + white;
    }
  }
  if (id === 0) {
    let [i, j] = b.split("-").map(Number);
    g.grid = move(g.grid, i, j);
    g.history.push(g.grid);
    if (!legal(g.grid, t ? 1 : -1).length) g.over = win(t);
    else if (
      g.history.length > 200 ||
      g.history.filter(
        (v, i) => v === g.grid && i % 2 === (g.history.length - 1) % 2,
      ).length >= 3
    )
      g.over = "和棋";
  }
  if (id === 1 || id === 2) {
    const m = options(g.race, id === 2)[k];
    if (m) {
      g.race.men = m.men;
      if (m.men[t].every((v) => v === (id === 1 ? 17 : 13))) g.over = win(t);
    }
    if (m?.rest.length) g.turn = t;
    g.race.turn = g.turn;
    g.race.dice = m?.rest.length ? m.rest : roll(id === 2);
  }
  if (id === 3) {
    if (
      !Number.isInteger(power) ||
      power < 34 ||
      power > 53 ||
      !Number.isInteger(angle) ||
      angle < 28 ||
      angle > 58
    )
      throw Error("shot");
    const wind = g.winds?.[Math.floor(r / 2)] ?? 0;
    g.previous = {
      power,
      angle,
      distance: g.distance,
      ...(wind ? { wind } : {}),
    };
    (g.playerShots ??= [])[t] = g.previous;
    const error = flight(power, angle, wind).land - g.distance;
    const pts = Math.abs(error) <= 4 ? 3 : Math.abs(error) <= 12 ? 1 : 0;
    g.log =
      (t ? "墨" : "朱") +
      " · " +
      (pts
        ? "入壶 +" + pts
        : (error > 0 ? "过远 " : "偏短 ") + Math.round(Math.abs(error)));
    g.score[t] += pts;
    g.round++;
    if (t) g.distance = 155 + pick(range(101));
    if (g.round === 10)
      g.over =
        g.score[0] === g.score[1]
          ? "平局"
          : win(Number(g.score[1] > g.score[0]));
  }
  if (id === 4 && b !== "过牌") {
    let i = Number(b.startsWith("右")),
      a = g.hands[t].find((x) => dice(x) === b.slice(2))!;
    g.ends[i] = a[1 - a.indexOf(g.ends[i])];
    g.hands[t] = g.hands[t].filter((x) => x !== a);
    if (!g.hands[t].length) g.over = win(t);
    else if (!g.hands.flat().some((x) => g.ends.some((n) => x.includes(n)))) {
      let [l, h] = g.hands.map((x) => x.flat().reduce((a, b) => a + b, 0));
      g.over = l === h ? "平局" : win(Number(h < l));
    }
  }
  if (id === 5 && g.flowers) {
    const q = g.flowers[r],
      a = bank[q.n],
      ok = b === a[3].split("，")[1];
    (g.misses ??= [])[r] = !ok;
    if (ok) g.score[t]++;
    g.log =
      (t ? "墨" : "朱") +
      (ok ? "答对 +1" : "答错") +
      " · " +
      a[1] +
      "《" +
      a[2] +
      "》\n" +
      a[3];
    g.round++;
    if (g.round === 10)
      g.over =
        g.score[0] === g.score[1]
          ? "平局"
          : win(Number(g.score[1] > g.score[0]));
  } else if (id === 5) {
    g.used.push(b);
    if (!view(g).buttons.length) g.over = win(t);
  }
  if (id === 6 && g.riddles) {
    const q = g.riddles[r],
      a = bank[q.index];
    g.used.push(b);
    (g.misses ??= [])[r] ||= !q.hidden.includes(b);
    if (!q.hidden.includes(b)) g.score[0]++;
    g.log = b + (q.hidden.includes(b) ? " · 猜中了" : " · 诗中没有这个字");
    if (g.score[0] === 6)
      g.over =
        "本轮止步第 " + (r + 1) + " 关 · " + a[1] + "《" + a[2] + "》" + a[3];
    else if (q.hidden.every((c) => g.used.includes(c))) {
      g.log = a[1] + "《" + a[2] + "》 · " + a[3];
      g.used = [];
      g.round++;
      if (g.round === 3) g.over = "三关全通 · 共猜错 " + g.score[0] + " 次";
    }
  } else if (id === 6) {
    g.used.push(b);
    const a = bank[g.index];
    if (!a[3].includes(b)) g.score[0]++;
    if (!view(g).body.includes("□") || g.score[0] >= 6)
      g.over =
        (g.score[0] >= 6 ? "揭晓" : "解开了") +
        " · " +
        a[1] +
        "《" +
        a[2] +
        "》" +
        a[3];
  }
  if (id === 7) {
    const row = bank[g.deck[r].n],
      s = grade(row[1], b);
    (g.misses ??= [])[r] = b !== row[1];
    g.awards = [s.points];
    g.score[0] += s.points;
    g.log =
      row[3] +
      "\n" +
      row[1] +
      "《" +
      row[2] +
      "》 · 猜 " +
      b +
      "　+" +
      s.points +
      "\n" +
      explain(row[1], b) +
      (row[5] ? "\n" + row[5] : "");
    g.round++;
    (g.review ??= []).push(g.log);
    if (g.round === 5) g.over = "全卷均分 " + g.score[0] / 5 + " / 100";
  }
  if (id === 8) {
    const p = ports[g.port];
    if (b === p[2]) {
      g.bag.push(p[4]);
      g.log = p[3];
      if (g.port === 6)
        g.over = g.bag.includes("远帆")
          ? g.bag.includes("月歌")
            ? "海上生明月 · 万里归帆"
            : "出海卷 · 天水开"
          : g.bag.includes("月歌")
            ? "弦歌卷 · 月满船"
            : g.bag.includes("戏帕") &&
                g.bag.includes("星图") &&
                g.bag.includes("云台印") &&
                g.bag.includes("石刻")
              ? "合卷 · 星河照戏台"
              : g.bag.includes("戏帕")
                ? "双声卷 · 姐妹重逢"
                : g.bag.includes("星图")
                  ? "星夜卷 · 北斗入江"
                  : g.bag.includes("云台印") && g.bag.includes("石刻")
                    ? "全卷 · 灯照千峰"
                    : g.bag.includes("云台印")
                      ? "云台卷 · 半印成山"
                      : g.bag.includes("渔灯")
                        ? "渔灯卷 · 故人有信"
                        : "小卷 · 一苇归航";
    } else {
      g.route ??= [g.port];
      g.port = ports.findIndex((a) => "往" + a[0] === b);
      g.route.push(g.port);
      g.time--;
      if (
        (g.riverEdition === 2 && [11, 8, 5].includes(g.time)) ||
        (g.riverEdition === 3 && [22, 19, 16, 11, 8, 5].includes(g.time))
      ) {
        const surprise = g.surprises[g.events.length];
        g.events.push(surprise);
        g.log += " · " + encounters[surprise].join("　");
      }
      if (!g.time && g.port !== 6)
        g.over = "暮色合拢，舟宿" + ports[g.port][0] + "。未及题卷。";
    }
  }
  if (id === 11) {
    const stop = stops[r];
    if (!g.port) {
      g.port = k + 1;
      g.log = "选定 · " + b.slice(1);
    } else {
      const n = g.port === 1 ? 2 : 8,
        ok = b === stop[n + 2];
      if (ok) {
        g.bag.push(stop[n]);
        g.score[g.port - 1]++;
      }
      g.log =
        stop[0] +
        " · " +
        (ok ? "收入" + stop[n] : "正解是" + stop[n + 2]) +
        "。" +
        stop[n + 5];
      g.review.push(g.log);
      g.port = 0;
      g.round++;
      if (g.round === stops.length)
        g.over =
          (g.bag.length < 3
            ? "留白待续"
            : g.score[0] > g.score[1]
              ? "寄子由书"
              : "东坡行藏录") +
          " · 收得 " +
          g.bag.length +
          " 件信物";
    }
  }
  if (id === 9) {
    const c = cases[g.story],
      i = c.clues.findIndex((x) => "查阅 · " + x.split("｜")[0] === b);
    if (i >= 0) g.seen.push(i);
    else if (c.questions[r][1] === b) {
      g.round++;
      g.log = "推断成立 · " + b;
      if (g.round === c.questions.length)
        g.over =
          g.story >= 8 && g.seen.length < 5
            ? "悬卷 · 推断虽合，证物未齐。来年重审。"
            : g.story >= 8 && g.score[0]
              ? "迟解 · " + c.end
              : c.end;
    } else {
      g.log = "证据不符 · " + b;
      if (++g.score[0] >= 3) g.over = "三次误判 · " + c.end;
    }
  }
  return g;
}

// Only called for finished rounds. No private guesses or future prompts leave the table.
function practice(g: Game) {
  const cards = [];
  if (g.id !== 7 && !(g.id === 5 && g.flowers) && !(g.id === 6 && g.riddles))
    return [];
  const count = g.id === 6 ? Math.min(3, g.round + 1) : g.round;
  for (let i = 0; i < count; i++) {
    const flower = g.flowers?.[i],
      puzzle = g.riddles?.[i],
      ink = g.deck[i];
    const n = flower?.n ?? puzzle?.index ?? ink.n;
    const [, author, title, line] = bank[n];
    const [head, tail] = line.split("，");
    const missing = puzzle?.hidden[0];
    cards.push({
      number: i + 1,
      missed: !!g.misses?.[i],
      prompt: flower
        ? head + "，……"
        : missing
          ? line.split(missing).join("□")
          : line,
      choices:
        flower?.choices ??
        puzzle?.keys.filter(
          (c) => c === missing || !puzzle.hidden.includes(c),
        ) ??
        ink.names,
      answer: flower ? tail : missing || author,
      line,
      author,
      title,
      url: reading(n),
    });
  }
  return cards;
}
