/* ============================================================
   GAME VOCAB — kho từ vựng để chơi game
   Nằm trong khu Trò chơi (#/games/vocab). Mỗi từ gồm HÌNH + ĐỊNH NGHĨA; chỉ từ đủ cả hai mới nối được với game (có thể tắt).
   Giáo trình/sách → unit → từ. Mỗi từ có ô tick; tick gom được nhiều unit lại (ôn thi học kì);
   nút 🎲 random lấy từ đều tay theo "vòng": mỗi từ của unit được gặp đúng 1 lần rồi mới có thể gặp lại.
   - Dữ liệu từ vựng: data/vocab/library.json (cô sửa ngay trên web, lưu lên GitHub giống "Đăng app")
   - Ô tick + tiến độ vòng random: lưu trên máy đang dùng (localStorage)
   - Route: #/games/vocab   #/games/vocab/<sách>   #/games/vocab/<sách>/<unit>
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
          if (x.def && String(x.def).trim()) o.def = String(x.def).trim();
          if (x.ipa) o.ipa = String(x.ipa); if (x.img) o.img = String(x.img);
          words.push(o);
        });
        /* câu ngữ pháp (trắc nghiệm) của unit: {q, o:[đáp án đúng, ...nhiễu], why?} — lấy từ file Word/PDF, dùng cho các game có câu ngữ pháp */
        const qs = [], seenQ = new Set();
        (u.qs || []).forEach(m => {
          if (!m || !m.q || !Array.isArray(m.o) || m.o.length < 3 || !m.o[0]) return;
          const k = String(m.q).trim().toLowerCase(); if (!k || seenQ.has(k)) return; seenQ.add(k);
          const o = { q: String(m.q).trim(), o: m.o.slice(0, 4).map(x => String(x).trim()) };
          if (m.why && String(m.why).trim()) o.why = String(m.why).trim();
          qs.push(o);
        });
        const unit = { id: String(u.id), name: String(u.name || u.id), words };
        if (qs.length) unit.qs = qs;
        book.units.push(unit);
      });
      out.books.push(book);
    });
    return out;
  }
  /* mỗi từ một dòng cho dễ đọc khi xem trên GitHub */
  function fmtLib(d) {
    const J = JSON.stringify;
    const books = d.books.map(b => '  {"id":' + J(b.id) + ',"name":' + J(b.name) + ',"emoji":' + J(b.emoji || "") + ',"tint":' + (b.tint | 0) + ',"units":[' +
      b.units.map(u => '\n   {"id":' + J(u.id) + ',"name":' + J(u.name) + ',"words":[' + u.words.map(w => '\n    ' + J(w)).join(",") + (u.words.length ? "\n   " : "") + "]" + (u.qs && u.qs.length ? ',"qs":[' + u.qs.map(q => '\n    ' + J(q)).join(",") + "\n   ]" : "") + "}").join(",") + (b.units.length ? "\n  " : "") + "]}");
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
    try { if (L.imgs) await L.imgs.load(); } catch (e) { }   /* thư viện hình của cô (data/images.json): từ nào có hình cùng tên thì tự dùng */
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
  const STRICT_KEY = "lse_vocab_strict_v1";
  const isStrict = () => jget(STRICT_KEY, true) !== false;
  const setStrict = v => jset(STRICT_KEY, !!v);
  const absUrl = p => { try { return new URL(p, document.baseURI).href; } catch (e) { return p; } };
  /** hình của một từ: hình riêng gắn vào từ; chưa có thì lấy ảnh cùng tên trong Thư viện hình (emoji gợi ý không tính) */
  function imgOf(w) {
    if (w.img) return w.img;
    try { const r = L.imgs && L.imgs.resolve(w.w); if (r && r.k === "img") return r.src; } catch (e) { }
    return "";
  }
  const hasVi = w => !!(w.vi && String(w.vi).trim());
  const hasEn = w => !!(w.def && String(w.def).trim());
  const hasDef = w => hasVi(w) || hasEn(w);                       /* nghĩa Việt và/hoặc định nghĩa Anh: KHÔNG bắt buộc */
  const eligible = w => !!imgOf(w);                               /* đủ điều kiện = từ tiếng Anh (luôn có) + HÌNH */
  const usable = w => isStrict() ? eligible(w) : true;            /* dùng được cho game theo chế độ đang bật */
  const playKeys = u => u.words.filter(usable).map(w => keyOf(w.w));
  /** từ gửi sang game: vi = nghĩa Việt (chưa có thì lấy định nghĩa Anh để game vẫn hỏi được), def = định nghĩa Anh */
  const itemOf = w => { const o = { w: w.w, vi: (hasVi(w) ? w.vi : (hasEn(w) ? w.def : "")) }; if (hasEn(w)) o.def = w.def; if (w.ipa) o.ipa = w.ipa; const im = imgOf(w); if (im) o.img = absUrl(im); return o; };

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
    const play = new Set(); by.forEach(x => x.ws.forEach(w => { if (usable(w)) play.add(keyOf(w.w)); }));
    return { by, units: by.length, words, distinct: seen.size, playable: play.size };
  }
  function pickedItems() {
    const seen = new Set(), out = [];
    pickSummary().by.forEach(x => x.ws.filter(usable).forEach(w => { const k = keyOf(w.w); if (!seen.has(k)) { seen.add(k); out.push(itemOf(w)); } }));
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
    const all = playKeys(u); if (!all.length) return [];
    const keys = draw(buKey(b, u), all, n); setUnitPick(buKey(b, u), keys); return keys;
  }
  const getN = () => Math.max(1, Math.min(200, Math.round(+jget(N_KEY, 5)) || 5));
  const setN = n => jset(N_KEY, n);

  /* ============================================================
     Đọc từ vựng dán vào
     ============================================================ */
  const stripIpa = s => String(s || "").trim().replace(/^[\/\[]+|[\/\]]+$/g, "").trim();
  const isImgPath = c => /\.(webp|png|jpe?g|gif|svg)(\?.*)?$/i.test(c) || /^(https?:|assets\/|data\/)/i.test(c);
  const looksIpa = c => (/^[\/\[].*[\/\]]$/.test(c) && !/\s{2,}/.test(c)) || /[ˈˌəɪʊæɒʌɔʃʒθðŋɑɜɛː]/.test(c);
  const isEnText = c => /^[\x20-\x7E]+$/.test(c) && c.trim().split(/\s+/).length >= 3;     /* cả câu tiếng Anh ≥3 từ → là định nghĩa */
  /** Một dòng. Cột:  từ | nghĩa Việt | định nghĩa Anh | phiên âm | hình   (chỉ cột "từ" là bắt buộc).
      Dạng gõ nhanh:  từ - nghĩa Việt - định nghĩa Anh */
  function parseLine(raw) {
    const line = String(raw).replace(/ /g, " ").trim();
    if (!line || line[0] === "#") return null;
    const tabbed = line.includes("\t") || line.includes("|");
    let parts;
    if (tabbed) parts = (line.includes("\t") ? line.split("\t") : line.split("|")).map(x => x.trim());
    else {
      const m = /\s+[-–—]\s+|\s*[=:：]\s+/.exec(line);
      if (!m) parts = [line];
      else { const rest = line.slice(m.index + m[0].length).trim().split(/\s+[-–—]\s+/); parts = [line.slice(0, m.index).trim(), rest[0], rest.slice(1).join(" - ")]; }
    }
    const w = (parts[0] || "").replace(/\s+/g, " ");
    if (!w || w.length > 60 || !/[A-Za-z]/.test(w)) return { bad: line };
    const o = { w };
    let vi = (parts[1] || "").trim(), def = "", ipa = "", img = "";
    for (let i = 2; i < parts.length; i++) {
      const c = (parts[i] || "").trim(); if (!c) continue;
      if (isImgPath(c)) img = c;
      else if (looksIpa(c)) ipa = stripIpa(c);
      else if (i === 2 || !def) def = c;
      else if (i === 3) ipa = stripIpa(c);
    }
    if (vi && isImgPath(vi)) { img = vi; vi = ""; }
    if (vi && !def && isEnText(vi)) { def = vi; vi = ""; }
    if (vi) o.vi = vi; if (def) o.def = def; if (ipa) o.ipa = ipa; if (img) o.img = img;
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
  const wordsToText = ws => ws.map(w => {
    const c = [w.w, w.vi || "", w.def || "", w.ipa || "", w.img || ""].map(x => String(x).replace(/\|/g, "/"));
    while (c.length > 1 && !c[c.length - 1]) c.pop();
    return c.join(" | ");
  }).join("\n");

  /* ============================================================
     Thành phần giao diện dùng chung
     ============================================================ */
  /** đi tới trang: nếu đang đứng đúng địa chỉ đó thì vẽ lại luôn (đổi hash trùng không kích hoạt gì) */
  const nav = (path, fn) => { if (location.hash === "#" + path) fn(); else L.go(path); };
  const notFound = msg => L.show(h("div.card.empty", msg || "Không tìm thấy trang này.", h("div", h("a.btn", { href: "#/games/vocab" }, "Về GAME VOCAB"))));
  const crumbs = (...parts) => h("div.crumbs", h("a", { href: "#/" }, "Trang chủ"), " › ", h("a", { href: "#/games" }, "Trò chơi"), " › ", ...parts.flatMap((p, i) => [i ? " › " : "", p]));
  const playHref = src => "#/games/vocab?play=" + encodeURIComponent(src);   /* mở phần "Chơi game" ngay trên trang GAME VOCAB, chọn sẵn nguồn từ */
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
      box.append(h("span", h("b", "🧺 " + s.words + " từ"), h("span.small.muted", " · " + s.units + " unit" + (s.playable !== s.distinct ? " · chơi được " + s.playable + " (có hình)" : ""))), h("span.grow"),
        h("button.btn.sm.ghost", { type: "button", onclick: () => reviewModal(paint) }, "👀 Xem"),
        h("a.btn.sm.rose", { href: playHref("picked"), onclick: e => { if (s.playable < 3) { e.preventDefault(); toast(s.distinct >= 3 ? "Các từ đã tick chưa có hình (cần ít nhất 3 từ có hình, hoặc tắt “Chỉ dùng từ có hình”)." : "Cần tick ít nhất 3 từ để chơi game nhé!", 4500); } } }, "🎮 Chơi game"),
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
          h("button.btn.sm.ghost", { type: "button", onclick: () => L.copyText(pickedItems().map(w => [w.w, w.vi, w.def && w.def !== w.vi ? w.def : ""].filter(Boolean).join(" - ")).join("\n")) }, "📋 Sao chép danh sách"),
          h("button.btn.sm", { type: "button", onclick: () => { close(); repaint(); } }, "Xong")));
    }, { wide: true });
  }

  /* ============================================================
     GAME RIÊNG của GAME VOCAB (data/vocab/games.json + apps/vocab-games/*.html)
     Hoàn toàn tách khỏi game cũ ở #/games. Mỗi game đọc bộ từ qua gameset.js (?set=custom):
     GAMESET.items = [{w, vi, def?, ipa?, img?}]
     ============================================================ */
  let GAMES = null;
  async function loadGames() {
    if (GAMES) return GAMES;
    try { const r = await fetch("data/vocab/games.json?v=" + Date.now(), { cache: "no-store" }); GAMES = r.ok ? ((await r.json()).games || []) : []; } catch (e) { GAMES = []; }
    return GAMES;
  }
  const srcOptions = sel => {
    sel.append(h("option", { value: "" }, "— Chọn nguồn từ —"), h("option", { value: "picked" }, "🧺 Các từ đã tick (" + pickSummary().playable + " từ chơi được)"));
    catalog().forEach(b => {
      if (!b.units.length) return;
      const g = h("optgroup", { label: b.name });
      b.units.forEach(u => g.append(h("option", { value: b.id + "/" + u.id }, u.name + " (" + u.n + "/" + u.total + " từ dùng được)")));
      sel.append(g);
    });
  };
  function playGame(g, src) {
    const d = itemsFor(src);
    if (d.items.length < 3) { toast("Cần ít nhất 3 từ dùng được để chơi nhé!", 4500); return; }
    try { sessionStorage.setItem("lse_custom_set", JSON.stringify({ title: d.title, items: d.items, mcq: d.mcq || [] })); } catch (e) { toast("Máy này không cho lưu tạm bộ từ"); return; }
    L.go("/games/vocab-play/" + encodeURIComponent(g.id) + "?src=" + encodeURIComponent(src));
  }
  async function playRoute(gid) {
    L.show(L.ui.spinner());
    await load(); const games = await loadGames(), g = games.find(x => x.id === gid);
    if (!g) return notFound("Không tìm thấy game này.");
    /* game có sẵn nội dung riêng (vd game đọc hiểu): chơi luôn, không cần bộ từ */
    if (g.fixed) { await L.playApp({ id: "vgame-" + gid, title: g.title, cur: "vocab", unit: "", file: g.file, kind: "game", desc: "", hub: true, hubSet: "fixed", updated: g.v || "" }); return; }
    const src = new URLSearchParams(location.hash.split("?")[1] || "").get("src") || "";
    let title = ""; try { title = (JSON.parse(sessionStorage.getItem("lse_custom_set") || "null") || {}).title || ""; } catch (e) { }
    if (!title) { L.go("/games/vocab" + (src ? "?play=" + encodeURIComponent(src) : "")); toast("Hãy chọn lại bộ từ nhé"); return; }
    await L.playApp({ id: "vgame-" + gid + "-" + (src.replace(/[^\w-]+/g, "_") || "custom"), title: g.title + " · " + title, cur: "vocab", unit: src, file: g.file + "?set=custom", kind: "game", desc: "", hub: true, hubSet: "custom", updated: g.v || "" });
  }
  async function gamesSection(pre) {
    const games = await loadGames(), t = isTeacher();
    const sel = h("select.gh-sel", { "aria-label": "Nguồn từ" }); srcOptions(sel);
    let src = pre || (pickSummary().playable >= 3 ? "picked" : "");
    if (!Array.from(sel.options).some(o => o.value === src)) src = "";
    sel.value = src;
    const info = h("div.gh-info"), grid = h("div.gh-groups");
    const draw = () => {
      info.innerHTML = ""; grid.innerHTML = "";
      let ok = false;
      if (!src) {
        /* gợi ý nhỏ nằm ngay dưới ô chọn, bấm × là ẩn (nhớ trong máy) */
        const key = "lse_vc_hint_off_" + (LIB.books.length ? "pick" : "empty");
        let off = false; try { off = localStorage.getItem(key) === "1"; } catch (e) { }
        if (!off) {
          const tip = h("div.gh-hint.gh-tip", h("span", LIB.books.length ? "👆 Chọn “Các từ đã tick” hoặc một unit để chơi." : (t ? "📚 Thêm sách, unit và từ vựng có hình ở trên rồi chọn bài ở đây để chơi." : "📚 Cô đang chuẩn bị từ vựng, em quay lại sau nhé 🌱")),
            h("button.gh-tip-x", { type: "button", "aria-label": "Ẩn gợi ý", title: "Ẩn gợi ý", onclick: () => { try { localStorage.setItem(key, "1"); } catch (e) { } tip.remove(); } }, "×"));
          info.append(tip);
        }
      }
      else {
        const d = itemsFor(src), n = d.items.length; ok = n >= 3;
        if (d.skipped) info.append(h("div.small", { style: "margin-bottom:6px;color:#8A6A10;font-weight:800" }, "⚠️ " + d.skipped + " từ chưa có hình nên chưa dùng được."));
        info.append(ok ? h("div.gh-ok", "📚 ", h("b", d.title), " · " + n + " từ" + (d.strict ? " (có hình)" : "") + (d.mcq && d.mcq.length ? " · 📝 " + d.mcq.length + " câu ngữ pháp" : "")) : h("div.gh-hint", "Chưa đủ từ để chơi (cần ít nhất 3 từ " + (d.strict ? "có hình" : "trong danh sách") + ")."));
      }
      if (!games.length) { grid.append(h("div.card.empty", h("div", { style: "font-size:17px;font-weight:800" }, "Chưa có game nào ở GAME VOCAB"), h("p.small", t ? "Cô gửi file game mới cho mình để up vào phần này nhé (bỏ vào apps/vocab-games/ và khai báo trong data/vocab/games.json)." : "Cô đang chuẩn bị game mới, em quay lại sau nhé 🌱"))); return; }
      /* chia 2 nhóm: game READING (kind "reading" hoặc nhãn đọc hiểu) và game VOCAB (còn lại), giữ nguyên thứ tự trong games.json */
      const isReading = g => g.kind === "reading" || (g.tags || []).some(x => /READING|Đọc hiểu/i.test(x));
      const groups = [["🔤 VOCAB", "Game từ vựng", games.filter(g => !isReading(g))], ["📖 READING", "Game đọc hiểu", games.filter(isReading)]];
      const card = g => (h("div.gh-card.c-" + (g.color || "pink"),
          h("div.gh-poster", g.posterImg ? h("img", { src: g.posterImg, alt: "", loading: "lazy" }) : { style: "display:flex;align-items:center;justify-content:center;font-size:72px;background:linear-gradient(135deg,#FFE3EF,#E6DAFF)" }, g.posterImg ? null : (g.icon || "🎮")),
          h("div.gh-body", h("h3", g.title), h("p", g.desc || ""), h("div.gh-tags", (g.tags || []).map(x => h("span.pill", x))),
            g.fixed ? h("button.btn.rose.gh-play", { type: "button", onclick: () => L.go("/games/vocab-play/" + encodeURIComponent(g.id)) }, "Chơi ▶")
              : h("button.btn.rose.gh-play" + (ok ? "" : ".ghost"), { type: "button", onclick: () => ok ? playGame(g, src) : (toast("Chọn bộ từ (ít nhất 3 từ) trước nhé!"), sel.scrollIntoView({ behavior: "smooth", block: "center" })) }, ok ? "Chơi ▶" : "Chọn bài trước ☝️"))));
      groups.forEach(([tag, name, list]) => {
        if (!list.length) return;
        const box = h("div.gh-grid");
        grid.append(h("h3.gh-group", h("span.pill", tag), " " + name + " ", h("span.small.muted", "(" + list.length + " game)")), box);
        list.forEach(g => box.append(card(g)));
      });
    };
    sel.addEventListener("change", () => { src = sel.value; draw(); });
    const strict = h("label.gh-strict", 
      h("input", { type: "checkbox", style: "width:20px;height:20px", checked: isStrict(), onchange: e => { setStrict(e.target.checked); sel.innerHTML = ""; srcOptions(sel); sel.value = src; draw(); } }),
      h("span.small", "Chỉ dùng từ có hình"));
    draw();
    return h("div", { id: "vc-games" }, h("h2", { style: "margin:22px 2px 12px;font-size:22px" }, "🎮 Chơi game"), h("div.card.gh-pick", h("div.gh-row", sel, strict), info), h("div", { style: "margin-top:14px" }, grid));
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
      return h("a.cur.tint" + (((b.tint != null ? b.tint : i) % 16 + 16) % 16), { href: "#/games/vocab/" + b.id },
        h("div.em", L.ei(b.emoji || "📘", 44)), h("h3", b.name),
        h("div.meta", b.units.length + " unit · " + nWords(b) + " từ · " + b.units.reduce((a, u) => a + u.words.filter(eligible).length, 0) + " có hình" + (picked ? " · 🧺 " + picked : "")), h("span.go", "→"));
    });
    const pre = new URLSearchParams(location.hash.split("?")[1] || "").get("play") || "";
    const gameBox = await gamesSection(pre);
    const teacherBar = t && books.length ? h("div.row", { style: "margin:14px 0 0" },
      h("button.btn.sm", { type: "button", onclick: () => bookModal(null) }, "➕ Thêm sách / giáo trình")) : null;
    L.show(
      crumbs("GAME VOCAB"),
      L.gamehub.tabs("vocab"),
      h("div.card.gh-hero", h("span.gh-sp.s1", "✦"), h("span.gh-sp.s2", "♥"), h("span.gh-sp.s3", "★"), h("span.gh-sp.s4", "✿"),
        h("h1", "📚 GAME VOCAB"),
        h("p", "Kho từ vựng riêng cho các game từ vựng: mỗi từ có hình (nghĩa Việt và định nghĩa tiếng Anh thì có hoặc không đều được). Chọn sách → mở unit → tick những từ cần ôn (hoặc bấm 🎲 Random), gom nhiều unit lại rồi chơi."),
        h("div.gh-steps", h("span", h("b", "1"), " Chọn unit"), h("span", h("b", "2"), " Tick / 🎲 Random"), h("span", h("b", "3"), " Chơi game"))),
      teacherBar,
      books.length ? h("h2", { style: "margin:18px 2px 12px;font-size:22px" }, "Sách & giáo trình") : null,
      books.length ? h("div.grid", cards) : h("div.card.empty", t
        ? [h("div", { style: "font-size:17px;font-weight:800" }, "Chưa có sách nào. Bắt đầu nhé!"), h("p.small", "Tạo một sách/giáo trình (ví dụ Global Success 7 hoặc Cambridge Flyers), rồi thêm unit và dán từ vựng vào."),
          h("button.btn", { type: "button", onclick: () => bookModal(null) }, "➕ Thêm sách đầu tiên")]
        : [h("div", { style: "font-size:17px;font-weight:800" }, "Chưa có từ vựng nào."), h("p.small", "Cô đang chuẩn bị, em quay lại sau nhé 🌱")]),
      gameBox,
      sum.words || books.length ? makeTray() : null);
    if (pre) setTimeout(() => { const el = document.getElementById("vc-games"); el && el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 150);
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
        const k = buKey(book, u), all = playKeys(u), st = bagStatus(k, all), nPick = pickedIn(book, u).length, nOk = u.words.filter(eligible).length;
        const cb = h("input.vc-chk", { type: "checkbox", checked: sel.has(u.id), "aria-label": "Chọn " + u.name, onchange: e => { e.target.checked ? sel.add(u.id) : sel.delete(u.id); } });
        list.append(h("div.item.vc-unit",
          cb,
          h("a.grow", { href: "#/games/vocab/" + book.id + "/" + u.id, style: "text-decoration:none" },
            h("b", u.name),
            h("div.small.muted", u.words.length + " từ · " + nOk + " có hình" + (u.qs && u.qs.length ? " · 📝 " + u.qs.length + " câu ngữ pháp" : "") + (nPick ? " · 🧺 đã tick " + nPick : "")),
            all.length ? h("div.vc-mini", bar(st.done, st.total), h("span.small.muted", st.full ? "Đã đi hết lượt " + st.lap : "Lượt " + st.lap + ": " + st.done + "/" + st.total + " từ")) : null),
          h("button.btn.sm.sky", { type: "button", title: "Random vào unit này", disabled: !all.length, onclick: () => { const n = nIn.get(); randomFor(book, u, n); toast("🎲 " + u.name + ": đã tick " + Math.min(n, all.length) + " từ"); paintList(); emitPick(); } }, "🎲"),
          t ? h("button.btn.sm.ghost", { type: "button", title: "Đổi tên unit", onclick: () => unitModal(book, u) }, "✏️") : null,
          h("a.btn.sm.ghost", { href: "#/games/vocab/" + book.id + "/" + u.id }, "Mở ›")));
      });
    }
    function randomSelected() {
      const chosen = units().filter(u => sel.has(u.id) && playKeys(u).length);
      if (!chosen.length) { msg.textContent = "👆 Tick chọn các unit ở bên dưới trước nhé."; return; }
      const n = nIn.get(); let tot = 0;
      chosen.forEach(u => { tot += randomFor(book, u, n).length; });
      msg.textContent = "🎲 Đã random " + n + " từ cho mỗi unit (" + chosen.length + " unit, tổng " + tot + " từ). Các từ được tick sẵn trong từng unit.";
      paintList(); emitPick();
    }
    const allSel = () => units().length > 0 && units().every(u => sel.has(u.id));
    L.show(
      crumbs(h("a", { href: "#/games/vocab" }, "GAME VOCAB"), book.name),
      h("div.row", { style: "justify-content:space-between;margin-bottom:10px" },
        h("h1", { style: "font-size:30px;display:flex;align-items:center;gap:10px" }, L.ei(book.emoji || "📘", 40), book.name),
        t ? h("div.row",
          h("button.btn.sm", { type: "button", onclick: () => unitModal(book, null) }, "➕ Thêm unit"),
          h("button.btn.sm.sky", { type: "button", onclick: () => bulkModal(book) }, "📥 Dán nhiều unit"),
          h("button.btn.sm.peach", { type: "button", onclick: () => aiModal(book, null) }, "✨ Gemini tự build"),
          h("button.btn.sm.ghost", { type: "button", onclick: () => bookModal(book) }, "✏️ Đổi tên / xoá sách")) : null),
      h("div.card",
        h("h3", { style: "margin-bottom:6px" }, "🎲 Random đều tay"),
        h("p.small.muted", { style: "margin:0 0 8px" }, "Mỗi lần random, từ nào đã được bốc sẽ không bị bốc lại cho tới khi cả unit đi hết một lượt — nên từ nào cũng có cơ hội như nhau. Random chỉ lấy từ có hình (nếu đang bật “Chỉ dùng từ có hình”)."),
        h("div.row", h("span", "Mỗi unit lấy"), nIn, h("span", "từ"),
          h("button.btn", { type: "button", onclick: randomSelected }, "🎲 Random cho các unit đã chọn"),
          h("button.btn.sm.ghost", { type: "button", onclick: () => { if (allSel()) sel.clear(); else units().forEach(u => sel.add(u.id)); paintList(); } }, "☑️ Chọn / bỏ chọn tất cả unit")),
        h("div", { style: "margin-top:8px" }, strictBox(() => { paintList(); emitPick(); })),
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
    const pk = playKeys(unit), nOk = unit.words.filter(eligible).length;
    const nIn = numInput(pk.length || 1), tray = makeTray();
    const cnt = h("b", ""), barBox = h("div"), onlyCb = h("input.vc-chk", { type: "checkbox", id: "vcOnly" });
    const rows = unit.words.map((w, i) => {
      const key = keys[i], cb = h("input.vc-chk", { type: "checkbox", "aria-label": "Tick " + w.w }), im = imgOf(w);
      const imgCell = h("td.vc-img" + (t ? ".edit" : ""), t ? { title: "Bấm để tải / đổi hình" } : null,
        im ? h("img.vc-thumb", { src: im, alt: w.w, loading: "lazy" }) : h("span.vc-no", t ? "➕ hình" : "thiếu hình"));
      if (t) imgCell.addEventListener("click", e => { e.stopPropagation(); pickImage(book, unit, w); });
      const tr = h("tr.vc-row" + (eligible(w) ? "" : ".vc-miss"), h("td", { style: "width:42px" }, cb), h("td.muted.small", { style: "width:30px" }, String(i + 1)), imgCell,
        h("td", h("b", w.w), w.ipa ? h("div.muted.small", "/" + w.ipa + "/") : null), h("td", hasVi(w) ? w.vi : h("span.muted", "—")), h("td.small", hasEn(w) ? w.def : h("span.muted", "—")));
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
      const st = bagStatus(k, pk); barBox.innerHTML = "";
      if (!pk.length) { barBox.append(h("div.small.muted", "Chưa có từ nào có hình để random." + (t ? " Bấm “🖼️ Thêm hình” hoặc “✨ Gemini tự build” để bổ sung." : ""))); return; }
      barBox.append(bar(st.done, st.total), h("div.row.small", { style: "margin-top:4px" },
        h("span.muted", st.full ? "🎉 Đã đi hết 1 lượt (lượt " + st.lap + ")! Lần random tới sẽ bắt đầu lượt mới." : "Lượt " + st.lap + ": đã random " + st.done + "/" + st.total + " từ — còn " + (st.total - st.done) + " từ chưa bốc."),
        st.done ? h("button.btn.sm.ghost", { type: "button", onclick: () => { resetBag(k); paintBar(); toast("Đã làm lại vòng random của unit này"); } }, "↺ Làm lại vòng") : null));
    }
    onlyCb.addEventListener("change", paint);
    const doRandom = () => {
      if (!pk.length) { toast("Unit này chưa có từ nào có hình để random."); return; }
      const n = nIn.get(), got = randomFor(book, unit, n), st = bagStatus(k, pk);
      paint();
      toast("🎲 Đã tick " + got.length + " từ" + (st.full ? " · đã đi hết 1 lượt!" : " · lượt " + st.lap + ": " + st.done + "/" + st.total));
    };
    L.show(
      crumbs(h("a", { href: "#/games/vocab" }, "GAME VOCAB"), h("a", { href: "#/games/vocab/" + book.id }, book.name), unit.name),
      h("div.row", { style: "justify-content:space-between;margin-bottom:10px" },
        h("h1", { style: "font-size:30px" }, unit.name, h("span.small.muted", { style: "margin-left:10px;font-family:var(--bfont)" }, N + " từ · " + nOk + " có hình")),
        t ? h("div.row",
          h("button.btn.sm", { type: "button", onclick: () => pasteModal(book, unit) }, "📥 Thêm từ"),
          h("button.btn.sm.peach", { type: "button", onclick: () => imagesModal(book, unit) }, "🖼️ Thêm hình"),
          h("button.btn.sm.mint", { type: "button", onclick: () => grammarModal(book, unit) }, "📝 Thêm câu ngữ pháp"),
          h("button.btn.sm.peach", { type: "button", onclick: () => aiModal(book, unit) }, "✨ Gemini tự build"),
          h("button.btn.sm.sky", { type: "button", onclick: () => editModal(book, unit) }, "✏️ Sửa / xoá từ"),
          h("button.btn.sm.ghost", { type: "button", onclick: () => unitModal(book, unit) }, "Đổi tên / xoá unit")) : null),
      !N ? h("div.card.empty", "Unit này chưa có từ nào." + (t ? " Bấm “📥 Thêm từ” để dán từ vựng vào." : "")) : h("div.card",
        h("div.row", { style: "justify-content:space-between" },
          h("div.row", h("span", "Lấy ngẫu nhiên"), nIn, h("span", "từ"), h("button.btn", { type: "button", onclick: doRandom }, "🎲 Tick ngẫu nhiên")),
          h("div.row", h("a.btn.sm.rose", { href: playHref(k), onclick: e => { if (pk.length < 3) { e.preventDefault(); toast("Cần ít nhất 3 từ có hình để chơi game", 4500); } } }, "🎮 Chơi cả unit (" + pk.length + " từ)"))),
        h("div", { style: "margin-top:10px" }, barBox),
        h("div", { style: "margin-top:8px" }, strictBox(() => unitPage(bid, uidv)))),
      N ? h("div.card", { style: "margin-top:14px" },
        h("div.row", { style: "justify-content:space-between;margin-bottom:6px" },
          h("div.row", h("span", "Đã tick ", cnt, " từ"),
            h("button.btn.sm.ghost", { type: "button", onclick: () => { setUnitPick(k, keys.slice()); paint(); } }, "☑️ Tick hết"),
            h("button.btn.sm.ghost", { type: "button", onclick: () => { setUnitPick(k, []); paint(); } }, "⬜ Bỏ tick")),
          h("label.row", { style: "gap:6px;cursor:pointer", for: "vcOnly" }, onlyCb, h("span.small", "Chỉ xem từ đã tick"))),
        h("div.scroll-x", h("table.tbl", h("thead", h("tr", ["", "#", "Hình", "Từ", "Nghĩa (Việt)", "Định nghĩa (Anh)"].map(x => h("th", x)))), h("tbody", rows.map(r => r.tr))))) : null,
      grammarCard(book, unit, t),
      tray);
    paint();
  }

  /* ============================================================
     📝 Câu ngữ pháp của unit (từ file Word / PDF, giống phần Bài tập)
     Các game có câu ngữ pháp (Lucky Ludo, Keep or Give, Săn Xu Vàng, Vịt Lười Né Bom) sẽ dùng các câu này khi chơi unit.
     Chỉ lấy câu trắc nghiệm 1 đáp án (không gạch chân) vì game hiển thị dạng này.
     ============================================================ */
  const GR_GAMES = "Lucky Ludo, Keep or Give, Săn Xu Vàng, Vịt Lười Né Bom";
  const plain = x => String(x || "").replace(/<[^>]+>/g, "");
  function grammarCard(book, unit, t) {
    const qs = unit.qs || [];
    if (!qs.length && !t) return null;
    const again = () => unitPage(book.id, unit.id);
    const list = h("div", { style: "max-height:46vh;overflow:auto;margin-top:8px" });
    qs.slice(0, 80).forEach((m, i) => list.append(h("div.item", { style: "align-items:flex-start;gap:8px" },
      h("div.small.muted", { style: "width:26px;flex:none" }, String(i + 1)),
      h("div.grow", h("div", plain(m.q)), h("div.small", { style: "color:#2E9C7C;font-weight:800" }, "✅ " + plain(m.o[0])), h("div.small.muted", m.o.slice(1).map(plain).join(" · ")), m.why ? h("div.small.muted", "💡 " + plain(m.why)) : null),
      t ? h("button.btn.sm.ghost", { type: "button", title: "Xoá câu này", onclick: async () => {
        if (await save(null, d => { const u = d.books.find(x => x.id === book.id).units.find(x => x.id === unit.id); u.qs = (u.qs || []).filter(x => x.q !== m.q); }, "Xoá câu ngữ pháp: " + unit.name)) again();
      } }, "✕") : null)));
    if (qs.length > 80) list.append(h("div.small.muted", { style: "margin-top:6px" }, "… và " + (qs.length - 80) + " câu nữa."));
    return h("div.card", { style: "margin-top:14px" },
      h("div.row", { style: "justify-content:space-between" },
        h("h3", { style: "margin:0" }, "📝 Câu ngữ pháp ", h("span.small.muted", qs.length + " câu")),
        t ? h("div.row",
          h("button.btn.sm.mint", { type: "button", onclick: () => grammarModal(book, unit) }, "📄 Thêm từ file Word / PDF"),
          qs.length ? h("button.btn.sm.ghost", { type: "button", onclick: async () => {
            if (!await confirmBox("Xoá hết " + qs.length + " câu ngữ pháp của " + unit.name + "?")) return;
            if (await save(null, d => { const u = d.books.find(x => x.id === book.id).units.find(x => x.id === unit.id); delete u.qs; }, "Xoá câu ngữ pháp: " + unit.name)) again();
          } }, "🗑️ Xoá hết") : null) : null),
      h("p.small.muted", { style: "margin:6px 0 0" }, qs.length ? "Khi chơi unit này (hoặc các unit có tick), game có câu ngữ pháp (" + GR_GAMES + ") sẽ trộn các câu này vào." : "Chưa có câu nào. Bấm “📄 Thêm từ file Word / PDF” để đưa câu ngữ pháp lên — cách làm giống phần Bài tập. Game có câu ngữ pháp: " + GR_GAMES + "."),
      qs.length ? list : null);
  }
  function grammarModal(book, unit) {
    modal(close => {
      const box = h("div"), st = { res: null, qs: [], err: "" };
      const draw = () => {
        box.innerHTML = "";
        box.append(h("h3", { style: "margin-bottom:6px" }, "📝 Thêm câu ngữ pháp từ file Word / PDF · " + unit.name));
        if (!st.res) {
          const inp = h("input", { type: "file", accept: ".docx,.pdf,application/pdf", style: "display:none", onchange: async e => {
            const f = e.target.files[0]; if (!f) return;
            box.innerHTML = ""; box.append(h("div.empty", h("span.spinner"), " Đang đọc file…"));
            try {
              if (!L.docx || !L.mcq) throw new Error("Chưa nạp bộ đọc file. Cô tải lại trang rồi thử lại.");
              const r = await L.docx.parseFile(f);
              st.qs = L.mcq.questionsOf({ sections: r.sections.map(x => ({ title: x.title, type: x.type, desc: x.desc, topic: x.topic, raw: x.raw, numFresh: !!x.numFresh, tfLabels: x.tfLabels || "en" })) });
              st.res = r; st.err = "";
            } catch (er) { st.err = er.message || String(er); st.res = null; }
            draw();
          } });
          box.append(h("p.small.muted", { style: "margin-top:0" }, "Chọn file Word (.docx) hoặc PDF có chữ (không phải ảnh scan) giống file cô dùng để tạo Bài tập: các câu hỏi (Question 1. / Câu 1.) với đáp án A/B/C/D và bảng ĐÁP ÁN ở cuối. Web tự tách câu, cô xem lại rồi mới thêm vào unit."),
            h("div.hint", { style: "margin-bottom:10px" }, h("div", "Game dùng được: câu trắc nghiệm 1 đáp án đúng (A/B/C/D)."), h("div", "Chưa dùng: câu có chữ gạch chân, nhiều đáp án đúng, điền từ, tìm lỗi, viết lại câu…")),
            st.err ? h("div.err", st.err) : null, inp,
            h("div.row", { style: "justify-content:flex-end;margin-top:10px" }, h("button.btn.ghost", { type: "button", onclick: close }, "Đóng"), h("button.btn.mint", { type: "button", onclick: () => inp.click() }, "Chọn file Word / PDF")));
          return;
        }
        const r = st.res, have = new Set((unit.qs || []).map(x => x.q.toLowerCase())), fresh = st.qs.filter(x => !have.has(x.q.toLowerCase()));
        box.append(h("p.small", "File: ", h("b", r.title || "(chưa có tiêu đề)"), " · nhận ra ", h("b", String(r.nQ)), " câu · dùng được cho game: ", h("b", String(st.qs.length)), " câu" + (st.qs.length - fresh.length ? " (" + (st.qs.length - fresh.length) + " câu đã có trong unit)" : "")));
        if (r.nQ > st.qs.length) box.append(h("div.hint", { style: "margin-bottom:8px" }, "ℹ️ " + (r.nQ - st.qs.length) + " câu chưa dùng cho game (dạng điền từ / tìm lỗi / viết lại, hoặc có chữ gạch chân, nhiều đáp án). Những câu này vẫn dùng được ở phần Bài tập."));
        if (r.warns && r.warns.length) box.append(h("div.err", { style: "margin-bottom:8px;max-height:110px;overflow:auto" }, h("b", "Cần cô lưu ý:"), r.warns.slice(0, 6).map(w => h("div", "• " + w))));
        box.append(h("div", { style: "max-height:44vh;overflow:auto" }, st.qs.length ? st.qs.map((m, i) => h("div.item", { style: "align-items:flex-start;gap:8px" }, h("div.small.muted", { style: "width:26px;flex:none" }, String(i + 1)),
          h("div.grow", h("div", plain(m.q)), h("div.small", { style: "color:#2E9C7C;font-weight:800" }, "✅ " + plain(m.o[0])), h("div.small.muted", m.o.slice(1).map(plain).join(" · ")), m.why ? h("div.small.muted", "💡 " + plain(m.why)) : null))) : h("div.empty", "Chưa có câu trắc nghiệm nào dùng được cho game trong file này. Cô thử file khác, hoặc kiểm tra file có bảng ĐÁP ÁN ở cuối nhé.")));
        const add = h("button.btn.mint", { type: "button", disabled: !fresh.length }, fresh.length ? "➕ Thêm " + fresh.length + " câu vào " + unit.name : "Không có câu mới");
        add.onclick = async () => {
          const done = await save(add, d => {
            const b = d.books.find(x => x.id === book.id), u = b && b.units.find(x => x.id === unit.id); if (!u) throw new Error("Không thấy unit này (có thể vừa bị xoá)");
            const got = new Set((u.qs || []).map(x => x.q.toLowerCase()));
            u.qs = (u.qs || []).concat(fresh.filter(x => !got.has(x.q.toLowerCase())).map(x => ({ q: x.q, o: x.o, why: x.why || undefined })));
          }, "Thêm " + fresh.length + " câu ngữ pháp vào " + unit.name);
          if (done) { close(); unitPage(book.id, unit.id); }
        };
        box.append(h("div.row", { style: "justify-content:flex-end;margin-top:12px" }, h("button.btn.ghost", { type: "button", onclick: () => { st.res = null; draw(); } }, "← Chọn file khác"), h("button.btn.ghost", { type: "button", onclick: close }, "Đóng"), add));
      };
      draw();
      return box;
    }, { wide: true, sticky: true });
  }

  /* ============================================================
     Hình cho từ (cô tải ảnh lên kho GitHub, gắn vào từ)
     ============================================================ */
  function strictBox(onChange) {
    return h("label.row", { style: "gap:8px;cursor:pointer" },
      h("input.vc-chk", { type: "checkbox", checked: isStrict(), onchange: e => { setStrict(e.target.checked); onChange(); } }),
      h("span.small", "Chỉ dùng từ có hình cho game và random (khuyên dùng)"));
  }
  async function shrinkImg(file, max) {
    const url = URL.createObjectURL(file);
    try {
      const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("Không đọc được ảnh " + file.name)); i.src = url; });
      const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
      const cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(im.naturalWidth * k)); cv.height = Math.max(1, Math.round(im.naturalHeight * k));
      cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
      let blob = await new Promise(r => cv.toBlob(r, "image/webp", 0.85)), ext = "webp";
      if (!blob || blob.type !== "image/webp") { blob = await new Promise(r => cv.toBlob(r, "image/png")); ext = "png"; }
      return { blob, ext };
    } finally { URL.revokeObjectURL(url); }
  }
  function needGh() {
    if (L.gh && L.gh.configured()) return true;
    toast("Cần nhập token GitHub ở Khu của cô → Cài đặt thì mới tải hình lên được.", 5500); return false;
  }
  async function putWordImage(book, unit, w, file) {
    const r = await shrinkImg(file, 640), path = "assets/vocab/" + book.id + "/" + unit.id + "/" + (slug(w.w) || "word") + "." + r.ext;
    await L.gh.putFile(path, await L.fileToBase64(r.blob), "Hình cho từ " + w.w);
    return path + "?v=" + Date.now().toString(36);
  }
  function setImgs(book, unit, map, msg) {
    return save(null, d => {
      const b = d.books.find(x => x.id === book.id), u = b && b.units.find(x => x.id === unit.id); if (!u) throw new Error("Không thấy unit này (có thể vừa bị xoá)");
      u.words.forEach(w => { const p = map[keyOf(w.w)]; if (p) w.img = p; });
    }, msg);
  }
  function pickImage(book, unit, w) {
    if (!needGh()) return;
    const inp = h("input", { type: "file", accept: "image/png,image/jpeg,image/webp,image/gif" });
    inp.onchange = async () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      toast("Đang tải hình cho “" + w.w + "”…");
      try { const path = await putWordImage(book, unit, w, f); if (await setImgs(book, unit, { [keyOf(w.w)]: path }, "Gắn hình cho từ " + w.w)) unitPage(book.id, unit.id); }
      catch (e) { toast(e.message || String(e), 6000); }
    };
    inp.click();
  }
  /** tải nhiều ảnh một lượt: tên file = từ vựng (cooker.jpg → từ cooker) */
  function imagesModal(book, unit) {
    if (!needGh()) return;
    modal(close => {
      let files = []; const list = h("div"), msg = h("div.small", { style: "margin-top:8px;font-weight:800" });
      const byKey = new Map(unit.words.map(w => [slug(w.w), w])), nameKey = f => slug(f.name.replace(/\.[^.]+$/, ""));
      const ok = h("button.btn", { type: "button", disabled: true }, "⬆️ Tải lên");
      const inp = h("input", { type: "file", accept: "image/png,image/jpeg,image/webp,image/gif", multiple: true, class: "hidden", onchange: e => { files = Array.from(e.target.files).filter(f => /^image\//.test(f.type)); draw(); } });
      const miss = unit.words.filter(w => !imgOf(w)).map(w => w.w);
      function draw() {
        const m = files.filter(f => byKey.has(nameKey(f))), u = files.filter(f => !byKey.has(nameKey(f)));
        list.innerHTML = "";
        if (files.length) list.append(h("div.small", { style: "font-weight:800" }, "✅ " + m.length + " ảnh khớp tên từ" + (u.length ? " · ⚠️ " + u.length + " ảnh không khớp (bỏ qua): " + u.slice(0, 4).map(f => f.name).join(", ") + (u.length > 4 ? "…" : "") : "")));
        ok.disabled = !m.length; ok.textContent = "⬆️ Tải lên " + (m.length || "") + " hình";
      }
      ok.onclick = async () => {
        const m = files.filter(f => byKey.has(nameKey(f))); if (!m.length) return;
        ok.disabled = true; const map = {}; const bad = [];
        for (let i = 0; i < m.length; i++) {
          const w = byKey.get(nameKey(m[i])); msg.textContent = "Đang tải " + (i + 1) + "/" + m.length + ": " + w.w + "…";
          try { map[keyOf(w.w)] = await putWordImage(book, unit, w, m[i]); } catch (e) { bad.push(w.w + ": " + (e.message || e)); }
        }
        if (Object.keys(map).length) await setImgs(book, unit, map, "Gắn " + Object.keys(map).length + " hình vào " + book.name + " › " + unit.name);
        if (bad.length) { msg.textContent = "Có lỗi: " + bad.slice(0, 3).join(" · "); ok.disabled = false; return; }
        close(); unitPage(book.id, unit.id);
      };
      return h("div", h("h3", { style: "margin-bottom:4px" }, "🖼️ Thêm hình cho " + unit.name),
        h("p.small.muted", { style: "margin:0 0 8px" }, "Chọn nhiều ảnh cùng lúc. Tên file = từ vựng (ví dụ ", h("b", "cooker.jpg"), " sẽ gắn cho từ “cooker”). Muốn đổi hình của một từ thì bấm vào ô hình của từ đó trong bảng."),
        miss.length ? h("div.small", { style: "margin-bottom:8px" }, "Còn thiếu hình: ", h("b", miss.slice(0, 12).join(", ") + (miss.length > 12 ? "… (" + miss.length + " từ)" : ""))) : h("div.small", { style: "margin-bottom:8px" }, "✅ Unit này đã đủ hình."),
        h("button.btn.sky", { type: "button", onclick: () => inp.click() }, "📂 Chọn ảnh…"), inp, list, msg,
        h("div.row", { style: "justify-content:flex-end;margin-top:10px" }, h("button.btn.ghost", { type: "button", onclick: close }, "Đóng"), ok));
    }, { wide: true });
  }

  /* ============================================================
     ✨ Gemini tự build: điền nghĩa / định nghĩa / phiên âm và vẽ hình cho từ còn thiếu
     Khoá Gemini nằm trong Apps Script (không lộ ra trình duyệt). Chỉ điền chỗ còn TRỐNG, không ghi đè những gì cô đã nhập.
     ============================================================ */
  const AI_BATCH = 25, AI_IMG_GAP = 1200, AI_IMG_SAVE_EVERY = 4;
  const aiErr = e => {
    const m = (e && e.message) || String(e);
    return /Hành động không hợp lệ/.test(m) ? "Máy chủ Apps Script chưa được cập nhật bản mới có tính năng GAME VOCAB × Gemini. Cô dán lại file apps-script/Code.gs rồi Triển khai → Quản lý bản triển khai → Sửa → Phiên bản mới (xem HUONG-DAN.md)." : m;
  };
  const aiFatal = m => /hết lượt|gọi quá nhanh|thanh toán|Khoá Gemini|Chưa cài khoá|từ chối khoá|không còn dùng được|chưa được cập nhật/i.test(m);
  const b64ToBlob = (b64, mime) => { const bin = atob(b64), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: mime }); };

  /** units: một unit hoặc null (= cả sách) */
  function aiModal(book, unit) {
    if (!isTeacher()) return;
    const ghOk = !!(L.gh && L.gh.configured());
    modal(close => {
      const scope = () => { const b = findBook(book.id); return b ? (unit ? b.units.filter(u => u.id === unit.id) : sortedUnits(b)) : []; };
      const words = () => { const o = []; scope().forEach(u => u.words.forEach(w => o.push({ u, w }))); return o; };
      const need = { vi: x => !hasVi(x.w), def: x => !hasEn(x.w), ipa: x => !x.w.ipa, img: x => !imgOf(x.w) };
      const cnt = k => words().filter(need[k]).length;
      const mk = (k, label, on) => {
        const cb = h("input.vc-chk", { type: "checkbox", checked: on && cnt(k) > 0, disabled: cnt(k) === 0 || (k === "img" && !ghOk) });
        return { k, cb, row: h("label.row", { style: "gap:8px;cursor:pointer;margin:4px 0" }, cb, h("span", label + " "), h("b", cnt(k) ? "(" + cnt(k) + " từ còn thiếu)" : "(đã đủ)"),
          k === "img" && !ghOk ? h("span.small.muted", " — cần nhập token GitHub (Khu của cô → Cài đặt) để lưu hình") : null) };
      };
      const opts = [mk("vi", "🇻🇳 Nghĩa tiếng Việt", true), mk("def", "📖 Định nghĩa tiếng Anh", true), mk("ipa", "🔤 Phiên âm", false), mk("img", "🖼️ Vẽ hình minh hoạ", true)];
      const style = h("input", { type: "text", placeholder: "Kiểu hình (có thể bỏ trống): ví dụ tranh vẽ dễ thương, màu pastel, nền trắng" });
      const prog = h("div.small", { style: "margin:10px 0 4px;font-weight:800" }), barBox = h("div", { style: "display:none" }, bar(0, 1)), log = h("div.small", { style: "margin-top:6px;max-height:140px;overflow:auto;color:var(--bad)" });
      let stop = false, running = false;
      const setBar = (d, t) => { barBox.style.display = ""; barBox.innerHTML = ""; barBox.append(bar(d, t)); };
      const start = h("button.btn", { type: "button" }, "✨ Bắt đầu"), stopBtn = h("button.btn.ghost", { type: "button", style: "display:none" }, "⏹ Dừng"), closeBtn = h("button.btn.ghost", { type: "button" }, "Đóng");
      const fail = [];
      const note = m => { fail.push(m); log.textContent = fail.slice(-6).join(" · "); };

      async function textStage(want) {
        const want_ = { vi: want.has("vi"), def: want.has("def"), ipa: want.has("ipa") };
        const todo = words().filter(x => (want_.vi && need.vi(x)) || (want_.def && need.def(x)) || (want_.ipa && need.ipa(x)));
        let done = 0, filled = 0;
        for (const u of scope()) {
          const mine = todo.filter(x => x.u.id === u.id); if (!mine.length) continue;
          const fills = {};
          for (let i = 0; i < mine.length && !stop; i += AI_BATCH) {
            const chunk = mine.slice(i, i + AI_BATCH);
            prog.textContent = "✍️ Đang điền nghĩa / định nghĩa — " + u.name + " (" + done + "/" + todo.length + " từ)…"; setBar(done, todo.length);
            try {
              const r = await L.api.call("vocabAi", { words: chunk.map(x => ({ w: x.w.w, vi: x.w.vi || "", def: x.w.def || "" })), context: book.name + " – " + u.name, vi: want_.vi, def: want_.def, ipa: want_.ipa });
              (r.items || []).forEach(it => { if (it && it.w) fills[keyOf(it.w)] = it; });
            } catch (e) { const m = aiErr(e); note(u.name + ": " + m); if (aiFatal(m)) { stop = true; } }
            done += chunk.length;
          }
          const keys = Object.keys(fills);
          if (keys.length) {
            try {
              await editLib(d => {
                const b = d.books.find(x => x.id === book.id), uu = b && b.units.find(x => x.id === u.id); if (!uu) return;
                uu.words.forEach(w => {
                  const f = fills[keyOf(w.w)]; if (!f) return;
                  if (want_.vi && !hasVi(w) && f.vi) { w.vi = f.vi; filled++; }
                  if (want_.def && !hasEn(w) && f.def) { w.def = f.def; filled++; }
                  if (want_.ipa && !w.ipa && f.ipa) { w.ipa = f.ipa; filled++; }
                });
              }, "Gemini điền nghĩa/định nghĩa: " + book.name + " › " + u.name);
            } catch (e) { note("Không lưu được " + u.name + ": " + (e.message || e)); stop = true; }
          }
          if (stop) break;
        }
        return { todo: todo.length, filled };
      }

      async function imageStage() {
        const todo = words().filter(x => need.img(x));
        let made = 0, bad = 0, streak = 0; const pending = {};   /* unit.id → {keyOf: path} */
        const flush = async () => {
          for (const uid of Object.keys(pending)) {
            const map = pending[uid]; if (!Object.keys(map).length) continue;
            try {
              await editLib(d => { const b = d.books.find(x => x.id === book.id), uu = b && b.units.find(x => x.id === uid); if (uu) uu.words.forEach(w => { const pth = map[keyOf(w.w)]; if (pth && !w.img) w.img = pth; }); }, "Gemini vẽ hình: " + book.name);
              pending[uid] = {};
            } catch (e) { note("Không lưu được hình: " + (e.message || e)); stop = true; return false; }
          }
          return true;
        };
        let n = 0;
        for (const x of todo) {
          if (stop) break; n++;
          prog.textContent = "🎨 Đang vẽ hình " + n + "/" + todo.length + ": " + x.w.w + "…"; setBar(n - 1, todo.length);
          try {
            const r = await L.api.call("vocabImg", { word: x.w.w, vi: x.w.vi || "", def: x.w.def || "", context: book.name + " – " + x.u.name, style: style.value.trim() });
            const sh = await shrinkImg(b64ToBlob(r.data, r.mimeType || "image/png"), 640);
            const path = "assets/vocab/" + book.id + "/" + x.u.id + "/" + (slug(x.w.w) || "word") + "." + sh.ext;
            await L.gh.putFile(path, await L.fileToBase64(sh.blob), "Gemini vẽ hình cho từ " + x.w.w);
            (pending[x.u.id] = pending[x.u.id] || {})[keyOf(x.w.w)] = path + "?v=" + Date.now().toString(36);
            made++; streak = 0;
            if (made % AI_IMG_SAVE_EVERY === 0 && !(await flush())) break;
          } catch (e) { const m = aiErr(e); bad++; streak++; note(x.w.w + ": " + m); if (aiFatal(m) || streak >= 4) { stop = true; if (!aiFatal(m)) note("Lỗi liên tiếp nên dừng lại, cô thử lại sau nhé."); } }
          if (!stop) await wait(AI_IMG_GAP);
        }
        await flush();
        return { todo: todo.length, made, bad };
      }

      start.onclick = async () => {
        const want = new Set(opts.filter(o => o.cb.checked && !o.cb.disabled).map(o => o.k));
        if (!want.size) { toast("Tick ít nhất một mục cần Gemini làm nhé"); return; }
        running = true; stop = false; fail.length = 0; log.textContent = "";
        start.disabled = true; closeBtn.disabled = true; stopBtn.style.display = ""; opts.forEach(o => o.cb.disabled = true); style.disabled = true;
        let t = { todo: 0, filled: 0 }, im = { todo: 0, made: 0, bad: 0 };
        try {
          if (want.has("vi") || want.has("def") || want.has("ipa")) t = await textStage(want);
          if (want.has("img") && !stop) im = await imageStage();
        } catch (e) { note(aiErr(e)); }
        running = false; stopBtn.style.display = "none"; closeBtn.disabled = false; setBar(1, 1);
        prog.textContent = (stop ? "⏹ Đã dừng. " : "🎉 Xong! ") + (want.has("img") ? "Vẽ được " + im.made + "/" + im.todo + " hình. " : "") + (t.todo ? "Điền được " + t.filled + " ô nghĩa/định nghĩa. " : "") + (fail.length ? "Có " + fail.length + " lỗi (xem bên dưới)." : "Cô xem lại và sửa những chỗ chưa ưng nhé.");
        start.textContent = "✨ Chạy tiếp cho từ còn thiếu"; start.disabled = false;
        try { unit ? await unitPage(book.id, unit.id) : await bookPage(book.id); } catch (e) { }
      };
      stopBtn.onclick = () => { stop = true; stopBtn.disabled = true; prog.textContent = "⏳ Đang dừng sau từ hiện tại…"; };
      closeBtn.onclick = () => { if (!running) close(); };
      const total = words().length;
      return h("div", h("h3", { style: "margin-bottom:4px" }, "✨ Gemini tự build — " + (unit ? unit.name : book.name)),
        h("p.small.muted", { style: "margin:0 0 8px" }, "Gemini chỉ điền chỗ đang TRỐNG (không ghi đè những gì cô đã nhập). Nghĩa Việt và định nghĩa Anh là tuỳ chọn; từ chỉ cần có hình là chơi game được. Cô nên xem lại sau khi chạy xong — AI có thể sai, nhất là hình."),
        total ? h("div", opts.map(o => o.row)) : h("div.empty", "Chưa có từ nào."), total ? h("div", { style: "margin-top:8px" }, style) : null,
        h("div.small.muted", { style: "margin-top:6px" }, "Mỗi hình mất khoảng 5–20 giây; tạo hình có thể cần bật thanh toán trong Google AI Studio. Có thể bấm Dừng bất cứ lúc nào, phần đã làm vẫn được lưu."),
        prog, barBox, log,
        h("div.row", { style: "justify-content:flex-end;margin-top:12px" }, closeBtn, stopBtn, total ? start : null));
    }, { wide: true });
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
        if (done) { close(); if (book) bookPage(book.id); else L.go("/games/vocab/" + newId); }
      };
      return h("div", h("h3", { style: "margin-bottom:10px" }, book ? "Sửa sách / giáo trình" : "Thêm sách / giáo trình"),
        h("label.field", h("span", "Tên"), name), h("div", { style: "margin:10px 0 4px" }, h("span.small.muted", "Biểu tượng")), eRow,
        h("div.row", { style: "justify-content:space-between;margin-top:14px" },
          book ? h("button.btn.sm.ghost", { type: "button", style: "color:var(--bad)", onclick: async () => {
            if (!await confirmBox("Xoá sách “" + book.name + "” cùng " + book.units.length + " unit và " + nWords(book) + " từ trong đó? Không hoàn tác được.", "Xoá")) return;
            const bk = book; const done = await save(null, d => { d.books = d.books.filter(x => x.id !== bk.id); }, "Xoá sách: " + bk.name);
            if (done) { bk.units.forEach(u => forgetUnit(buKey(bk, u))); close(); nav("/games/vocab", homePage); }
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
        if (done) { close(); if (unit) { const here = location.hash.split("?")[0].split("/").filter(Boolean); here.length > 4 ? unitPage(book.id, unit.id) : bookPage(book.id); } else L.go("/games/vocab/" + book.id + "/" + newId); }
      };
      return h("div", h("h3", { style: "margin-bottom:10px" }, unit ? "Đổi tên unit" : "Thêm unit vào " + book.name),
        h("label.field", h("span", "Tên unit"), name),
        h("div.row", { style: "justify-content:space-between;margin-top:14px" },
          unit ? h("button.btn.sm.ghost", { type: "button", style: "color:var(--bad)", onclick: async () => {
            if (!await confirmBox("Xoá “" + unit.name + "” cùng " + unit.words.length + " từ trong đó?", "Xoá")) return;
            const un = unit; const done = await save(null, d => { const b = d.books.find(x => x.id === book.id); if (b) b.units = b.units.filter(x => x.id !== un.id); }, "Xoá unit: " + un.name);
            if (done) { forgetUnit(buKey(book, un)); close(); nav("/games/vocab/" + book.id, () => bookPage(book.id)); }
          } }, "🗑️ Xoá unit") : h("span"),
          h("div.row", h("button.btn.ghost", { type: "button", onclick: close }, "Huỷ"), ok)));
    });
  }
  const HELP = "Mỗi dòng một từ. Chỉ cần từ tiếng Anh; nghĩa Việt và định nghĩa Anh có hay không đều được (để trống thì nhờ ✨ Gemini điền sau).\nVí dụ:\napple - quả táo\nbanana - quả chuối - a long yellow fruit\ncarrot\nHoặc dán từ Excel / Google Sheets theo cột:  từ | nghĩa Việt | định nghĩa Anh | phiên âm | hình.\nHình thêm sau bằng “🖼️ Thêm hình” (tên file = từ) hoặc để ✨ Gemini vẽ. Từ có hình mới chơi game được.";
  function previewText(p, existing) {
    const dup = existing ? p.words.filter(w => existing.has(keyOf(w.w))).length : 0;
    return (p.words.length ? "✅ Đọc được " + p.words.length + " từ" + (dup ? " (" + dup + " từ đã có sẽ được bỏ qua)" : "") : "Chưa có dòng hợp lệ") +
      (p.bad.length ? " · ⚠️ " + p.bad.length + " dòng bỏ qua vì không phải từ tiếng Anh (ví dụ: " + p.bad.slice(0, 2).join(" / ").slice(0, 80) + ")" : "");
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
        h("p.small.muted", { style: "margin:0 0 8px" }, "Mỗi dòng: từ | nghĩa Việt | định nghĩa Anh | phiên âm | đường dẫn hình (chỉ cột “từ” là bắt buộc, các cột còn lại có hoặc không). Sửa chữ, xoá dòng hay thêm dòng đều được, rồi bấm Lưu."), ta, info,
        h("div.row", { style: "justify-content:flex-end;margin-top:10px" }, h("button.btn.ghost", { type: "button", onclick: close }, "Huỷ"), ok));
    }, { wide: true });
  }
  function bulkModal(book) {
    modal(close => {
      const EX = "# Unit 1\nhobby - sở thích\ncollect - sưu tầm - to keep things you like\n\n# Unit 2\nvillage\nharvest";
      const ta = h("textarea", { rows: 14, placeholder: EX, spellcheck: "false" }), info = h("div.small", { style: "margin:6px 0;font-weight:800" });
      ta.addEventListener("input", () => {
        const p = parseMulti(ta.value), nW = p.units.reduce((a, u) => a + u.words.length, 0), nBad = p.units.reduce((a, u) => a + u.bad.length, 0) + p.orphan.length;
        info.textContent = p.units.length ? "✅ " + p.units.length + " unit · " + nW + " từ" + (nBad ? " · ⚠️ " + nBad + " dòng bỏ qua (không phải từ tiếng Anh hoặc nằm trước dòng # tên unit)" : "") : "Chưa thấy dòng “# tên unit”.";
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
        h("p.small.muted", { style: "margin:0 0 8px;white-space:pre-line" }, "Dòng bắt đầu bằng # là tên unit mới, các dòng dưới là từ của unit đó (từ - nghĩa Việt - định nghĩa Anh; chỉ cần từ cũng được). Unit đã có sẵn cùng tên thì chỉ thêm từ chưa có."), ta, info,
        h("div.row", { style: "justify-content:flex-end;margin-top:10px" }, h("button.btn.ghost", { type: "button", onclick: close }, "Huỷ"), ok));
    }, { wide: true });
  }

  /* ============================================================
     Cửa ngõ cho nơi khác
     ============================================================ */
  /** danh mục cho Trung tâm trò chơi: [{id,name,units:[{id,name,n(từ dùng được),total}]}] */
  const catalog = () => (LIB ? LIB.books : []).map(b => ({ id: b.id, name: b.name, units: sortedUnits(b).map(u => ({ id: u.id, name: u.name, n: u.words.filter(usable).length, total: u.words.length })) }));
  /** bộ từ cho game: src = "picked" (các từ đã tick) hoặc "<sách>/<unit>" (cả unit). Chỉ từ dùng được (có hình nếu đang bật “Chỉ dùng từ có hình”) */
  function itemsFor(src) {
    if (!LIB) return { title: "", items: [], total: 0, skipped: 0, strict: isStrict() };
    let words = [], title = "", qs = [];
    if (src === "picked") {
      const seen = new Set(); title = "GAME VOCAB · từ đã tick";
      pickSummary().by.forEach(x => { qs = qs.concat(x.u.qs || []); x.ws.forEach(w => { const k = keyOf(w.w); if (!seen.has(k)) { seen.add(k); words.push(w); } }); });
    } else {
      const [bid, uid] = splitKey(src), b = findBook(bid), u = findUnit(b, uid);
      if (u) { title = b.name + " · " + u.name; words = u.words; qs = u.qs || []; }
    }
    const seenQ = new Set(), mcq = qs.filter(m => { const k = m.q.toLowerCase(); if (seenQ.has(k)) return false; seenQ.add(k); return true; }).map(m => ({ q: m.q, o: m.o.slice(), why: m.why || "" }));
    const ok = words.filter(usable);
    return { title, items: ok.map(itemOf), mcq, total: words.length, skipped: words.length - ok.length, strict: isStrict() };
  }

  L.vocab = {
    load, catalog, itemsFor,
    pickedCount: () => (LIB ? pickSummary().playable : 0), isStrict, setStrict,
    playRoute,
    route: async p => {
      if (!p[0]) return homePage();
      if (!p[1]) return bookPage(decodeURIComponent(p[0]));
      return unitPage(decodeURIComponent(p[0]), decodeURIComponent(p[1]));
    },
    _t: { draw, reconcile, bagStatus, parseWords, parseMulti, fmtLib, cleanLib, keyOf }   /* để kiểm thử */
  };
})(window.LSE);
