import sounds from "./sounds.json";
import { useState } from "react";
import { simple, useT } from "../pastimes/hall/words";
const tones = new Map<string, string>();
for (const [group, chars] of Object.entries(sounds))
  for (const c of chars) tones.set(c, group);
const meters = [
  ["自由写作"],
  ["五绝 · 仄起", "仄仄平平仄", "平平仄仄平", "平平平仄仄", "仄仄仄平平"],
  [
    "七绝 · 平起入韵",
    "平平仄仄仄平平",
    "仄仄平平仄仄平",
    "仄仄平平平仄仄",
    "平平仄仄仄平平",
  ],
  [
    "忆江南 · 白居易体",
    "平中仄",
    "中仄仄平平",
    "中仄中平平仄仄",
    "中平平仄仄平平",
    "平仄仄平平",
  ],
  [
    "五律 · 仄起",
    "仄仄平平仄",
    "平平仄仄平",
    "平平平仄仄",
    "仄仄仄平平",
    "仄仄平平仄",
    "平平仄仄平",
    "平平平仄仄",
    "仄仄仄平平",
  ],
];
const old = [
  "一东 东同童铜风中空红鸿公功蒙翁穷通蓬丛弓雄宫隆融虫桐终丰枫虹",
  "二冬 冬农宗钟龙峰重浓容逢胸踪封庸松",
  "三江 江窗双邦降缸庞腔",
  "四支 支枝移吹池诗时知思丝悲迟期谁棋词姿奇离之儿",
  "五微 微晖辉归衣飞非依稀扉机围违",
  "六鱼 鱼书居初虚疏余如庐渔渠舒除",
  "七虞 虞湖孤姑吴苏珠无图途炉都夫芦",
  "八齐 齐西题低溪迷啼泥鸡堤梯携",
  "十灰 灰开来台梅回杯才催埃雷哀苔",
  "十一真 真春人新尘身亲邻晨津滨贫珍",
  "十三元 元门村言园魂孙存温昏尊源原",
  "十四寒 寒丹安看难残栏干宽端",
  "十五删 删山关间闲还颜湾攀斑",
  "一先 先天年烟前泉边川眠船莲田千然仙",
  "二萧 萧桥潮宵遥腰消朝飘箫娇",
  "四豪 豪高毛刀涛毫劳桃袍曹",
  "七阳 阳香光乡霜凉长郎黄芳塘堂",
  "八庚 庚清明城声情生平行名成京晴惊荣",
  "十一尤 尤秋楼流舟愁游头休留幽州鸥",
  "十二侵 侵心林深音金琴阴寻吟今",
];
export default function Prosody({ body }: { body: string }) {
  const t = useT(),
    [form, set] = useState(0),
    [word, look] = useState("春");
  const lines = simple(body.slice(0, 500))
    .split(/[，。！？；、,.!?;\n]+/)
    .map((x) => x.replace(/[^一-鿿]/g, ""))
    .filter(Boolean)
    .slice(0, 12);
  const pattern = meters[form].slice(1),
    key = simple(word.trim())[0];
  const foot = (s: string) => tones.get(s[s.length - 1])?.slice(1);
  const rhyme = lines[1] ? foot(lines[1]) : "";
  return (
    <section>
      <h3>{t("格律笺")}</h3>
      <select
        aria-label={t("选格式")}
        value={form}
        onChange={(e) => set(+e.target.value)}
      >
        {meters.map(([name], i) => (
          <option key={i} value={i}>
            {t(name)}
          </option>
        ))}
      </select>
      <p>
        <small>
          {t(
            "按普通话单字常读音标平仄与中华新韵。多音、入声、变格请自行校读。只比对前十二句、五百字，红字为与范式不同的位置。中为可平可仄。",
          )}
        </small>
      </p>
      {pattern.length > 0 && <p>{t(pattern.join(" / "))}</p>}
      {lines.map((line, i) => {
        const expect = pattern[i],
          end = foot(line),
          match =
            form &&
            (i % 2 === 1 || (form === 2 && i === 0) || (form === 3 && i === 4));
        return (
          <p key={i}>
            {t(line)}　
            {[...line].map((c, j) => {
              const tone = tones.get(c)?.[0] || "?";
              return (
                <span
                  key={j}
                  style={
                    expect?.[j] && expect[j] !== "中" && expect[j] !== tone
                      ? {
                          color: "var(--vermilion)",
                          textDecoration: "underline",
                        }
                      : {}
                  }
                >
                  {t(tone)}
                </span>
              );
            })}{" "}
            <small>
              {t(
                (end || "待查") +
                  (match && end && rhyme && rhyme !== end
                    ? " · 与第二句异韵"
                    : "") +
                  (expect && line.length !== expect.length
                    ? " · 应为" + expect.length + "字"
                    : ""),
              )}
            </small>
          </p>
        );
      })}
      {!!pattern.length && lines.length !== pattern.length && (
        <p>{t("全篇应有 " + pattern.length + " 句")}</p>
      )}
      <details>
        <summary>{t("查韵与对仗 · 平水韵常用字选 / 中华新韵")}</summary>
        <input
          value={word}
          aria-label={t("查一个字")}
          maxLength={1}
          onChange={(e) => look(e.target.value)}
        />
        {key && (
          <>
            <p>{t("今音 · " + (tones.get(key) || "待查"))}</p>
            <p>
              {t(
                "平水韵选字 · " +
                  (old
                    .filter((s) => s.split(" ")[1].includes(key))
                    .join(" / ") || "暂未收录"),
              )}
            </p>
          </>
        )}
        <p>{t("山 ↔ 水　松 ↔ 竹　孤帆 ↔ 远树　落日 ↔ 浮云　故国 ↔ 他乡")}</p>
        {lines
          .slice(0, 8)
          .map((x, i) =>
            i % 2 ? (
              <p key={i}>
                {t(
                  "第" +
                    i +
                    "、" +
                    (i + 1) +
                    "句 · " +
                    (x.length === lines[i - 1].length
                      ? "等长，逐字对看词性"
                      : "句长不齐"),
                )}
              </p>
            ) : null,
          )}
      </details>
    </section>
  );
}
