/* ============================================================
   GAME VOCAB — kho từ vựng để chơi game
   Giáo trình/sách → unit → từ. Mỗi từ có ô tick; tick gom được nhiều unit lại (ôn thi học kì);
   nút 🎲 random lấy từ đều tay theo "vòng": mỗi từ của unit được gặp đúng 1 lần rồi mới có thể gặp lại.
   - Dữ liệu từ vựng: data/vocab/library.json (cô sửa ngay trên web, lưu lên GitHub giống "Đăng app")
   - Ô tick + tiến độ vòng random: lưu trên máy đang dùng (localStorage)
   - Route: #/vocab   #/vocab/<sách>   #/vocab/<sách>/<unit>
   - Trung tâm trò chơi lấy từ qua L.vocab.catalog() / L.vocab.itemsFor()
   ============================================================ */
window.LSE = window.LSE || {};
(function (L) {
  const { h, toast, modal, confirmBox, slug, shuffle } = L;
  const LIB_PATH = "data/vocab/library.json";
  const PICK_KEY = "lse_vocab_pick_v1", BAG_KEY = "lse_vocab_bag_v1", N_KEY = "lse_vocab_n_v1", LOCAL_KEY = "lse_vocab_lib_override_v1";
  const EMOJIS = ["📘", "📗", "📙", "📕", "🚀", "🌱", "🌈", "📚", "⭐", "🎒", "🦋", "🍎"];
  const isTeacher = () => !!(L.auth && L.auth.role === "teacher");
  const jget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const keyOf = w => String(w == null ? "" : w).trim().toLowerCase().replace(/\s+/g, " ");
  const emptyLib = () => ({ version: 1, books: [] });
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ============================================================
     Dữ liệu thư viện
     ============================================================ */
  let LIB = null;
  function cleanLib(d) {
    const out = emptyLib();
    ((d && d.books) || []).forEach(b => {
      if (!b || !b.id) return;
      const book = { id: String(b.id), name: String(b.name || b.id), emoji: b.emoji || "📘", tint: Number.isFinite(+b.tint) ? +b.tint : 0, units: [] };
      (b.units || []).forEach(u => {
        if (!u || !u.id) return;
        const seen = new Set(), words = [];
        (u.words || []).forEach(x => {
          if (!x || !x.w) return;
          const k = keyOf(x.w); if (!k || seen.has(k)) return; seen.add(k);
          const o = { w: String(x.w).trim(), vi: String(x.vi || "").trim() };
          if (x.ipa) o.ipa = String(x.ipa); if (x.img) o.img = String(x.img);
          words.push(o);
        });
        book.units.push({ id: String(u.id), name: String(u.name || u.id), words });
      });
      out.books.push(book);
    });
    return out;
  }
  /* mỗi từ một dòng cho dễ đọc khi xem trên GitHub */
  function fmtLib(d) {
    const J = JSON.stringify;
    const books = d.books.map(b => '  {"id":' + J(b.id) + ',"name":' + J(b.name) + ',"emoji":' + J(b.emoji || "") + ',"tint":' + (b.tint | 0) + ',"units":[' +
      b.units.map(u => '\n   {"id":' + J(u.id) + ',"name":' + J(u.name) + ',"words":[' + u.words.map(w => '\n    ' + J(w)).join(",") + (u.words.length ? "\n   " : "") + "]}").join(",") + (b.units.length ? "\n  " : "") + "]}");
    return '{\n "version": 1,\n "books": [\n' + books.join(",\n") + (books.length ? "\n" : "") + " ]\n}\n";
  }
  async function load(force) {
    if (LIB && !force) return LIB;
    let d = null;
    if (isTeacher() && L.gh && L.gh.configured()) {
      try {
        const f = await L.gh.getFile(LIB_PATH);
        if (!f) d = emptyLib();
        else if (!f.content) throw new Error("File từ vựng quá lớn để đọc trực tiếp");
        else d = JSON.parse(L.base64ToText(f.content));
      } catch (e) { console.warn("vocab gh", e); d = null; }
    } else if (isTeacher()) d = jget(LOCAL_KEY, null);
    if (!d) { try { const r = await fetch(LIB_PATH + "?v=" + Date.now(), { cache: "no-store" }); if (r.ok) d = await r.json(); } catch (e) { } }
    LIB = cleanLib(d || emptyLib());
    return LIB;
  }
  /** sửa thư viện: nối GitHub thì ghi lên kho (đọc bản mới nhất → áp dụng → ghi, thử lại nếu bị đụng); chưa nối thì lưu tạm trên máy này */
  async function editLib(fn, msg) {
    if (L.gh && L.gh.configured()) {
      for (let attempt = 0; ; attempt++) {
        const f = await L.gh.getFile(LIB_PATH);
        let d = emptyLib();
        if (f) { if (!f.content) throw new Error("File từ vựng quá lớn để sửa trực tiếp"); d = cleanLib(JSON.parse(L.base64ToText(f.content))); }
        fn(d);
        try { await L.gh.putFile(LIB_PATH, L.textToBase64(fmtLib(d)), msg || "Cập nhật GAME VOCAB", f ? f.sha : null); LIB = d; return d; }
        catch (e) { if (!e.conflict || attempt >= 3) throw e; await wait(500 * (attempt + 1)); }
      }
    }
    const d = cleanLib(JSON.parse(JSON.stringify(LIB || emptyLib())));
    fn(d); jset(LOCAL_KEY, d); LIB = d; return d;
  }
  async function save(btn, fn, msg) {
    if (btn) btn.disabled = true;
    try {
      await editLib(fn, msg);
      toast(L.gh && L.gh.configured() ? "Đã lưu lên web ✓ (học viên thấy sau 1–3 phút)" : "Đã lưu tạm trên máy này. Chưa nối GitHub nên học viên chưa thấy (Khu của cô → Cài đặt).", 5200);
      return true;
    } catch (e) { toast(e.message || String(e), 6500); return false; }
    finally { if (btn) btn.disabled = false; }
  }

  const findBook = id => LIB.books.find(b => b.id === id);
  const findUnit = (b, id) => b && b.units.find(u => u.id === id);
  const buKey = (b, u) => b.id + "/" + u.id;
  const splitKey = s => { const i = String(s).indexOf("/"); return i < 0 ? [String(s), ""] : [String(s).slice(0, i), String(s).slice(i + 1)]; };
  const sortedUnits = b => L.sortUnits(b.units);
  const allKeys = u => u.words.map(w => keyOf(w.w));
  const nWords = b => b.units.reduce((a, u) => a + u.words.length, 0);
  function uniqueId(base, list) {
    const s = slug(base) || "item"; let id = s, i = 2;
    while (list.some(x => x.id === id)) id = s + "-" + (i++);
    return id;
  }
  const itemOf = w => { const o = { w: w.w, vi: w.vi }; if (w.ipa) o.ipa = w.ipa; if (w.img) o.img = w.img; return o; };

  /* ============================================================
     Ô tick (gom nhiều unit)
     ============================================================ */
  const getPick = () => jget(PICK_KEY, {});
  function setUnitPick(k, keys) { const p = getPick(); if (keys && keys.length) p[k] = keys; else delete p[k]; jset(PICK_KEY, p); }
  let activeTray = null;
  const emitPick = () => { if (activeTray) try { activeTray.paint(); } catch (e) { } };
  /** các từ đang tick của một unit (theo thứ tự trong unit, bỏ từ đã bị xoá khỏi unit) */
  function pickedIn(b, u) { const set = new Set(getPick()[buKey(b, u)] || []); return u.words.filter(w => set.has(keyOf(w.w))); }
  function pickSummary() {
    const by = []; let words = 0; const seen = new Set();
    LIB.books.forEach(b => sortedUnits(b).forEach(u => { const ws = pickedIn(b, u); if (ws.length) { by.push({ b, u, ws }); ws.forEach(w => seen.add(keyOf(w.w))); words += ws.length; } }));
    return { by, units: by.length, words, distinct: seen.size };
  }
  function pickedItems() {
    const seen = new Set(), out = [];
    pickSummary().by.forEach(x => x.ws.forEach(w => { const k = keyOf(w.w); if (!seen.has(k)) { seen.add(k); out.push(itemOf(w)); } }));
    return out;
  }
  function clearPicks() { jset(PICK_KEY, {}); emitPick(); }
  function forgetUnit(k) { setUnitPick(k, []); const bag = jget(BAG_KEY, {}); delete bag[k]; jset(BAG_KEY, bag); }

  /* ============================================================
     🎲 Random chia đều theo vòng
     Mỗi unit có một "túi" xáo trộn sẵn. Mỗi lần random lấy N từ liền nhau trong túi; hết túi thì xáo túi mới (lượt mới).
     → Trong một lượt, mọi từ được gặp đúng 1 lần; từ vừa gặp không bị bốc lại cho tới khi cả unit đi hết 1 lượt.
     Từ được thêm/xoá khỏi unit sau đó tự khớp vào túi.
     ============================================================ */
  const getBag = () => jget(BAG_KEY, {});
  function reconcile(st, all) {
    const valid = new Set(all);
    st = { q: (st && st.q || []).filter(k => valid.has(k)), used: (st && st.used || []).filter(k => valid.has(k)), lap: (st && st.lap) || 1 };
    const have = new Set(st.q.concat(st.used));
    all.filter(k => !have.has(k)).forEach(k => st.q.splice(Math.floor(Math.random() * (st.q.length + 1)), 0, k));
    if (!st.q.length && !st.used.length) st.q = shuffle(all);
    return st;
  }
  function draw(k, all, n) {
    n = Math.max(0, Math.min(n, all.length));
    const bag = getBag(), st = reconcile(bag[k], all), out = [];
    while (out.length < n) {
      if (!st.q.length) {
        /* hết một lượt → lượt mới. Nửa số từ vừa bốc gần nhất sẽ không được bốc lại trong nửa đầu lượt mới
           (nên một từ không bao giờ xuất hiện lại trước khi đã đi qua ~nửa unit) */
        const m = Math.floor(all.length / 2), rs = new Set(m ? st.used.slice(-m) : []);
        const opening = shuffle(all.filter(x => !rs.has(x))).slice(0, m), os = new Set(opening);
        st.q = opening.concat(shuffle(all.filter(x => !os.has(x)))); st.used = []; st.lap++;
      }
      const i = st.q.findIndex(x => out.indexOf(x) < 0);                   /* không bốc trùng trong cùng một lần */
      if (i < 0) break;
      const x = st.q.splice(i, 1)[0]; out.push(x); st.used.push(x);
    }
    bag[k] = st; jset(BAG_KEY, bag);
    return out;
  }
  /** tiến độ vòng hiện tại (không ghi gì) */
  function bagStatus(k, all) {
    const st = getBag()[k], valid = new Set(all), used = st ? (st.used || []).filter(x => valid.has(x)) : [];
    const done = Math.min(used.length, all.length);
    return { lap: (st && st.lap) || 1, done, total: all.length, full: all.length > 0 && done >= all.length };
  }
  function resetBag(k) { const bag = getBag(); delete bag[k]; jset(BAG_KEY, bag); }
  /** random N từ cho một unit → thay các từ đang tick của unit đó */
  function randomFor(b, u, n) {
    const all = allKeys(u); if (!all.length) return [];
    const keys = draw(buKey(b, u), all, n); setUnitPick(buKey(b, u), keys); return keys;
  }
  const getN = () => Math.max(1, Math.min(200, Math.round(+jget(N_KEY, 5)) || 5));
  const setN = n => jset(N_KEY, n);

  /* ============================================================
     Đọc từ vựng dán vào
     ============================================================ */
  const stripIpa = s => String(s || "").trim().replace(/^[\/\[]+|[\/\]]+$/g, "").trim();
  function parseLine(raw) {
    const line = String(raw).replace(/\u00a0/g, " ").trim();
    if (!line || line[0] === "#") return null;
    const tabbed = line.includes("\t") || line.includes("|");
    let parts;
    if (tabbed) parts = (line.includes("\t") ? line.split("\t") : line.split("|")).map(x => x.trim());
    else { const m = /\s+[-–—]\s+|\s*[=:：]\s+/.exec(line); parts = m ? [line.slice(0, m.index).trim(), line.slice(m.index + m[0].length).trim()] : [line]; }
    const w = parts[0] || "", vi = parts[1] || "";
    if (!w || !vi || !/[A-Za-z]/.test(w)) return { bad: line };
    const o = { w: w.replace(/\s+/g, " "), vi };
    const ipa = tabbed ? stripIpa(parts[2]) : "";
    if (ipa) o.ipa = ipa;
    return o;
  }
  function parseWords(text) {
    const words = [], bad = []; const seen = new Set();
    String(text || "").split(/\r?\n/).forEach(raw => {
      const r = parseLine(raw); if (!r) return;
      if (r.bad) { bad.push(r.bad); return; }
      const k = keyOf(r.w); if (seen.has(k)) return; seen.add(k); words.push(r);
    });
    return { words, bad };
  }
  /** dán nhiều unit một lượt: dòng bắt đầu bằng # là tên unit mới */
  function parseMulti(text) {
    const units = []; let cur = null; const bad = [];
    String(text || "").split(/\r?\n/).forEach(raw => {
      const line = raw.trim(); if (!line) return;
      if (line[0] === "#") { const name = line.replace(/^#+\s*/, "").trim(); if (name) { cur = { name, lines: [] }; units.push(cur); } return; }
      if (!cur) { bad.push(line); return; }
      cur.lines.push(line);
    });
    return { units: units.map(u => { const p = parseWords(u.lines.join("\n")); return { name: u.name, words: p.words, bad: p.bad }; }), orphan: bad };
  }
  const wordsToText = ws => ws.map(w => [w.w, w.vi].concat(w.ipa ? [w.ipa] : []).join(" | ")).join("\n");

  /* ============================================================
     Thành phần giao diện dùng chung
     ============================================================ */
  /** đi tới trang: nếu đang đứng đúng địa chỉ đó thì vẽ lại luôn (đổi hash trùng không kích hoạt gì) */
  const nav = (path, fn) => { if (location.hash === "#" + path) fn(); else L.go(path); };
  const notFound = msg => L.show(h("div.card.empty", msg || "Không tìm thấy trang này.", h("div", h("a.btn", { href: "#/vocab" }, "Về GAME VOCAB"))));
  const crumbs = (...parts) => h("div.crumbs", h("a", { href: "#/" }, "Trang chủ"), " › ", ...parts.flatMap((p, i) => [i ? " › " : "", p]));
  const playHref = src => "#/games?cur=vocab&unit=" + encodeURIComponent(src);
  function bar(done, total) { return h("div.vc-bar", h("i", { style: "width:" + (total ? Math.round(100 * done / total) : 0) + "%" })); }
  function numInput(max) {
    const inp = h("input.vc-n", { type: "number", min: 1, max: Math.max(1, max || 200), value: Math.min(getN(), Math.max(1, max || 200)) });
    inp.addEventListener("change", () => { const n = Math.max(1, Math.min(+inp.max || 200, Math.round(+inp.value) || 1)); inp.value = n; setN(n); });
    inp.get = () => { const n = Math.max(1, Math.min(+inp.max || 200, Math.round(+inp.value) || 1)); inp.value = n; setN(n); return n; };
    return inp;
  }

  /** thanh "🧺 Đã tick…" dính ở đáy trang */
  function makeTray() {
    const box = h("div.vc-tray");
    function paint() {
      const s = pickSummary(); box.innerHTML = "";
      if (!s.words) { box.classList.add("none"); box.append(h("span.small", "🧺 Chưa tick từ nào. Tick từng từ trong unit, hoặc bấm 🎲 Random.")); return; }
      box.classList.remove("none");
      box.append(h("span", h("b", "🧺 " + s.words + " từ"), h("span.small.muted", " · " + s.units + " unit")), h("span.grow"),
        h("button.btn.sm.ghost", { type: "button", onclick: () => reviewModal(paint) }, "👀 Xem"),
        h("a.btn.sm.rose", { href: playHref("picked"), onclick: e => { if (s.distinct < 3) { e.preventDefault(); toast("Cần tick ít nhất 3 từ để chơi game nhé!"); } } }, "🎮 Chơi game"),
        h("button.btn.sm.ghost", { type: "button", onclick: async () => { if (await confirmBox("Bỏ tick tất cả " + s.words + " từ đã chọn?", "Bỏ hết")) clearPicks(); } }, "🧹 Bỏ hết"));
    }
    activeTray = { paint, box }; paint();
    return box;
  }
  function reviewModal(repaint) {
    modal(close => {
      const body = h("div");
      const draw1 = () => {
        const s = pickSummary(); body.innerHTML = "";
        if (!s.words) { body.append(h("div.empty", "Chưa tick từ nào.")); return; }
        s.by.forEach(x => body.append(h("div", { style: "margin:10px 0" },
          h("div.row", { style: "justify-content:space-between" }, h("b", x.b.name + " › " + x.u.name + " (" + x.ws.length + ")"),
            h("button.btn.sm.ghost", { type: "button", onclick: () => { setUnitPick(buKey(x.b, x.u), []); emitPick(); draw1(); } }, "Bỏ unit này")),
          h("div.small", { style: "margin-top:4px;line-height:1.7" }, x.ws.map(w => h("span.pill", { style: "margin:2px 4px 2px 0" }, w.w))))));
      };
      draw1();
      return h("div", h("h3", { style: "margin-bottom:6px" }, "🧺 Các từ đã tick"), body,
        h("div.row", { style: "justify-content:flex-end;margin-top:12px" },
          h("button.btn.sm.ghost", { type: "button", onclick: () => L.copyText(pickedItems().map(w => w.w + " - " + w.vi).join("\n")) }, "📋 Sao chép danh sách"),
          h("button.btn.sm", { type: "button", onclick: () => { close(); repaint(); } }, "Xong")));
    }, { wide: true });
  }

  /* ============================================================
     Trang GAME VOCAB (các sách/giáo trình)
     ============================================================ */
  async function homePage() {
    L.show(L.ui.spinner()); await load(true);
    const t = isTeacher(), books = LIB.books;
    const sum = pickSummary();
    const cards = books.map((b, i) => {
      const picked = sortedUnits(b).reduce((a, u) => a + pickedIn(b, u).length, 0);
      return h("a.cur.tint" + (((b.tint != null ? b.tint : i) % 16 + 16) % 16), { href: "#/vocab/" + b.id },
        h("div.em", L.ei(b.emoji || "📘", 44)), h("h3", b.name),
        h("div.meta", b.units.length + " unit · " + nWords(b) + " từ" + (picked ? " · 🧺 " + picked : "")), h("span.go", "→"));
    });
    const teacherBar = t && books.length ? h("div.row", { style: "margin:14px 0 0" },
      h("button.btn.sm", { type: "button", onclick: () => bookModal(null) }, "➕ Thêm sách / giáo trình")) : null;
    L.show(
      crumbs("GAME VOCAB"),
      h("div.card.gh-hero", h("span.gh-sp.s1", "✦"), h("span.gh-sp.s2", "♥"), h("span.gh-sp.s3", "★"), h("span.gh-sp.s4", "✿"),
        h("h1", "📚 GAME VOCAB"),
        h("p", "Kho từ vựng để chơi game. Chọn sách → mở unit → tick những từ cần ôn (hoặc bấm 🎲 Random), gom nhiều unit lại rồi chơi bất kỳ game nào."),
        h("div.gh-steps", h("span", h("b", "1"), " Chọn unit"), h("span", h("b", "2"), " Tick / 🎲 Random"), h("span", h("b", "3"), " Chơi game"))),
      teacherBar,
      books.length ? h("h2", { style: "margin:18px 2px 12px;font-size:22px" }, "Sách & giáo trình") : null,
      books.length ? h("div.grid", cards) : h("div.card.empty", t
        ? [h("div", { style: "font-size:17px;font-weight:800" }, "Chưa có sách nào. Bắt đầu nhé!"), h("p.small", "Tạo một sách/giáo trình (ví dụ Global Success 7 hoặc Cambridge Flyers), rồi thêm unit và dán từ vựng vào."),
          h("button.btn", { type: "button", onclick: () => bookModal(null) }, "➕ Thêm sách đầu tiên")]
        : [h("div", { style: "font-size:17px;font-weight:800" }, "Chưa có từ vựng nào."), h("p.small", "Cô đang chuẩn bị, em quay lại sau nhé 🌱")]),
      sum.words || books.length ? makeTray() : null);
  }

  /* ============================================================
     Trang một sách: danh sách unit
     ============================================================ */
  async function bookPage(bid) {
    L.show(L.ui.spinner()); await load();
    const book = findBook(bid);
    if (!book) return notFound("Không tìm thấy sách/giáo trình này.");
    const t = isTeacher(), sel = new Set();
    const nIn = numInput(200), list = h("div"), tray = makeTray();
    const msg = h("div.small", { style: "margin-top:8px;font-weight:800" });
    const units = () => sortedUnits(book);

    function paintList() {
      list.innerHTML = "";
      if (!book.units.length) { list.append(h("div.empty", "Sách này chưa có unit nào." + (t ? " Bấm “➕ Thêm unit” hoặc “📥 Dán nhiều unit” ở trên." : ""))); return; }
      units().forEach(u => {
        const k = buKey(book, u), all = allKeys(u), st = bagStatus(k, all), nPick = pickedIn(book, u).length;
        const cb = h("input.vc-chk", { type: "checkbox", checked: sel.has(u.id), "aria-label": "Chọn " + u.name, onchange: e => { e.target.checked ? sel.add(u.id) : sel.delete(u.id); } });
        list.append(h("div.item.vc-unit",
          cb,
          h("a.grow", { href: "#/vocab/" + book.id + "/" + u.id, style: "text-decoration:none" },
            h("b", u.name),
            h("div.small.muted", u.words.length + " từ" + (nPick ? " · 🧺 đã tick " + nPick : "")),
            u.words.length ? h("div.vc-mini", bar(st.done, st.total), h("span.small.muted", st.full ? "Đã đi hết lượt " + st.lap : "Lượt " + st.lap + ": " + st.done + "/" + st.total + " từ")) : null),
          h("button.btn.sm.sky", { type: "button", title: "Random vào unit này", disabled: !u.words.length, onclick: () => { const n = nIn.get(); randomFor(book, u, n); toast("🎲 " + u.name + ": đã tick " + Math.min(n, u.words.length) + " từ"); paintList(); emitPick(); } }, "🎲"),
          t ? h("button.btn.sm.ghost", { type: "button", title: "Đổi tên unit", onclick: () => unitModal(book, u) }, "✏️") : null,
          h("a.btn.sm.ghost", { href: "#/vocab/" + book.id + "/" + u.id }, "Mở ›")));
      });
    }
    function randomSelected() {
      const chosen = units().filter(u => sel.has(u.id) && u.words.length);
      if (!chosen.length) { msg.textContent = "👆 Tick chọn các unit ở bên dưới trước nhé."; return; }
      const n = nIn.get(); let tot = 0;
      chosen.forEach(u => { tot += randomFor(book, u, n).length; });
      msg.textContent = "🎲 Đã random " + n + " từ cho mỗi unit (" + chosen.length + " unit, tổng " + tot + " từ). Các từ được tick sẵn trong từng unit.";
      paintList(); emitPick();
    }
    const allSel = () => units().length > 0 && units().every(u => sel.has(u.id));
    L.show(
      crumbs(h("a", { href: "#/vocab" }, "GAME VOCAB"), book.name),
      h("div.row", { style: "justify-content:space-between;margin-bottom:10px" },
        h("h1", { style: "font-size:30px;display:flex;align-items:center;gap:10px" }, L.ei(book.emoji || "📘", 40), book.name),
        t ? h("div.row",
          h("button.btn.sm", { type: "button", onclick: () => unitModal(book, null) }, "➕ Thêm unit"),
          h("button.btn.sm.sky", { type: "button", onclick: () => bulkModal(book) }, "📥 Dán nhiều unit"),
          h("button.btn.sm.ghost", { type: "button", onclick: () => bookModal(book) }, "✏️ Đổi tên / xoá sách")) : null),
      h("div.card",
        h("h3", { style: "margin-bottom:6px" }, "🎲 Random đều tay"),
        h("p.small.muted", { style: "margin:0 0 8px" }, "Mỗi lần random, từ nào đã được bốc sẽ không bị bốc lại cho tới khi cả unit đi hết một lượt — nên từ nào cũng có cơ hội như nhau."),
        h("div.row", h("span", "Mỗi unit lấy"), nIn, h("span", "từ"),
          h("button.btn", { type: "button", onclick: randomSelected }, "🎲 Random cho các unit đã chọn"),
          h("button.btn.sm.ghost", { type: "button", onclick: () => { if (allSel()) sel.clear(); else units().forEach(u => sel.add(u.id)); paintList(); } }, "☑️ Chọn / bỏ chọn tất cả unit")),
        msg),
      h("div", { style: "margin-top:14px" }, list),
      tray);
    paintList();
  }

  /* ============================================================
     Trang một unit: danh sách từ + ô tick
     ============================================================ */
  async function unitPage(bid, uidv) {
    L.show(L.ui.spinner()); await load();
    const book = findBook(bid), unit = findUnit(book, uidv);
    if (!unit) return notFound("Không tìm thấy unit này.");
    const t = isTeacher(), k = buKey(book, unit), keys = allKeys(unit), N = unit.words.length;
    const nIn = numInput(N || 1), tray = makeTray();
    const cnt = h("b", ""), barBox = h("div"), onlyCb = h("input.vc-chk", { type: "checkbox", id: "vcOnly" });
    const rows = unit.words.map((w, i) => {
      const key = keys[i], cb = h("input.vc-chk", { type: "checkbox", "aria-label": "Tick " + w.w });
      const tr = h("tr.vc-row", h("td", { style: "width:42px" }, cb), h("td.muted.small", { style: "width:34px" }, String(i + 1)), h("td", h("b", w.w)), h("td", w.vi), h("td.muted.small", w.ipa ? "/" + w.ipa + "/" : ""));
      cb.addEventListener("change", () => toggle(key, cb.checked));
      tr.addEventListener("click", e => { if (e.target === cb) return; cb.checked = !cb.checked; toggle(key, cb.checked); });
      return { key, cb, tr };
    });
    const cur = () => new Set(getPick()[k] || []);
    function toggle(key, on) { const s = cur(); on ? s.add(key) : s.delete(key); setUnitPick(k, keys.filter(x => s.has(x))); paint(); }
    function paint() {
      const s = cur(); let n = 0;
      rows.forEach(r => { const on = s.has(r.key); r.cb.checked = on; r.tr.classList.toggle("on", on); if (on) n++; r.tr.classList.toggle("hidden", onlyCb.checked && !on); });
      cnt.textContent = n + "/" + N; emitPick(); paintBar();
    }
    function paintBar() {
      const st = bagStatus(k, keys); barBox.innerHTML = "";
      if (!N) return;
      barBox.append(bar(st.done, st.total), h("div.row.small", { style: "margin-top:4px" },
        h("span.muted", st.full ? "🎉 Đã đi hết 1 lượt (lượt " + st.lap + ")! Lần random tới sẽ bắt đầu lượt mới." : "Lượt " + st.lap + ": đã random " + st.done + "/" + st.total + " từ — còn " + (st.total - st.done) + " từ chưa bốc."),
        st.done ? h("button.btn.sm.ghost", { type: "button", onclick: () => { resetBag(k); paintBar(); toast("Đã làm lại vòng random của unit này"); } }, "↺ Làm lại vòng") : null));
    }
    onlyCb.addEventListener("change", paint);
    const doRandom = () => {
      if (!N) return;
      const n = nIn.get(), got = randomFor(book, unit, n), st = bagStatus(k, keys);
      paint();
      toast("🎲 Đã tick " + got.length + " từ" + (st.full ? " · đã đi hết 1 lượt!" : " · lượt " + st.lap + ": " + st.done + "/" + st.total));
    };
    L.show(
      crumbs(h("a", { href: "#/vocab" }, "GAME VOCAB"), h("a", { href: "#/vocab/" + book.id }, book.name), unit.name),
      h("div.row", { style: "justify-content:space-between;margin-bottom:10px" },
        h("h1", { style: "font-size:30px" }, unit.name, h("span.small.muted", { style: "margin-left:10px;font-family:var(--bfont)" }, N + " từ")),
        t ? h("div.row",
          h("button.btn.sm", { type: "button", onclick: () => pasteModal(book, unit) }, "📥 Thêm từ"),
          h("button.btn.sm.sky", { type: "button", onclick: () => editModal(book, unit) }, "✏️ Sửa / xoá từ"),
          h("button.btn.sm.ghost", { type: "button", onclick: () => unitModal(book, unit) }, "Đổi tên / xoá unit")) : null),
      !N ? h("div.card.empty", "Unit này chưa có từ nào." + (t ? " Bấm “📥 Thêm từ” để dán từ vựng vào." : "")) : h("div.card",
        h("div.row", { style: "justify-content:space-between" },
          h("div.row", h("span", "Lấy ngẫu nhiên"), nIn, h("span", "từ"), h("button.btn", { type: "button", onclick: doRandom }, "🎲 Tick ngẫu nhiên")),
          h("div.row", h("a.btn.sm.rose", { href: playHref(k), onclick: e => { if (N < 3) { e.preventDefault(); toast("Unit cần ít nhất 3 từ để chơi game"); } } }, "🎮 Chơi cả unit"))),
        h("div", { style: "margin-top:10px" }, barBox)),
      N ? h("div.card", { style: "margin-top:14px" },
        h("div.row", { style: "justify-content:space-between;margin-bottom:6px" },
          h("div.row", h("span", "Đã tick ", cnt, " từ"),
            h("button.btn.sm.ghost", { type: "button", onclick: () => { setUnitPick(k, keys.slice()); paint(); } }, "☑️ Tick hết"),
            h("button.btn.sm.ghost", { type: "button", onclick: () => { setUnitPick(k, []); paint(); } }, "⬜ Bỏ tick")),
          h("label.row", { style: "gap:6px;cursor:pointer", for: "vcOnly" }, onlyCb, h("span.small", "Chỉ xem từ đã tick"))),
        h("div.scroll-x", h("table.tbl", h("thead", h("tr", ["", "#", "Từ", "Nghĩa", "Phiên âm"].map(x => h("th", x)))), h("tbody", rows.map(r => r.tr))))) : null,
      tray);
    paint();
  }

  /* ============================================================
     Cửa sổ của cô: thêm / sửa sách, unit, từ vựng
     ============================================================ */
  function bookModal(book) {
    modal(close => {
      const name = h("input", { type: "text", value: book ? book.name : "", placeholder: "Ví dụ: Global Success 7, Cambridge Flyers…" });
      let emoji = book ? book.emoji : EMOJIS[LIB.books.length % EMOJIS.length];
      const eRow = h("div.row", { style: "gap:6px" });
      const paintE = () => { eRow.innerHTML = ""; EMOJIS.forEach(e => eRow.append(h("button.gh-chip" + (e === emoji ? ".on" : ""), { type: "button", onclick: () => { emoji = e; paintE(); } }, e))); };
      paintE();
      const ok = h("button.btn", { type: "button" }, book ? "Lưu" : "Tạo sách");
      ok.onclick = async () => {
        const nm = name.value.trim(); if (!nm) { toast("Nhập tên sách nhé"); return; }
        let newId = "";
        const done = await save(ok, d => {
          if (book) { const b = d.books.find(x => x.id === book.id); if (b) { b.name = nm; b.emoji = emoji; } }
          else { newId = uniqueId(nm, d.books); d.books.push({ id: newId, name: nm, emoji, tint: d.books.length % 16, units: [] }); }
        }, (book ? "Đổi tên sách: " : "Thêm sách: ") + nm);
        if (done) { close(); if (book) bookPage(book.id); else L.go("/vocab/" + newId); }
      };
      return h("div", h("h3", { style: "margin-bottom:10px" }, book ? "Sửa sách / giáo trình" : "Thêm sách / giáo trình"),
        h("label.field", h("span", "Tên"), name), h("div", { style: "margin:10px 0 4px" }, h("span.small.muted", "Biểu tượng")), eRow,
        h("div.row", { style: "justify-content:space-between;margin-top:14px" },
          book ? h("button.btn.sm.ghost", { type: "button", style: "color:var(--bad)", onclick: async () => {
            if (!await confirmBox("Xoá sách “" + book.name + "” cùng " + book.units.length + " unit và " + nWords(book) + " từ trong đó? Không hoàn tác được.", "Xoá")) return;
            const bk = book; const done = await save(null, d => { d.books = d.books.filter(x => x.id !== bk.id); }, "Xoá sách: " + bk.name);
            if (done) { bk.units.forEach(u => forgetUnit(buKey(bk, u))); close(); nav("/vocab", homePage); }
          } }, "🗑️ Xoá sách") : h("span"),
          h("div.row", h("button.btn.ghost", { type: "button", onclick: close }, "Huỷ"), ok)));
    });
  }
  function unitModal(book, unit) {
    modal(close => {
      const name = h("input", { type: "text", value: unit ? unit.name : "", placeholder: "Ví dụ: Unit 1" });
      const ok = h("button.btn", { type: "button" }, unit ? "Lưu" : "Tạo unit");
      ok.onclick = async () => {
        const nm = name.value.trim(); if (!nm) { toast("Nhập tên unit nhé"); return; }
        let newId = "";
        const done = await save(ok, d => {
          const b = d.books.find(x => x.id === book.id); if (!b) throw new Error("Không thấy sách này (có thể vừa bị xoá)");
          if (unit) { const u = b.units.find(x => x.id === unit.id); if (u) u.name = nm; }
          else { newId = uniqueId(nm, b.units); b.units.push({ id: newId, name: nm, words: [] }); }
        }, (unit ? "Đổi tên unit: " : "Thêm unit: ") + nm);
        if (done) { close(); if (unit) { const here = location.hash.split("?")[0].split("/").filter(Boolean); here.length > 2 ? unitPage(book.id, unit.id) : bookPage(book.id); } else L.go("/vocab/" + book.id + "/" + newId); }
      };
      return h("div", h("h3", { style: "margin-bottom:10px" }, unit ? "Đổi tên unit" : "Thêm unit vào " + book.name),
        h("label.field", h("span", "Tên unit"), name),
        h("div.row", { style: "justify-content:space-between;margin-top:14px" },
          unit ? h("button.btn.sm.ghost", { type: "button", style: "color:var(--bad)", onclick: async () => {
            if (!await confirmBox("Xoá “" + unit.name + "” cùng " + unit.words.length + " từ trong đó?", "Xoá")) return;
            const un = unit; const done = await save(null, d => { const b = d.books.find(x => x.id === book.id); if (b) b.units = b.units.filter(x => x.id !== un.id); }, "Xoá unit: " + un.name);
            if (done) { forgetUnit(buKey(book, un)); close(); nav("/vocab/" + book.id, () => bookPage(book.id)); }
          } }, "🗑️ Xoá unit") : h("span"),
          h("div.row", h("button.btn.ghost", { type: "button", onclick: close }, "Huỷ"), ok)));
    });
  }
  const HELP = "Mỗi dòng một từ:  từ - nghĩa\nVí dụ:\napple - quả táo\nbanana - quả chuối\nCũng dán được từ Excel / Google Sheets (cột từ, cột nghĩa, cột phiên âm nếu có), hoặc dạng  từ | nghĩa | phiên âm.";
  function previewText(p, existing) {
    const dup = existing ? p.words.filter(w => existing.has(keyOf(w.w))).length : 0;
    return (p.words.length ? "✅ Đọc được " + p.words.length + " từ" + (dup ? " (" + dup + " từ đã có sẽ được bỏ qua)" : "") : "Chưa có dòng hợp lệ") +
      (p.bad.length ? " · ⚠️ " + p.bad.length + " dòng bỏ qua vì thiếu nghĩa hoặc sai dạng (ví dụ: " + p.bad.slice(0, 2).join(" / ").slice(0, 80) + ")" : "");
  }
  function pasteModal(book, unit) {
    modal(close => {
      const ta = h("textarea", { rows: 12, placeholder: HELP, spellcheck: "false" }), info = h("div.small", { style: "margin:6px 0;font-weight:800" });
      const have = new Set(allKeys(unit));
      ta.addEventListener("input", () => { info.textContent = previewText(parseWords(ta.value), have); });
      const ok = h("button.btn", { type: "button" }, "Thêm vào " + unit.name);
      ok.onclick = async () => {
        const p = parseWords(ta.value); if (!p.words.length) { toast("Chưa có từ hợp lệ để thêm"); return; }
        const done = await save(ok, d => {
          const b = d.books.find(x => x.id === book.id), u = b && b.units.find(x => x.id === unit.id); if (!u) throw new Error("Không thấy unit này (có thể vừa bị xoá)");
          const seen = new Set(u.words.map(w => keyOf(w.w))); p.words.forEach(w => { if (!seen.has(keyOf(w.w))) { seen.add(keyOf(w.w)); u.words.push(w); } });
        }, "Thêm từ vào " + book.name + " › " + unit.name);
        if (done) { close(); unitPage(book.id, unit.id); }
      };
      return h("div", h("h3", { style: "margin-bottom:4px" }, "📥 Thêm từ vào " + unit.name), h("p.small.muted", { style: "margin:0 0 8px;white-space:pre-line" }, HELP), ta, info,
        h("div.row", { style: "justify-content:flex-end;margin-top:10px" }, h("button.btn.ghost", { type: "button", onclick: close }, "Huỷ"), ok));
    }, { wide: true });
  }
  function editModal(book, unit) {
    modal(close => {
      const ta = h("textarea", { rows: 16, spellcheck: "false", value: wordsToText(unit.words) }), info = h("div.small", { style: "margin:6px 0;font-weight:800" });
      const upd = () => { const p = parseWords(ta.value); info.textContent = previewText(p, null).replace(/^✅ Đọc được/, "✅ Sẽ có"); };
      ta.addEventListener("input", upd); upd();
      const ok = h("button.btn", { type: "button" }, "Lưu danh sách");
      ok.onclick = async () => {
        const p = parseWords(ta.value);
        if (!p.words.length && unit.words.length && !await confirmBox("Danh sách trống: xoá hết " + unit.words.length + " từ của unit này?", "Xoá hết")) return;
        const done = await save(ok, d => {
          const b = d.books.find(x => x.id === book.id), u = b && b.units.find(x => x.id === unit.id); if (!u) throw new Error("Không thấy unit này (có thể vừa bị xoá)");
          u.words = p.words;
        }, "Sửa từ vựng " + book.name + " › " + unit.name);
        if (done) { close(); unitPage(book.id, unit.id); }
      };
      return h("div", h("h3", { style: "margin-bottom:4px" }, "✏️ Sửa / xoá từ trong " + unit.name),
        h("p.small.muted", { style: "margin:0 0 8px" }, "Mỗi dòng: từ | nghĩa | phiên âm (phiên âm có hoặc không). Sửa chữ, xoá dòng hay thêm dòng đều được, rồi bấm Lưu."), ta, info,
        h("div.row", { style: "justify-content:flex-end;margin-top:10px" }, h("button.btn.ghost", { type: "button", onclick: close }, "Huỷ"), ok));
    }, { wide: true });
  }
  function bulkModal(book) {
    modal(close => {
      const EX = "# Unit 1\nhobby - sở thích\ncollect - sưu tầm\n\n# Unit 2\nvillage - làng quê\nharvest - thu hoạch";
      const ta = h("textarea", { rows: 14, placeholder: EX, spellcheck: "false" }), info = h("div.small", { style: "margin:6px 0;font-weight:800" });
      ta.addEventListener("input", () => {
        const p = parseMulti(ta.value), nW = p.units.reduce((a, u) => a + u.words.length, 0), nBad = p.units.reduce((a, u) => a + u.bad.length, 0) + p.orphan.length;
        info.textContent = p.units.length ? "✅ " + p.units.length + " unit · " + nW + " từ" + (nBad ? " · ⚠️ " + nBad + " dòng bỏ qua (thiếu nghĩa hoặc nằm trước dòng # tên unit)" : "") : "Chưa thấy dòng “# tên unit”.";
      });
      const ok = h("button.btn", { type: "button" }, "Thêm vào " + book.name);
      ok.onclick = async () => {
        const p = parseMulti(ta.value); if (!p.units.length) { toast("Cần có dòng bắt đầu bằng # để đặt tên unit"); return; }
        const done = await save(ok, d => {
          const b = d.books.find(x => x.id === book.id); if (!b) throw new Error("Không thấy sách này (có thể vừa bị xoá)");
          p.units.forEach(pu => {
            let u = b.units.find(x => keyOf(x.name) === keyOf(pu.name));
            if (!u) { u = { id: uniqueId(pu.name, b.units), name: pu.name, words: [] }; b.units.push(u); }
            const seen = new Set(u.words.map(w => keyOf(w.w))); pu.words.forEach(w => { if (!seen.has(keyOf(w.w))) { seen.add(keyOf(w.w)); u.words.push(w); } });
          });
        }, "Thêm " + p.units.length + " unit vào " + book.name);
        if (done) { close(); bookPage(book.id); }
      };
      return h("div", h("h3", { style: "margin-bottom:4px" }, "📥 Dán nhiều unit một lượt"),
        h("p.small.muted", { style: "margin:0 0 8px;white-space:pre-line" }, "Dòng bắt đầu bằng # là tên unit mới, các dòng dưới là từ của unit đó (từ - nghĩa). Unit đã có sẵn cùng tên thì chỉ thêm từ chưa có."), ta, info,
        h("div.row", { style: "justify-content:flex-end;margin-top:10px" }, h("button.btn.ghost", { type: "button", onclick: close }, "Huỷ"), ok));
    }, { wide: true });
  }

  /* ============================================================
     Cửa ngõ cho nơi khác
     ============================================================ */
  /** thẻ "GAME VOCAB" trên trang chủ */
  function homeCard(tint) {
    const meta = h("div.meta", "Tick từ · Random · Chơi game");
    const card = h("a.cur.tint" + (tint == null ? 11 : tint), { href: "#/vocab" }, h("div.em", L.ei("📚", 44)), h("h3", "GAME VOCAB"), meta, h("span.go", "→"));
    load().then(lib => { if (lib.books.length) meta.textContent = lib.books.length + " sách · " + lib.books.reduce((a, b) => a + nWords(b), 0) + " từ"; }).catch(() => { });
    return card;
  }
  /** danh mục cho Trung tâm trò chơi: [{id,name,units:[{id,name,n}]}] */
  const catalog = () => (LIB ? LIB.books : []).map(b => ({ id: b.id, name: b.name, units: sortedUnits(b).map(u => ({ id: u.id, name: u.name, n: u.words.length })) }));
  /** bộ từ cho game: src = "picked" (các từ đã tick) hoặc "<sách>/<unit>" (cả unit) */
  function itemsFor(src) {
    if (!LIB) return { title: "", items: [] };
    if (src === "picked") { const s = pickSummary(); return { title: "GAME VOCAB · từ đã tick", items: pickedItems() }; }
    const [bid, uid] = splitKey(src), b = findBook(bid), u = findUnit(b, uid);
    return u ? { title: b.name + " · " + u.name, items: u.words.map(itemOf) } : { title: "", items: [] };
  }

  L.vocab = {
    load, catalog, itemsFor, homeCard,
    pickedCount: () => (LIB ? pickSummary().distinct : 0),
    route: async p => {
      if (!p[0]) return homePage();
      if (!p[1]) return bookPage(decodeURIComponent(p[0]));
      return unitPage(decodeURIComponent(p[0]), decodeURIComponent(p[1]));
    },
    _t: { draw, reconcile, bagStatus, parseWords, parseMulti, fmtLib, cleanLib, keyOf }   /* để kiểm thử */
  };
})(window.LSE);
