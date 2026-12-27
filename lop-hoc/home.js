/* Lớp học · thư viện bài (Starters, Movers, Flyers) + nơi lưu bài.
   Bản xem trước: bài nằm sẵn trong thư mục, bài sửa lưu trong trình duyệt.
   Trên website (window.__LOP_WEB): nội dung bài nằm trong Drive của cô (thư mục LittleSprout_LopHoc), lấy qua Apps Script bằng mật khẩu cô;
   kho mã trên GitHub không chứa tranh sách, lời bài nghe hay audio. */
(function () {
  const WEB = !!window.__LOP_WEB;
  const SH = window.__SHELL = { lesson: null, web: WEB };
  const LEVELS = [["Starters", "Pre A1"], ["Movers", "A1"], ["Flyers", "A2"]];
  const LOCAL = [
    { id: "f2t3", title: "Flyers 2 · Test 3", level: "Flyers", book: "Flyers 2", sub: "Adventure camp · Listening, Reading & Writing, Speaking", coverUrl: "video/fox-owl.jpg", ready: true }
  ];
  const COMING = [
    { id: "f2t1", title: "Flyers 2 · Test 1", level: "Flyers", book: "Flyers 2", sub: "Bản 4 của cô · đang chuyển vào app" },
    { id: "f2t2", title: "Flyers 2 · Test 2", level: "Flyers", book: "Flyers 2", sub: "Bài giảng 4 kỹ năng · đang chuyển vào app" }
  ];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ic = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;

  /* ---------- đăng nhập + gọi Apps Script (dùng chung đăng nhập với website) ---------- */
  const CFG = window.LSE_CONFIG || {};
  let auth = {}; try { auth = JSON.parse(localStorage.getItem("lse_auth_v1") || "{}"); } catch (e) { }
  const BUSY = /lock timeout|another process|holding the lock|chờ kh(óa|oá)|giữ kh(óa|oá)/i;
  async function api(action, payload, tries) {
    if (!CFG.apiUrl) throw new Error("Website chưa có địa chỉ Apps Script.");
    for (let n = 0; ; n++) {
      let d;
      try {
        const r = await fetch(CFG.apiUrl, { method: "POST", body: JSON.stringify(Object.assign({ action, name: auth.name, pw: auth.pw }, payload || {})), redirect: "follow" });
        d = await r.json();
      } catch (e) { if (n < (tries == null ? 2 : tries)) { await new Promise(r => setTimeout(r, 1200 * (n + 1))); continue; } throw new Error("Không kết nối được máy chủ. Cô kiểm tra mạng rồi thử lại."); }
      if (d.ok) return d;
      if (BUSY.test(d.error || "") && n < 3) { await new Promise(r => setTimeout(r, 2500 * (n + 1))); continue; }
      if (/^lesson/.test(action) && /không hợp lệ|unknown/i.test(d.error || "") && /hành động|thao tác|action/i.test(d.error || "")) throw new Error("Apps Script chưa có phần Lớp học. Cô dán file Code.gs mới rồi triển khai lại (Deploy → Manage deployments → New version).");
      throw new Error(d.error || "Có lỗi xảy ra");
    }
  }
  SH.api = api;
  const isTeacher = () => !!(WEB && CFG.apiUrl && auth.role === "teacher" && auth.pw);

  /* ---------- lưu bài đã sửa: trình duyệt (IndexedDB) + Drive của cô ---------- */
  const open_ = (name, store) => new Promise((ok, no) => { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => r.result.createObjectStore(store); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const kv = (name, store) => ({
    async get(k) { try { const d = await open_(name, store); return await new Promise(ok => { const q = d.transaction(store).objectStore(store).get(k); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }); } catch (e) { return null; } },
    async put(k, v) { const d = await open_(name, store); return new Promise((ok, no) => { const t = d.transaction(store, "readwrite"); t.objectStore(store).put(v, k); t.oncomplete = () => ok(); t.onerror = () => no(t.error); }); },
    async del(k) { try { const d = await open_(name, store); return new Promise(ok => { const t = d.transaction(store, "readwrite"); t.objectStore(store).delete(k); t.oncomplete = () => ok(); t.onerror = () => ok(); }); } catch (e) { } }
  });
  const Local = kv("lop-hoc", "lesson"), Files = kv("lop-files", "f");
  const Remote = isTeacher() ? {
    get: async id => (await api("lessonGet", { id })).lesson || null,
    put: (id, v) => api("lessonSave", { id, lesson: v })
  } : null;
  SH.Local = Local; SH.Remote = Remote;
  SH.where = Remote ? "Drive của cô" : "máy này";
  SH.load = async id => {
    const a = await Local.get(id); let b = null;
    if (Remote) try { b = await Remote.get(id); } catch (e) { SH.remoteErr = e.message; }
    if (b && (!a || (b.at || 0) > (a.at || 0))) { try { await Local.put(id, b); } catch (e) { } return b; }
    return a;
  };
  let rt = null;
  SH.save = async (id, v, onState) => {
    v.at = Date.now(); await Local.put(id, v); onState && onState("local");
    if (!Remote) return;
    clearTimeout(rt); rt = setTimeout(async () => { onState && onState("syncing"); try { await Remote.put(id, v); onState && onState("remote"); } catch (e) { onState && onState("err", e.message); } }, 2500);
  };

  /* ---------- tải nội dung bài từ Drive (có lưu đệm trong trình duyệt, lần sau mở nhanh) ---------- */
  const SKIP = /^(meta\.json|edit\.json)$/;
  const MIME = { mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav", mp4: "video/mp4", webm: "video/webm", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", pdf: "application/pdf" };
  const ext = n => (n.split(".").pop() || "").toLowerCase();
  function fileList(L) {   // bài nhân bản dùng file của bài gốc; file riêng của bài (vd. video cô đổi) đè lên
    const out = {}, base = L.base && SH.list && SH.list.find(x => x.id === L.base);
    if (base) for (const n in base.files) out[n] = { src: base.id, s: base.files[n].s, t: base.files[n].t };
    for (const n in L.files || {}) out[n] = { src: L.id, s: L.files[n].s, t: L.files[n].t };
    for (const n in out) if (SKIP.test(n)) delete out[n];
    return out;
  }
  SH.fetchLesson = async (paint, take) => {
    const L = SH.lesson, list = fileList(L), names = Object.keys(list);
    if (!names.some(n => /\.js$/.test(n))) throw new Error("Bài này trong Drive chưa có nội dung (content.js, slides.js).");
    const total = names.reduce((a, n) => a + (list[n].s || 1), 0) || 1; let got = 0; const step = n => { got += list[n].s || 1; paint(got / total); };
    window.__FILE = window.__FILE || {}; SH.texts = {};
    let k = 0;
    await Promise.all([0, 1, 2].map(async () => {
      while (k < names.length) {
        const n = names[k++], f = list[n], key = f.src + "/" + n;
        let c = await Files.get(key);
        if (!c || c.t !== f.t) {
          const d = await api("lessonFile", { id: f.src, file: n });
          const v = d.text != null ? d.text : new Blob([Uint8Array.from(atob(d.data), x => x.charCodeAt(0))], { type: d.mimeType || MIME[ext(n)] || "application/octet-stream" });
          c = { t: f.t, v }; try { await Files.put(key, c); } catch (e) { }
        }
        const e = ext(n);
        if (e === "js") SH.texts[n] = c.v;
        else if (e === "json") take(JSON.parse(c.v));
        else { const u = URL.createObjectURL(c.v instanceof Blob ? c.v : new Blob([c.v])); __FILE[n] = u; if (/^trk_.+\.mp3$/.test(n)) __WA[n.replace(/\.mp3$/, "")] = u; }
        step(n);
      }
    }));
  };
  SH.putFile = async (name, mime, file) => {   // cô đổi video của một hoạt động: lưu thẳng vào thư mục bài trong Drive
    if (!Remote) throw new Error("Đổi video chỉ làm được trên website, khi đã đăng nhập bằng mật khẩu cô.");
    if (file.size > 20 * 1024 * 1024) throw new Error("File nặng hơn 20 MB. Cô nén nhỏ lại rồi chọn lại nhé.");
    const b64 = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = () => no(r.error); r.readAsDataURL(file); });
    const d = await api("lessonFilePut", { id: SH.lesson.id, file: name, mimeType: mime, data: b64 }, 0);
    try { await Files.put(SH.lesson.id + "/" + name, { t: d.t, v: file }); } catch (e) { }
    (SH.lesson.files = SH.lesson.files || {})[name] = { s: file.size, t: d.t };
    try { sessionStorage.removeItem("lop:list"); } catch (e) { }
    window.__FILE = window.__FILE || {}; __FILE[name] = URL.createObjectURL(file);
    return __FILE[name];
  };

  /* ---------- thư viện ---------- */
  const fmt = t => new Date(t).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });
  function card(L) {
    const cv = L.coverUrl ? `<img src="${esc(L.coverUrl)}" alt="">` : `<span class="ph">${ic("book-open")}</span>`;
    return `<article class="card${L.ready ? "" : " soon"}${L.hidden ? " hid" : ""}" data-id="${esc(L.id)}">
      <div class="cv">${cv}${L.book ? `<em class="bk">${esc(L.book)}</em>` : ""}</div>
      <div class="ap-tx"><h2>${esc(L.title)}</h2><p>${esc(L.sub || "")}</p><p class="ed" data-ed="${esc(L.id)}">${L.editedAt ? "Đã sửa lần cuối: " + fmt(L.editedAt) : ""}</p></div>
      <div class="ap-bt">${L.ready ? (L.hidden ? `<button type="button" class="ap-alt" data-unhide="${esc(L.id)}">${ic("eye")} Hiện lại</button>` : `<button type="button" class="go" data-open="${esc(L.id)}" data-mode="teach">${ic("play")} Dạy</button><button type="button" class="ap-alt" data-open="${esc(L.id)}" data-mode="edit">${ic("pencil")} Sửa bài</button>${WEB ? `<button type="button" class="ap-more" data-info="${esc(L.id)}" title="Đổi tên, cấp độ, ẩn bài" aria-label="Thông tin bài">${ic("sliders-horizontal")}</button>` : ""}`) : `<span class="ap-tag">Sắp có</span>`}</div></article>`;
  }
  function render(el, list) {
    const vis = list.filter(L => !L.hidden), hid = list.filter(L => L.hidden);
    const lv = LEVELS.map(l => l[0]), other = [...new Set(vis.map(L => L.level || "Khác").filter(x => !lv.includes(x)))];
    const groups = [...LEVELS, ...other.map(o => [o, ""])];
    const sort = (a, b) => (a.book || "").localeCompare(b.book || "", "vi", { numeric: true }) || (a.title || "").localeCompare(b.title || "", "vi", { numeric: true });
    el.querySelector(".levels").innerHTML = groups.map(([name, cefr]) => {
      const items = vis.filter(L => (L.level || "Khác") === name).sort(sort);
      return `<section class="lv" data-lv="${esc(name)}"><div class="lvh"><h2>${esc(name)}</h2>${cefr ? `<span>${cefr}</span>` : ""}<i>${items.filter(x => x.ready).length} bài</i></div>
        <div class="lib">${items.map(card).join("")}${WEB ? `<button type="button" class="card add" data-add="${esc(name)}">${ic("plus")}<b>Thêm bài ${esc(name)}</b><small>Nhân bản một bài có sẵn làm khung rồi sửa</small></button>` : (items.length ? "" : `<p class="none">Chưa có bài ${esc(name)}. Bài mới sẽ hiện ở đây.</p>`)}</div></section>`;
    }).join("") + (hid.length ? `<details class="lv hidlv"><summary>Bài đã ẩn (${hid.length})</summary><div class="lib">${hid.map(card).join("")}</div></details>` : "");
  }
  function frame(inner) {
    const el = document.createElement("div"); el.id = "home";
    el.innerHTML = `<header><div class="brand"><b>Lớp học</b><span>Little Sprout English · Khu của cô</span></div>${inner || ""}</header>`;
    document.body.appendChild(el); return el;
  }
  function loginView(msg) {
    const el = frame();
    el.insertAdjacentHTML("beforeend", `<form class="login"><h1>Cô đăng nhập để mở Lớp học</h1><p>Bài giảng và tranh sách nằm trong Drive của cô, nên chỉ mở bằng mật khẩu của cô.</p>
      <label class="fld"><span>Mật khẩu của cô</span><input type="password" name="pw" autocomplete="current-password" required></label>
      <p class="err" role="alert">${esc(msg || "")}</p><button type="submit" class="go">${ic("play")} Vào Lớp học</button></form>`);
    const f = el.querySelector("form");
    f.onsubmit = async e => {
      e.preventDefault(); const pw = f.pw.value.trim(); if (!pw) return; const b = f.querySelector("button"); b.disabled = true; f.querySelector(".err").textContent = "Đang kiểm tra…";
      try { auth = { name: auth.name || CFG.teacherName || "", pw, role: "" }; const d = await api("login", {}); if (d.role !== "teacher") throw new Error("Đây không phải mật khẩu của cô."); auth = { name: d.name || auth.name, pw, role: "teacher" }; localStorage.setItem("lse_auth_v1", JSON.stringify(auth)); location.reload(); }
      catch (x) { b.disabled = false; f.querySelector(".err").textContent = x.message; }
    };
  }
  const shape = r => Object.assign({}, r.meta || {}, { id: r.id, files: r.files || {}, base: (r.meta || {}).base || "", coverUrl: r.cover || "", editedAt: r.editedAt || 0, ready: true, hidden: !!(r.meta || {}).hidden });
  async function loadList(fresh) {
    if (!fresh) try { const c = JSON.parse(sessionStorage.getItem("lop:list") || "null"); if (c && Date.now() - c.at < 10 * 60e3) return c.list; } catch (e) { }
    const d = await api("lessonList", {}); const list = (d.list || []).map(shape);
    list.forEach(L => { if (!L.coverUrl && L.base) { const b = list.find(x => x.id === L.base); if (b) L.coverUrl = b.coverUrl; } });
    try { sessionStorage.setItem("lop:list", JSON.stringify({ at: Date.now(), list })); } catch (e) { }
    return list;
  }
  const sig = l => JSON.stringify(l.filter(x => x.ready).map(x => [x.id, x.title, x.level, x.book, x.sub, x.hidden, x.editedAt]));
  async function home() {
    if (WEB && !isTeacher()) return loginView();
    const el = frame(`<p class="where">${ic("sticky-note")} Bài đã sửa được lưu ở <b>${SH.where}</b></p>`);
    el.insertAdjacentHTML("beforeend", `<h1>Chọn bài để dạy</h1><div class="levels"><p class="none">Đang lấy danh sách bài trong Drive của cô…</p></div>`);
    let list, cached = false;
    if (WEB) {
      try { cached = !!sessionStorage.getItem("lop:list"); list = await loadList(); }
      catch (e) { if (/sai mật khẩu|chưa đúng|hết hạn|chỉ dành cho cô/i.test(e.message)) { localStorage.removeItem("lse_auth_v1"); el.remove(); return loginView("Mật khẩu đã đổi, cô đăng nhập lại nhé."); } el.querySelector(".levels").innerHTML = `<p class="none err">${esc(e.message)}</p><button type="button" class="go" onclick="location.reload()">Thử lại</button>`; return; }
    } else list = LOCAL.slice();
    SH.list = list;
    for (const c of COMING) if (!list.some(L => L.id === c.id)) list.push(Object.assign({ ready: false }, c));
    render(el, list);
    list.filter(L => L.ready).forEach(async L => { const v = await Local.get(L.id); if (v && v.at && (!L.editedAt || v.at > L.editedAt)) { const p = el.querySelector(`[data-ed="${L.id}"]`); if (p) p.textContent = "Đã sửa lần cuối: " + fmt(v.at); } });
    el.addEventListener("click", e => {
      const b = e.target.closest("[data-open],[data-add],[data-info],[data-unhide]"); if (!b) return;
      if (b.dataset.open) open(b.dataset.open, b.dataset.mode);
      else if (b.dataset.add) form(el, null, b.dataset.add);
      else if (b.dataset.info) form(el, list.find(L => L.id === b.dataset.info));
      else if (b.dataset.unhide) saveInfo(el, b.dataset.unhide, { hidden: false });
    });
    if (WEB && cached) loadList(true).then(fresh => { if (sig(fresh) !== sig(list) && document.getElementById("home") === el) { el.remove(); home(); } }, () => { });
  }
  async function saveInfo(el, id, meta) {
    try { await api("lessonMeta", { id, meta }); sessionStorage.removeItem("lop:list"); el.remove(); home(); } catch (e) { alert(e.message); }
  }
  function form(el, L, level) {   // L = sửa thông tin bài; không có L = thêm bài mới
    const ready = SH.list.filter(x => x.ready && !x.hidden);
    const d = document.createElement("div"); d.className = "lopdlg";
    d.innerHTML = `<form><h2>${L ? "Thông tin bài" : "Thêm bài " + esc(level)}</h2>
      <label class="fld"><span>Tên bài</span><input name="title" required value="${esc(L ? L.title : "")}" placeholder="Ví dụ: Movers 1 · Test 2"></label>
      <div class="two"><label class="fld"><span>Cấp độ</span><select name="level">${LEVELS.map(l => `<option${(L ? L.level : level) === l[0] ? " selected" : ""}>${l[0]}</option>`).join("")}</select></label>
      <label class="fld"><span>Sách</span><input name="book" value="${esc(L ? L.book || "" : "")}" placeholder="Ví dụ: Movers 1"></label></div>
      <label class="fld"><span>Dòng mô tả ngắn</span><input name="sub" value="${esc(L ? L.sub || "" : "")}" placeholder="Chủ đề, kỹ năng"></label>
      ${L ? `<label class="chk"><input type="checkbox" name="hidden"> Ẩn bài này khỏi thư viện (bài vẫn nằm trong Drive, hiện lại được)</label>`
        : `<label class="fld"><span>Dùng khung của bài</span><select name="base">${ready.map(x => `<option value="${esc(x.id)}">${esc(x.title)}</option>`).join("")}</select></label>
        <p class="hint">Bài mới có đủ hoạt động, tranh và audio của bài khung. Cô bấm Sửa bài để đổi chữ, đổi hình, ẩn hoặc thêm hoạt động; bài khung giữ nguyên. Bài làm từ đề sách mới (tranh đề, audio riêng) thì cô gửi sách và file nghe cho Claude, làm xong bài tự hiện trong thư viện.</p>`}
      <p class="err" role="alert"></p>
      <div class="row"><button type="button" class="ap-alt" data-x>Huỷ</button><button type="submit" class="go">${L ? "Lưu" : "Tạo bài"}</button></div></form>`;
    document.body.appendChild(d);
    const f = d.querySelector("form"); f.elements.title.focus();
    d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-x]")) d.remove(); });
    f.onsubmit = async e => {
      e.preventDefault(); const b = f.querySelector("[type=submit]"); b.disabled = true; f.querySelector(".err").textContent = "Đang lưu vào Drive…";
      const F = f.elements, meta = { title: F.title.value.trim(), level: F.level.value, book: F.book.value.trim(), sub: F.sub.value.trim() };
      try {
        if (L) { meta.hidden = F.hidden.checked; await api("lessonMeta", { id: L.id, meta }); }
        else { if (!ready.length) throw new Error("Chưa có bài nào để làm khung."); const src = ready.find(x => x.id === F.base.value); meta.base = src.base || src.id; await api("lessonNew", { meta, from: src.id }); }
        sessionStorage.removeItem("lop:list"); d.remove(); el.remove(); home();
      } catch (x) { b.disabled = false; f.querySelector(".err").textContent = x.message; }
    };
  }
  function open(id, mode) {
    SH.lesson = (SH.list || LOCAL).find(L => L.id === id && L.ready); if (!SH.lesson) { home(); return; }
    SH.mode = mode || "teach";
    const h = document.getElementById("home"); if (h) h.remove();
    const t = document.querySelector("#load h1"); if (t) t.textContent = SH.lesson.title;
    document.title = SH.lesson.title + " · Lớp học";
    window.__START();
  }
  SH.open = open;
  document.addEventListener("DOMContentLoaded", async () => {
    let back = null; try { back = JSON.parse(sessionStorage.getItem("lop:back") || "null"); sessionStorage.removeItem("lop:back"); } catch (e) { }
    if (back && back.id) {
      SH.back = back;
      if (WEB) { if (!isTeacher()) return loginView(); try { SH.list = await loadList(); } catch (e) { return home(); } }
      open(back.id, back.mode);
    } else home();
  });
})();
