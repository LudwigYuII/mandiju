import { useState } from "react";
import { useT } from "./words";
import { grade } from "./canon";
const examples = [
  ["炮和目标之间正好隔一子。", "可以吃", "不能吃", "炮吃子要隔一个炮架。"],
  [
    "离终点还有两格，掷出三。",
    "直接到终点",
    "换一枚棋走",
    "六博要刚好走到终点。",
  ],
  ["对手两枚棋叠在一处。", "不能落在这里", "撞回两枚", "要找别的落点。"],
  [
    "刚才投短了，风、距离和角度不变。",
    "减一点力",
    "加一点力",
    "先小幅加力，看看落点。",
  ],
  ["桌面露出二和五，接哪一块？", "二六", "三四", "至少一端点数相同。"],
  ["令字是月。", "春眠不觉晓", "明月松间照", "看句子里有没有令字。"],
  ["白日依□尽", "山", "水", "白日依山尽，黄河入海流。"],
  ["空山不见人，但闻人语响。", "孟浩然", "王维", "王维《鹿柴》"],
  [
    "只剩一刻，想把画卷题完。",
    "回归浦",
    "再访纸坊",
    "换渡口耗一刻，题卷不耗时。",
  ],
  ["刚查两份证物，下一步？", "立刻断案", "再查一份", "至少三份才可作答。"],
  ["黑白双方都停一手。", "结束并数子", "重新开局", "快棋按当前盘面结算。"],
  [
    "选了报喜帖，下一步？",
    "信物直接入袋",
    "答对题才收入",
    "一站一件，两条路可选。",
  ],
];
export default function Lesson({ id }: { id: number }) {
  const [q, a, b, hint] = examples[id],
    t = useT(),
    [pick, select] = useState(-1);
  const result = id === 7 ? grade("王维", pick === 0 ? a : b) : null;
  return (
    <div style={{ padding: "1rem 0" }}>
      <p>{t("试一手 · " + q)}</p>
      {[a, b].map((value, n) => (
        <button
          key={n}
          type="button"
          aria-pressed={n === pick}
          onClick={() => select(n)}
        >
          {t(value)}
        </button>
      ))}
      <p aria-live="polite">
        {pick >= 0 &&
          t(
            (id % 2 === pick ? "答对了。" : "再试试。") +
              hint +
              (result
                ? " · " +
                  result.points +
                  " 分" +
                  (pick === 0
                    ? "，时代 " +
                      result.period +
                      "，共同笔法 " +
                      result.style.length +
                      " 项，题材 " +
                      result.theme.length +
                      " 项。"
                    : "。")
                : ""),
          )}
      </p>
    </div>
  );
}
