const $ = (id) => document.getElementById(id),
  state = $("state"),
  key = "mdj-public-90";
const names = ["论语", "孟子", "大学", "中庸", "诗经", "楚辞", "幽梦影"],
  books = $("book"),
  chapters = $("chapter"),
  page = $("page");
let sections = [],
  size = 20;
const ready =
  "serviceWorker" in navigator
    ? navigator.serviceWorker.register("/pocket/sw.js").catch(() => null)
    : Promise.resolve(null);
$("save").onclick = async () => {
  try {
    const r = await ready;
    if (!r) throw Error();
    state.textContent = "正在保存七部古籍…";
    await navigator.serviceWorker.ready;
    await (
      await caches.open(key)
    ).addAll([
      "/pocket/read.html",
      "/pocket/read.js",
      "/pocket/books.webmanifest",
      "/hanmo/texts.json",
      "/poetry-license.txt",
      "/assets/logo/A0.png",
    ]);
    state.textContent = "已保存。断网时可重新打开本页。";
  } catch {
    state.textContent = "保存失败，请检查网络和浏览器存储。";
  }
};
$("clear").onclick = async () => {
  try {
    await caches.delete(key);
    localStorage.removeItem(key);
    state.textContent = "已移除离线包与书签。";
  } catch {
    state.textContent = "浏览器未允许清理。";
  }
};
function show(i, j, move = true) {
  if (!sections[i]?.[j]) return;
  books.value = i;
  chapters.replaceChildren(...sections[i].map(([a], k) => new Option(a, k)));
  chapters.value = j;
  const [title, lines] = sections[i][j],
    h = document.createElement("h2");
  h.textContent = title;
  page.replaceChildren(h);
  for (const x of lines) {
    const p = document.createElement("p");
    p.textContent = x;
    page.append(p);
  }
  $("matches").replaceChildren();
  $("prev").disabled = j === 0;
  $("next").disabled = j === sections[i].length - 1;
  try {
    localStorage.setItem(key, JSON.stringify([i, j]));
  } catch {}
  if (move) h.scrollIntoView();
}
books.onchange = () => show(+books.value, 0, false);
chapters.onchange = () => show(+books.value, +chapters.value, false);
$("prev").onclick = () => show(+books.value, +chapters.value - 1);
$("next").onclick = () => show(+books.value, +chapters.value + 1);
$("lg").onclick = () =>
  (page.style.fontSize = (size = Math.min(34, size + 2)) + "px");
$("sm").onclick = () =>
  (page.style.fontSize = (size = Math.max(16, size - 2)) + "px");
$("search").onsubmit = (e) => {
  e.preventDefault();
  const q = $("find").value.trim(),
    out = $("matches");
  out.replaceChildren();
  if (!q) return;
  sections.forEach((b, i) =>
    b.forEach(([title, lines], j) => {
      if (!lines.some((x) => x.includes(q))) return;
      const btn = document.createElement("button");
      btn.textContent = names[i] + " · " + title;
      btn.onclick = () => show(i, j);
      out.append(btn);
    }),
  );
  if (!out.childNodes.length)
    out.textContent = "未找到，请试试繁体或简体异写。";
};
fetch("/hanmo/texts.json")
  .then((r) => r.json())
  .then((d) => {
    sections = d.sections;
    books.replaceChildren(...names.map((x, i) => new Option(x, i)));
    let pos;
    try {
      pos = JSON.parse(localStorage.getItem(key));
    } catch {}
    if (Array.isArray(pos) && sections[pos[0]]?.[pos[1]])
      show(+pos[0], +pos[1], false);
    else show(0, 0, false);
    if (state.textContent === "展卷中…")
      state.textContent = "本机会记住上次阅读的篇目。";
  })
  .catch(() => (state.textContent = "未能载入书卷，请联网后重试。"));
