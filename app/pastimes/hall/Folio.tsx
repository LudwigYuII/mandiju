import { useState, useRef } from "react";
import { cases } from "./stories";
import { useT } from "./words";
function Bridge({ reverse }: { reverse: boolean }) {
  return (
    <svg viewBox="0 0 300 122" width="100%" aria-hidden="true">
      <g
        transform={reverse ? "translate(300 0) scale(-1 1)" : undefined}
        stroke="#39584e"
        fill="none"
      >
        <path
          d="M0 81Q44 62 81 72Q155 21 219 72Q265 59 300 81M0 88H111C117 40 183 40 189 88H300M77 65Q150 14 221 65M80 74V58M220 74V58M145 52V41"
          strokeWidth="2"
        />
        <path
          d="M51 83Q62 56 45 26Q42 52 21 67M45 27Q19 26 18 56M45 27Q65 10 73 62M45 27Q35 4 29 56M45 27Q41 3 79 44M45 27Q52 8 62 58"
          strokeWidth="2"
        />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={"translate(252 " + (25 + 18 * i) + ")"}>
            <path fill="#39584e" d="M-22 0Q-10 3 0 -11Q10 3 22 0L14 5H-14Z" />
            <path d="M-12 4V21M12 4V21M0 4V21" />
          </g>
        ))}
        <path d="M252 17V5M12 99H90M104 94H166M160 104H270M60 110H125" />
      </g>
    </svg>
  );
}
export function Folio({ story, seen }: { story: number; seen: number[] }) {
  const t = useT(),
    ref = useRef<HTMLDialogElement>(null),
    [page, turn] = useState(0),
    [mirror, flip] = useState(false);
  const i = seen[page] ?? seen[0],
    [name, text] = cases[story].clues[i].split("｜");
  function go(n: number) {
    turn(n);
    flip(false);
  }
  return (
    <>
      <button
        className="inspect"
        onClick={() => {
          go(seen.length - 1);
          ref.current?.showModal();
        }}
      >
        {t("翻阅已查卷宗")} · {seen.length}
      </button>
      <dialog ref={ref} className="folio" aria-label={t("已查卷宗")}>
        <header>
          <small>{t(cases[story].title)}</small>
          <button onClick={() => ref.current?.close()}>{t("合卷")}</button>
        </header>
        <div key={i} className="sheet">
          <h3>{t(name)}</h3>
          {story === 6 && [0, 1, 3, 4].includes(i) ? (
            <>
              <Bridge reverse={(i === 4) !== mirror} />
              <button aria-pressed={mirror} onClick={() => flip(!mirror)}>
                {t(mirror ? "还原图面" : "左右镜看")}
              </button>
            </>
          ) : null}
          {story === 4 && i < 2 ? (
            <div className="ticket">
              <b>{t(i ? "西埠" : "东埠")}　丁七</b>
              <em>{t(i ? "雁" : "鱼")}</em>
            </div>
          ) : null}
          {story === 7 && i === 4 && (
            <blockquote>{t("天色将变，若落雨，雨停才来。")}</blockquote>
          )}
          {story === 7 && i === 0 && (
            <div className="ticket">
              <b>{t("荷笺")}</b>
              <em>{t("封")}</em>
            </div>
          )}
          {/簿|清点单|回条|寺录/.test(name) ? (
            <table>
              <tbody>
                {text
                  .split("。")
                  .filter(Boolean)
                  .map((x, j) => (
                    <tr key={j}>
                      <td>{j + 1}</td>
                      <td>{t(x)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          ) : (
            <p>{t(text)}</p>
          )}
        </div>
        <footer>
          <button disabled={!page} onClick={() => go(page - 1)}>
            {t("前页")}
          </button>
          {page + 1} / {seen.length}
          <button
            disabled={page >= seen.length - 1}
            onClick={() => go(page + 1)}
          >
            {t("后页")}
          </button>
        </footer>
      </dialog>
    </>
  );
}
