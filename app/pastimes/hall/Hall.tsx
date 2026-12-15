"use client";
import { useState } from "react";
import { Chess, Bones, RaceTable } from "./tables";
import { Solo, Online } from "./Play";
import { Garden, useSound } from "./Garden";
import { Flower, Puzzle } from "./verse";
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
    "每题只猜作者。命中 100 分，否则按时代分段距离 0、1、2、3、更远分别得 30、22、14、7、0 分，共同笔法每项 12 分，题材每项 8 分。标签是游戏归纳。五题取均分。",
  ],
  [
    "千里江山",
    "江上十二渡",
    "每次换岸用一刻。新航线含十二渡、七种题卷结局。可从纸坊或芦湾启程，最后到归浦题卷。旧局仍走七渡。",
  ],
  [
    "墨案",
    "信中有疑",
    "可选八卷。先查三处，再作两次推断。点选已查证物可并排比对，不消耗回合。证据不够可以继续查阅，三次误判后揭晓。",
  ],
];
export default function Hall() {
  const t = useT(),
    [online, toggle] = useState(false),
    [id, choose] = useState(-1),
    [round, reset] = useState(0);
  const sound = useSound();
  function enter(n: number) {
    choose(n);
    requestAnimationFrame(() =>
      document.getElementById("play-seat")?.focus({ preventScroll: false }),
    );
  }
  return (
    <section
      className="playhall"
      onClickCapture={(e) => {
        const el = (e.target as Element).closest("button");
        if (el?.closest("article")) {
          if (el.closest(".xq")) {
            if (el.querySelector("i")) sound.play(true);
          } else sound.play(false);
        }
      }}
    >
      <a href="/pastimes">← {t("雅戏")}</a>
      <h1>{t("雅戏馆")}</h1>
      <Garden games={games} open={enter} />
      <div className="choices">
        <button aria-pressed={!online} onClick={() => toggle(false)}>
          {t("单机")}
        </button>
        <button aria-pressed={online} onClick={() => toggle(true)}>
          {t("双人联机")}
        </button>
        <label className="tone">
          {t("声音")}{" "}
          <select
            value={sound.mode}
            onChange={(e) => sound.change(Number(e.target.value))}
          >
            {sound.mode === -1 && <option value={-1}>{t("不可用")}</option>}
            {["静音", "仅音效", "流水", "听雨"].map((a, i) => (
              <option key={a} value={i}>
                {t(a)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p>
        {t(
          online
            ? "前六席对战 · 后四席合作 · 在原游戏内可从近期房间回桌"
            : "单机切换或离开即散局",
        )}
      </p>
      <nav>
        {games.map(([name, subtitle], i) => (
          <button key={name} aria-pressed={id === i} onClick={() => enter(i)}>
            {t(name)}
            <small>{t(subtitle)}</small>
          </button>
        ))}
      </nav>
      {id >= 0 && (
        <article id="play-seat" tabIndex={-1} key={id + "-" + round + online}>
          <header>
            <h2>{t(games[id][0])}</h2>
            <button onClick={() => reset(round + 1)}>
              {t(online ? "离桌" : "重开")}
            </button>
          </header>
          <p>
            {t(
              online && id === 5
                ? "轮流选择含令字的诗句，最后出句者胜。"
                : online && id === 6
                  ? "轮流猜字，共享六次失误机会。"
                  : online && id === 0
                    ? "朱先墨后。将死或困毙获胜，重复三次或二百手和棋。"
                    : online && id === 3
                      ? "每人五投，同轮同距。距壶心四格内三分，十二格内一分。"
                      : games[id][2],
            )}
          </p>
          {online ? (
            <Online id={id} />
          ) : id >= 7 ? (
            <Solo id={id} />
          ) : (
            [
              <Chess key="c" />,
              <RaceTable key="l" short={false} />,
              <RaceTable key="s" short />,
              <Pot key="p" />,
              <Bones key="b" />,
              <Flower key="f" />,
              <Puzzle key="q" />,
            ][id]
          )}
        </article>
      )}
    </section>
  );
}
