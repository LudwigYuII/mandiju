import { Folio } from "./Folio";
import { useState } from "react";
import { useT } from "./words";
import { cases } from "./stories";
import type { Display } from "./engine";

export const links: Record<string, string>[] = [
  {
    "03": "先看驿簿的登记时间，再看蓝笺实际送到的时间。这两件事同时发生了吗？",
    "12": "火漆两端都完整，可以暂时把注意力移回封包以前。",
    "34": "蓝笺赶不上封包。迟件通常放在哪里？",
  },
  {
    "02": "拿地名启用的年份去对题跋署年，两个年份相隔三年。",
    "14": "画心和题跋未必同时完成。修补时哪一处还是空的？",
    "34": "先有折痕还是先有墨？再看装裱记上那道折痕的修补时间。",
  },
  {
    "01": "船票给出先后次序，寺录给出钟声的具体时刻。",
    "12": "过桥记录中只有一艘船在酉初以后。",
    "24": "先认篷色，再用码头记录把篷色换成方位。",
  },
  {
    "04": "画圈能证明掌柜销过账，却不能证明他核过书名。",
    "12": "两册应当都是蓝皮。书童带回的两种颜色值得留意。",
    "23": "装帧与私印是两条线索，一条指向书名，一条指向物主。",
  },
  {
    "01": "丁七相同，印记和出票地点却不同。",
    "12": "把雁印与告示上的乘船时段相配。",
    "34": "票背说的是到达时间，航簿记的是出发时间。",
  },
  {
    "01": "最左一扇已经确定，把有船缆的两扇看作一个整体。",
    "12": "松桥紧接渔火，归帆又在渔火右侧。三扇的先后已经确定。",
    "04": "把诗里的见闻顺序与外沿包角互相核对。",
  },
  {
    "01": "用正北朝上的方位检验画师的底稿。",
    "13": "底稿与木版上的塔在同一侧。印在纸上还会在这一侧吗？",
    "23": "覆纸只翻转一次，试着把版面在心中左右互换。",
  },
  {
    "12": "把门房说的钟声放进钟楼簿，比较午初和午正。",
    "13": "回执记载的是收到的时间，不是封口的时间。",
    "34": "一份说明送达时的天气，另一份保留了原句被删掉的条件。",
  },
  {
    "01": "东字压着印泥，先后次序能说明什么？",
    "12": "哪座码头的白灰尚未干透？",
    "34": "看门人与学徒是什么关系？",
  },
  {
    "12": "信交代了补刻的时间，短版上又有哪些字？",
    "03": "两排孔哪一排更早？",
    "04": "对好花纹，再看纸的折向。",
  },
];
type Dossier = NonNullable<Display["dossier"]>;
export function Evidence({
  dossier,
  buttons,
  active,
  send,
  ended,
}: {
  dossier: Dossier;
  buttons: string[];
  active: boolean;
  send: (n: number) => void;
  ended: boolean;
}) {
  const t = useT(),
    { story, seen, question } = dossier;
  const [pinned, pin] = useState<number[] | null>(null);
  const chosen = pinned ?? seen.slice(-2);
  const pair = [...chosen].sort().join("");
  const tip = links[story]?.[pair];
  return (
    <div className="archive">
      <div className="choices">
        {cases[story].clues.map((line, i) => {
          const label = line.split("｜")[0],
            found = seen.includes(i),
            k = buttons.indexOf("查阅 · " + label);
          return (
            <button
              key={i}
              disabled={!found && (!active || k < 0)}
              aria-pressed={chosen.includes(i)}
              onClick={() => {
                if (!found) {
                  pin(null);
                  send(k);
                } else
                  pin(
                    chosen.includes(i)
                      ? chosen.filter((x) => x !== i)
                      : [...chosen, i].slice(-2),
                  );
              }}
            >
              {t((found ? "✓ " : "查阅 · ") + label)}
            </button>
          );
        })}
      </div>
      {seen.length > 0 && (
        <>
          <Folio story={story} seen={seen} />
          <div className="evidence">
            {chosen.map((i) => {
              const [name, body] = cases[story].clues[i].split("｜");
              return (
                <section key={i}>
                  <span>{"甲乙丙丁戊"[i]}</span>
                  <h3>{t(name)}</h3>
                  {t(body)}
                </section>
              );
            })}
          </div>
          <div className="margin-note" aria-live="polite">
            {t(
              chosen.length < 2
                ? "点选两件已查证物，核对其中的细节。"
                : tip || "这两件暂无线索相连。换一件再试。",
            )}
          </div>
        </>
      )}
      {question && (
        <>
          <h3>{t(question)}</h3>
          <div className="choices">
            {buttons.map((b, i) =>
              b.startsWith("查阅 · ") ? null : (
                <button key={b} disabled={!active} onClick={() => send(i)}>
                  {t(b)}
                </button>
              ),
            )}
          </div>
        </>
      )}
      {!ended && !question && (
        <small>{t("再查 " + (3 - seen.length) + " 处，可开始推断")}</small>
      )}
    </div>
  );
}
