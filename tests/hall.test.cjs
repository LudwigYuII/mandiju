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
const { bank, poets, grade } = require("../app/pastimes/hall/canon.ts");
const { fresh, advance, view } = require("../app/pastimes/hall/engine.ts");
test("Ink author proximity is bounded and symmetric", () => {
  assert.ok(bank.length >= 120);
  for (const row of bank) assert.equal(grade(row[1], row[1]).points, 100);
  for (const [a] of poets)
    for (const [b] of poets) {
      const s = grade(a, b);
      assert.equal(s.points, grade(b, a).points);
      assert.equal(s.points === 100, a === b);
    }
  assert.ok(grade("王维", "孟浩然").points > grade("王维", "曹操").points);
});
test("All ten tables accept a first move without mutating the prior state", () => {
  for (let i = 0; i < 10; i++) {
    const g = fresh(i),
      original = structuredClone(g);
    const next = advance(g, 0, 46, 45);
    assert.deepEqual(g, original);
    assert.notDeepEqual(next, g);
    assert.ok(view(next).log);
  }
});
test("River full ending and eight mysteries are reachable", () => {
  let g = fresh(8);
  for (const label of [
    "捎信",
    "往石渡",
    "拾印",
    "往松寺",
    "叩钟",
    "往荷汀",
    "交信",
    "往雾峡",
    "举灯",
    "往云台",
    "合印补图",
    "往归浦",
    "题卷",
  ])
    g = advance(g, view(g).buttons.indexOf(label));
  assert.match(g.over, /全卷/);
  const { cases } = require("../app/pastimes/hall/stories.ts");
  for (const [story, c] of cases.entries()) {
    let a = { ...fresh(9), story };
    for (let i = 0; i < 5; i++) a = advance(a, 0);
    for (const q of c.questions) a = advance(a, view(a).buttons.indexOf(q[1]));
    assert.equal(a.over, c.end);
  }
});
test("Ink review records completed answers only, including both players", () => {
  let g = fresh(7);
  assert.deepEqual(view(g).review, []);
  for (let r = 0; r < 5; r++) {
    const q = g.deck[r];
    g = advance(g, q.names.indexOf(bank[q.n][1]));
    assert.equal(view(g).review.length, r + 1);
    assert.ok(view(g).review[r].includes(bank[q.n][3]));
  }
  assert.equal(g.score[0], 500);
});
test("Voyage traces revisits and remains compatible with previous rooms", () => {
  let g = fresh(8);
  delete g.route;
  delete g.riverEdition;
  delete g.events;
  delete g.surprises;
  g.time = 10;
  assert.equal(view(g).buttons.includes("往纸坊"), false);
  g = advance(g, view(g).buttons.indexOf("往松寺"));
  g = advance(g, view(g).buttons.indexOf("往芦湾"));
  assert.deepEqual(view(g).route, [0, 2, 0]);
  assert.equal(g.time, 8);
});
test("Arriving at the final port on the tenth crossing still permits signing", () => {
  const g = { ...fresh(8), time: 1 };
  const docked = advance(g, view(g).buttons.indexOf("往归浦"));
  assert.deepEqual(view(docked).buttons, ["题卷"]);
  assert.match(advance(docked, 0).over, /归航/);
});
test("Case questions wait for three discoveries and viewing never consumes a turn", () => {
  const { cases } = require("../app/pastimes/hall/stories.ts");
  assert.equal(cases.length, 10);
  for (let i = 0; i < cases.length; i++) {
    let g = fresh(9, i);
    for (let n = 0; n < 3; n++) {
      const snapshot = structuredClone(g);
      assert.equal(view(g).dossier.question, "");
      assert.equal(view(g).dossier.seen.length, n);
      assert.deepEqual(g, snapshot);
      g = advance(g, 0);
    }
    assert.equal(view(g).dossier.question, cases[i].questions[0][0]);
    assert.deepEqual(view(g).dossier.seen, [0, 1, 2]);
  }
});
test("Each throw keeps its original distance for the next turn", () => {
  let g = fresh(3),
    distance = g.distance;
  assert.equal(view(g).previous, null);
  g = advance(g, 0, 44, 50);
  assert.deepEqual(view(g).previous, { power: 44, angle: 50, distance });
  g = advance(g, 0, 48, 47);
  assert.deepEqual(view(g).previous, { power: 48, angle: 47, distance });
});
test("Twelve crossings, independent side quests and a shared log", () => {
  const old = [
    "捎信",
    "往石渡",
    "拾印",
    "往松寺",
    "叩钟",
    "往荷汀",
    "交信",
    "往雾峡",
    "举灯",
    "往云台",
    "合印补图",
  ];
  const stage = [
    "往纸坊",
    "补纸鸢",
    "往碑林",
    "拓曲谱",
    "往泉眼",
    "合奏",
    "往梨园",
    "递还合谱",
  ];
  const stars = ["往星洲", "点星灯"];
  for (const [path, title] of [
    [stage, "双声卷"],
    [["捎信", "往荷汀", "交信", ...stars], "星夜卷"],
    [[...old, ...stage, ...stars], "合卷"],
  ]) {
    let g = fresh(8);
    for (const name of [...path, "往归浦", "题卷"]) {
      const buttons = view(g).buttons;
      assert.ok(buttons.includes(name), name);
      g = advance(g, buttons.indexOf(name));
    }
    assert.ok(g.over.startsWith(title));
    if (title === "合卷") assert.equal(new Set(view(g).events).size, 3);
  }
});
test("Couplets reward the chosen answer across five turns each", () => {
  let g = fresh(5);
  for (let i = 0; i < 10; i++) {
    const opts = view(g).buttons;
    assert.equal(new Set(opts).size, 4);
    const answer = bank[g.flowers[i].n][3].split("，")[1];
    const k = opts.indexOf(answer);
    assert.ok(k >= 0);
    g = advance(g, i % 2 ? (k + 1) % 4 : k);
  }
  assert.deepEqual(g.score, [5, 0]);
  assert.equal(g.over, "朱胜");
  assert.equal(fresh(5, 1).flowers, null);
});
test("Three escalating puzzles share a mistake budget, with legacy single puzzles preserved", () => {
  let g = fresh(6);
  for (let i = 0; i < 3; i++) {
    const hidden = g.riddles[i].hidden;
    assert.equal(hidden.length, i + 2);
    g = advance(
      g,
      view(g).buttons.findIndex((c) => !hidden.includes(c)),
    );
    for (const c of hidden) g = advance(g, view(g).buttons.indexOf(c));
    assert.equal(g.score[0], i + 1);
  }
  assert.match(g.over, /三关全通/);
  assert.equal(fresh(6, 1).riddles, null);
});
test("Both seats face the same wind; every range and wind admits a centre hit", () => {
  const { flight } = require("../app/pastimes/hall/challenge.ts");
  for (let wind = -4; wind <= 4; wind++) {
    const lands = [];
    for (let p = 34; p <= 53; p++)
      for (let a = 28; a <= 58; a++) lands.push(flight(p, a, wind).land);
    for (let d = 155; d <= 255; d++)
      assert.ok(
        lands.some((x) => Math.abs(x - d) <= 4),
        String([d, wind]),
      );
  }
  let g = fresh(3);
  for (let i = 0; i < 5; i++) {
    const d = g.distance,
      w = view(g).wind;
    assert.equal(Math.abs(w), i);
    g = advance(g, 0, 45, 46);
    assert.equal(view(g).wind, w);
    assert.equal(g.distance, d);
    g = advance(g, 0, 44, 48);
    assert.equal(g.playerShots[0].power, 45);
    assert.equal(g.playerShots[1].power, 44);
  }
});
const {
  newTable,
  kind,
  submit,
  canPlay,
  teamMove,
} = require("../app/pastimes/hall/together.ts");
const choice = (index = 0) => ({ index, power: 46, angle: 45 });
test("All eleven games support alternating turns and both-seat starts", () => {
  for (let i = 0; i <= 10; i++) {
    const g = newTable(i, -1, false);
    assert.equal(kind(g), "turn");
    assert.equal(submit(g, 1, choice(), 1, 1), null);
    assert.ok(submit(g, 0, choice(), 1, 1));
    const shared = newTable(i, -1, true);
    assert(canPlay(shared, 0) && canPlay(shared, 1));
    const first = submit(shared, 1, choice(), 1, 1);
    assert(first);
    if (kind(shared) === "team") {
      assert.equal(first.turn, 0);
      assert.equal(submit(first, 0, choice(), 1, 2), null);
    }
  }
});
test("Both may submit from the same revision; first response cannot change the visible question or disclose a guess", () => {
  for (const id of [3, 5, 7]) {
    let g = newTable(id, -1, true),
      version = 1;
    const rounds = id === 5 ? 10 : 5;
    for (let i = 0; i < rounds; i++) {
      const index =
        id === 3
          ? 0
          : id === 7
            ? g.deck[i].names.indexOf(bank[g.deck[i].n][1])
            : g.flowers[i].choices.indexOf(
                bank[g.flowers[i].n][3].split("，")[1],
              );
      const first = submit(g, i % 2, choice(index), version, version);
      assert.deepEqual(view(first), view(g));
      assert.equal(
        submit(first, i % 2, choice(index), version + 1, version + 1),
        null,
      );
      g = submit(first, 1 - (i % 2), choice(index), version, version + 1);
      assert(g && !g.pending);
      assert.equal(submit(g, 0, choice(), version, version + 2), null);
      version += 2;
    }
    assert.equal(g.over, "平局");
    if (id === 5) assert.deepEqual(g.score, [10, 10]);
    if (id === 7) assert.deepEqual(g.score, [500, 500]);
  }
});
test("Open play merges independent selections by meaning, not by stale index", () => {
  for (const id of [5, 6, 9]) {
    const g = newTable(id, id === 5 ? 1 : -1, true);
    // Exercise two distinct stale selections without accidentally clearing the level.
    if (id === 6) {
      const q = g.riddles[0];
      q.keys.sort((a,b) => Number(q.hidden.includes(a)) - Number(q.hidden.includes(b)));
    }
    const a = submit(g, 0, choice(), 1, 1);
    assert.equal(submit(a, 1, choice(), 1, 2), null);
    const b = submit(a, 1, choice(1), 1, 2);
    assert(b);
    assert.deepEqual(
      id === 9 ? b.seen : b.used,
      id === 9 ? [0, 1] : view(g).buttons.slice(0, 2),
    );
  }
  const voyage = newTable(8, -1, true);
  assert.equal(
    submit(submit(voyage, 1, choice(), 1, 1), 0, choice(1), 1, 2),
    null,
  );
});
test("9x9 quick game handles legal stones, consecutive passes, and solo response", () => {
  let g = fresh(10);
  g = advance(g, 40);
  assert(!view(g).buttons.includes("40"));
  g = advance(g, view(g).buttons.length - 1);
  g = advance(g, view(g).buttons.length - 1);
  assert(g.over);
  const solo = teamMove(fresh(10), 40);
  assert.equal(solo.history.length, 3);
  assert.equal(solo.turn, 0);
});

