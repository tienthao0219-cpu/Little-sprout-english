/* Khu của cô › 🌸 Điểm danh & thu chi (chỉ cô thấy)
   - Mỗi học viên một thẻ riêng: 1 khoá = 8 buổi. "Đã học" ghi ngày, "Dời lịch" ghi lý do (không tính buổi).
   - Học phí đi theo 8 buổi, không theo lịch tháng: đủ 8/8 là tự sang khoá mới; mỗi khoá có ô "Đã đóng" để tick nhanh (học phí tính theo khoá).
   - Nút 📥 trên mỗi thẻ: tải phiếu nhỏ (ảnh PNG) gửi phụ huynh, có ngày đã học, ngày dời và học phí khoá mới (không ghi ngày đã đóng).
   - Giờ trống trong tuần (từ lịch học cố định của từng em) + ô ghi chú cho giờ trống.
   - Thu chi theo tháng: học phí đã thu + khoản thu khác, trừ các khoản chi cô tự thêm/sửa/xoá.
   - Lưu trữ: Google Sheet của cô qua Apps Script (trang tính ddLearners, ddMeta), chỉ mật khẩu cô đọc/ghi được.
     Mỗi học viên là 1 dòng riêng nên sửa em này không đụng em khác.
   - Chế độ DEMO (chưa có apiUrl): lưu trong trình duyệt này để thử giao diện. */
