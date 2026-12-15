import { useState } from "react";
import quotes from "@/data/quotes.json";
import { simple, useT } from "./words";
import { pick, shuffle } from "./board";
const bank =
  `唐|李白|望庐山瀑布|飞流直下三千尺，疑是银河落九天|夸张想象|三千尺放大落差，银河把瀑布引向天外。
唐|杜甫|春望|感时花溅泪，恨别鸟惊心|移情于景|花鸟本可娱人，泪与惊却把乱世离愁写进春景。
唐|王维|鹿柴|空山不见人，但闻人语响|以声衬静|不见其人，只有语声回荡，反显山空。
唐|柳宗元|江雪|千山鸟飞绝，万径人踪灭|铺陈空寂|千与万铺开空间，绝与灭抹去生机。
唐|白居易|问刘十九|晚来天欲雪，能饮一杯无|口语问答|一个无字收成问句，像当面留客。
唐|王之涣|登鹳雀楼|欲穷千里目，更上一层楼|由景入理|欲与更把远望和登高连成条件与行动。
宋|苏轼|题西林壁|不识庐山真面目，只缘身在此山中|由景入理|只缘点明原因，从观山写到身在局中的限制。
宋|李清照|如梦令|知否知否，应是绿肥红瘦|借色代物|绿与红代叶与花，肥瘦写出雨后消长。
宋|陆游|十一月四日风雨大作·其二|夜阑卧听风吹雨，铁马冰河入梦来|由实入梦|卧听是眼前事，入梦才转向战场。
宋|辛弃疾|西江月·夜行黄沙道中|稻花香里说丰年，听取蛙声一片|多感官写景|稻香诉诸嗅觉，蛙声又调动听觉。
宋|王安石|泊船瓜洲|春风又绿江南岸，明月何时照我还|炼字写变化|绿在这里作动词，写出风过之后的变化。
宋|杨万里|小池|小荷才露尖尖角，早有蜻蜓立上头|细察微景|才与早把两个细小动作紧紧相接。
东晋|陶渊明|饮酒·其五|采菊东篱下，悠然见南山|闲适白描|采与见都是寻常动作，悠然写出不经意的心境。
东汉末|曹操|观沧海|日月之行，若出其中|夸张想象|若字把眼前海面扩展到仿佛吞吐日月。
元|马致远|天净沙·秋思|枯藤老树昏鸦，小桥流水人家|意象并置|两句紧排六组景物，不加显露的连接语。
清|龚自珍|己亥杂诗·其五|落红不是无情物，化作春泥更护花|托物言志|以落花自况，用护花寄托离开后仍愿有所奉献的心志。
清|袁枚|所见|意欲捕鸣蝉，忽然闭口立|动作传神|忽然停声站定，显出孩子唯恐惊走鸣蝉的专注。
明|于谦|石灰吟|粉骨碎身浑不怕，要留清白在人间|托物言志|清白兼指石灰颜色与人的操守。`
    .split("\n")
    .map((s) => s.split("|"));
