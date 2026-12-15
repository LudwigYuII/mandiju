import { Converter } from "opencc-js";
import { useLanguage } from "@/components/LanguageProvider";
const traditional = Converter({ from: "cn", to: "tw" });
export const simple = Converter({ from: "tw", to: "cn" });
export const useT = () =>
  useLanguage().locale === "zh-Hant" ? traditional : (s: string) => s;
