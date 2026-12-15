"use client";
import { useState } from "react";
import { Chess, Bones, RaceTable } from "./tables";
import { Ink, Flower, Puzzle } from "./verse";
import { Pot } from "./Pot";
import { useT } from "./words";
import "./hall.css";
const games = [
  [
    "象棋",
    "楚河汉界",
    "执红先行，点选棋子看可落处。将死或困毙获胜。简局同方同局面三次或满二百手和棋。",
  ],
  [
    "六博",
    "六箸行舟",
    "原创演绎。各六子，自动掷六箸，取正面数，全反算六。从营入十六格，不能叠己子，落在敌子上将其送回营。恰到第十七步归岸，先归齐者胜。",
  ],
  [
    "双陆",
    "十二路短局",
    "各五子相向行进，双骰同点走四次。可叠子，双子封路，单子可击回营，营中子先出。须尽用两骰，只能用一骰时取大。全进末三格才可归，超点只收最远子。先收完胜。",
  ],
  [
    "投壶",
    "一庭五投",
    "调角度与力度，落点离壶心四格内得三分，十二格内得一分。命中后移壶。五投合计，满分十五。",
  ],
  [
    "骨牌",
    "接龙七张",
    "点数一至六，每人七张。选左或右接上相同点数，自动转向。无牌可接时过牌，先出完胜。双方皆停则余点少者胜。",
  ],
  [
    "飞花令",
    "一字相酬",
    "选令字，与墨方轮流各出含此字的一句，逗号处分句，不可重复。可查本卷选句。换字另开一局。",
  ],
  [
    "诗词迷局",
    "残卷猜字",
    "每次猜一字，揭开所有同字。猜错六次前还原诗句，提示也消耗一次机会。",
  ],
  [
    "辨墨",
    "读句识人",
    "每卷五题。时代五分、作者八分、笔法七分，分别计分。选择最贴合引句的笔法，交卷后看题解。满分一百，仅本局可见。",
  ],
];
export default function Hall() {
  const t = useT(),
    [id, choose] = useState(-1),
    [round, reset] = useState(0);
  return (
    <section className="playhall">
      <a href="/pastimes">← {t("雅戏")}</a>
      <h1>{t("雅戏馆")}</h1>
      <p>{t("本机游玩 · 切换或离开即散局")}</p>
      <nav>
        {games.map(([name, subtitle], i) => (
          <button key={name} aria-pressed={id === i} onClick={() => choose(i)}>
            {t(name)}
            <small>{t(subtitle)}</small>
          </button>
        ))}
      </nav>
      {id >= 0 && (
        <article key={id + "-" + round}>
          <header>
            <h2>{t(games[id][0])}</h2>
            <button onClick={() => reset(round + 1)}>{t("重开")}</button>
          </header>
          <p>{t(games[id][2])}</p>
          {
            [
              <Chess key="c" />,
              <RaceTable key="l" short={false} />,
              <RaceTable key="s" short />,
              <Pot key="p" />,
              <Bones key="b" />,
              <Flower key="f" />,
              <Puzzle key="q" />,
              <Ink key="i" />,
            ][id]
          }
        </article>
      )}
    </section>
  );
}
