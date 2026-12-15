import { siteDateKey } from "@/lib/time";
import { getSession } from "@/lib/auth";
import Studio from "./Studio";
import "./fy.css";
export const dynamic = "force-dynamic";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    i?: string;
    tab?: string;
    poem?: string;
  }>;
}) {
  const p = await searchParams,
    me = await getSession();
  const i = Number(p.i);
  return (
    <Studio
      user={me?.uid || "guest"}
      initial={
        p.tab === "books"
          ? 3
          : p.tab === "lore"
            ? 4
            : p.tab === "write"
              ? 2
              : p.q || p.poem || p.tab === "read"
                ? 1
                : 0
      }
      motif={
        Number.isInteger(i) && i >= 0 && i < 12
          ? i
          : Math.floor(Date.parse(siteDateKey()) / 86400000) % 12
      }
      slug={
        typeof p.poem === "string" && /^[tsc]\d{1,6}-\d{1,5}$/.test(p.poem)
          ? p.poem
          : ""
      }
      query={typeof p.q === "string" ? p.q.slice(0, 60) : ""}
    />
  );
}
