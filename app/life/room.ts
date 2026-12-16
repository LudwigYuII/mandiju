export const prints = [
  "亚洲 · 竹影",
  "欧洲 · 风车",
  "非洲 · 金字塔",
  "北美洲 · 松林",
  "南美洲 · 山脊",
  "大洋洲 · 帆影",
  "南极洲 · 冰川",
  "海域 · 鲸尾",
];
export const items = [
  "山水轴",
  "竹影屏",
  "红木凳",
  "书架",
  "笔架",
  "端砚",
  "松枝瓶",
  "行舟模型",
  "青瓷盏",
  "卷册",
  "太湖石",
  "小香炉",
  ...prints,
];
export type Item = { kind: number; x: number; y: number; size: number };
export function valid(room: unknown): room is Item[] {
  return (
    Array.isArray(room) &&
    room.length <= 18 &&
    room.every(
      (v) =>
        v &&
        Object.keys(v).length === 4 &&
        [v.kind, v.x, v.y, v.size].every(Number.isInteger) &&
        v.kind >= 0 &&
        v.kind < items.length &&
        v.x >= 6 &&
        v.x <= 94 &&
        v.y >= 20 &&
        v.y <= 98 &&
        v.size >= 60 &&
        v.size <= 140,
    )
  );
}
