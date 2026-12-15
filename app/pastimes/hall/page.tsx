import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Hall from "./Hall";
export const dynamic = "force-dynamic";
export default async function Page() {
  if (!(await getSession())) redirect("/login");
  return <Hall />;
}
