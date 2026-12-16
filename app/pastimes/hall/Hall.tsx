"use client";
import Carving from "./Carving";
import { useState, useEffect } from "react";
import Lesson from "./Lesson";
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
    "点己方棋子，再点绿色落点。",
    "红方先走。车直走，马走日，象走田，炮隔一子吃。兵过河前只能前进，过河后也能左右走。",
    "对方被将死或无子可走，你就赢。相同局面同方三次或走满两百手算和棋。",
  ],
  [
    "六博",
    "六子竞渡",
    "把六枚棋子从营地送到终点。",
    "朱从 1 走向 16，墨反过来。系统掷六根竹签，有几根正面朝上就走几格，全反算六格。点下方走法即可移动。",
    "比如「营 → 3」就是派一枚新棋走到第 3 格。不能和自己的棋重叠。落在对方棋上会把它送回营。步数必须刚好到终点，先送完六枚获胜。",
  ],
  [
    "双陆",
    "两骰竞速",
    "先把五枚棋子全部送回家。",
    "朱从 1 走向 12，墨反过来。每次点一个走法，用掉一颗骰子。例如掷出 2 和 3，可以分两枚走，也能同一枚连走。双骰相同可走四次。",
    "对方单独一枚能被撞回营，两枚以上会挡路。有棋在营要优先走。全进最后三格才可收棋，超出的点数只能收最远那枚。系统会筛出合法走法，能走两骰就用足，只能走一骰时优先大点。",
  ],
  [
    "投壶",
    "五投听风",
    "先试 48°，偏短加力，过远减力。",
    "横向的风会改变落点。顺风时少用些力，逆风时多用些力。风力数字越大，影响越明显。",
    "每人五投。距壶心不超过 4 格得 3 分，不超过 12 格得 1 分，满分 15。双人同轮的风和壶距相同。",
  ],
  [
    "骨牌",
    "左右接龙",
    "点左或右，把相同数字连起来。",
    "桌上左端是 3、右端是 5 时，手里的 3｜6 可以接左边，接好后左端变成 6。牌会自动转向。",
    "每人七张，先出完就赢。没牌能接时过牌。两人都接不上，就比手里剩下的总点数，少的赢。",
  ],
  [
    "飞花令",
    "对句挑战",
    "看上句，选四项中原诗的下一句。",
    "例如「床前明月光」要接「疑是地上霜」。每题答完会显示诗名和原句。单人答十题，每题 1 分。双人轮流各答五题，比谁答对得多。",
    "也可选经典行令。双方轮流出含指定字的诗句，不可重复。单机可输入或查看候选句，联机由最后出句者获胜。",
  ],
  [
    "诗词迷局",
    "残卷三关",
    "点一个字，补全诗里的空格。",
    "猜中一次，所有相同的字都会揭开。三关分别藏两个、三个、四个不同的字。每关都会混入更多无关的字。",
    "三关共用六次猜错机会，第六次猜错就结束。双人轮流合作。经典模式只猜一首，单机可输入汉字，也可用一次机会揭开一字。",
  ],
  [
    "辨墨",
    "读句识人",
    "只选作者。猜得接近也有分。",
    "一卷五位作者，每题从八人中选一位。猜中得 100 分，猜错则比较两位作者。比如两人都擅长白描，这一项就得 12 分。",
    "时代相同得 30 分，相隔一至三段依次得 22、14、7 分，更远得 0 分。共同笔法每项 12 分，共同题材每项 8 分。单人及轮流看均分，一起玩比总分。标签是游戏归纳，题目按底本署名。",
  ],
  [
    "千里江山",
    "二十二渡",
    "点岸边地名行舟，最后去归浦题卷。",
    "在芦湾先点「捎信」，再去荷汀交信。也可从纸坊补纸鸢，沿途找人合奏。有些地方需要先带齐信物才会出现操作。",
    "每换一处用一刻，探访不用。要留一刻回归浦，到了再点「题卷」。不同信物会带来十种结局。盐汊和灯屿两路可汇于海门，桐坞可往月港。旧局沿用原航图。",
  ],
  [
    "墨案",
    "查证破案",
    "先查三件证物，再依次推断。",
    "点「查阅」看证物。选两件已查的证物可比对，点「翻阅已查卷宗」能逐页看。查到三件后，还可以继续查。",
    "短卷两问，潮生纸局四问。长卷要查齐五件证物才能结案。累计三次误判后揭晓真相。双人轮流查证或回答，翻页和比对随时可做，不占回合。",
  ],
  [
    "围棋",
    "九路 · 十九路",
    "点空交叉点落子。黑先，白贴 7.5 点。",
    "对方一片棋上下左右都被围住，就会被提走。不能自杀或重复先前棋形。单机与一起玩时，你方执黑，电脑执白。",
    "快棋按盘面数子，请先吃净死子。双方连续停一手结算，九路另设 240 手上限。电脑会跟随停手。需双方核对死子时请用原围棋入口。",
  ],
  [
    "故人游",
    "苏轼行迹",
    "每站挑一件信物，答对就能带走。",
    "从眉山到儋州共七站。每站两条支线，选物后回答一道题。故事为文学演绎，路线只选取部分行迹。",
    "收满三件后，左路多得寄子由书，右路多或相同得东坡行藏录。轮流玩时一人选物，一人答题。一起玩时谁都能推进。",
  ],
];
export default function Hall() {
  const t = useT(),
    [lobby, show] = useState(true),
    [classic, mode] = useState(false),
    [online, toggle] = useState(false),
    [id, choose] = useState(-1),
    [round, reset] = useState(0);
  const sound = useSound();
  useEffect(() => {
    const target = [
      "#flowers",
      "#puzzle",
      "#ink",
      "#river",
      "#case",
      "#go",
      "#su",
    ].indexOf(window.location.hash);
    const resume = /^#resume(\d+)$/.exec(window.location.hash);
    if (target >= 0 || (resume && Number(resume[1]) < games.length)) {
      if (resume) toggle(true);
      enter(resume ? Number(resume[1]) : target + 5);
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search,
      );
    }
  }, []);
  function enter(n: number) {
    if (n !== id) mode(false);
    show(false);
    choose(n);
    requestAnimationFrame(() => {
      const el = document.getElementById("play-seat");
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "start" });
    });
  }
  return (
    <section
      className="playhall"
      data-playing={!lobby}
      onClickCapture={(e) => {
        const el = (e.target as Element).closest("button");
        if (el?.closest("article")) {
          if (el.closest(".xq")) {
            if (el.querySelector("i")) sound.play(true);
          } else sound.play(false);
        }
      }}
    >
      <div hidden={!lobby}>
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
              aria-label={t("声音")}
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
              ? "每款都可选轮流玩或一起玩。由房主开席时选择。"
              : "单机 · 换游戏或模式会重开",
          )}
        </p>
        {id >= 0 && (
          <button className="resume-game" onClick={() => enter(id)}>
            {t("回到" + games[id][0])} →
          </button>
        )}
        <nav>
          {games.map(([name, subtitle], i) => (
            <button key={name} aria-pressed={id === i} onClick={() => enter(i)}>
              {t(name)}
              <small>{t(games[i][2])}</small>
            </button>
          ))}
        </nav>
      </div>
      {id >= 0 && (
        <article
          hidden={lobby}
          id="play-seat"
          data-game={id}
          tabIndex={-1}
          key={id + "-" + round + online}
        >
          <header>
            <button
              onClick={() => {
                show(true);
                window.scrollTo(0, 0);
              }}
            >
              {t("‹ 选戏")}
            </button>
            <h2>{t(games[id][0])}</h2>
            <button onClick={() => reset(round + 1)}>
              {t(online ? "离桌" : "重开")}
            </button>
          </header>
          <details className="howto">
            <summary>{t("怎么玩 · 试一手")}</summary>
            <ol>
              {games[id].slice(3).map((x) => (
                <li key={x}>{t(x)}</li>
              ))}
            </ol>
            <Lesson id={id} />
          </details>
          <p className="goal">
            {t(
              online && (id === 5 || id === 6)
                ? "房主开席时可选挑战或经典模式。"
                : classic && !online
                  ? "经典模式 · 展开上方说明查看玩法"
                  : games[id][2],
            )}
          </p>
          {!online && (id === 5 || id === 6) && (
            <div className="choices">
              <button aria-pressed={!classic} onClick={() => mode(false)}>
                {t(games[id][1])}
              </button>
              <button aria-pressed={classic} onClick={() => mode(true)}>
                {t("经典模式")}
              </button>
            </div>
          )}
          {(id === 0 || id === 10) && <Carving />}
          {online ? (
            <Online id={id} />
          ) : id >= 7 || (id >= 5 && !classic) ? (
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