test("Two simultaneous correct guesses advance exactly one puzzle and clear used letters", () => {
  const g = newTable(6, -1, true);
  const buttons = view(g).buttons;
  const [first, second] = g.riddles[0].hidden.map(c => buttons.indexOf(c));
  const a = submit(g, 0, choice(first), 1, 1);
  assert.deepEqual(a.used, [buttons[first]]);
  const b = submit(a, 1, choice(second), 1, 2);
  assert.equal(b.round, 1);
  assert.deepEqual(b.used, []);
  assert.equal(b.score[0], 0);
  assert.equal(view(b).readings.length, 1);
  assert.equal(submit(b, 0, choice(first), 2, 3), null);
});
test("Large board, edge liberties and both shared seats",()=>{
 const {placeStone,areaScore}=require("../lib/go-rules.ts");
 const {submit}=require("../app/pastimes/hall/together.ts");
 let b="0".repeat(361);
 for(const [i,c] of [[360,1],[341,2],[359,2]]) b=placeStone(b,i,c,new Set());
 assert.equal(b[360],"0");assert.equal(areaScore(b,new Set()).white,368.5);
 for(const level of [190,191,192]){
 let g={...fresh(10,level),together:true};
 assert.equal(view(g).buttons.length,362);
 for(const seat of [0,1])g=submit(g,seat,{index:0,power:0,angle:0},seat,seat);
 assert.equal(g.history.length,5);
 }
});
test("Two routes converge at the sea gate, twelve-port rooms stay intact",()=>{
 let g=fresh(8);
 assert.equal(view({...g,riverEdition:2}).buttons.includes("往海门"),false);
 for(const name of ["盐汊","苇荡","雁塔","绣坊","灯屿","螺洲","海门","归浦"]){
 g=advance(g,view(g).buttons.indexOf("往"+name));g=advance(g,0);
 }assert.match(g.over,/出海卷/);
});
test("Batch liberties agree with stone-by-stone validation including superko",()=>{
 const {points}=require("../app/pastimes/hall/liberties.ts");
 const {placeStone}=require("../lib/go-rules.ts");
 for(const size of [9,19]){
  let board="0".repeat(size*size),seed=167;
  const past=new Set([board]);
  for(let r=0;r<60;r++){
   const color=1+r%2,legal=[];
   for(let p=0;p<board.length;p++){
    try{placeStone(board,p,color,past);legal.push(String(p))}catch{}
   }
   const result=points(board,String(color),past,true);
   assert.deepEqual(result.moves,legal);
   seed=seed*16807%2147483647;
   const i=legal[seed%legal.length];
   const next=placeStone(board,Number(i),color,past);
   past.add(next);
   assert(!points(board,String(color),past).moves.includes(i));
   board=next;
  }
 }
});
test("Careful white rescues an isolated chain in atari; last move clears on pass",()=>{
 const {points}=require("../app/pastimes/hall/liberties.ts");
 let stones=Array(81).fill("0");stones[40]="2";
 for(const q of [31,39,41])stones[q]="1";
 const board=stones.join("");
 const x=points(board,"2",new Set([board]),true);
 assert.equal(x.moves[x.choice],"49");
 const g=advance(fresh(10,192),358);
 assert.equal(view(g).lastStone,358);
 assert.equal(view(advance(g,view(g).buttons.length-1)).lastStone,-1);
});
