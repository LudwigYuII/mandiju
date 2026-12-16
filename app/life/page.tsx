import { getSession } from "@/lib/auth";
import {
  seasonalTheme,
  ensureSeasonalGatherings,
} from "@/lib/seasonal-service";
import { db, waitDb } from "@/lib/db";
import Life from "./Life";
export const dynamic = "force-dynamic";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; set?: string }>;
}) {
  const p = await searchParams,
    season = seasonalTheme();
  await waitDb();
  const me = await getSession();
  const seats = await ensureSeasonalGatherings(db);
  return (
    <Life
      user={me?.uid || "guest"}
      pen={me?.pen || ""}
      initial={["paint", "scent", "tea", "season"].indexOf(p.tab || "paint")}
      code={typeof p.set === "string" ? p.set : ""}
      term={season.term}
      caption={season.caption}
      seats={seats}
    />
  );
}
