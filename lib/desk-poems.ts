import { siteDateKey } from "./time";

const verses = [
  ["明月松间照，清泉石上流。", "王维《山居秋暝》"],
  ["行到水穷处，坐看云起时。", "王维《终南别业》"],
  ["江流天地外，山色有无中。", "王维《汉江临泛》"],
  ["海上生明月，天涯共此时。", "张九龄《望月怀远》"],
  ["野旷天低树，江清月近人。", "孟浩然《宿建德江》"],
  ["晚来天欲雪，能饮一杯无？", "白居易《问刘十九》"],
  ["细雨鱼儿出，微风燕子斜。", "杜甫《水槛遣心二首·其一》"],
  ["山光悦鸟性，潭影空人心。", "常建《题破山寺后禅院》"],
  ["白云回望合，青霭入看无。", "王维《终南山》"],
  ["众鸟高飞尽，孤云独去闲。", "李白《独坐敬亭山》"],
] as const;

export function dailyVerse(date = new Date()) {
  const day = siteDateKey(date);
  const index = Math.floor(Date.parse(day + "T00:00:00Z") / 86_400_000) % verses.length;
  return verses[(index + verses.length) % verses.length];
}
