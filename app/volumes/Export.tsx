"use client";
import { useT } from "../pastimes/hall/words";
export default function Export() {
  const t = useT();
  return (
    <div className="no50 ribbon">
      <button onClick={() => window.print()}>{t("打印 / 存为 PDF")}</button>
      <button
        onClick={() => {
          const book = document
            .querySelector(".print50")!
            .cloneNode(true) as HTMLElement;
          book.querySelectorAll(".no50").forEach((el) => el.remove());
          const a = document.createElement("a");
          a.href = URL.createObjectURL(
            new Blob(
              [
                "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width, initial-scale=1'><title>慢递局</title><style>body{max-width:36em;margin:10vh auto;padding:1em;line-height:2;color:#24463c;background:#faf6ed;white-space:pre-wrap;overflow-wrap:anywhere}article{border-top:1px solid #cdc5b3;margin:2em 0}h1{text-align:center}</style>",
                book.outerHTML,
              ],
              { type: "text/html;charset=utf-8" },
            ),
          );
          a.download = "慢递局文集.html";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        }}
      >
        {t("下载离线书页")}
      </button>
    </div>
  );
}
