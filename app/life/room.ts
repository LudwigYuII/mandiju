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
];
export type Item = { kind: number; x: number; y: number; size: number };
export function valid(room: unknown): room is Item[] {
  return (
    Array.isArray(room) &&
    room.length <= 18 &&
    room.every(
      (v) =>
        v &&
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
