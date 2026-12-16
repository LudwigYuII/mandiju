import { useState } from "react";
import { useT } from "./words";
import { shuffle } from "./board";
import { explain } from "./canon";
import type { Display } from "./engine";

type Card = Display["practice"][number];
export default function Revisit({
  v,
  paired,
}: {
  v: Display;
  paired: boolean;
}) {
  const t = useT(),
    [list, set] = useState<Card[]>([]),
    [pos, move] = useState(0),
    [pick, choose] = useState(""),
    [wrong, mark] = useState<Card[]>([]);
  const cards = v.practice,
    missed = cards.filter((c) => c.missed),
    card = list[pos];
  function start(items: Card[]) {
    set(shuffle(items).map((c) => ({ ...c, choices: shuffle(c.choices) })));
    move(0);
    choose("");
    mark([]);
  }
  function read(c: Card) {
    return (
      <>
        <p>{t(c.line)}</p>
        <a href={c.url} target="_blank" rel="noreferrer">
          {t(c.author + "《" + c.title + "》")} ↗
        </a>
      </>
    );
  }
  return (
    <section className="again58">
      {card ? (
        <>
          <small>{t("重练 · " + (pos + 1) + " / " + list.length)}</small>
          <blockquote>{t(card.prompt)}</blockquote>
          <div className="choices">
            {card.choices.map((x) => (
              <button
                key={x}
                disabled={!!pick}
                aria-pressed={pick === x}
                onClick={() => {
                  choose(x);
                  if (x !== card.answer) mark([...wrong, card]);
                }}
              >
                {t(x)}
              </button>
            ))}
          </div>
          {pick && (
            <div className="receipt" role="status">
              {t(
                pick === card.answer
                  ? "答对了"
                  : "答案是「" + card.answer + "」",
              )}
              {read(card)}
              {v.id === 7 && <p>{t(explain(card.author, pick))}</p>}
              <button
                onClick={() => {
                  choose("");
                  move(pos + 1);
                }}
              >
                {t(pos + 1 === list.length ? "看练习结果" : "下一题")}
              </button>
            </div>
          )}
          <button onClick={() => start([])}>{t("退出重练")}</button>
        </>
      ) : list.length ? (
        <>
          <h3>
            {t(
              "本次答对 " + (list.length - wrong.length) + " / " + list.length,
            )}
          </h3>
          {!!wrong.length && (
            <button onClick={() => start(wrong)}>{t("再练未答对的题")}</button>
          )}
          <button onClick={() => start([])}>{t("回原卷")}</button>
        </>
      ) : (
        <>
          <h3>{t("温故 · 本局回看")}</h3>
          <small>
            {t(
              (paired ? "任一方答错都可重练。" : "") +
                "练习只在本机进行，不改变原局分数。",
            )}
          </small>
          <div className="choices">
            {!!missed.length && (
              <button onClick={() => start(missed)}>
                {t("重练错题 · " + missed.length)}
              </button>
            )}
            <button onClick={() => start(cards)}>{t("再练全卷")}</button>
          </div>
          {cards.map((c, i) => (
            <details key={i} open={i === cards.length - 1}>
              <summary>
                {t(
                  (c.missed ? "再想想 · " : "") +
                    "第 " +
                    c.number +
                    " 题　" +
                    c.line.split("，")[0],
                )}
              </summary>
              {read(c)}
              {v.review[i] ? (
                <p className="receipt">{t(v.review[i])}</p>
              ) : (
                i === cards.length - 1 && <p className="receipt">{t(v.log)}</p>
              )}
            </details>
          ))}
        </>
      )}
    </section>
  );
}
