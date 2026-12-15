import { waitDb } from "@/lib/db";
import { gateOnboard } from "@/lib/onboard";
import { rateLimit } from "@/lib/rate-limit";
import { redirect } from "next/navigation";
import { UiText as T } from "@/components/UiText";
import { amend, shelf } from "./store";
import Export from "./Export";
import "../fengya/fy.css";
export const dynamic = "force-dynamic";
async function save(fd: FormData) {
  "use server";
  await waitDb();
  const me = await gateOnboard();
  if (!me) redirect("/login");
  const id = (await rateLimit("volume50:" + me.uid, 20, 60000)).ok
    ? await amend(me.uid, fd)
    : null;
  redirect(
    "/volumes?id=" +
      encodeURIComponent(id ?? String(fd.get("id") || "").slice(0, 64)) +
      (id === null ? "&failed=1" : ""),
  );
}
export default async function Volumes({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; failed?: string }>;
}) {
  await waitDb();
  const me = await gateOnboard();
  if (!me) redirect("/login");
  const { id = "", failed } = await searchParams,
    { books, book, pages, invites } = await shelf(me.uid, id);
  return (
    <div className="fy">
      <div className="no50">
        <h1>
          <T text="私人文集" />
        </h1>
        <p>
          <T text="只有编者和接受邀请的合著者能展读全书、续写和保存副本。撤回仅对站内生效。" />
        </p>
        <a href="/fengya?tab=write">
          <T text="翰墨台" />
        </a>{" "}
        <a href="/letterbooks">
          <T text="双方同意后合编书信 → 尺牍集" />
        </a>
        {failed && (
          <p role="alert">
            <T text="操作未完成。请检查内容或笔友雅号，已邀请的笔友无需重复邀请。" />
          </p>
        )}
        {invites.map((v) => (
          <form action={save} key={String(v.id)}>
            <input type="hidden" name="id" value={String(v.id)} />
            {String(v.pen_name)} · 《{String(v.title)}》
            <button name="op" value="accept">
              <T text="加入合著" />
            </button>
            <button name="op" value="decline">
              <T text="谢绝" />
            </button>
          </form>
        ))}
        <div className="ribbon">
          {books.map((v) => (
            <a key={String(v.id)} href={"/volumes?id=" + String(v.id)}>
              {String(v.title)}
            </a>
          ))}
        </div>
        <details open={!book}>
          <summary>
            <T text="新编一册" />
          </summary>
          <form action={save}>
            <label>
              <T text="书名" />
              <input name="title" maxLength={60} required />
            </label>
            <select name="kind" aria-label="封面">
              {["松烟", "朱砂", "青瓷"].map((k) => (
                <option value={k} key={k}>
                  <T text={k} />
                </option>
              ))}
            </select>
            <button name="op" value="create">
              <T text="开卷" />
            </button>
          </form>
        </details>
      </div>
      {book && (
        <>
          <div className="no50">
            {book.owner === me.uid && (
              <details>
                <summary>
                  <T text="邀请笔友作序、题跋或合著" />
                </summary>
                <form action={save}>
                  <input type="hidden" name="id" value={id} />
                  <label>
                    <T text="输入已互为笔友的雅号，对方可在私人文集接受邀请" />
                    <input name="title" required maxLength={60} />
                  </label>
                  <button name="op" value="invite">
                    <T text="邀请共编全书" />
                  </button>
                </form>
              </details>
            )}
            <details>
              <summary>
                <T text="续写一篇" />
              </summary>
              <form action={save}>
                <input type="hidden" name="id" value={id} />
                <select name="kind" aria-label="体裁">
                  {["序", "诗词", "连载", "随笔", "游记", "题跋"].map((k) => (
                    <option value={k} key={k}>
                      <T text={k} />
                    </option>
                  ))}
                </select>
                <label>
                  <T text="篇名" />
                  <input name="title" maxLength={60} required />
                </label>
                <label>
                  <T text="正文" />
                  <textarea name="body" rows={10} maxLength={12000} required />
                </label>
                <button className="primary" name="op" value="append">
                  <T text="收入此卷，供全体合著者阅读" />
                </button>
              </form>
            </details>
            <Export />
          </div>
          <section className="print50">
            <div
              className="leaf"
              style={{
                borderLeft:
                  "10px solid " +
                  (book.answer === "朱砂"
                    ? "#96352c"
                    : book.answer === "青瓷"
                      ? "#74a798"
                      : "#273836"),
              }}
            >
              <small>
                <T text="慢递局 · 私藏本" />
              </small>
              <h1>{String(book.title)}</h1>
              <ol>
                {pages.map((p) => (
                  <li key={String(p.id)}>
                    <a href={"#p" + p.id}>{String(p.title)}</a> ·{" "}
                    {String(p.pen_name)}
                  </li>
                ))}
              </ol>
            </div>
            {pages.map((p) => (
              <article id={"p" + p.id} key={String(p.id)}>
                <small>
                  <T text={String(p.answer)} /> · {String(p.pen_name)}
                </small>
                <h2>{String(p.title)}</h2>
                <p>{String(p.body)}</p>
                {p.owner === me.uid && (
                  <details className="no50">
                    <summary>
                      <T text="撤回" />
                    </summary>
                    <form action={save}>
                      <input type="hidden" name="id" value={id} />
                      <input type="hidden" name="page" value={String(p.id)} />
                      <button name="op" value="withdraw">
                        <T text="确认从文集中撤回此篇" />
                      </button>
                    </form>
                  </details>
                )}
              </article>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
