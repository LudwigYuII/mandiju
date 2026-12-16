export const teas = [
    "西湖龙井",
    "白毫银针",
    "碧螺春",
    "大红袍",
    "祁门红茶",
    "普洱熟茶",
  ],
  cups = ["青瓷盏", "白瓷盖碗", "紫砂壶", "建盏"];
export function tea(code?: string) {
  if (typeof code !== "string" || !/^[0-5][0-3]$/.test(code)) return null;
  const i = +code[0],
    j = +code[1];
  return {
    i,
    j,
    title: teas[i] + " · " + cups[j] + "茶席",
    intro: "隔窗共饮一盏" + teas[i] + "。茶过三巡，留一句此刻窗外的风景。",
  };
}
export function matchTea(title: string) {
  for (let i = 0; i < teas.length; i++)
    for (let j = 0; j < cups.length; j++)
      if (tea("" + i + j)?.title === title) return "" + i + j;
  return "";
}