(function (L) {
  "use strict";
  const { h, toast, modal, confirmBox, uid, copyText } = L;
  const isDemo = () => !L.api || !L.api.isDemo || L.api.isDemo();

  /* ============================================================
     1. Hằng số, ngày giờ, tiền
     ============================================================ */
  const AV_BASE = () => L.DD_ASSET_BASE || "assets/diem-danh/avatars/";
  const AVATARS = [];
  [1, 2, 3, 4].forEach(s => { for (let i = 1; i <= 16; i++) AVATARS.push("s" + s + "-" + String(i).padStart(2, "0")); });
  const avSrc = id => AV_BASE() + (AVATARS.includes(id) ? id : AVATARS[0]) + ".webp";
  const avImg = (id, cls) => h("img.dd-av" + (cls ? "." + cls : ""), { src: avSrc(id), alt: "", loading: "lazy" });

  const COURSE = 8;
  const DAYS = [1, 2, 3, 4, 5, 6, 0];                       // T2 → CN
  const DAY_SHORT = { 1: "T2", 2: "T3", 3: "T4", 4: "T5", 5: "T6", 6: "T7", 0: "CN" };
  const DAY_LONG = { 1: "Thứ Hai", 2: "Thứ Ba", 3: "Thứ Tư", 4: "Thứ Năm", 5: "Thứ Sáu", 6: "Thứ Bảy", 0: "Chủ nhật" };

  const pad = n => String(n).padStart(2, "0");
  const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const today = () => ymd(new Date());
  const thisMonth = () => today().slice(0, 7);
  const dm = s => s ? s.slice(8, 10) + "/" + s.slice(5, 7) : "";
  const dmy = s => s ? dm(s) + "/" + s.slice(0, 4) : "";
  const monthLabel = ym => "Tháng " + (+ym.slice(5, 7)) + "/" + ym.slice(0, 4);
  const monthShort = ym => "T" + (+ym.slice(5, 7));
  const addMonth = (ym, k) => { let y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1 + k; y += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return y + "-" + pad(m + 1); };
  const toMin = t => { const m = String(t || "").match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
  const fromMin = n => pad(Math.floor(n / 60)) + ":" + pad(n % 60);
  const dowOf = s => new Date(s + "T12:00:00").getDay();

  const money = n => (Math.round(+n || 0)).toLocaleString("vi-VN") + "đ";
  const moneyShort = n => { n = +n || 0; const a = Math.abs(n); return (n < 0 ? "-" : "") + (a >= 1e6 ? (Math.round(a / 1e5) / 10).toString().replace(".", ",") + "tr" : a >= 1e3 ? Math.round(a / 1e3) + "k" : String(a)); };
  /** "600k", "1tr2", "1.5tr", "2 triệu", "1.500.000" → số */
  function parseMoney(s) {
    s = String(s == null ? "" : s).toLowerCase().replace(/\s+/g, "").replace(/triệu|trieu/g, "tr").replace(/nghìn|nghin|ngàn|ngan/g, "k").replace(/đ|d|vnd/g, "");
    if (!s) return 0;
    let m = s.match(/^(\d+(?:[.,]\d+)?)tr(\d*)$/);
    if (m) return Math.round(parseFloat(m[1].replace(",", ".")) * 1e6 + (m[2] ? parseFloat("0." + m[2]) * 1e6 : 0));
    m = s.match(/^(\d+(?:[.,]\d+)?)k$/);
    if (m) return Math.round(parseFloat(m[1].replace(",", ".")) * 1e3);
    m = s.match(/^(\d+(?:[.,]\d+)?)m$/);
    if (m) return Math.round(parseFloat(m[1].replace(",", ".")) * 1e6);
    const digits = s.replace(/[.,]/g, "");
    return /^\d+$/.test(digits) ? +digits : NaN;
  }
  /** ô nhập tiền: gõ "600k", "1tr2"... bên dưới hiện số tiền đã hiểu */
  function moneyInput(val, onchange, ph) {
    const hint = h("div.dd-help");
    const inp = h("input", { type: "text", inputmode: "decimal", placeholder: ph || "vd: 1tr5, 600k, 1500000", value: val ? String(val) : "" });
    const upd = () => { const v = parseMoney(inp.value); hint.textContent = inp.value.trim() ? (isNaN(v) ? "Chưa hiểu số này" : "= " + money(v)) : "Gõ nhanh được: 600k, 1tr2, 1.5tr"; onchange(isNaN(v) ? null : v); };
    inp.addEventListener("input", upd); upd();
    return h("div", inp, hint);
  }
  const field = (label, ...kids) => h("label", h("span", label), ...kids);
  const seg = (opts, val, onpick) => {
    const box = h("div.dd-seg");
    const draw = () => { box.innerHTML = ""; opts.forEach(([v, t]) => box.append(h("button" + (v === val ? ".on" : ""), { type: "button", onclick: () => { val = v; onpick(v); draw(); } }, t))); };
    draw(); return box;
  };
  const ddModal = (build, opts) => modal(close => h("div.dd-m", build(close)), opts);

  /* ============================================================
     2. Dữ liệu mặc định
     ============================================================ */
  function defaultCfg() {
    return {
      v: 1,
      groups: ["Lớp 5", "Lớp 7", "Lớp 8", "Flyers", "Người lớn"],
      reasons: ["Cô bận", "Học viên bận", "Học viên ốm", "Nghỉ lễ", "Mất mạng / mất điện"],
      dayStart: "08:00", endWeek: "21:00", endSun: "20:00",
      slotNotes: {},
      reminder: "Cô chào {ten} ạ 🌷 {ten} đã học đủ 8 buổi (từ {tungay} đến {denngay}). Học phí khoá tiếp theo là {hocphi}. Cô cảm ơn nhiều ạ!",
      incomes: [], expenses: [],
      slip: { why: true, fee: true, sign: "" }
    };
  }
  function fixCfg(c) {
    const d = defaultCfg(); c = Object.assign({}, d, c || {});
    ["groups", "reasons", "incomes", "expenses"].forEach(k => { if (!Array.isArray(c[k])) c[k] = d[k]; });
    if (!c.slotNotes || typeof c.slotNotes !== "object") c.slotNotes = {};
    if (!c.slip || typeof c.slip !== "object") c.slip = Object.assign({}, d.slip);
    if (c.slip.fee === undefined) c.slip.fee = true;
    return c;
  }
  function fixLearner(l) {
    l = Object.assign({ name: "", avatar: AVATARS[0], group: "", book: "", mode: "online", fee: 0, len: 60, sched: [], note: "", off: false, courses: [] }, l || {});
    if (!Array.isArray(l.sched)) l.sched = [];
    if (!Array.isArray(l.courses) || !l.courses.length) l.courses = [{ n: 1, start: today(), s: [], mv: [], paid: null }];
    l.courses.forEach(c => { if (!Array.isArray(c.s)) c.s = []; if (!Array.isArray(c.mv)) c.mv = []; });
    /* bản cũ ghi tiền đóng lúc hết 8 buổi vào khoá vừa học xong; giờ tiền tính cho khoá mới mà tiền đó trả */
    for (let i = 0; i < l.courses.length; i++) {
      const c = l.courses[i], ds = c.s.map(x => x.d).filter(Boolean).sort(), end = ds[ds.length - 1];
      if (c.s.length < COURSE || !c.paid || !end || String(c.paid.d || "") < end) continue;
      let nx = l.courses[i + 1];
      if (nx && nx.paid) continue;
      if (!nx) { nx = { n: c.n + 1, start: "", s: [], mv: [], paid: null }; l.courses.push(nx); }
      nx.paid = c.paid; c.paid = null;
    }
    return l;
  }

  /* ============================================================
     3. Lưu trữ (Apps Script thật hoặc trình duyệt khi DEMO) + hàng đợi lưu
     ============================================================ */
  const DEMO_KEY = "lse_dd_demo_v1";
  const demoDb = () => { try { return JSON.parse(localStorage.getItem(DEMO_KEY) || "{}"); } catch (e) { return {}; } };
  const demoPut = db => { try { localStorage.setItem(DEMO_KEY, JSON.stringify(db)); } catch (e) { } };
  const store = {
    async load() {
      if (isDemo()) {
        const db = demoDb();
        if (!db.learners && L.DD_SEED) { const s = L.DD_SEED(); demoPut(s); return { learners: s.learners || [], cfg: s.cfg || null }; }
        return { learners: Object.values(db.learners || {}), cfg: db.cfg || null };
      }
      const r = await L.api.call("ddLoad");
      return { learners: (r.learners || []).map(x => Object.assign({}, x.data, { id: x.id })), cfg: r.cfg || null };
    },
    async saveLearner(l) {
      if (isDemo()) { const db = demoDb(); db.learners = db.learners || {}; if (Array.isArray(db.learners)) db.learners = Object.fromEntries(db.learners.map(x => [x.id, x])); db.learners[l.id] = l; demoPut(db); return; }
      await L.api.call("ddSave", { kind: "learner", id: l.id, data: l });
    },
    async delLearner(id) {
      if (isDemo()) { const db = demoDb(); if (Array.isArray(db.learners)) db.learners = Object.fromEntries(db.learners.map(x => [x.id, x])); if (db.learners) delete db.learners[id]; demoPut(db); return; }
      await L.api.call("ddDelete", { id });
    },
    async saveCfg(c) {
      if (isDemo()) { const db = demoDb(); db.cfg = c; demoPut(db); return; }
      await L.api.call("ddSave", { kind: "cfg", data: c });
    }
  };

  /* hàng đợi: lưu lần lượt từng mục, mục bị sửa nhiều lần liên tiếp chỉ gửi bản mới nhất */
  const Q = { jobs: new Map(), running: false, failed: false, pill: null };
  function setPill(state, text) {
    const p = Q.pill; if (!p) return;
    p.className = "dd-save " + state; p.textContent = text;
    p.onclick = state === "bad" ? () => { Q.failed = false; runQ(); } : null;
  }
  function persist(key, fn) { Q.jobs.set(key, fn); runQ(); }
  async function runQ() {
    if (Q.running) return;
    Q.running = true;
    while (Q.jobs.size) {
      const [key, fn] = Q.jobs.entries().next().value;
      Q.jobs.delete(key);
      setPill("ing", "Đang lưu…");
      try { await fn(); }
      catch (e) {
        console.error(e);
        if (!Q.jobs.has(key)) Q.jobs.set(key, fn);
        Q.running = false; Q.failed = true;
        setPill("bad", "Chưa lưu được · bấm để thử lại");
        toast("Chưa lưu được: " + e.message, 4200);
        return;
      }
    }
    Q.running = false;
    setPill("ok", isDemo() ? "Đã lưu trên máy này ✓" : "Đã lưu ✓");
  }
  const saveL = l => { l.updated = new Date().toISOString(); const copy = JSON.parse(JSON.stringify(l)); persist("L:" + l.id, () => store.saveLearner(copy)); };
  const saveC = () => { const copy = JSON.parse(JSON.stringify(S.cfg)); persist("C", () => store.saveCfg(copy)); };
  window.addEventListener("beforeunload", e => { if (Q.jobs.size || Q.running) { e.preventDefault(); e.returnValue = ""; } });

  /* ============================================================
     4. Trạng thái + tính toán khoá học
     ============================================================ */
  const S = { learners: [], cfg: defaultCfg(), loaded: false, tab: "list", mode: "all", group: "", q: "", day: null, month: thisMonth(), open: {} };
  const byId = id => S.learners.find(l => l.id === id);

  const lastC = l => l.courses[l.courses.length - 1];
  /** khoá đang chạy: khoá cuối, nhưng nếu khoá cuối đã đủ 8 buổi thì coi như đang ở khoá mới (0/8) */
  function active(l) {
    const c = lastC(l);
    if (c.s.length >= COURSE) return { n: c.n + 1, start: "", s: [], mv: [], paid: null, virtual: true };
    return c;
  }
  /** lấy khoá đang chạy để ghi (tạo khoá mới thật nếu cần) */
  function activeReal(l) {
    const a = active(l);
    if (a.virtual) { delete a.virtual; a.start = today(); l.courses.push(a); return a; }
    return a;
  }
  /* khoá mới (từ khoá 2) đã bắt đầu mà chưa tick đã đóng */
  const dueCourses = l => { const a = active(l); return a.n >= 2 && !a.paid ? [a] : []; };
  /* buổi cuối của khoá trước khoá c (khoá đang chạy nếu không truyền c) */
  const prevLastOf = (l, c) => { c = c || active(l); const i = c.virtual ? l.courses.length : l.courses.indexOf(c); const p = i > 0 ? l.courses[i - 1] : null; return p ? lastD(p) : ""; };
  /* ngày d đã là buổi học của khoá nào khác chưa */
  const otherCourseWith = (l, c, d) => l.courses.find(x => x !== c && x.s.some(y => y.d === d));
  /* Kiểm tra dữ liệu: khoá sau trùng ngày khoá trước, ngày vừa học vừa dời */
  function issues(l) {
    const out = [], inOverlap = new Set();
    l.courses.forEach((c, i) => {
      const p = i > 0 ? l.courses[i - 1] : null;
      if (!p) return;
      const pd = new Set(sDates(p)), n = c.s.filter(x => pd.has(x.d)).length;
      if (n) { out.push({ kind: "overlap", c, p, n }); inOverlap.add(c).add(p); }
    });
    l.courses.forEach(c => { if (!inOverlap.has(c)) (c.mv || []).forEach(m => { if (c.s.some(x => x.d === m.d)) out.push({ kind: "both", c, m }); }); });
    return out;
  }
  function status(l) {
    if (l.off) return "off";
    if (dueCourses(l).length) return "due";
    const a = active(l), left = COURSE - a.s.length;
    return left <= 2 ? "soon" : "run";
  }
  const RANK = { due: 0, soon: 1, run: 2, off: 3 };
  function sorted(list) {
    return list.slice().sort((a, b) => {
      const sa = status(a), sb = status(b);
      if (sa !== sb) return RANK[sa] - RANK[sb];
      if (sa === "due") return String(prevLastOf(a)).localeCompare(String(prevLastOf(b)));
      const la = active(a).s.length, lb = active(b).s.length;
      if (la !== lb) return lb - la;
      return a.name.localeCompare(b.name, "vi");
    });
  }
  // Buổi giữ đúng thứ tự cô ghi (b1 luôn là b1), sửa ngày không làm buổi đổi chỗ
  const sDates = c => c.s.map(x => x.d).filter(Boolean).sort();
  const firstD = c => sDates(c)[0] || "";
  const lastD = c => { const d = sDates(c); return d[d.length - 1] || ""; };
  const addDays = (s, k) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + k); return ymd(d); };

  /* Ngày dự kiến: từ ngày buổi 1 (c.ps) và lịch học thường ngày, tính tiếp các buổi còn lại.
     Ngày đã dời (c.mv) bị bỏ ra, buổi sau tự lùi lên; buổi cô đổi riêng (mv có "to") được thay bằng ngày mới. */
  function prevCourse(l, c) {
    if (c.virtual) return lastC(l);
    const i = l.courses.indexOf(c);
    return i > 0 ? l.courses[i - 1] : null;
  }
  function plan(l, c) {
    const need = COURSE - c.s.length;
    if (need <= 0) return [];
    const days = new Set((l.sched || []).map(x => +x.d));
    const taken = new Set(c.s.map(x => x.d)), moved = new Set((c.mv || []).map(x => x.d));
    const swap = {}; (c.mv || []).forEach(x => { if (x.to) swap[x.d] = x.to; });   // buổi cô đổi riêng sang ngày khác
    const prevC = prevCourse(l, c), floor = prevC ? lastD(prevC) : "";   // khoá mới chỉ bắt đầu sau buổi cuối của khoá trước
    const after = [lastD(c), floor].filter(Boolean).sort().pop() || "";
    const ok = d => !taken.has(d) && !moved.has(d) && (!after || d > after);
    let start = c.ps || firstD(c), fromPrev = false;
    if (start && floor && start <= floor) start = addDays(floor, 1);
    if (!start) { const p = prevCourse(l, c), pl = p && lastD(p); if (!pl) return []; start = addDays(pl, 1); fromPrev = true; }
    const out = new Set();
    const take = d => { if (swap[d]) { if (ok(swap[d])) out.add(swap[d]); } else if (ok(d)) out.add(d); };
    if (c.ps) take(c.ps);
    if (days.size) {
      let d = start;
      for (let k = 0; k < 500 && out.size < need; k++, d = addDays(d, 1)) if (d !== c.ps && days.has(dowOf(d))) take(d);
    } else if (fromPrev) return [];
    return [...out].sort().slice(0, need);
  }

  /* Ngày theo lịch đã qua mà cô không dời thì tự tính là đã học (cô chỉ cần bấm khi dời).
     Hôm nay chưa tính, qua hết ngày mới tính. Khoá đủ 8 buổi chưa đóng tiền thì dừng ở đó. */
  function autoFill(l) {
    if (l.off || !(l.sched || []).length) return false;
    const t = today(); let changed = false;
    for (let g = 0; g < 24; g++) {
      const a = active(l);
      if (a.s.length >= COURSE) break;
      const past = plan(l, a).filter(d => d < t);
      if (!past.length) break;
      const c = activeReal(l);
      past.slice(0, COURSE - c.s.length).forEach(d => c.s.push({ d, auto: 1 }));
      c.start = firstD(c); changed = true;
    }
    return changed;
  }
  const isAutoDay = (l, c, d) => d < today() && (l.sched || []).some(x => +x.d === dowOf(d)) && !(c.mv || []).some(x => x.d === d);

  const coursePayable = l => { const a = active(l); return a.paid ? null : a; };

  /* lịch cố định: các khung [bắt đầu, kết thúc] (phút) của mỗi thứ */
  function blocks(day, exceptId) {
    const out = [];
    S.learners.forEach(l => {
      if (l.off || l.id === exceptId) return;
      (l.sched || []).forEach(x => { if (+x.d === day) { const s = toMin(x.t); if (s != null) out.push({ l, s, e: s + (+l.len || 60) }); } });
    });
    return out.sort((a, b) => a.s - b.s);
  }
  const endLimit = day => toMin(day === 0 ? S.cfg.endSun : S.cfg.endWeek) || 21 * 60;
  const startLimit = () => toMin(S.cfg.dayStart) || 8 * 60;

  /* thu chi */
  function amountAt(it, ym) {
    const a = (it.amts || []).slice().sort((x, y) => String(x.f).localeCompare(String(y.f)));
    if (!a.length) return 0;
    if (it.kind === "once") return it.month === ym ? +a[a.length - 1].v || 0 : 0;
    if (it.from && ym < it.from) return 0;
    if (it.to && ym > it.to) return 0;
    let v = a[0].v; a.forEach(x => { if (x.f <= ym) v = x.v; });
    return +v || 0;
  }
  function tuitionIn(ym) {
    const out = [];
    S.learners.forEach(l => l.courses.forEach(c => { if (c.paid && String(c.paid.d || "").slice(0, 7) === ym) out.push({ l, c, v: +c.paid.a || 0 }); }));
    return out.sort((a, b) => String(a.c.paid.d).localeCompare(String(b.c.paid.d)));
  }
  function monthTotals(ym) {
    const tu = tuitionIn(ym).reduce((s, x) => s + x.v, 0);
    const oth = S.cfg.incomes.reduce((s, it) => s + amountAt(it, ym), 0);
    const out = S.cfg.expenses.reduce((s, it) => s + amountAt(it, ym), 0);
    return { tu, oth, inc: tu + oth, out, bal: tu + oth - out };
  }

  /* ============================================================
     5. Khung trang
     ============================================================ */
  let ROOT = null;
  const TABS = [["list", "👩‍🎓 Học viên"], ["slots", "🗓️ Giờ trống"], ["money", "💰 Thu chi"], ["set", "⚙️ Cài đặt"]];

  async function ddTab(body, rest) {
    if (rest && rest[0] && TABS.some(t => t[0] === rest[0])) S.tab = rest[0];
    ROOT = h("div.dd");
    body.append(ROOT);
    ROOT.append(h("div.center.muted", { style: "padding:30px" }, h("span.spinner")));
    try {
      const r = await store.load();
      S.learners = (r.learners || []).map(fixLearner);
      S.cfg = fixCfg(r.cfg);
      S.loaded = true;
    } catch (e) {
      ROOT.innerHTML = "";
      if (/không hợp lệ:\s*ddLoad/i.test(e.message)) { ROOT.append(setupCard()); return; }
      ROOT.append(h("div.dd-panel", h("div.err", "Chưa tải được sổ học viên: " + e.message), h("div.row", { style: "margin-top:10px" }, h("button.dd-btn.lav", { onclick: () => { ROOT.remove(); ddTab(body, rest); } }, "Thử lại"))));
      return;
    }
    draw();
  }
  L.ddTab = ddTab;

  function setupCard() {
    return h("div.dd-panel.dd-setup",
      h("div.dd-head", h("img.dd-mascot", { src: avSrc("s3-07"), alt: "" }), h("div", h("h2", "Cần cập nhật máy chủ một lần"), h("div.sub", "Sổ học viên lưu trong Google Sheet của cô, nên Apps Script cần biết thêm vài lệnh mới."))),
      h("ol",
        h("li", "Mở Google Sheet của lớp → Tiện ích mở rộng → Apps Script."),
        h("li", "Xoá hết code cũ, dán toàn bộ file ", h("b", "apps-script/Code.gs"), " mới (giữ nguyên 2 mật khẩu ở đầu file như cô đã đặt) → Lưu."),
        h("li", "Triển khai → Quản lý bản triển khai → ✏️ Sửa → Phiên bản: Phiên bản mới → Triển khai. Địa chỉ /exec giữ nguyên."),
        h("li", "Quay lại đây, tải lại trang.")),
      h("div.dd-help", "Hai trang tính mới ddLearners và ddMeta sẽ tự tạo trong Sheet. Chỉ mật khẩu của cô đọc và ghi được."));
  }

  function draw() {
    if (!ROOT) return;
    S.learners.forEach(l => { if (autoFill(l)) saveL(l); });
    ROOT.innerHTML = "";
    Q.pill = h("span.dd-save", isDemo() ? "Chế độ thử: lưu trên máy này" : "Đã đồng bộ ✓");
    if (Q.failed) setPill("bad", "Chưa lưu được · bấm để thử lại");
    const nDue = S.learners.filter(l => status(l) === "due").length;
    ROOT.append(
      h("div.dd-head",
        h("img.dd-mascot", { src: avSrc(nDue ? "s3-15" : "s2-05"), alt: "" }),
        h("div", h("h2", "Sổ học viên của cô"), h("div.sub", S.learners.filter(l => !l.off).length + " học viên đang học" + (nDue ? " · " + nDue + " bạn cần thu học phí khoá mới" : ""))),
        Q.pill),
      h("div.dd-tabs", TABS.map(([id, t]) => h("button" + (S.tab === id ? ".on" : ""), { onclick: () => { S.tab = id; draw(); } }, h("i", t.split(" ")[0]), h("span", t.slice(t.indexOf(" ") + 1))))));
    const box = h("div"); ROOT.append(box);
    ({ list: viewList, slots: viewSlots, money: viewMoney, set: viewSettings }[S.tab] || viewList)(box);
  }

  /* ============================================================
     6. Danh sách học viên
     ============================================================ */
  function viewList(box) {
    const ls = S.learners;
    const due = ls.filter(l => status(l) === "due"), soon = ls.filter(l => status(l) === "soon");
    const dueSum = due.reduce((s, l) => s + (+l.fee || 0) * dueCourses(l).length, 0);
    const got = monthTotals(thisMonth()).tu;
    box.append(h("div.dd-sum",
      h("div.pink", h("b", due.length), h("span", "cần thu học phí" + (dueSum ? " · " + moneyShort(dueSum) : ""))),
      h("div.butter", h("b", soon.length), h("span", "sắp xong khoá (còn 1-2 buổi)")),
      h("div.mint", h("b", moneyShort(got)), h("span", "đã thu " + monthLabel(thisMonth()).toLowerCase()))));

    const gMap = new Map();
    ls.forEach(l => { const k = keyOf(l.group); if (k && !gMap.has(k)) gMap.set(k, tidy(l.group)); });
    const groups = [...gMap.entries()].sort((a, b) => a[1].localeCompare(b[1], "vi", { numeric: true }));
    const listBox = h("div.dd-list");
    const filt = h("div.dd-filter",
      [["all", "Tất cả"], ["online", "💻 Online"], ["offline", "🏡 Offline"]].map(([v, t]) => h("button.dd-chip" + (S.mode === v ? ".on" : ""), { onclick: () => { S.mode = v; draw(); } }, t)),
      groups.length > 1 ? h("select", { onchange: e => { S.group = e.target.value; drawList(); } }, h("option", { value: "" }, "Mọi khối / lớp"), groups.map(([k, g]) => h("option", { value: k, selected: k === S.group }, g))) : null,
      ls.length > 6 ? h("input", { type: "search", placeholder: "Tìm tên…", value: S.q, oninput: e => { S.q = e.target.value; drawList(); } }) : null,
      h("button.dd-btn.pink.sm", { onclick: () => editLearner(null) }, "＋ Thêm học viên"));
    const legend = h("div.dd-legend",
      [["on", "đã học"], ["on.end", "buổi 7, 8"], ["on.pay", "hết 8 buổi, thu học phí khoá mới"], ["plan", "ngày dự kiến"], ["plan.today", "hôm nay"]]
        .map(([c, t]) => h("span", h("i.sw." + c), t)));
    box.append(filt, ls.length ? legend : null, listBox);

    function drawList() {
      listBox.innerHTML = "";
      const q = L.plain ? L.plain(S.q) : S.q.toLowerCase();
      const shown = sorted(ls).filter(l => (S.mode === "all" || l.mode === S.mode) && (!S.group || keyOf(l.group) === S.group) && (!q || (L.plain ? L.plain(l.name) : l.name.toLowerCase()).includes(q)));
      if (!ls.length) {
        listBox.style.display = "block";
        listBox.append(h("div.dd-panel.dd-empty", h("img", { src: avSrc("s3-02"), alt: "" }), h("div", "Chưa có học viên nào."), h("div.small", "Bấm “＋ Thêm học viên” để tạo thẻ đầu tiên nhé."), h("div", { style: "margin-top:12px" }, h("button.dd-btn.pink", { onclick: () => editLearner(null) }, "＋ Thêm học viên"))));
        return;
      }
      listBox.style.display = "";
      if (!shown.length) { listBox.append(h("div.dd-empty", "Không có học viên nào khớp bộ lọc.")); return; }
      // Gom theo giáo trình: mỗi giáo trình một hàng, có tiêu đề; trong hàng giữ thứ tự cũ (đến kỳ đóng, sắp xong, đang học)
      const rows = new Map();
      shown.forEach(l => {
        const raw = String(l.book || "").trim() || String(l.group || "").trim(), k = keyOf(raw);
        if (!rows.has(k)) rows.set(k, { k, names: {}, list: [] });
        const r = rows.get(k); r.list.push(l); if (raw) { const t = tidy(raw); r.names[t] = (r.names[t] || 0) + 1; }
      });
      const label = r => Object.entries(r.names).sort((a, b) => b[1] - a[1])[0]?.[0] || "Chưa ghi giáo trình";
      [...rows.values()].sort((a, b) => (a.k === "") - (b.k === "") || label(a).localeCompare(label(b), "vi", { numeric: true })).forEach(r => {
        const nDue = r.list.filter(l => status(l) === "due").length;
        listBox.append(h("section.dd-row",
          h("div.dd-rowhead", h("h3", "📘 " + label(r)), h("span", r.list.length + " bạn"), nDue ? h("span.due", "💌 " + nDue + " bạn cần thu học phí") : null),
          h("div.dd-rowcards", r.list.map(card))));
      });
    }
    drawList();
  }

  function card(l) {
    const st = status(l), a = active(l), done = a.s.length;
    const dots = h("div.dd-dots");
    const pl = st === "off" ? [] : plan(l, a), td = today();
    for (let i = 0; i < COURSE; i++) {
      const s = a.s[i], pd = pl[i - done];
      if (s) dots.append(h("button.dd-dot.on", { title: "Buổi " + (i + 1) + ": " + dmy(s.d) + (s.note ? " · " + s.note : ""), onclick: () => editSession(l, a, i) }, h("span", dm(s.d)), h("small", "b" + (i + 1))));
      else if (pd) dots.append(h("button.dd-dot.plan" + (pd < td ? ".late" : pd === td ? ".today" : ""), { title: "Dự kiến buổi " + (i + 1) + ": " + dmy(pd), onclick: () => planModal(l, pd, i) }, h("span", dm(pd)), h("small", "b" + (i + 1))));
      else dots.append(h("button.dd-dot" + (i === done && st !== "due" ? ".next" : ""), { title: "Nhập ngày học", onclick: () => l.off ? null : startModal(l) }, String(i + 1)));
    }
    const left = COURSE - done;
    const nextTxt = st !== "off" && pl[0] ? " · tới " + DAY_SHORT[dowOf(pl[0])] + " " + dm(pl[0]) : "";
    const stLine = h("div.dd-status",
      st === "off" ? h("span", "⏸ Đang tạm nghỉ") :
        st === "due" ? h("span.due", "💌 Khoá " + a.n + " · chưa tick đã đóng · " + money(l.fee) + (done ? " · đã học " + done + "/8" : ""), nextTxt ? h("span.next", nextTxt) : null) :
          h("span" + (st === "soon" ? ".soon" : ""), "Khoá " + a.n + " · đã học " + done + "/8 · còn " + left + " buổi", nextTxt ? h("span.next", nextTxt) : null),
      st !== "off" && st !== "due" && !pl[0] && !done && !(l.sched || []).length ? h("button.dd-link", { onclick: () => startModal(l) }, "📅 Nhập ngày buổi 1") : null);

    const moves = a.mv || [];
    const mvBox = h("div.dd-moves" + (S.open[l.id] ? "" : ".hidden"),
      moves.map(m => h("div.dd-mvrow", h("span", "↻ ", h("b", dmy(m.d)), " · ", m.r || "Không ghi lý do"),
        h("button.dd-mvx", { title: "Xoá ngày dời này", onclick: () => delMove(l, a, m) }, "🗑"))),
      moves.length ? h("button.dd-link", { style: "margin-top:6px", onclick: () => editMoves(l, a) }, "✏️ Sửa ngày hoặc lý do") : null);
    const acts = h("div.dd-acts",
      st === "due" ? h("button.dd-btn.soft.pinkish", { onclick: () => remindModal(l) }, "💌 Nhắc đóng") : null,
      h("button.dd-btn.mint" + (st === "due" ? "" : ".grow"), { disabled: l.off, onclick: () => markDone(l, pl[0] && pl[0] <= td ? pl[0] : "") }, "✓ Đã học"),
      h("button.dd-btn.soft", { disabled: l.off, onclick: () => moveModal(l, pl[0] || "") }, "↻ Dời lịch"));

    return h("div.dd-card." + st,
      h("div.dd-top", avImg(l.avatar),
        h("div.grow",
          h("div.dd-name", { onclick: () => detail(l) }, l.name || "(chưa đặt tên)"),
          bookLine(l),
          h("div.dd-meta",
            h("span.dd-tag" + (l.mode === "offline" ? ".off" : ""), l.mode === "offline" ? "Offline" : "Online"),
            h("span.dd-tag.len", (l.len || 60) + "p"),
            (l.sched || []).length ? h("span.dd-tag.grp", l.sched.map(x => DAY_SHORT[x.d] + " " + x.t).join(" · ")) : null)),
        h("button.dd-slipbtn", { title: "Tải phiếu gửi phụ huynh", onclick: () => slipModal(l) }, "📥"),
        h("button.dd-more", { title: "Xem chi tiết, sửa", onclick: () => detail(l) }, "⋯")),
      dots, stLine, l.off ? null : payBox(l, a),
      (() => { const is = issues(l); return is.length ? h("button.dd-fix", { onclick: () => fixModal(l) }, "⚠️ " + issueText(is[0]) + (is.length > 1 ? " (+" + (is.length - 1) + ")" : "") + " · bấm để sửa") : null; })(),
      moves.length ? h("div", { style: "margin-top:4px" }, h("button.dd-link", { onclick: () => { S.open[l.id] = !S.open[l.id]; mvBox.classList.toggle("hidden"); } }, "Xem ngày dời (" + moves.length + ")"), mvBox) : null,
      acts);
  }

  /* ---------- Đã học / sửa buổi ---------- */
  function markDone(l, preset) {
    let date = preset || today(), note = "";
    const a = active(l);
    const dup = a.s.some(s => s.d === date);
    ddModal(close => h("div",
      h("h3", avImg(l.avatar, "sm"), "Đã học · " + l.name),
      h("div.dd-form",
        field("Ngày học", h("input", { type: "date", value: date, onchange: e => { date = e.target.value; } })),
        field("Ghi chú (không bắt buộc)", h("input", { type: "text", placeholder: "vd: học bù, ôn thi…", oninput: e => { note = e.target.value; } })),
        dup ? h("div.dd-help", "Hôm nay đã có 1 buổi rồi. Nếu học thêm buổi nữa thì vẫn lưu bình thường.") : null,
        h("div.dd-help", "Buổi thứ " + (a.s.length + 1) + "/8 của khoá " + a.n + ".")),
      h("div.dd-foot",
        h("button.dd-btn.soft", { onclick: close }, "Huỷ"),
        h("button.dd-btn.mint", { onclick: () => {
          if (!date) { toast("Chọn ngày học nhé"); return; }
          const cur = a.virtual ? null : a;
          const other = otherCourseWith(l, cur, date);
          if (other) { toast("Ngày " + dmy(date) + " đã là buổi học của khoá " + other.n + " rồi", 3600); return; }
          const floorD = cur ? prevLastOf(l, cur) : lastD(lastC(l));
          if (floorD && date <= floorD) { toast("Khoá trước học tới " + dmy(floorD) + ", buổi của khoá này phải sau ngày đó nhé", 3800); return; }
          const c = activeReal(l);
          const mvHit = (c.mv || []).findIndex(m => m.d === date);
          if (mvHit >= 0) c.mv.splice(mvHit, 1);   // đã học thì không còn là ngày dời
          if (!c.s.length && !c.ps) c.ps = date;
          c.s.push(note.trim() ? { d: date, note: note.trim().slice(0, 120) } : { d: date });
          if (!c.start || c.start > firstD(c)) c.start = firstD(c);
          saveL(l); close(); draw();
          if (c.s.length >= COURSE) toast("🎉 " + l.name + " đã học hết 8 buổi, sang khoá " + (c.n + 1) + ". Thu học phí xong cô tick đã đóng nhé!", 4200);
          else toast("Đã ghi buổi " + c.s.length + "/8 ✓");
        } }, "✓ Lưu buổi học"))));
  }

  /* Sửa ngày 1 buổi đã học: các buổi đã học phía sau chạy lại theo lịch học (bỏ qua ngày đã dời).
     Buổi nào rơi sau hôm nay thì chuyển thành ngày dự kiến, vì chưa học tới. */
  function reflowFrom(l, c, from, prev) {
    const days = new Set((l.sched || []).map(x => +x.d));
    if (!days.size) return { moved: 0, future: [] };
    const skip = new Set((c.mv || []).map(x => x.d)), extra = new Set((c.mv || []).filter(x => x.to).map(x => x.to));
    const t = today();
    let d = prev, moved = 0, cut = -1;
    for (let j = from; j < c.s.length; j++) {
      let k = 0;
      do { d = addDays(d, 1); k++; } while (k < 400 && !extra.has(d) && (!days.has(dowOf(d)) || skip.has(d)));
      if (d >= t) { cut = j; break; }   // hôm nay chưa tính, như ngày tự tính đã học
      if (c.s[j].d !== d) { c.s[j].d = d; moved++; }
    }
    const future = cut >= 0 ? c.s.splice(cut) : [];
    return { moved, future };
  }
  const reflowAfter = (l, c, i) => reflowFrom(l, c, i + 1, c.s[i].d);
  const snapC = c => ({ s: JSON.parse(JSON.stringify(c.s)), mv: JSON.parse(JSON.stringify(c.mv || [])), ps: c.ps, start: c.start });
  function undoToast(l, c, snap, msg) {
    const undo = () => {
      c.s = snap.s; c.mv = snap.mv; if (snap.ps === undefined) delete c.ps; else c.ps = snap.ps; c.start = snap.start;
      saveL(l); draw(); toast("Đã hoàn tác");
    };
    toast(h("span", msg, " ", h("button.dd-undo", { onclick: e => { e.target.closest(".toast")?.remove(); undo(); } }, "Hoàn tác")), 7000);
  }

  /* Dời một buổi đã đánh dấu học: bỏ đánh dấu, ngày đó vào mục ngày dời, các buổi sau lùi lên theo lịch */
  function moveTaught(l, c, i) {
    const d0 = c.s[i].d; let reason = "";
    const hasSched = (l.sched || []).length > 0;
    const inp = h("input", { type: "text", placeholder: "Lý do ngắn gọn (không bắt buộc)", oninput: e => { reason = e.target.value; } });
    ddModal(close => h("div",
      h("h3", avImg(l.avatar, "sm"), "Dời buổi " + (i + 1) + " · " + DAY_LONG[dowOf(d0)] + " " + dmy(d0)),
      h("div.dd-form",
        h("div.dd-help", { style: "margin-top:-6px" }, "Buổi này sẽ bỏ đánh dấu đã học, ngày " + dm(d0) + " vào mục ngày dời. " + (hasSched ? "Các buổi sau lùi lên theo lịch, khoá vẫn đủ 8 buổi." : "Buổi dời không tính vào 8 buổi.")),
        h("div", h("span.dd-lab", "Lý do"),
          h("div.dd-chips", S.cfg.reasons.map(r => h("button.dd-chip", { type: "button", onclick: e => { reason = r; inp.value = r; e.currentTarget.parentNode.querySelectorAll(".dd-chip").forEach(b => b.classList.toggle("on", b === e.currentTarget)); } }, r))),
          h("div", { style: "margin-top:8px" }, inp))),
      h("div.dd-foot",
        h("button.dd-btn.soft", { onclick: close }, "Huỷ"),
        h("button.dd-btn.lav", { onclick: () => {
          const snap = snapC(c);
          c.s.splice(i, 1);
          c.mv = (c.mv || []).filter(x => x.d !== d0);
          c.mv.push({ d: d0, r: reason.trim().slice(0, 120) });
          c.mv.sort((x, y) => String(x.d).localeCompare(String(y.d)));
          const r = hasSched ? reflowFrom(l, c, i, i > 0 ? c.s[i - 1].d : d0) : { moved: 0, future: [] };
          if (i === 0) c.ps = c.s.length ? c.s[0].d : d0;
          if (c.s.length) c.start = firstD(c);
          saveL(l); close(); draw();
          let msg = "Đã dời buổi " + dm(d0) + " ✓";
          if (r.moved) msg += " Các buổi sau đã lùi theo lịch.";
          if (r.future.length) msg += " " + r.future.length + " buổi chưa tới nên thành ngày dự kiến.";
          undoToast(l, c, snap, msg);
        } }, "↻ Lưu dời buổi"))));
  }

  function editSession(l, c, i) {
    const s = c.s[i]; let date = s.d, note = s.note || "";
    const hasSched = (l.sched || []).length > 0, later = i < c.s.length - 1;
    let flow = hasSched && later;
    ddModal(close => h("div",
      h("h3", avImg(l.avatar, "sm"), "Buổi " + (i + 1) + " · khoá " + c.n),
      h("div.dd-acts.one", { style: "margin:4px 0 14px" },
        h("button.dd-btn.lav", { onclick: () => { close(); moveTaught(l, c, i); } }, "↻ Dời buổi này")),
      s.auto ? h("div.dd-help", { style: "margin:-6px 0 12px" }, "Ngày này đã qua mà không dời nên web tự tính là đã học.") : null,
      h("div.dd-form",
        field("Ngày học", h("input", { type: "date", value: date, onchange: e => { date = e.target.value; } })),
        field("Ghi chú", h("input", { type: "text", value: note, oninput: e => { note = e.target.value; } })),
        hasSched && later ? h("label.dd-check",
          h("input", { type: "checkbox", checked: true, onchange: e => { flow = e.target.checked; } }),
          h("span", "Các buổi sau tự chạy theo lịch " + l.sched.map(x => DAY_SHORT[x.d]).join(", "))) : null,
        hasSched && later ? h("div.dd-help", { style: "margin-top:-6px" }, "Ngày đã dời được bỏ qua. Buổi nào rơi vào hôm nay hoặc sau đó sẽ thành ngày dự kiến.") : null),
      h("div.dd-foot",
        h("button.dd-btn.soft.left", { onclick: async () => {
          if (isAutoDay(l, c, s.d)) {
            if (await confirmBox("Ngày " + dmy(s.d) + " đã qua và đúng lịch học nên web tự tính là đã học. Nếu hôm đó không học, mình ghi là dời buổi nhé?", "↻ Dời buổi này")) { close(); moveTaught(l, c, i); }
            return;
          }
          if (!(await confirmBox("Xoá buổi ngày " + dmy(s.d) + " của " + l.name + "? (Dùng khi bấm nhầm.)", "Xoá buổi"))) return;
          c.s.splice(i, 1);
          if (!c.s.length && !c.mv.length && !c.paid && l.courses.length > 1 && c === lastC(l)) l.courses.pop();
          saveL(l); close(); draw(); toast("Đã xoá buổi học");
        } }, "🗑 Xoá buổi"),
        h("button.dd-btn.soft", { onclick: close }, "Đóng"),
        h("button.dd-btn.mint", { onclick: async () => {
          if (!date) return;
          const prev = i > 0 ? c.s[i - 1].d : "";
          if (prev && date < prev && !(await confirmBox("Ngày " + dmy(date) + " đang trước buổi " + i + " (" + dmy(prev) + "). Vẫn lưu ngày này?", "Vẫn lưu"))) return;
          const next = later ? c.s[i + 1].d : "";
          if (!flow && next && date > next && !(await confirmBox("Ngày " + dmy(date) + " đang sau buổi " + (i + 2) + " (" + dmy(next) + "). Vẫn lưu ngày này?", "Vẫn lưu"))) return;
          const snap = snapC(c);
          s.d = date; s.auto = 0; if (note.trim()) s.note = note.trim().slice(0, 120); else delete s.note;
          if (i === 0 && c.ps) c.ps = date;
          let r = { moved: 0, future: [] };
          if (flow) r = reflowAfter(l, c, i);
          if (c.s.length) c.start = firstD(c);
          saveL(l); close(); draw();
          if (!flow || (!r.moved && !r.future.length)) { toast("Đã sửa ✓"); return; }
          let msg = "Đã cập nhật các buổi sau theo lịch ✓";
          if (r.future.length) msg += " " + r.future.length + " buổi chưa tới nên thành ngày dự kiến.";
          undoToast(l, c, snap, msg);
        } }, "Lưu"))));
  }

  /* ---------- Bấm vào ngày dự kiến ---------- */
  function planModal(l, d, i) {
    const a = active(l);
    let nd = d;
    ddModal(close => h("div",
      h("h3", avImg(l.avatar, "sm"), "Buổi " + (i + 1) + " dự kiến · " + DAY_LONG[dowOf(d)] + " " + dmy(d)),
      h("div.dd-acts", { style: "margin:4px 0 14px" },
        h("button.dd-btn.mint", { onclick: () => { close(); markDone(l, d); } }, "✓ Đã học"),
        h("button.dd-btn.lav", { onclick: () => { close(); moveModal(l, d); } }, "↻ Dời buổi này")),
      h("div.dd-form",
        field(i === 0 || !a.s.length ? "Đổi ngày buổi 1" : "Đổi riêng buổi này sang ngày khác", h("input", { type: "date", value: d, onchange: e => { nd = e.target.value; } })),
        h("div.dd-help", { style: "margin-top:-6px" }, !a.s.length ? "Các buổi sau sẽ tính lại theo lịch học từ ngày mới." : "Chỉ đổi buổi này. Ngày cũ được ghi vào mục ngày dời.")),
      h("div.dd-foot",
        h("button.dd-btn.soft", { onclick: close }, "Đóng"),
        h("button.dd-btn.pink", { onclick: () => {
          if (!nd || nd === d) { close(); return; }
          const fl = prevLastOf(l, a);
          if (fl && nd <= fl) { toast("Khoá trước học tới " + dmy(fl) + ", chọn ngày sau ngày đó nhé", 3800); return; }
          if (otherCourseWith(l, a.virtual ? null : a, nd)) { toast("Ngày " + dmy(nd) + " đã là buổi học của khoá khác", 3600); return; }
          const c = activeReal(l);
          if (!c.s.length) { c.ps = nd; c.mv = c.mv.filter(x => x.d >= nd && !x.to); }
          else {
            const orig = (c.mv.find(x => x.to === d) || {}).d || d;   // đổi lần nữa: giữ ngày gốc theo lịch
            c.mv = c.mv.filter(x => x.d !== orig && x.d !== nd); c.mv.push({ d: orig, r: "Đổi sang " + dm(nd), to: nd });
            c.mv.sort((x, y) => String(x.d).localeCompare(String(y.d)));
          }
          saveL(l); close(); draw(); toast("Đã đổi ngày ✓");
        } }, "Lưu ngày mới"))));
  }

  /* ---------- Nhập ngày buổi 1 của khoá ---------- */
  function startModal(l) {
    let d = today();
    const noSched = !(l.sched || []).length;
    ddModal(close => h("div",
      h("h3", avImg(l.avatar, "sm"), "Ngày buổi 1 · " + l.name),
      h("div.dd-form",
        field("Buổi 1 học ngày", h("input", { type: "date", value: d, onchange: e => { d = e.target.value; } })),
        h("div.dd-help", { style: "margin-top:-6px" }, noSched ? "Bạn này chưa có lịch học thường ngày nên mình chưa tự tính được các buổi sau. Thêm lịch trong ⋯ → Sửa thông tin để các ngày tự hiện." : "Các buổi sau tự hiện theo lịch " + l.sched.map(x => DAY_SHORT[x.d]).join(", ") + ".")),
      h("div.dd-foot",
        h("button.dd-btn.soft", { onclick: close }, "Huỷ"),
        h("button.dd-btn.mint", { onclick: () => {
          if (!d) return;
          const fl = prevLastOf(l);
          if (fl && d <= fl) { toast("Khoá trước học tới " + dmy(fl) + ", chọn ngày sau ngày đó nhé", 3800); return; }
          const c = activeReal(l);
          if (c.s.length) { toast("Khoá này đã có buổi học rồi"); close(); return; }
          c.ps = d;
          saveL(l); close(); draw(); toast("Đã đặt ngày buổi 1 ✓");
        } }, "Lưu"))));
  }

  /* ---------- Dời lịch ---------- */
  function moveModal(l, preset) {
    let date = preset || today(), reason = "";
    const pl = plan(l, active(l));
    const inp = h("input", { type: "text", placeholder: "Lý do ngắn gọn (không bắt buộc)", oninput: e => { reason = e.target.value; } });
    ddModal(close => h("div",
      h("h3", avImg(l.avatar, "sm"), "Dời lịch · " + l.name),
      h("div.dd-form",
        h("div.dd-help", { style: "margin-top:-6px" }, pl.length ? "Ngày này sẽ ẩn khỏi vòng tròn, các buổi sau tự lùi lại và thêm 1 buổi theo lịch ở cuối, khoá vẫn đủ 8 buổi." : "Buổi dời không tính vào 8 buổi, ngày đóng tiền sẽ lùi theo."),
        field("Ngày bị dời", h("input", { type: "date", value: date, onchange: e => { date = e.target.value; } })),
        h("div", h("span.dd-lab", "Lý do"),
          h("div.dd-chips", S.cfg.reasons.map(r => h("button.dd-chip", { type: "button", onclick: e => { reason = r; inp.value = r; e.currentTarget.parentNode.querySelectorAll(".dd-chip").forEach(b => b.classList.toggle("on", b === e.currentTarget)); } }, r))),
          h("div", { style: "margin-top:8px" }, inp))),
      h("div.dd-foot",
        h("button.dd-btn.soft", { onclick: close }, "Huỷ"),
        h("button.dd-btn.lav", { onclick: () => {
          if (!date) { toast("Chọn ngày nhé"); return; }
          const c = activeReal(l);
          c.mv = c.mv.filter(x => x.d !== date);
          c.mv.push({ d: date, r: reason.trim().slice(0, 120) });
          c.mv.sort((x, y) => String(x.d).localeCompare(String(y.d)));
          saveL(l); close(); draw(); toast("Đã ghi dời lịch ✓");
        } }, "↻ Lưu dời lịch"))));
  }

  /* ---------- Đóng tiền: tính theo từng khoá ---------- */
  const realize = (l, c) => { if (c.virtual) { delete c.virtual; c.start = ""; l.courses.push(c); } return c; };
  function paidUndo(l, before, msg) {
    toast(h("span", msg, " ", h("button.dd-undo", { onclick: e => { e.target.closest(".toast")?.remove(); l.courses = before; saveL(l); draw(); toast("Đã hoàn tác"); } }, "Hoàn tác")), 7000);
  }
  /* tick nhanh: ghi đã đóng hôm nay với học phí của bạn này; bỏ tick là bỏ ghi nhận */
  function togglePaid(l, c, on) {
    const before = JSON.parse(JSON.stringify(l.courses));
    if (on) {
      realize(l, c);
      c.paid = { d: today(), a: +l.fee || 0 };
      saveL(l); draw();
      paidUndo(l, before, "Khoá " + c.n + " đã đóng " + money(c.paid.a) + " · " + dm(c.paid.d) + " ✓");
      try { if (L.confetti) L.confetti(40); } catch (e) {}
    } else {
      c.paid = null; saveL(l); draw();
      paidUndo(l, before, "Đã bỏ tick đã đóng khoá " + c.n);
    }
  }
  function payBox(l, c, onAfter) {
    const box = h("input", { type: "checkbox", checked: !!c.paid, onchange: e => { togglePaid(l, c, e.target.checked); if (onAfter) onAfter(); } });
    return h("div.dd-paybox" + (c.paid ? ".on" : ""),
      h("label", box, h("span", c.paid ? "Đã đóng khoá " + c.n + " · " + money(c.paid.a) + " · " + dmy(c.paid.d) : "Đã đóng học phí khoá " + c.n)),
      c.paid ? h("button.dd-link", { title: "Sửa số tiền hoặc ngày", onclick: () => { if (onAfter) onAfter(); payModal(l, c); } }, "Sửa") : null);
  }
  function payModal(l, course) {
    const c = course || coursePayable(l);
    if (!c) { toast("Khoá này đã tick đã đóng rồi"); return; }
    let amt = c.paid ? +c.paid.a || 0 : +l.fee || 0, date = c.paid ? c.paid.d : today();
    ddModal(close => h("div",
      h("h3", avImg(l.avatar, "sm"), "Học phí khoá " + c.n + " · " + l.name),
      h("div.dd-form",
        field("Số tiền", moneyInput(amt, v => { amt = v; })),
        field("Ngày nhận tiền", h("input", { type: "date", value: date, onchange: e => { date = e.target.value; } })),
        h("div.dd-help", "Học phí tính theo khoá. Số tiền này được cộng vào thu nhập của tháng nhận tiền.")),
      h("div.dd-foot",
        c.paid ? h("button.dd-btn.soft.left", { onclick: () => { close(); togglePaid(l, c, false); } }, "Bỏ tick") : null,
        h("button.dd-btn.soft", { onclick: close }, "Huỷ"),
        h("button.dd-btn.pink", { onclick: () => {
          if (amt == null || amt < 0) { toast("Kiểm tra lại số tiền nhé"); return; }
          if (!date) { toast("Chọn ngày nhé"); return; }
          const before = JSON.parse(JSON.stringify(l.courses));
          realize(l, c);
          c.paid = { d: date, a: amt };
          saveL(l); close(); draw();
          paidUndo(l, before, "Khoá " + c.n + " đã đóng " + money(amt) + " · " + dm(date) + " ✓");
        } }, "💰 Lưu"))));
  }

  function fillTpl(tpl, l) {
    const a = active(l), p = prevCourse(l, a), c = p && p.s.length >= COURSE ? p : a;
    return String(tpl || "").replace(/\{ten\}/g, l.name).replace(/\{hocphi\}/g, money(l.fee))
      .replace(/\{tungay\}/g, dmy(firstD(c))).replace(/\{denngay\}/g, dmy(lastD(c))).replace(/\{khoa\}/g, c.n);
  }
  function remindModal(l) {
    let text = fillTpl(S.cfg.reminder, l);
    const ta = h("textarea", { rows: 5, oninput: e => { text = e.target.value; } }, text);
    ddModal(close => h("div",
      h("h3", "💌 Tin nhắn nhắc đóng tiền"),
      h("div.dd-help", { style: "margin:-6px 0 8px" }, "Sửa nếu cần, rồi bấm Sao chép và dán vào Zalo. Mẫu chung sửa ở tab Cài đặt."),
      ta,
      h("div.dd-foot",
        h("button.dd-btn.soft", { onclick: close }, "Đóng"),
        h("button.dd-btn.pink", { onclick: () => { copyText(text); } }, "📋 Sao chép"))), { wide: true });
  }

  /* ---------- 📥 Phiếu nhỏ gửi phụ huynh: ảnh PNG có ngày đã học, ngày dời và học phí khoá mới ---------- */
  /* khoá nên in mặc định: khoá đang học nếu đã có buổi, không thì khoá vừa xong */
  function slipCourses(l) {
    return l.courses.filter(c => c.s.length || (c.mv || []).length || c === lastC(l));
  }
  function slipDefault(l) {
    const a = active(l), list = slipCourses(l);
    if (!a.virtual && (a.s.length || (a.mv || []).length)) return a;
    const done = list.filter(c => c.s.length);
    return done[done.length - 1] || list[list.length - 1];
  }
  const loadImg = src => new Promise(res => { const im = new Image(); const t = setTimeout(() => res(null), 3000); im.onload = () => { clearTimeout(t); res(im); }; im.onerror = () => { clearTimeout(t); res(null); }; im.src = src; });
  function rrect(ctx, X, Y, W, H, r) {
    ctx.beginPath(); ctx.moveTo(X + r, Y); ctx.arcTo(X + W, Y, X + W, Y + H, r); ctx.arcTo(X + W, Y + H, X, Y + H, r);
    ctx.arcTo(X, Y + H, X, Y, r); ctx.arcTo(X, Y, X + W, Y, r); ctx.closePath();
  }
  function wrapText(ctx, text, maxW) {
    const out = []; let line = "";
    String(text).split(" ").forEach(w => {
      const t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
    });
    if (line) out.push(line);
    return out;
  }
  /* vẽ phiếu, trả về canvas (null nếu máy không vẽ được) */
  async function drawSlip(l, c, o) {
    const W = 340, P = 16, SC = 3;
    const cv = document.createElement("canvas");
    let ctx = null; try { ctx = cv.getContext("2d"); } catch (e) {}
    if (!ctx || !ctx.measureText) return null;
    const hf = '"Baloo 2","Nunito",system-ui,sans-serif', bf = '"Nunito",system-ui,sans-serif';
    try { if (document.fonts && document.fonts.load) await Promise.all([document.fonts.load('700 16px "Baloo 2"'), document.fonts.load('700 12px "Nunito"')]); } catch (e) {}
    const av = await loadImg(avSrc(l.avatar));
    const pl = l.off ? [] : plan(l, c), td = today();
    const sess = []; for (let i = 0; i < COURSE; i++) { const s = c.s[i]; sess.push(s ? { d: s.d, k: "on" } : pl[i - c.s.length] ? { d: pl[i - c.s.length], k: "plan" } : { d: "", k: "" }); }
    const moves = (c.mv || []).slice().sort((x, y) => String(x.d).localeCompare(String(y.d)));
    const msg = String(o.msg || "").trim(), sign = String(o.sign || "").trim();

    // đo trước chiều cao
    ctx.font = "600 12px " + bf;
    const mvLines = moves.map(m => {
      const base = "↻ " + DAY_SHORT[dowOf(m.d)] + " " + dm(m.d) + (m.to ? " → " + DAY_SHORT[dowOf(m.to)] + " " + dm(m.to) : "");
      return o.why && m.r ? wrapText(ctx, base + " · " + m.r, W - 2 * P - 24) : [base];
    });
    ctx.font = "italic 600 12.5px " + bf;
    const msgLines = msg ? wrapText(ctx, "“" + msg + "”", W - 2 * P - 20) : [];
    // phiếu tới phần dời lịch, thêm một dòng học phí khoá mới; không ghi ngày cô nhận tiền
    const hasPlan = sess.some(x => x.k === "plan");
    const fees = o.fee && +l.fee ? ["💌 Học phí khoá mới (khoá " + (c.n + 1) + "): " + money(l.fee)] : [];
    let H = 16 + 64 + 14 + 20 + 2 * 50 + 12 + 18;
    if (moves.length) H += 24 + mvLines.reduce((n, x) => n + x.length, 0) * 17 + 6;
    else H += 22;
    if (fees.length) H += 10 + fees.length * 20;
    if (!hasPlan) H -= 14;   // khoá không còn ngày dự kiến thì bỏ dòng chú thích
    if (msgLines.length) H += 12 + msgLines.length * 17;
    H += 34;
    cv.width = W * SC; cv.height = H * SC; ctx.scale(SC, SC);

    // nền chấm bi pastel
    rrect(ctx, 0, 0, W, H, 22); ctx.save(); ctx.clip();
    ctx.fillStyle = "#FFFBF8"; ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < H + 20; y += 20) for (let x = 0; x < W + 20; x += 20) {
      ctx.fillStyle = ((x + y) / 20) % 2 ? "#D2E7F8" : "#F6CFDD";
      ctx.beginPath(); ctx.arc(x + ((y / 20) % 2 ? 10 : 0), y, 1.6, 0, 7); ctx.fill();
    }
    ctx.restore();
    // khung trắng bên trong
    ctx.fillStyle = "rgba(255,255,255,.86)"; rrect(ctx, 8, 8, W - 16, H - 16, 18); ctx.fill();
    ctx.strokeStyle = "#F3D7E2"; ctx.lineWidth = 1.5; ctx.stroke();

    // đầu phiếu: avatar + tên + giáo trình
    let y = 20;
    const ax = P + 6, ay = y, as = 56;
    ctx.fillStyle = "#FFE3EC"; ctx.beginPath(); ctx.arc(ax + as / 2, ay + as / 2, as / 2 + 3, 0, 7); ctx.fill();
    if (av) { ctx.save(); ctx.beginPath(); ctx.arc(ax + as / 2, ay + as / 2, as / 2, 0, 7); ctx.clip(); ctx.drawImage(av, ax, ay, as, as); ctx.restore(); }
    const tx = ax + as + 12;
    ctx.fillStyle = "#D9598A"; ctx.font = "800 10.5px " + bf; ctx.textBaseline = "alphabetic";
    ctx.fillText("PHIẾU HỌC TẬP · KHOÁ " + c.n, tx, ay + 13);
    ctx.fillStyle = "#2B3550"; ctx.font = "700 20px " + hf;
    let nm = tidy(l.name) || "Học viên"; while (ctx.measureText(nm).width > W - tx - P - 6 && nm.length > 4) nm = nm.slice(0, -2) + "…";
    ctx.fillText(nm, tx, ay + 35);
    const bk = [tidy(l.group), tidy(l.book)].filter(Boolean).filter((v, i, a) => i === 0 || !a[0].toLowerCase().includes(v.toLowerCase())).join(" · ");
    ctx.fillStyle = "#67728D"; ctx.font = "700 11.5px " + bf;
    let bl = bk ? "📘 " + bk : ""; while (bl && ctx.measureText(bl).width > W - tx - P - 6 && bl.length > 4) bl = bl.slice(0, -2) + "…";
    if (bl) ctx.fillText(bl, tx, ay + 53);
    y += 64 + 14;

    // dòng tóm tắt
    const fd = firstD(c), ld = lastD(c);
    ctx.fillStyle = "#7A64D4"; ctx.font = "800 12.5px " + bf;
    ctx.fillText("Đã học " + c.s.length + "/" + COURSE + " buổi" + (fd ? " · " + dm(fd) + (ld && ld !== fd ? " – " + dm(ld) : "") : ""), P + 6, y + 6);
    y += 20;

    // 8 buổi: 4 cột × 2 hàng
    const gx = P + 4, gw = (W - 2 * P - 8 - 3 * 8) / 4, gh = 42;
    sess.forEach((s, i) => {
      const x = gx + (i % 4) * (gw + 8), yy = y + Math.floor(i / 4) * (gh + 8);
      rrect(ctx, x, yy, gw, gh, 14);
      if (s.k === "on") { ctx.fillStyle = "#DDF4EA"; ctx.fill(); }
      else { ctx.fillStyle = "#fff"; ctx.fill(); ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = "#E3DDEF"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }
      ctx.textAlign = "center";
      ctx.font = "800 9.5px " + bf; ctx.fillStyle = s.k === "on" ? "#2E9C7C" : "#B6AECB";
      ctx.fillText("Buổi " + (i + 1) + (s.k === "on" ? " ✓" : ""), x + gw / 2, yy + 15);
      ctx.font = "700 15px " + hf; ctx.fillStyle = s.k === "on" ? "#24745D" : "#A9A1C0";
      ctx.fillText(s.d ? dm(s.d) : "—", x + gw / 2, yy + 34);
      ctx.textAlign = "left";
    });
    y += 2 * gh + 8 + 10;
    if (hasPlan) {
      ctx.font = "700 10px " + bf; ctx.fillStyle = "#9AA1B5";
      ctx.fillText("Ô xanh: đã học · Ô viền chấm: ngày dự kiến", P + 6, y + 4);
      y += 14;
    }

    // ngày dời
    if (moves.length) {
      y += 8;
      ctx.fillStyle = "#D9714A"; ctx.font = "800 12px " + bf; ctx.fillText("Đã dời lịch (" + moves.length + " buổi)", P + 6, y + 6);
      y += 16;
      const boxH = mvLines.reduce((n, x) => n + x.length, 0) * 17 + 8;
      ctx.fillStyle = "#FFF1EA"; rrect(ctx, P + 2, y - 2, W - 2 * P - 4, boxH, 12); ctx.fill();
      ctx.fillStyle = "#8A4A30"; ctx.font = "600 12px " + bf;
      mvLines.forEach(ls => ls.forEach((t, j) => { ctx.fillText((j ? "   " : "") + t, P + 12, y + 12); y += 17; }));
      y += 6;
    } else {
      y += 8; ctx.fillStyle = "#9AA1B5"; ctx.font = "700 12px " + bf; ctx.fillText("Khoá này chưa dời buổi nào 🌷", P + 6, y + 6); y += 14;
    }

    // học phí
    if (fees.length) {
      y += 10;
      fees.forEach(t => {
        ctx.font = "800 12px " + bf;
        if (ctx.measureText(t).width > W - 2 * P - 30) t = t.replace(/ \(khoá \d+\)/, "");
        const paid = t.startsWith("✓");
        ctx.font = "800 12px " + bf; const tw = ctx.measureText(t).width + 20;
        ctx.fillStyle = paid ? "#DDF4EA" : "#FFE3EC"; rrect(ctx, P + 4, y - 2, Math.min(tw, W - 2 * P - 8), 18, 9); ctx.fill();
        ctx.fillStyle = paid ? "#24745D" : "#B9406F"; ctx.fillText(t, P + 14, y + 11);
        y += 20;
      });
    }

    // lời nhắn
    if (msgLines.length) {
      y += 12;
      ctx.fillStyle = "#5B6480"; ctx.font = "italic 600 12.5px " + bf;
      msgLines.forEach(t => { ctx.fillText(t, P + 10, y + 4); y += 17; });
    }

    // chân phiếu
    y = H - 22;
    ctx.font = "800 11px " + hf; ctx.fillStyle = "#D9598A"; ctx.fillText("🌱 Little Sprout English", P + 6, y);
    ctx.textAlign = "right"; ctx.fillStyle = "#9AA1B5"; ctx.font = "700 10.5px " + bf;
    ctx.fillText((sign ? sign + " · " : "") + dmy(td), W - P - 6, y);
    ctx.textAlign = "left";
    return cv;
  }
  function slipModal(l0) {
    const l = byId(l0.id) || l0;
    const o = S.cfg.slip; let c = slipDefault(l), msg = "";
    const list = slipCourses(l);
    const img = h("img.dd-slipimg", { alt: "Phiếu của " + l.name });
    const note = h("div.dd-help", { style: "text-align:center" }, "Đang vẽ phiếu…");
    let blob = null, seq = 0;
    const render = async () => {
      const my = ++seq;
      const cv = await drawSlip(l, c, { why: o.why, fee: o.fee, sign: o.sign, msg });
      if (my !== seq) return;
      if (!cv) { note.textContent = "Máy này chưa vẽ được phiếu, cô thử trình duyệt Chrome nhé."; return; }
      img.src = cv.toDataURL("image/png"); note.textContent = "";
      blob = await new Promise(r => cv.toBlob ? cv.toBlob(r, "image/png") : r(null));
    };
    const fname = () => "phieu-" + (keyOf(l.name) || "hoc-vien").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-khoa-" + c.n + ".png";
    const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const fileDownload = () => {
      const url = blob ? URL.createObjectURL(blob) : img.src;
      if (!url) return;
      const a = h("a", { href: url, download: fname() });
      document.body.appendChild(a); a.click();
      setTimeout(() => { if (blob) URL.revokeObjectURL(url); a.remove(); }, 1500);
      toast("Đã tải phiếu ✓");
    };
    /* iPhone: tải file chỉ vào app Tệp, nên mở ảnh to để cô nhấn giữ → Thêm vào Ảnh */
    const showFull = () => {
      if (!img.src) return;
      const ov = h("div.dd-slipfull", { onclick: () => ov.remove() },
        h("img", { src: img.src, alt: "Phiếu của " + l.name }),
        h("div.tip", "Nhấn giữ ảnh → chọn “Thêm vào Ảnh” (Lưu hình ảnh)"),
        h("button.dd-btn.soft", { type: "button" }, "Đóng"));
      document.body.appendChild(ov);
    };
    const pngFile = () => new File([blob], fname(), { type: "image/png" });
    const canShare = () => { try { return !!(blob && navigator.canShare && navigator.share && navigator.canShare({ files: [pngFile()] })); } catch (e) { return false; } };
    const fallback = () => (isIOS ? showFull() : fileDownload());
    const share = async () => {
      if (!canShare()) { fallback(); return; }
      try { await navigator.share({ files: [pngFile()] }); }
      catch (e) { if (e && e.name !== "AbortError") fallback(); }
    };
    /* Tải về: máy tính/Android tải file PNG; iPhone mở bảng chia sẻ để chọn "Lưu hình ảnh" vào Ảnh */
    const download = () => { if (isIOS) share(); else fileDownload(); };
    const chk = (key, label) => h("label.dd-chk", h("input", { type: "checkbox", checked: !!o[key], onchange: e => { o[key] = e.target.checked; saveC(); render(); } }), h("span", label));
    const pick = list.length > 1 ? seg(list.slice(-4).map(x => [x, "Khoá " + x.n]), c, v => { c = v; render(); }) : null;
    let tmr = 0, ftmr = 0, ready = false;
    /* sửa học phí khoá mới ngay trong phiếu: đổi luôn học phí đã lưu của bạn này (khoá sau lấy số mới);
       số tiền các khoá đã đóng không đổi */
    const feeBox = field("Học phí khoá mới",
      moneyInput(+l.fee || 0, v => {
        if (!ready || v == null || v < 0 || v === +l.fee) return;
        clearTimeout(ftmr);
        ftmr = setTimeout(() => { l.fee = v; saveL(l); render(); draw(); }, 500);
      }, "vd: 2tr4"),
      h("div.dd-help", "Sửa ở đây là đổi học phí của bạn này cho khoá mới và các khoá sau. Số tiền các khoá đã đóng giữ nguyên."));
    ready = true;
    ddModal(close => h("div",
      h("h3", "📥 Phiếu gửi phụ huynh · " + l.name),
      pick,
      h("div.dd-slipwrap", img, note),
      isIOS ? h("div.dd-help", { style: "text-align:center;margin-top:-4px" }, "Trên iPhone: bấm 📥 Tải về rồi chọn “Lưu hình ảnh”, hoặc nhấn giữ ảnh phiếu → Thêm vào Ảnh.") : null,
      h("div.dd-slipopts",
        chk("why", "Ghi lý do dời"), chk("fee", "Ghi học phí khoá mới"),
        feeBox,
        field("Lời nhắn ngắn (không bắt buộc)", h("input", { maxlength: 90, placeholder: "VD: Bé phát âm tiến bộ lắm ạ!", oninput: e => { msg = e.target.value; clearTimeout(tmr); tmr = setTimeout(render, 300); } })),
        field("Ký tên (lưu cho lần sau)", h("input", { maxlength: 30, value: o.sign || "", placeholder: "VD: Cô Thảo", oninput: e => { o.sign = e.target.value; clearTimeout(tmr); tmr = setTimeout(() => { saveC(); render(); }, 400); } }))),
      h("div.dd-foot",
        h("button.dd-btn.soft", { onclick: close }, "Đóng"),
        navigator.share ? h("button.dd-btn.lav", { onclick: share }, "📤 Gửi") : null,
        h("button.dd-btn.pink", { onclick: download }, "📥 Tải về"))));
    render();
  }

  /* Viết hoa thường thống nhất khi hiển thị (không đổi dữ liệu đã lưu): "LỚP 4" -> "Lớp 4", "GLOBAL 7" -> "Global 7" */
  const KEEP_CAPS = new Set(["IELTS", "TOEIC", "TOEFL", "KET", "PET", "FCE", "CAE", "YLE", "SAT", "GCSE", "ESL", "EFL", "HSK", "IT", "AI", "TA"]);
  const tidy = v => String(v || "").replace(/\s+/g, " ").trim().split(" ").map(w =>
    /\p{L}/u.test(w) && w.length > 1 && w === w.toUpperCase() && w !== w.toLowerCase() && !KEEP_CAPS.has(w)
      ? w.charAt(0) + w.slice(1).toLowerCase() : w).join(" ");
  const keyOf = v => (L.plain ? L.plain(v) : String(v || "").toLowerCase().replace(/\s+/g, " ").trim());
  function bookLine(l) {
    const g = tidy(l.group), b = tidy(l.book);
    const parts = [g, b && !g.toLowerCase().includes(b.toLowerCase()) ? b : ""].filter(Boolean);
    return parts.length ? h("div.dd-book", (l.book ? "📘 " : "🏷️ ") + parts.join(" · ")) : null;
  }
  const BOOKS = ["Global Success", "Get Ready for Flyers", "Family and Friends", "Giao tiếp"];

  /* ---------- Thêm / sửa học viên ---------- */
  function editLearner(src) {
    const isNew = !src;
    const l = fixLearner(JSON.parse(JSON.stringify(src || { id: uid("hv"), created: today(), avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)] })));
    let fee = l.fee || null;
    const warnBox = h("div");
    const schedBox = h("div");
    const grpNew = h("div.dd-addrow.hidden");
    const grpSel = h("select", { onchange: e => { if (e.target.value === "__new") { grpNew.classList.remove("hidden"); grpNew.querySelector("input").focus(); } else { l.group = e.target.value; grpNew.classList.add("hidden"); } } });
    function fillGroups() {
      grpSel.innerHTML = "";
      const gs = [...new Set(S.cfg.groups.concat(l.group ? [l.group] : []))];
      grpSel.append(h("option", { value: "" }, "— Chưa chọn —"), gs.map(g => h("option", { value: g, selected: g === l.group }, g)), h("option", { value: "__new" }, "＋ Thêm khối / lớp mới…"));
    }
    const addGrp = () => { const inp = grpNew.querySelector("input"), g = inp.value.trim().slice(0, 60); if (!g) return; if (!S.cfg.groups.includes(g)) { S.cfg.groups.push(g); saveC(); } l.group = g; inp.value = ""; grpNew.classList.add("hidden"); fillGroups(); };
    grpNew.append(h("input", { type: "text", maxlength: 60, placeholder: "Tên khối / lớp mới", onkeydown: e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); addGrp(); } } }), h("button.dd-btn.soft.sm", { type: "button", onclick: addGrp }, "＋ Thêm"));
    fillGroups();
    const avBox = h("div.dd-avpick");
    const avPrev = avImg(l.avatar);
    AVATARS.forEach(id => avBox.append(h("button" + (id === l.avatar ? ".on" : ""), { type: "button", onclick: e => { l.avatar = id; avPrev.src = avSrc(id); avBox.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === e.currentTarget)); } }, h("img", { src: avSrc(id), alt: "", loading: "lazy" }))));

    function checkSched() {
      warnBox.innerHTML = "";
      const msgs = [];
      l.sched.forEach(x => {
        const s = toMin(x.t); if (s == null) return;
        const e = s + (+l.len || 60), lim = endLimit(+x.d);
        if (e > lim) msgs.push(DAY_LONG[x.d] + " " + x.t + ": học " + l.len + " phút sẽ kết thúc lúc " + fromMin(e) + ", trễ hơn giờ cô nghỉ (" + fromMin(lim) + ").");
        if (s < startLimit()) msgs.push(DAY_LONG[x.d] + " " + x.t + ": sớm hơn giờ bắt đầu trong Cài đặt (" + S.cfg.dayStart + ").");
        blocks(+x.d, l.id).forEach(b => { if (s < b.e && b.s < e) msgs.push(DAY_LONG[x.d] + " " + x.t + ": trùng giờ với " + b.l.name + " (" + fromMin(b.s) + "–" + fromMin(b.e) + ")."); });
      });
      msgs.forEach(m => warnBox.append(h("div.dd-warn", { style: "margin-top:6px" }, "⚠️ " + m)));
    }
    function drawSched() {
      schedBox.innerHTML = "";
      l.sched.forEach((x, i) => schedBox.append(h("div.dd-schedrow",
        h("select", { onchange: e => { x.d = +e.target.value; checkSched(); } }, DAYS.map(d => h("option", { value: d, selected: +x.d === d }, DAY_LONG[d]))),
        h("input", { type: "time", value: x.t, step: 900, onchange: e => { x.t = e.target.value; checkSched(); } }),
        h("button.dd-x", { type: "button", title: "Bỏ buổi này", onclick: () => { l.sched.splice(i, 1); drawSched(); } }, "✕"))));
      schedBox.append(h("button.dd-btn.soft.sm", { type: "button", style: "margin-top:8px", onclick: () => { const last = l.sched[l.sched.length - 1]; l.sched.push({ d: last ? (last.d === 6 ? 0 : last.d === 0 ? 1 : last.d + 1) : 1, t: last ? last.t : "18:00" }); drawSched(); } }, "＋ Thêm buổi trong tuần"));
      checkSched();
    }
    drawSched();

    ddModal(close => h("div",
      h("h3", isNew ? "＋ Thêm học viên" : "Sửa thông tin"),
      h("div.dd-form",
        h("div.row", { style: "gap:12px;flex-wrap:nowrap" }, avPrev, h("div.grow", field("Tên học viên", h("input", { type: "text", value: l.name, maxlength: 60, placeholder: "vd: Bé Na, chị Hoa…", oninput: e => { l.name = e.target.value; } })))),
        h("div", h("span.dd-lab", "Chọn hình đại diện"), avBox),
        field("Khối / lớp", grpSel), grpNew,
        field("Giáo trình", h("input", { type: "text", value: l.book || "", maxlength: 60, list: "ddBooks", placeholder: "vd: Global Success, Get Ready for Flyers…", oninput: e => { l.book = e.target.value; } }),
          h("datalist", { id: "ddBooks" }, [...new Set(BOOKS.concat(S.learners.map(x => x.book).filter(Boolean)))].map(b => h("option", { value: b })))),
        h("div.dd-help", { style: "margin-top:-6px" }, "Hiện ngay dưới tên học viên."),
        h("div.dd-two",
          h("div", h("span.dd-lab", "Hình thức"), seg([["online", "💻 Online"], ["offline", "🏡 Offline"]], l.mode, v => { l.mode = v; })),
          h("div", h("span.dd-lab", "Mỗi buổi"), seg([[60, "60 phút"], [90, "90 phút"]], +l.len || 60, v => { l.len = v; checkSched(); }))),
        field("Học phí mỗi khoá 8 buổi", moneyInput(fee, v => { fee = v; })),
        h("div", h("span.dd-lab", "Lịch học thường ngày"), schedBox, warnBox, h("div.dd-help", "Lịch này dùng để tự hiện ngày các buổi tiếp theo và tính giờ trống trong tuần.")),
        isNew || (l.courses.length === 1 && !lastC(l).s.length && !lastC(l).ps) ? field("Ngày học buổi 1 (không bắt buộc)", h("input", { type: "date", value: lastC(l).ps || "", onchange: e => { const c = lastC(l); if (e.target.value) c.ps = e.target.value; else delete c.ps; } })) : null,
        field("Ghi chú", h("textarea", { rows: 2, placeholder: "vd: số Zalo phụ huynh, mục tiêu học…", oninput: e => { l.note = e.target.value; } }, l.note || ""))),
      h("div.dd-foot",
        h("button.dd-btn.soft", { onclick: close }, "Huỷ"),
        h("button.dd-btn.pink", { onclick: () => {
          l.name = String(l.name || "").trim().slice(0, 60);
          l.book = String(l.book || "").trim().slice(0, 60);
          if (!l.name) { toast("Nhập tên học viên nhé"); return; }
          if (fee == null) { toast("Kiểm tra lại học phí nhé"); return; }
          l.fee = fee; l.note = String(l.note || "").slice(0, 500);
          l.sched = l.sched.filter(x => toMin(x.t) != null);
          const i = S.learners.findIndex(x => x.id === l.id);
          if (i >= 0) S.learners[i] = l; else S.learners.push(l);
          saveL(l); close(); draw();
          toast(isNew ? "Đã thêm " + l.name + " ✓" : "Đã lưu ✓");
        } }, isNew ? "＋ Thêm" : "Lưu"))), { wide: true, sticky: true });
  }

  /* ---------- Sửa dữ liệu bị trùng ---------- */
  const issueText = x => x.kind === "overlap" ? "Khoá " + x.c.n + " trùng " + x.n + " ngày với khoá " + x.p.n : "Ngày " + dm(x.m.d) + " vừa học vừa dời";
  const courseSummary = c => [
    "Đã học (" + c.s.length + "): " + (sDates(c).map(dm).join(", ") || "chưa có"),
    "Ngày dời: " + ((c.mv || []).map(m => dm(m.d) + (m.r ? " (" + m.r + ")" : "")).join(", ") || "không có"),
    c.paid ? "Đã đóng " + money(c.paid.a) + " ngày " + dmy(c.paid.d) : "Chưa đóng tiền"];
  function fixModal(l) {
    const is = issues(l);
    if (!is.length) { toast("Dữ liệu đã ổn ✓"); draw(); return; }
    const x = is[0];
    const before = JSON.parse(JSON.stringify(l.courses));
    const done = msg => {
      l.courses.forEach((c, i) => { c.n = i + 1; });
      saveL(l); draw();
      const b = h("button.dd-undo", { onclick: () => { l.courses = before; saveL(l); draw(); toast("Đã hoàn tác"); } }, "Hoàn tác");
      toast(h("span", msg + " ", b), 7000);
      if (issues(l).length) setTimeout(() => fixModal(l), 300);
    };
    const box = (title, c) => h("div.dd-course", h("b", title), courseSummary(c).map(t => h("div.ln", t)));
    if (x.kind === "overlap") {
      const { c, p } = x, bothPaid = c.paid && p.paid;
      ddModal(close => h("div",
        h("h3", avImg(l.avatar, "sm"), "Sửa khoá trùng · " + l.name),
        h("div.dd-help", { style: "margin-top:-6px" }, "Khoá " + c.n + " có " + x.n + " buổi trùng ngày với khoá " + p.n + ". Một ngày chỉ thuộc một khoá, nên cần giữ lại một bản."),
        box("Khoá " + p.n, p), box("Khoá " + c.n + " (ghi sau)", c),
        bothPaid ? h("div.dd-warn", "Cả hai khoá đều có ghi đóng tiền, nên mình không tự gộp. Cô bỏ ghi nhận đóng tiền ở khoá bị dư trước, rồi sửa lại nhé.") : null,
        h("div.dd-foot", { style: "flex-wrap:wrap" },
          h("button.dd-btn.soft", { onclick: close }, "Để sau"),
          bothPaid ? null : h("button.dd-btn.soft", { onclick: () => {
            l.courses.splice(l.courses.indexOf(c), 1); close(); done("Đã xoá khoá " + c.n + ", giữ nguyên khoá " + p.n + " ✓");
          } }, "Xoá khoá " + c.n + ", giữ khoá " + p.n),
          bothPaid ? null : h("button.dd-btn.pink", { onclick: () => {
            p.s = c.s; p.mv = c.mv || []; if (c.ps) p.ps = c.ps; p.start = firstD(p) || p.start;
            if (!p.paid && c.paid) p.paid = c.paid;
            l.courses.splice(l.courses.indexOf(c), 1); close(); done("Đã gộp thành khoá " + p.n + " ✓");
          } }, "Gộp: lấy buổi học của khoá " + c.n + (p.paid ? ", giữ tiền khoá " + p.n : "")))));
    } else {
      const { c, m } = x;
      ddModal(close => h("div",
        h("h3", avImg(l.avatar, "sm"), "Ngày " + dmy(m.d) + " · " + l.name),
        h("div.dd-help", { style: "margin-top:-6px" }, "Ngày này đang vừa là buổi đã học vừa là ngày dời" + (m.r ? " (" + m.r + ")" : "") + " ở khoá " + c.n + ". Hôm đó thật ra thế nào?"),
        h("div.dd-acts", { style: "margin:10px 0 4px" },
          h("button.dd-btn.mint", { onclick: () => { c.mv = c.mv.filter(y => y !== m); close(); done("Đã giữ " + dm(m.d) + " là buổi đã học ✓"); } }, "✓ Có học"),
          h("button.dd-btn.lav", { onclick: () => { const j = c.s.findIndex(y => y.d === m.d); if (j >= 0) c.s.splice(j, 1); close(); done("Đã giữ " + dm(m.d) + " là ngày dời ✓"); } }, "↻ Không học, đã dời")),
        h("div.dd-foot", h("button.dd-btn.soft", { onclick: close }, "Để sau"))));
    }
  }

  /* ---------- Chi tiết học viên: các khoá, buổi, ngày dời, tiền ---------- */
  function detail(l0) {
    const l = byId(l0.id) || l0;
    const a0 = active(l), courses = (a0.virtual ? l.courses.concat([a0]) : l.courses).slice().reverse();
    ddModal(close => h("div",
      h("div.dd-top", { style: "margin-bottom:12px" }, avImg(l.avatar),
        h("div.grow", h("div.dd-name", l.name), bookLine(l), h("div.dd-meta",
          h("span.dd-tag" + (l.mode === "offline" ? ".off" : ""), l.mode === "offline" ? "Offline" : "Online"),
          h("span.dd-tag.len", (l.len || 60) + " phút"),
          h("span.dd-tag.grp", money(l.fee) + " / 8 buổi")))),
      (l.sched || []).length ? h("div.dd-help", "Lịch: " + l.sched.map(x => DAY_LONG[x.d] + " " + x.t).join(" · ")) : null,
      l.note ? h("div.dd-help", { style: "white-space:pre-wrap" }, "Ghi chú: " + l.note) : null,
      h("div.dd-sec", { style: "margin-top:12px" }, h("h3", "Các khoá học")),
      issues(l).length ? h("button.dd-fix", { onclick: () => { close(); fixModal(l); } }, "⚠️ Dữ liệu các khoá bị trùng · bấm để sửa") : null,
      courses.map(c => h("div.dd-course",
        h("div.row.space", h("b", "Khoá " + c.n + " · " + c.s.length + "/8 buổi"),
          null),
        payBox(l, c, close),
        c.s.length ? h("div.ln", h("span.k", "Đã học"), c.s.map((s, i) => h("button.dd-link", { style: "text-decoration:none", title: s.note || "", onclick: () => { close(); editSession(l, c, i); } }, dm(s.d) + (s.note ? "*" : "")))) : null,
        c.mv.length ? h("div.ln", h("span.k", "Dời lịch"), h("span", c.mv.map(m => dm(m.d) + (m.r ? " (" + m.r + ")" : "")).join(", "))) : null,
        c.mv.length ? h("div.ln", h("button.dd-link", { onclick: () => { close(); editMoves(l, c); } }, "Sửa ngày dời")) : null,
        null)),
      h("div.dd-foot",
        h("button.dd-btn.soft.left", { onclick: async () => {
          if (!(await confirmBox("Xoá hẳn thẻ của " + l.name + "? Toàn bộ buổi học và tiền đã ghi của em này sẽ mất (nên tải bản sao lưu ở Cài đặt trước).", "Xoá hẳn"))) return;
          S.learners = S.learners.filter(x => x.id !== l.id); persist("D:" + l.id, () => store.delLearner(l.id)); persist("L:" + l.id, () => Promise.resolve()); close(); draw(); toast("Đã xoá");
        } }, "🗑 Xoá"),
        h("button.dd-btn.soft", { onclick: () => { l.off = !l.off; saveL(l); close(); draw(); toast(l.off ? "Đã chuyển sang tạm nghỉ" : "Đã cho học lại"); } }, l.off ? "▶ Học lại" : "⏸ Tạm nghỉ"),
        h("button.dd-btn.soft", { onclick: () => { close(); slipModal(l); } }, "📥 Phiếu"),
        h("button.dd-btn.lav", { onclick: () => { close(); editLearner(l); } }, "✏️ Sửa thông tin"))), { wide: true });
  }

  /* Xoá một ngày dời lỡ thêm dư: buổi đó tính lại theo lịch, các buổi đã học phía sau lùi về lấp chỗ */
  async function delMove(l, c, m) {
    if (!(await confirmBox("Xoá ngày dời " + dmy(m.d) + (m.r ? " (" + m.r + ")" : "") + "? Buổi đó sẽ tính lại theo lịch học.", "Xoá ngày dời"))) return;
    const snap = snapC(c);
    const d = m.d;
    c.mv = (c.mv || []).filter(x => x !== m);
    let r = { moved: 0, future: [] };
    if (!m.to && (l.sched || []).length) {
      const j = c.s.findIndex(x => x.d > d);
      if (j >= 0) r = reflowFrom(l, c, j, j > 0 ? c.s[j - 1].d : addDays(d, -1));
    }
    if (c.s.length) c.start = firstD(c);
    S.open[l.id] = true;
    saveL(l); draw();
    let msg = "Đã xoá ngày dời " + dm(d) + " ✓";
    if (r.moved) msg += " Các buổi sau đã lùi về theo lịch.";
    if (r.future.length) msg += " " + r.future.length + " buổi chưa tới nên thành ngày dự kiến.";
    undoToast(l, c, snap, msg);
  }

  function editMoves(l, c) {
    const rows = (c.mv || []).map(m => ({ m, d: m.d, r: m.r || "" }));
    ddModal(close => h("div", h("h3", "Ngày dời · khoá " + c.n),
      h("div.dd-help", { style: "margin:-6px 0 10px" }, "Sửa ngày hoặc lý do. Muốn bỏ hẳn một ngày dời thì bấm 🗑."),
      rows.length ? rows.map(x => h("div.dd-schedrow", { style: "grid-template-columns:1fr 1.4fr auto" },
        h("input", { type: "date", value: x.d, onchange: e => { x.d = e.target.value; } }),
        h("input", { type: "text", value: x.r, placeholder: "Lý do", oninput: e => { x.r = e.target.value.slice(0, 120); } }),
        h("button.dd-x", { title: "Xoá ngày dời này", onclick: () => { close(); delMove(l, c, x.m); } }, "🗑"))) : h("div.dd-help", "Không còn ngày dời nào."),
      h("div.dd-foot",
        h("button.dd-btn.soft", { onclick: close }, "Đóng"),
        h("button.dd-btn.lav", { onclick: () => {
          rows.forEach(x => { if (x.d) x.m.d = x.d; x.m.r = x.r.trim(); });
          c.mv.sort((x, y) => String(x.d).localeCompare(String(y.d)));
          S.open[l.id] = true; saveL(l); close(); draw(); toast("Đã lưu ✓");
        } }, "Lưu"))), { sticky: true });
  }

  /* ============================================================
     7. Giờ trống trong tuần
     ============================================================ */
  function viewSlots(box) {
    if (S.day == null) S.day = new Date().getDay();
    const start = startLimit();
    const hoursOf = day => { const out = []; for (let m = start; m + 60 <= endLimit(day); m += 60) out.push(m); return out; };
    const busyAt = (day, m) => blocks(day).filter(b => b.s < m + 60 && m < b.e);
    const noteKey = (day, m) => day + "|" + fromMin(m);
    const freeCount = day => hoursOf(day).filter(m => !busyAt(day, m).length).length;

    const p1 = h("div.dd-panel");
    p1.append(h("div.dd-sec", h("h3", "🗓️ Giờ trống"), h("span.dd-help", "Từ " + S.cfg.dayStart + " · T2–T7 nghỉ lúc " + S.cfg.endWeek + " · CN lúc " + S.cfg.endSun)));
    p1.append(h("div.dd-days", DAYS.map(d => h("button" + (S.day === d ? ".on" : ""), { onclick: () => { S.day = d; draw(); } }, h("b", DAY_SHORT[d]), h("small", freeCount(d) + " giờ trống")))));
    const day = S.day;
    const list = h("div");
    hoursOf(day).forEach(m => {
      const bs = busyAt(day, m);
      const key = noteKey(day, m);
      if (bs.length) {
        list.append(h("div.dd-slot.busy", h("div.t", fromMin(m) + "–" + fromMin(m + 60)),
          h("div.dd-who", bs.map(b => h("span" + (b.l.mode === "offline" ? ".off" : "") + (bs.length > 1 ? ".clash" : ""), avImg(b.l.avatar, "xs"), b.l.name + " · " + fromMin(b.s) + "–" + fromMin(b.e))))));
      } else {
        const v = S.cfg.slotNotes[key] || "";
        const inp = h("input" + (v ? ".has" : ""), { type: "text", value: v, maxlength: 120, placeholder: "Trống · ghi chú…" });
        inp.addEventListener("change", () => { const t = inp.value.trim(); if (t) S.cfg.slotNotes[key] = t; else delete S.cfg.slotNotes[key]; inp.classList.toggle("has", !!t); saveC(); });
        list.append(h("div.dd-slot", h("div.t", fromMin(m) + "–" + fromMin(m + 60)), inp));
      }
    });
    p1.append(h("div", { style: "font-weight:800;margin:4px 0 2px" }, DAY_LONG[day]), list);

    /* bảng cả tuần: mỗi buổi là một khối đặt đúng giờ bắt đầu, cao đúng độ dài buổi */
    const p2 = h("div.dd-panel");
    const allB = DAYS.flatMap(d => blocks(d));
    const g0 = Math.min(start, ...allB.map(b => Math.floor(b.s / 60) * 60));
    const wkEnd = Math.max(...DAYS.map(endLimit), ...allB.map(b => Math.ceil(b.e / 60) * 60));
    const K = 0.8, px = m => Math.round((m - g0) * K) + "px";
    const hourMarks = []; for (let m = g0; m <= wkEnd; m += 60) hourMarks.push(m);
    const lanes = bs => {               /* buổi trùng giờ thì đứng cạnh nhau */
      let grp = [], gEnd = -1;
      const flush = () => { const n = Math.max(...grp.map(x => x.lane)) + 1; grp.forEach(x => { x.n = n; }); grp = []; };
      bs.forEach(b => {
        if (b.s >= gEnd && grp.length) flush();
        const used = new Set(grp.filter(x => x.e > b.s).map(x => x.lane));
        let k = 0; while (used.has(k)) k++;
        b.lane = k; grp.push(b); gEnd = Math.max(gEnd, b.e);
      });
      if (grp.length) flush();
      return bs;
    };
    const col = d => {
      const go = () => { S.day = d; draw(); };
      const c = h("div.dd-wkcol", { title: "Xem " + DAY_LONG[d], onclick: go });
      if (endLimit(d) < wkEnd) c.append(h("div.dd-wkoff", { style: "top:" + px(endLimit(d)) + ";height:" + Math.round((wkEnd - endLimit(d)) * K) + "px" }));
      hourMarks.forEach(m => {
        const note = S.cfg.slotNotes[noteKey(d, m)];
        if (note && m + 60 <= endLimit(d) && !busyAt(d, m).length) c.append(h("div.dd-wknote", { style: "top:" + px(m), title: note }, "✎ " + note));
      });
      lanes(blocks(d).map(b => Object.assign({}, b))).forEach(b => {
        const w = 100 / b.n;
        c.append(h("div.dd-wkb" + (b.l.mode === "offline" ? ".off" : "") + (b.n > 1 ? ".clash" : ""), {
          style: "top:" + px(b.s) + ";height:" + Math.max(18, Math.round((b.e - b.s) * K) - 2) + "px;left:calc(" + (b.lane * w) + "% + 2px);width:calc(" + w + "% - 4px)",
          title: b.l.name + " · " + fromMin(b.s) + "–" + fromMin(b.e)
        }, h("b", tidy(b.l.name).split(" ").pop()), h("small", fromMin(b.s) + "–" + fromMin(b.e))));
      });
      return c;
    };
    const H = Math.round((wkEnd - g0) * K) + "px";
    p2.append(h("div.dd-sec", h("h3", "Cả tuần"), h("span.dd-help", "Mỗi khối là một buổi, đặt đúng giờ học")),
      h("div.dd-week2",
        h("div.dd-wkhead", h("span"), DAYS.map(d => h("span", DAY_SHORT[d]))),
        h("div.dd-wkbody", { style: "height:" + H + ";--hr:" + (60 * K) + "px" },
          h("div.dd-wktimes", hourMarks.map(m => h("span", { style: "top:" + px(m) }, fromMin(m)))),
          DAYS.map(col))),
      h("div.dd-legend", h("span", h("i", { style: "background:var(--dd-sky)" }), "Buổi online"), h("span", h("i", { style: "background:var(--dd-peach)" }), "Buổi offline"), h("span", h("i", { style: "background:#F7F5FB;border:1px solid #ECE8F4" }), "Trống"), h("span", h("i", { style: "background:var(--dd-butter)" }), "Ghi chú")));
    box.append(p1, p2);
  }

  /* ============================================================
     8. Thu chi theo tháng
     ============================================================ */
  function viewMoney(box) {
    const ym = S.month, t = monthTotals(ym);
    const p1 = h("div.dd-panel");
    p1.append(
      h("div.dd-month", h("button.dd-round", { onclick: () => { S.month = addMonth(ym, -1); draw(); } }, "‹"), h("b", monthLabel(ym)), h("button.dd-round", { onclick: () => { S.month = addMonth(ym, 1); draw(); } }, "›")),
      h("div.dd-bal" + (t.bal < 0 ? ".neg" : ""), h("span", t.bal < 0 ? "Tháng này thiếu" : "Tháng này còn dư"), h("b", money(Math.abs(t.bal))),
        h("div.mini", h("span", "Thu ", h("em", money(t.inc))), h("span", "Chi ", h("i", money(t.out))))));
    const waiting = S.learners.filter(l => status(l) === "due");
    if (ym === thisMonth() && waiting.length) p1.append(h("div.dd-help", { style: "text-align:center;margin-top:8px" }, "Đang chờ thu: " + money(waiting.reduce((s, l) => s + (+l.fee || 0) * dueCourses(l).length, 0)) + " (" + waiting.map(l => l.name).join(", ") + ")"));

    /* biểu đồ 6 tháng */
    const p2 = h("div.dd-panel.dd-chart", h("div.dd-sec", h("h3", "6 tháng gần đây")), chart(ym));

    /* thu */
    const tu = tuitionIn(ym);
    const p3 = h("div.dd-panel",
      h("div.dd-sec", h("h3", "Thu vào"), h("button.dd-btn.soft.sm", { onclick: () => editItem("incomes", null) }, "＋ Thêm khoản thu")),
      h("div.dd-grp", h("span", "Học phí đã nhận"), h("span", money(t.tu))),
      tu.length ? tu.map(x => h("div.dd-money-row.edit", { onclick: () => detail(x.l) }, avImg(x.l.avatar, "sm"), h("div.nm", x.l.name, h("small", "Khoá " + x.c.n + " · nhận ngày " + dmy(x.c.paid.d))), h("div.v.in", "+" + money(x.v))))
        : h("div.dd-help", "Chưa ghi nhận học phí nào trong tháng này."),
      h("div.dd-grp", h("span", "Khoản thu khác"), h("span", money(t.oth))),
      itemRows("incomes", ym, "in"));

    /* chi */
    const p4 = h("div.dd-panel",
      h("div.dd-sec", h("h3", "Chi ra"), h("button.dd-btn.soft.sm", { onclick: () => editItem("expenses", null) }, "＋ Thêm khoản chi")),
      itemRows("expenses", ym, "out"),
      h("div.dd-total", h("span", "Tổng chi"), h("span", { style: "color:var(--dd-peach-d)" }, money(t.out))));
    box.append(p1, p2, p3, p4);
  }

  function itemRows(kind, ym, cls) {
    const items = S.cfg[kind];
    if (!items.length) return h("div.dd-help", kind === "incomes" ? "Chưa có khoản thu khác." : "Chưa có khoản chi nào. Bấm “＋ Thêm khoản chi”.");
    const groups = {};
    items.forEach(it => { const g = it.group || ""; (groups[g] = groups[g] || []).push(it); });
    const out = [];
    Object.keys(groups).sort((a, b) => (a === "") - (b === "") || a.localeCompare(b, "vi")).forEach(g => {
      const list = groups[g];
      const sum = list.reduce((s, it) => s + amountAt(it, ym), 0);
      if (g) out.push(h("div.dd-grp", h("span", g), h("span", money(sum))));
      list.forEach(it => {
        const v = amountAt(it, ym);
        const when = it.kind === "once" ? "Một lần · " + monthLabel(it.month || ym).toLowerCase() : "Hằng tháng" + (it.from ? " từ " + monthShort(it.from) + "/" + it.from.slice(0, 4) : "") + (it.to ? " đến hết " + monthShort(it.to) + "/" + it.to.slice(0, 4) : "");
        if (it.kind === "once" && it.month !== ym) return;          // khoản một lần chỉ hiện ở đúng tháng
        out.push(h("div.dd-money-row.edit" + (v ? "" : ".dim"), { onclick: () => editItem(kind, it) },
          h("div.nm", it.name, h("small", when)), h("div.v." + cls, v ? (cls === "in" ? "+" : "-") + money(v) : "—")));
      });
    });
    return out;
  }

  function chart(ym) {
    const months = []; for (let i = 5; i >= 0; i--) months.push(addMonth(ym, -i));
    const data = months.map(m => Object.assign({ m }, monthTotals(m)));
    const max = Math.max(1, ...data.map(d => Math.max(d.inc, d.out)));
    const W = 600, H = 210, top = 22, bot = 34, bw = 26, gap = W / months.length;
    const y = v => top + (H - top - bot) * (1 - v / max);
    const NS = "http://www.w3.org/2000/svg";
    const el = (tag, at, txt) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; };
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Thu và chi 6 tháng gần đây" });
    svg.append(el("line", { x1: 0, x2: W, y1: H - bot, y2: H - bot, stroke: "#ECE7F4", "stroke-width": 2 }));
    data.forEach((d, i) => {
      const cx = gap * i + gap / 2;
      svg.append(el("rect", { x: cx - bw - 2, y: y(d.inc), width: bw, height: Math.max(0, H - bot - y(d.inc)), rx: 7, fill: "#9FDDC3" }));
      svg.append(el("rect", { x: cx + 2, y: y(d.out), width: bw, height: Math.max(0, H - bot - y(d.out)), rx: 7, fill: "#FFC3A8" }));
      svg.append(el("text", { x: cx, y: Math.min(y(d.inc), y(d.out)) - 6, "text-anchor": "middle", "font-size": 13, fill: d.bal < 0 ? "#D9598A" : "#2E9C7C" }, (d.bal > 0 ? "+" : "") + moneyShort(d.bal)));
      svg.append(el("text", { x: cx, y: H - 12, "text-anchor": "middle", "font-size": 13.5, fill: d.m === ym ? "#2B3550" : "#8A92A8" }, monthShort(d.m)));
    });
    return h("div", svg, h("div.dd-legend", h("span", h("i", { style: "background:#9FDDC3" }), "Thu"), h("span", h("i", { style: "background:#FFC3A8" }), "Chi"), h("span", "Số trên cột: còn dư")));
  }

  /* thêm / sửa một khoản thu hoặc chi */
  function editItem(kind, src) {
    const isNew = !src, isExp = kind === "expenses";
    const it = JSON.parse(JSON.stringify(src || { id: uid(isExp ? "chi" : "thu"), name: "", group: "", kind: "monthly", amts: [], from: S.month, to: "", month: S.month }));
    const cur = amountAt(Object.assign({}, it, { kind: "monthly", from: "", to: "" }), S.month) || (it.amts[0] && it.amts[0].v) || null;
    let amt = cur, applyFrom = S.month;
    const groups = [...new Set(S.cfg[kind].map(x => x.group).filter(Boolean))];
    const fromBox = h("div");
    const monthlyBox = h("div.dd-two"), onceBox = h("div");
    const drawKind = () => { monthlyBox.classList.toggle("hidden", it.kind !== "monthly"); onceBox.classList.toggle("hidden", it.kind !== "once"); fromBox.classList.toggle("hidden", isNew || it.kind !== "monthly"); };
    monthlyBox.append(
      field("Bắt đầu từ tháng", h("input", { type: "month", value: it.from || "", onchange: e => { it.from = e.target.value; } })),
      field("Đến hết tháng (để trống = không hết hạn)", h("input", { type: "month", value: it.to || "", onchange: e => { it.to = e.target.value; } })));
    onceBox.append(field("Tháng", h("input", { type: "month", value: it.month || S.month, onchange: e => { it.month = e.target.value; } })));
    fromBox.append(field("Số tiền mới áp dụng từ tháng", h("input", { type: "month", value: applyFrom, onchange: e => { applyFrom = e.target.value; } })),
      h("div.dd-help", "Các tháng trước đó giữ số tiền cũ, nên số dư các tháng đã qua không bị đổi."));
    const dl = h("datalist#dd-grps", groups.map(g => h("option", { value: g })));
    drawKind();
    ddModal(close => h("div",
      h("h3", (isNew ? "＋ " : "") + (isExp ? (isNew ? "Thêm khoản chi" : "Sửa khoản chi") : (isNew ? "Thêm khoản thu" : "Sửa khoản thu"))),
      h("div.dd-form",
        field("Tên khoản", h("input", { type: "text", value: it.name, maxlength: 60, placeholder: isExp ? "vd: Tiền điện, Canva…" : "vd: Dạy thêm cuối tuần…", oninput: e => { it.name = e.target.value; } })),
        field("Số tiền", moneyInput(amt, v => { amt = v; })),
        h("div", h("span.dd-lab", "Loại"), seg([["monthly", "Hằng tháng"], ["once", "Một lần"]], it.kind, v => { it.kind = v; drawKind(); })),
        monthlyBox, onceBox, fromBox,
        isExp ? field("Nhóm (không bắt buộc)", h("input", { type: "text", list: "dd-grps", value: it.group || "", maxlength: 40, placeholder: "vd: Công cụ AI", oninput: e => { it.group = e.target.value.trim(); } }), dl) : null),
      h("div.dd-foot",
        !isNew ? h("button.dd-btn.soft.left", { onclick: async () => {
          if (!(await confirmBox("Xoá khoản “" + it.name + "”? Mọi tháng sẽ không còn khoản này. (Nếu chỉ thôi chi từ một tháng nào đó, hãy sửa “Đến hết tháng” thay vì xoá.)", "Xoá"))) return;
          S.cfg[kind] = S.cfg[kind].filter(x => x.id !== it.id); saveC(); close(); draw();
        } }, "🗑 Xoá") : null,
        h("button.dd-btn.soft", { onclick: close }, "Huỷ"),
        h("button.dd-btn.pink", { onclick: () => {
          it.name = String(it.name || "").trim().slice(0, 60);
          if (!it.name) { toast("Nhập tên khoản nhé"); return; }
          if (amt == null || amt < 0) { toast("Kiểm tra lại số tiền nhé"); return; }
          if (it.kind === "monthly" && it.to && it.from && it.to < it.from) { toast("Tháng kết thúc đang trước tháng bắt đầu"); return; }
          if (isNew || it.kind === "once") it.amts = [{ f: it.kind === "once" ? (it.month || S.month) : (it.from || S.month), v: amt }];
          else if (amt !== cur) { const f = applyFrom || S.month; it.amts = it.amts.filter(x => x.f !== f); it.amts.push({ f, v: amt }); it.amts.sort((a, b) => String(a.f).localeCompare(String(b.f))); if (it.from && f < it.from) it.from = f; }
          const i = S.cfg[kind].findIndex(x => x.id === it.id);
          if (i >= 0) S.cfg[kind][i] = it; else S.cfg[kind].push(it);
          saveC(); close(); draw(); toast("Đã lưu ✓");
        } }, "Lưu"))), { sticky: true });
  }

  /* ============================================================
     9. Cài đặt + sao lưu
     ============================================================ */
  function viewSettings(box) {
    const c = S.cfg;
    const tagEditor = (key, ph) => {
      const wrap = h("div");
      const drawT = () => {
        wrap.innerHTML = "";
        const inp = h("input", { type: "text", placeholder: ph, maxlength: 60 });
        const add = () => { const v = inp.value.trim(); if (!v) return; if (!c[key].includes(v)) { c[key].push(v); saveC(); } drawT(); };
        inp.addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); add(); } });
        wrap.append(h("div.dd-taglist", c[key].map((g, i) => h("span", g, h("button", { title: "Bỏ", onclick: () => { c[key].splice(i, 1); saveC(); drawT(); } }, "✕")))),
          h("div.dd-addrow", inp, h("button.dd-btn.soft.sm", { onclick: add }, "＋ Thêm")));
      };
      drawT(); return wrap;
    };
    const timeIn = (key) => h("input", { type: "time", value: c[key], step: 900, onchange: e => { if (e.target.value) { c[key] = e.target.value; saveC(); } } });
    let tpl = c.reminder;
    box.append(
      h("div.dd-panel", h("div.dd-sec", h("h3", "Khối / lớp")), tagEditor("groups", "vd: Lớp 6")),
      h("div.dd-panel", h("div.dd-sec", h("h3", "Lý do dời lịch hay dùng")), tagEditor("reasons", "vd: Học viên đi du lịch")),
      h("div.dd-panel", h("div.dd-sec", h("h3", "Khung giờ dạy")),
        h("div.dd-form", h("div.dd-two", field("Bắt đầu nhận lịch từ", timeIn("dayStart")), h("div")),
          h("div.dd-two", field("T2–T7: kết thúc muộn nhất", timeIn("endWeek")), field("Chủ nhật: kết thúc muộn nhất", timeIn("endSun"))),
          h("div.dd-help", "Khi thêm lịch học vượt giờ này, trang sẽ báo để cô biết."))),
      h("div.dd-panel", h("div.dd-sec", h("h3", "Mẫu tin nhắn nhắc đóng tiền")),
        h("textarea", { rows: 4, oninput: e => { tpl = e.target.value; }, onchange: () => { c.reminder = tpl.slice(0, 600); saveC(); } }, tpl),
        h("div.dd-help", "Chỗ tự điền: {ten} tên học viên, {hocphi} học phí, {tungay} {denngay} ngày buổi đầu và buổi cuối, {khoa} số khoá.")),
      h("div.dd-panel", h("div.dd-sec", h("h3", "Sao lưu dữ liệu")),
        h("div.dd-help", { style: "margin:-4px 0 10px" }, "Tải một file chứa toàn bộ học viên, buổi học, học phí và thu chi về máy. Khi cần, nhập lại file đó (học viên trùng sẽ được cập nhật, không nhân đôi)."),
        h("div.row", h("button.dd-btn.lav", { onclick: exportData }, "⬇️ Tải bản sao lưu"), h("button.dd-btn.soft", { onclick: importData }, "⬆️ Nhập từ file"))),
      isDemo() ? h("div.dd-help", { style: "margin-top:12px;text-align:center" }, "Đang ở chế độ thử: dữ liệu chỉ lưu trên trình duyệt này.") : null);
  }

  function exportData() {
    const data = { app: "little-sprout-diem-danh", v: 1, exported: new Date().toISOString(), cfg: S.cfg, learners: S.learners };
    const blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" });
    const a = h("a", { href: URL.createObjectURL(blob), download: "so-hoc-vien-" + today() + ".json" });
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    toast("Đã tải file sao lưu ✓");
  }
  function importData() {
    const inp = h("input", { type: "file", accept: ".json,application/json", style: "display:none" });
    inp.addEventListener("change", async () => {
      const f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
      let d; try { d = JSON.parse(await f.text()); } catch (e) { toast("File này không đọc được"); return; }
      if (!d || d.app !== "little-sprout-diem-danh") { toast("Đây không phải file sao lưu sổ học viên"); return; }
      const ls = Array.isArray(d.learners) ? d.learners.filter(x => x && x.id && x.name) : [];
      const inc = (d.cfg && Array.isArray(d.cfg.incomes)) ? d.cfg.incomes.length : 0, exp = (d.cfg && Array.isArray(d.cfg.expenses)) ? d.cfg.expenses.length : 0;
      const msg = "Nhập file này? " + [ls.length ? ls.length + " học viên" : "", inc ? inc + " khoản thu" : "", exp ? exp + " khoản chi" : ""].filter(Boolean).join(", ") + ". Mục trùng sẽ được thay bằng bản trong file, mục khác giữ nguyên.";
      if (!(await confirmBox(msg, "Nhập"))) return;
      ls.forEach(x => { const l = fixLearner(x); const i = S.learners.findIndex(y => y.id === l.id); if (i >= 0) S.learners[i] = l; else S.learners.push(l); saveL(l); });
      if (d.cfg && typeof d.cfg === "object") {
        ["incomes", "expenses"].forEach(k => (Array.isArray(d.cfg[k]) ? d.cfg[k] : []).forEach(it => { if (!it || !it.id) return; const i = S.cfg[k].findIndex(y => y.id === it.id); if (i >= 0) S.cfg[k][i] = it; else S.cfg[k].push(it); }));
        ["groups", "reasons"].forEach(k => (Array.isArray(d.cfg[k]) ? d.cfg[k] : []).forEach(g => { if (g && !S.cfg[k].includes(g)) S.cfg[k].push(g); }));
        if (d.cfg.slotNotes && typeof d.cfg.slotNotes === "object") Object.assign(S.cfg.slotNotes, d.cfg.slotNotes);
        ["dayStart", "endWeek", "endSun", "reminder"].forEach(k => { if (d.cfg[k]) S.cfg[k] = d.cfg[k]; });
        saveC();
      }
      draw(); toast("Đã nhập xong ✓");
    });
    document.body.appendChild(inp); inp.click();
  }

  /* cho phép trang xem trước gọi trực tiếp */
  L.dd = { draw, S, parseMoney, amountAt, monthTotals, drawSlip, slipModal };
})(window.LSE);