const lines = [
  ...new Set(
    [...quotes, ...bank.map((a) => a[3])]
      .flatMap((s) => s.split(/[，。！？、；]/))
      .filter((x) => x.length >= 4)
      .map((x) => simple(x)),
  ),
];
const clean = (x: string) => simple(x).replace(/[^一-鿿]/g, "");
export function Ink() {
  const t = useT(),
    [deck] = useState(() =>
      shuffle(bank)
        .slice(0, 5)
        .map((row) => ({
          row,
          choices: [0, 1, 4].map((k) =>
            shuffle([
              row[k],
              ...shuffle(
                [...new Set(bank.map((x) => x[k]))].filter((x) => x !== row[k]),
              ).slice(0, 3),
            ]),
          ),
        })),
    );
  const [n, next] = useState(0),
    [ans, set] = useState(["", "", ""]),
    [scores, save] = useState<number[][]>([]);
  const { row, choices } = deck[n],
    done = scores.length > n,
    labels = ["时代", "作者", "笔法"],
    keys = [0, 1, 4],
    pts = [5, 8, 7];
  return (
    <>
      <p>
        {t(
          "第 " +
            (n + 1) +
            " / 5 题　累计 " +
            scores.flat().reduce((a, b) => a + b, 0) +
            " / 100",
        )}
      </p>
      <blockquote>{t(row[3])}</blockquote>
      {choices.map((cs, i) => (
        <fieldset key={i}>
          <legend>{t(labels[i] + " · " + pts[i] + " 分")}</legend>
          <div className="choices">
            {cs.map((c) => (
              <button
                key={c}
                aria-pressed={ans[i] === c}
                disabled={done}
                onClick={() => set(ans.map((v, j) => (i === j ? c : v)))}
              >
                {t(c)}
                {done && c === row[keys[i]] ? " ✓" : ""}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      {!done ? (
        <button
          disabled={ans.includes("")}
          onClick={() =>
            save([
              ...scores,
              keys.map((k, i) => (ans[i] === row[k] ? pts[i] : 0)),
            ])
          }
        >
          {t("交卷")}
        </button>
      ) : (
        <section role="status">
          <p>{t(row[0] + " · " + row[1] + "《" + row[2] + "》")}</p>
          <p>{t(row[4] + " · " + row[5])}</p>
          <p>
            {t(
              (n === 4 ? "全卷" : "本题") +
                "　" +
                labels
                  .map(
                    (l, i) =>
                      l +
                      " +" +
                      (n === 4
                        ? scores.reduce((a, b) => a + b[i], 0)
                        : scores[n][i]),
                  )
                  .join("　"),
            )}
          </p>
          {n < 4 && (
            <button
              onClick={() => {
                next(n + 1);
                set(["", "", ""]);
              }}
            >
              {t("下一题")}
            </button>
          )}
        </section>
      )}
    </>
  );
}
export function Flower() {
  const t = useT(),
    [word, change] = useState("月"),
    [played, play] = useState<string[]>([]),
    [input, set] = useState(""),
    [msg, say] = useState(""),
    [end, stop] = useState(false);
  const pool = lines.filter((x) => x.includes(word) && !played.includes(x));
  return (
    <>
      <div className="choices">
        {[..."月花山风春水"].map((c) => (
          <button
            key={c}
            aria-pressed={word === c}
            onClick={() => {
              change(c);
              play([]);
              say("");
              set("");
              stop(false);
            }}
          >
            {t(c)}
          </button>
        ))}
      </div>
      {!end && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const x = clean(input);
            if (!x.includes(word)) return say("句中须有令字");
            if (played.includes(x)) return say("此句已出");
            if (!pool.includes(x)) return say("本卷未收此句，可查阅候选句。");
            const reply = pick(pool.filter((a) => a !== x));
            play([...played, x, ...(reply ? [reply] : [])]);
            say("");
            set("");
            if (pool.length <= 2) stop(true);
          }}
        >
          <input
            aria-label={t("诗句")}
            className="input"
            placeholder={t("输入半句诗，如 明月何时照我还")}
            value={input}
            onChange={(e) => set(e.target.value)}
          />
          <button>{t("行令")}</button>
        </form>
      )}
      <p role="status">
        {t(
          end
            ? played.length % 2
              ? "墨方无句可接，你胜"
              : "双方接尽，平局"
            : msg,
        )}
      </p>
      {played.map((x, i) => (
        <p key={x}>{t((i % 2 ? "墨　" : "你　") + x)}</p>
      ))}
      <details>
        <summary>{t("候选句 · " + pool.length)}</summary>
        {pool.map((x) => (
          <button key={x} onClick={() => set(t(x))}>
            {t(x)}
          </button>
        ))}
      </details>
    </>
  );
}
export function Puzzle() {
  const t = useT(),
    [row] = useState(() => pick(bank)),
    [used, set] = useState<string[]>(() => [
      clean(row[3])[0],
      clean(row[3])[6],
    ]),
    [tries, count] = useState(0),
    [x, type] = useState(""),
    [msg, say] = useState("");
  const text = clean(row[3]),
    left = [...text].filter((c) => !used.includes(c)),
    done = !left.length || tries >= 6;
  return (
    <>
      <blockquote>
        {t(
          done
            ? row[3]
            : row[3].replace(/[一-鿿]/g, (c) => (used.includes(c) ? c : "□")),
        )}
      </blockquote>
      <p>{t("余错 " + (6 - tries) + "　已猜 " + used.join(" "))}</p>
      {done ? (
        <p role="status">
          {t(
            (left.length ? "揭晓" : "解开了") +
              " · " +
              row[1] +
              "《" +
              row[2] +
              "》",
          )}
        </p>
      ) : (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              let c = clean(x);
              if (c.length !== 1 || used.includes(c))
                return say("请填一个未猜过的汉字");
              if (!text.includes(c)) count(tries + 1);
              say(text.includes(c) ? "猜中了" : "句中无此字");
              set([...used, c]);
              type("");
            }}
          >
            <input
              className="input"
              value={x}
              aria-label={t("猜字")}
              onChange={(e) => type(e.target.value)}
            />
            <button>{t("猜字")}</button>
          </form>
          <button
            onClick={() => {
              set([...used, pick(left)]);
              count(tries + 1);
              say("");
            }}
          >
            {t("揭一字 · 耗一次")}
          </button>
          <p role="status">{t(msg)}</p>
        </>
      )}
    </>
  );
}
