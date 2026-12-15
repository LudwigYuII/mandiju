import { bank } from "./canon";
import { useState } from "react";
import quotes from "@/data/quotes.json";
import { simple, useT } from "./words";
import { pick, shuffle } from "./board";
const lines = [
  ...new Set(
    [...quotes, ...bank.map((a) => a[3])]
      .flatMap((s) => s.split(/[，。！？、；]/))
      .filter((x) => x.length >= 4)
      .map((x) => simple(x)),
  ),
];
const clean = (x: string) => simple(x).replace(/[^一-鿿]/g, "");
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
