/* Khu giáo viên: upload app, quản lý unit, tạo bài tập, báo cáo học viên, cài đặt */
(function (L) {
  const { $, h, esc, toast, modal, fmtDate, fmtDur, uid, slug } = L;
  const CFG = window.LSE_CONFIG;
  const GK = "lse_gh_v1", MK = "lse_manifest_override_v1";

  /* ============================================================
     GitHub: đọc/ghi file trong kho (kho chứa chính website này)
     ============================================================ */
  const gh = {
    cfg() {
      let saved = {}; try { saved = JSON.parse(localStorage.getItem(GK) || "{}"); } catch (e) { }
      const g = CFG.github || {};
      let owner = saved.owner || g.owner || "", repo = saved.repo || g.repo || "";
      if ((!owner || !repo) && /\.github\.io$/.test(location.hostname)) {
        owner = owner || location.hostname.split(".")[0];
        const seg = location.pathname.split("/")[1] || "";
        repo = repo || (seg && !/\.html?$/.test(seg) ? seg : owner + ".github.io");
      }
      return { owner, repo, branch: saved.branch || g.branch || "main", token: saved.token || "" };
    },
    save(c) { localStorage.setItem(GK, JSON.stringify(c)); },
    configured() { const c = gh.cfg(); return !!(c.owner && c.repo && c.token); },
    async api(path, opts) {
      const c = gh.cfg();
      /* cache: "no-store" → luôn đọc bản mới nhất từ GitHub, không dùng bản trình duyệt giữ lại ~1 phút (nguyên nhân lỗi "does not match" khi lưu liên tiếp) */
      const r = await fetch("https://api.github.com/repos/" + c.owner + "/" + c.repo + path, Object.assign({
        headers: { Authorization: "Bearer " + c.token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
        cache: "no-store"
      }, opts, opts && opts.body ? { body: JSON.stringify(opts.body) } : {}));
      if (r.status === 404) return null;
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        if (r.status === 401) throw new Error("GitHub từ chối token (sai hoặc hết hạn). Tạo lại token trong Cài đặt.");
        if (r.status === 403) throw new Error("GitHub chặn thao tác: token chưa có quyền 'Contents: Read and write' cho kho này. " + (data.message || ""));
        const err = new Error("GitHub: " + (data.message || r.status));
        /* 409/422 "does not match" = file vừa bị sửa ở nơi khác (hoặc lần lưu ngay trước) → cho phép đọc lại rồi thử lại */
        err.conflict = r.status === 409 || (r.status === 422 && /does not match|sha/i.test(data.message || ""));
        throw err;
      }
      return data;
    },
    async getFile(path) {
      const c = gh.cfg();
      return gh.api("/contents/" + path.split("/").map(encodeURIComponent).join("/") + "?ref=" + encodeURIComponent(c.branch));
    },
    /** ghi file. Nếu truyền sha (mã bản file lúc đọc) thì ghi đúng bản đó và ném lỗi err.conflict khi file đã đổi; không truyền thì tự lấy sha mới nhất (thử tối đa 3 lần) */
    async putFile(path, base64, message, sha) {
      const c = gh.cfg(), url = "/contents/" + path.split("/").map(encodeURIComponent).join("/");
      if (sha !== undefined) return gh.api(url, { method: "PUT", body: { message, content: base64, branch: c.branch, sha: sha || undefined } });
      for (let attempt = 0; ; attempt++) {
        const ex = await gh.getFile(path);
        try {
          return await gh.api(url, { method: "PUT", body: { message, content: base64, branch: c.branch, sha: ex ? ex.sha : undefined } });
        } catch (e) { if (attempt >= 2 || !e.conflict) throw e; await new Promise(r => setTimeout(r, 500 * (attempt + 1))); }
      }
    },
    async readManifest() {
      const f = await gh.getFile("data/manifest.json");
      if (!f) throw new Error("Không thấy data/manifest.json trong kho");
      return JSON.parse(L.base64ToText(f.content));
    },
    async writeManifest(m, msg) { L.normalizeUnits(m); return gh.putFile("data/manifest.json", L.textToBase64(JSON.stringify(m, null, 2) + "\n"), msg || "Cập nhật danh mục"); },
    async test() {
      const c = gh.cfg();
      const r = await gh.api("");
      if (!r) throw new Error("Không thấy kho " + c.owner + "/" + c.repo + " (sai tên, hoặc token không có quyền với kho này).");
      if (r.permissions && !r.permissions.push) throw new Error("Token chỉ đọc được. Cần quyền Contents: Read and write.");
      return r;
    }
  };
  L.gh = gh;

  /** sửa manifest: ghi lên GitHub nếu đã nối; nếu chưa thì lưu tạm trên máy này (để thử giao diện) */
  async function editManifest(fn, msg) {
    let m;
    if (!gh.configured()) {
      m = JSON.parse(JSON.stringify(await L.loadManifest()));
      fn(m); L.normalizeUnits(m);
      localStorage.setItem(MK, JSON.stringify(m)); if (L.state.liveSig) localStorage.setItem(MK + "_sig", L.state.liveSig);
    } else {
      /* đọc bản mới nhất + mã sha → áp dụng thay đổi → ghi đúng bản đó. Nếu trong lúc ấy file bị sửa (lần lưu liền trước, hoặc máy/hồ sơ khác) thì đọc lại và áp dụng lại, tối đa 4 lần */
      for (let attempt = 0; ; attempt++) {
        const f = await gh.getFile("data/manifest.json");
        if (!f) throw new Error("Không thấy data/manifest.json trong kho");
        m = JSON.parse(L.base64ToText(f.content));
        fn(m); L.normalizeUnits(m);
        try { await gh.putFile("data/manifest.json", L.textToBase64(JSON.stringify(m, null, 2) + "\n"), msg || "Cập nhật danh mục", f.sha); break; }
        catch (e) { if (!e.conflict || attempt >= 3) throw e; await new Promise(r => setTimeout(r, 500 * (attempt + 1))); }
      }
    }
    L.state.manifest = m;
    return m;
  }
  /* ============================================================
     Khung các tab
     ============================================================ */
  const TABS = [["home", "🌿 Tổng quan"], ["upload", "⬆️ Đăng app"], ["content", "🗂️ Giáo trình & unit"], ["hw", "📝 Bài tập"], ["images", "🖼️ Hình"], ["students", "👥 Học viên"], ["dd", "🌸 Điểm danh & thu chi"], ["report", "📊 Báo cáo học viên"], ["speak", "🎤 Chấm Speaking"], ["present", "📚 Trình chiếu"], ["zh", "🀄 Tự học tiếng Trung"], ["settings", "⚙️ Cài đặt"]];
  /* ---------- Trình chiếu (bài giảng dạng slide, gói bài .zip mở ngay trên máy cô) ---------- */
  function tPresent(body) {
    body.append(h("div.card", { style: "padding:20px;margin-bottom:16px" },
      h("h2", { style: "margin-top:0" }, "🎓 Lớp học"),
      h("p", "Dạy và sửa bài ngay trên web: chọn bài theo Starters, Movers, Flyers, bấm Dạy để chiếu lên TV, bấm Sửa bài để đổi chữ, đổi hình, ẩn hoặc thêm hoạt động. Bài sửa tự lưu vào Drive của cô."),
      h("p.small.muted", "Nội dung bài (tranh sách, lời bài nghe, audio) nằm trong thư mục LittleSprout_LopHoc trong Drive của cô, chỉ mở được bằng mật khẩu cô."),
      h("a.btn", { href: "lop-hoc.html", target: "_blank", rel: "noopener" }, "▶ Mở Lớp học")));
    body.append(h("div.card", { style: "padding:20px" },
      h("h2", { style: "margin-top:0" }, "📚 Bài trình chiếu"),
      h("p", "Mở bài trình chiếu Flyers (Listening, Reading & Writing, Speaking) trên máy chiếu: phím mũi tên chuyển slide, R hiện đáp án, S nghe lại từng câu và cho chạy chậm."),
      h("p.small.muted", "Lần đầu, cô bấm ➕ Thêm gói bài và chọn file .zip của từng Test. Gói bài chỉ mở trong trình duyệt của máy này, không tải lên website, nên tranh sách và lời bài nghe không ai khác xem được. File MP3 cũng chọn trên máy như vậy."),
      h("a.btn.mint", { href: "trinh-chieu.html", target: "_blank", rel: "noopener" }, "▶ Mở trình chiếu")));
  }

  async function teacherView(tab, rest) {
    L.show(h("div.center.muted", h("span.spinner")));
    await L.loadManifest();
    const body = h("div");
    const tabs = h("div.tabs", TABS.map(([id, t]) => h("button" + (tab === id || (tab === "hw-edit" && id === "hw") ? ".on" : ""), { onclick: () => L.go("/teacher/" + id) }, t)));
    L.show(h("h1", { style: "font-size:30px;margin-bottom:12px" }, "Khu của cô " + CFG.teacherName), tabs, body);
    const fn = { home: tHome, upload: tUpload, content: tContent, hw: tHwList, "hw-edit": tHwEdit, students: tStudents, images: tImages, report: tReport, speak: (b, r) => L.speakTab(b, r), zh: (b, r) => L.zhTab(b, r), present: tPresent, dd: (b, r) => L.ddTab(b, r), settings: tSettings }[tab];
    if (!fn) { body.append(h("div.card.empty", "Không có mục này.")); return; }
    try { await fn(body, rest || []); } catch (e) { console.error(e); body.append(h("div.card", h("div.err", e.message))); }
  }
  L.teacherView = teacherView;

  const selCur = (m, val, onchange, withEmpty) => h("select", { onchange: e => onchange(e.target.value) }, withEmpty ? h("option", { value: "" }, withEmpty) : null, m.curricula.map(c => h("option", { value: c.id, selected: c.id === val }, L.curLabel ? L.curLabel(c) : c.name)));
  const selUnit = (c, val, onchange) => h("select", { onchange: e => onchange(e.target.value) }, h("option", { value: "", selected: !val }, "Chưa phân unit"), ((c && c.units) || []).map(u => h("option", { value: u.id, selected: u.id === val }, u.name)));

  /* ---------- Tổng quan ---------- */
  async function tHome(body) {
    const m = L.state.manifest;
    let hwList = []; try { hwList = await L.loadHw(true); } catch (e) { }
    const step = (ok, title, text, link) => h("div.item", h("div.ic." + (ok ? "tint0" : "tint3"), ok ? "✅" : "👉"), h("div.grow", h("b", title), h("div.small.muted", text)), link);
    body.append(
      h("div.card", h("h3", { style: "margin-bottom:6px" }, "Thiết lập"),
        step(!L.api.isDemo(), "Kết nối Google Sheets (lưu lịch sử & bài tập)", L.api.isDemo() ? "Đang ở chế độ DEMO: dữ liệu chỉ nằm trong trình duyệt này. Làm theo HUONG-DAN.md bước 3." : "Đã kết nối. Lịch sử chơi và bài nộp được ghi vào Google Sheets của cô."),
        step(gh.configured(), "Kết nối GitHub (đăng app lên web)", gh.configured() ? "Đã nhập token. Cô có thể đăng app ở tab 'Đăng app'." : "Chưa nhập token. Vào Cài đặt để dán token, sau đó cô đăng app ngay trên web.", h("a.btn.sm", { href: "#/teacher/settings" }, "Cài đặt"))),
      h("div.card", h("h3", { style: "margin-bottom:6px" }, "Nội dung hiện có"),
        h("div.row", h("span.pill.sky", m.curricula.length + " giáo trình"), h("span.pill.mint", m.curricula.reduce((a, c) => a + (c.units || []).length, 0) + " unit"), h("span.pill.peach", (m.apps || []).length + " app/game"), h("span.pill.butter", hwList.length + " bài tập")),
        h("div.row", { style: "margin-top:14px" }, h("a.btn", { href: "#/teacher/upload" }, "⬆️ Đăng app mới"), h("a.btn.peach", { href: "#/teacher/hw-edit/new" }, "📝 Tạo bài tập"), h("a.btn.sky", { href: "#/teacher/report" }, "📊 Xem báo cáo"))));
  }

  /* ---------- Đăng app / tài liệu / video ---------- */
  const flatT = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase().replace(/\s+/g, " ").trim();
  const KIND_LABEL = { app: "App/game HTML", doc: "Tài liệu", video: "Video", audio: "Âm thanh", image: "Hình" };
  const mbText = n => (n / 1048576).toFixed(n < 1048576 * 10 ? 2 : 1) + " MB";
  /** hỏi cô khi đăng trùng: thay thế bản cũ / giữ cả hai / huỷ. Trả {mode, entry} hoặc null */
  function askDup(dups, name, size, m, canReplace) {
    return new Promise(res => {
      let which = 0, closed = false;
      modal(close => {
        const fin = v => { if (closed) return; closed = true; close(); res(v); };
        const where = a => { const c = (m.curricula || []).find(x => x.id === a.cur); return (c ? L.curLabel(c) : "?") + (a.unit && c ? " › " + L.unitName(c, a.unit) : ""); };
        const box = h("div");
        const draw2 = () => {
          box.innerHTML = "";
          box.append(h("h3", { style: "margin:0 0 6px" }, "⚠️ Đã có " + (dups.length > 1 ? dups.length + " mục trùng" : "mục này") + " trong danh mục"),
            h("div.hint", { style: "margin-bottom:8px" }, "Cô đang đăng ", h("b", name), size != null ? " (" + mbText(size) + ")" : "", ". Danh mục đã có:"),
            dups.map((a, i) => h("label.row", { style: "gap:8px;cursor:pointer;align-items:flex-start;margin:6px 0;padding:8px;border-radius:12px;background:" + (which === i ? "#EFE8FF" : "#fff") },
              dups.length > 1 && canReplace ? h("input", { type: "radio", name: "dup", style: "width:18px;height:18px;margin-top:3px", checked: which === i, onchange: () => { which = i; draw2(); } }) : null,
              h("span", h("b", a.title), h("div.small.muted", where(a) + " · đăng " + fmtDate(a.updated || a.added) + (a.size ? " · " + mbText(a.size) : "") + (size != null && a.size && Math.abs(a.size - size) < 1 ? " · CÙNG DUNG LƯỢNG (có thể giống hệt)" : ""))))),
            h("p.small", { style: "margin:10px 0 4px" }, canReplace ? "Cô muốn làm gì?" : "Link này đã có. Cô muốn đăng thêm một mục nữa không?"),
            canReplace ? h("div.small.muted", { style: "margin-bottom:8px" }, "• Thay thế: file mới đè lên file cũ, học sinh vẫn thấy cùng một mục (lịch sử chơi, điểm giữ nguyên).", h("br"), "• Giữ cả hai: thêm một mục mới, tên có thêm “(bản 2)”.") : null,
            h("div.row", { style: "justify-content:flex-end;margin-top:12px;gap:8px;flex-wrap:wrap" }, h("button.btn.ghost", { onclick: () => fin(null) }, "Hủy"),
              h("button.btn.sky", { onclick: () => fin({ mode: "both" }) }, "➕ Giữ cả hai"),
              canReplace ? h("button.btn.rose", { onclick: () => fin({ mode: "replace", entry: dups[which] }) }, "🔄 Thay thế bản cũ") : null));
        };
        draw2(); return box;
      }, { sticky: true });
    });
  }

  async function tUpload(body) {
    const m = L.state.manifest, MAXMB = 40;
    const f = { cur: m.curricula[0] && m.curricula[0].id, unit: "", newUnit: "", title: "", kind: "app", desc: "", file: null, link: "" };
    const status = h("div");
    const dropIdle = () => { drop.innerHTML = ""; drop.append(h("div", { style: "font-size:34px" }, "📤"), h("b", "Chọn file để đăng"), h("div.small.muted", "App/game HTML, PDF, PowerPoint, Word, Excel, video (mp4), ghi âm (mp3, m4a), hình. Bấm vào đây hoặc kéo thả vào (mỗi lần 1 file, tối đa " + MAXMB + " MB)")); };
    const drop = h("div.drop", { onclick: () => pick.click() });
    const pick = h("input", { type: "file", accept: ".html,.htm,.pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.mp4,.webm,.mov,.m4v,.mp3,.m4a,.wav,.ogg,.png,.jpg,.jpeg,.gif,.webp", class: "hidden", onchange: e => setFile(e.target.files[0]) });
    dropIdle();
    drop.addEventListener("dragover", e => { e.preventDefault(); drop.classList.add("over"); });
    drop.addEventListener("dragleave", () => drop.classList.remove("over"));
    drop.addEventListener("drop", e => { e.preventDefault(); drop.classList.remove("over"); if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]); });
    const titleIn = h("input", { type: "text", placeholder: "Tên hiển thị cho học viên", oninput: e => f.title = e.target.value });
    const kindBox = h("label.field", h("span", "Loại (chỉ với file HTML)"), h("select", { onchange: e => f.kind = e.target.value }, h("option", { value: "app" }, "📱 App ôn tập"), h("option", { value: "game" }, "🎮 Game")));
    async function setFile(file) {
      if (!file) return;
      const k = L.fileKind(file.name);
      if (!k) { toast("Loại file này chưa đăng được. Nhận: HTML, PDF, PowerPoint, Word, Excel, mp4, mp3, m4a, hình.", 6000); return; }
      if (file.size > MAXMB * 1048576) { toast("File " + mbText(file.size) + " quá lớn (tối đa " + MAXMB + " MB). Video nặng: đăng lên YouTube (chế độ không công khai) rồi dán link vào ô bên dưới.", 9000); return; }
      f.file = file; kindBox.classList.toggle("hidden", k !== "app");
      drop.innerHTML = ""; drop.append(h("div", { style: "font-size:30px" }, "✅"), h("b", file.name), h("div.small.muted", mbText(file.size) + " · " + KIND_LABEL[k] + " · bấm để chọn file khác"));
      if (!f.title) {
        let t = file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ");
        if (k === "app") { try { const head = await file.slice(0, 30000).text(); const mm = head.match(/<title[^>]*>([^<]{2,80})<\/title>/i); if (mm) t = mm[1].trim(); } catch (e) { } }
        f.title = t; titleIn.value = t;
      }
    }
    const unitBox = h("div");
    const drawUnit = () => {
      unitBox.innerHTML = ""; const c = L.cur(f.cur);
      unitBox.append(h("label.field", h("span", "Unit / chủ đề"), selUnit(c, f.unit, v => { f.unit = v; })),
        h("label.field", { style: "margin-top:8px" }, h("span", "Hoặc tạo unit mới (nếu điền ô này, sẽ dùng unit mới)"), h("input", { type: "text", placeholder: "Ví dụ: Unit 3 – Tên unit do cô đặt", value: f.newUnit, oninput: e => f.newUnit = e.target.value })));
    };
    const reset = () => { f.file = null; f.title = ""; f.newUnit = ""; f.link = ""; titleIn.value = ""; linkIn.value = ""; kindBox.classList.remove("hidden"); dropIdle(); drawUnit(); };
    const makeUnit = (m2, c) => { let unitId = f.unit; if (f.newUnit.trim()) { unitId = slug(f.newUnit) + "-" + uid("").slice(-4); c.units = c.units || []; c.units.push({ id: unitId, name: f.newUnit.trim() }); } return unitId; };
    const okBox = (msg, id) => { status.innerHTML = ""; status.append(h("div.ok-box", msg, h("div", { style: "margin-top:8px" }, h("a.btn.sm", { href: "#/play/" + id }, "Xem thử ▶")))); };
    const doUpload = async () => {
      const link = f.link.trim();
      if (!f.file && !link) { toast("Chọn file hoặc dán link trước nhé"); return; }
      if (!f.title.trim()) { toast("Nhập tên hiển thị"); return; }
      if (!f.file && !L.embedUrl(link)) { toast("Link chưa nhận ra. Nhận link YouTube, Google Drive (file), Google Slides.", 6000); return; }
      if (f.file && !gh.configured()) { status.innerHTML = ""; status.append(h("div.err", "Chưa kết nối GitHub nên chưa đăng file lên web được. Vào Cài đặt để nhập token, hoặc dùng 'Cách 2' bên dưới nếu cô đã tự kéo file vào GitHub. (Đăng bằng link YouTube/Drive thì không cần token.)")); return; }
      btn.disabled = true; status.innerHTML = ""; status.append(h("div.hint", h("span.spinner"), " Đang kiểm tra danh mục…"));
      try {
        const m2 = gh.configured() ? await gh.readManifest() : JSON.parse(JSON.stringify(await L.loadManifest()));
        const apps = m2.apps = m2.apps || [];
        /* ---- phát hiện trùng: cùng tên file đã đăng, hoặc cùng tên hiển thị trong giáo trình, hoặc cùng link ---- */
        const dups = f.file
          ? apps.filter(a => (a.orig && a.orig.toLowerCase() === f.file.name.toLowerCase()) || (a.cur === f.cur && flatT(a.title) === flatT(f.title)))
          : apps.filter(a => a.url === link || (a.cur === f.cur && flatT(a.title) === flatT(f.title)));
        let mode = "new", target = null;
        if (dups.length) {
          status.innerHTML = "";
          const ans = await askDup(dups, f.file ? f.file.name : link, f.file ? f.file.size : null, m2, !!f.file);
          if (!ans) { btn.disabled = false; return; }
          mode = ans.mode; target = ans.entry || null;
          status.append(h("div.hint", h("span.spinner"), " Đang đăng lên GitHub… (file lớn có thể mất vài chục giây)"));
        } else { status.innerHTML = ""; status.append(h("div.hint", h("span.spinner"), f.file ? " Đang đăng lên GitHub… (file lớn có thể mất vài chục giây)" : " Đang lưu…")); }
        const nowIso = new Date().toISOString();
        /* ---- đăng bằng link (YouTube / Drive / Slides) ---- */
        if (!f.file) {
          const c = m2.curricula.find(x => x.id === f.cur), unitId = makeUnit(m2, c), id = slug(f.title) + "-" + uid("").slice(-4);
          let title = f.title.trim(); if (apps.some(a => flatT(a.title) === flatT(title))) { let n = 2; while (apps.some(a => flatT(a.title) === flatT(title + " (bản " + n + ")"))) n++; title += " (bản " + n + ")"; }
          apps.push({ id, title, cur: f.cur, unit: unitId || "", url: link, kind: /youtu/i.test(link) ? "video" : "doc", desc: f.desc.trim(), added: nowIso });
          if (gh.configured()) await gh.writeManifest(m2, "Thêm link: " + title); else { localStorage.setItem(MK, JSON.stringify(m2)); if (L.state.liveSig) localStorage.setItem(MK + "_sig", L.state.liveSig); }
          L.state.manifest = m2; okBox("Đã thêm \"" + title + "\" ✓. Học sinh xem được ngay.", id); reset(); btn.disabled = false; return;
        }
        /* ---- đăng file ---- */
        const ext = L.extOf(f.file.name), kF = L.fileKind(f.file.name), kind = kF === "app" ? f.kind : kF;
        const b64 = await L.fileToBase64(f.file);
        if (mode === "replace" && target) {
          const e = apps.find(a => a.id === target.id), oldPath = e.file;
          const newPath = oldPath && L.extOf(oldPath) === ext ? oldPath : "apps/" + e.cur + "/" + (e.unit || "khac") + "/" + e.id + "." + ext;
          await gh.putFile(newPath, b64, "Cập nhật file: " + e.title);
          if (oldPath && newPath !== oldPath) { try { await gh.delFile(oldPath, "Xóa file cũ của " + e.title); } catch (er) { } }
          Object.assign(e, { file: newPath, orig: f.file.name, size: f.file.size, kind, updated: nowIso }); delete e.url;
          if (f.desc.trim()) e.desc = f.desc.trim();
          await gh.writeManifest(m2, "Cập nhật app: " + e.title);
          L.state.manifest = m2; okBox("Đã thay thế bản cũ của \"" + e.title + "\" ✓. Học sinh mở lại sẽ thấy bản mới sau khoảng 1–3 phút (GitHub Pages cập nhật).", e.id);
        } else {
          const c = m2.curricula.find(x => x.id === f.cur), unitId = makeUnit(m2, c), id = slug(f.title) + "-" + uid("").slice(-4);
          let title = f.title.trim();
          if (mode === "both" && apps.some(a => flatT(a.title) === flatT(title))) { let n = 2; while (apps.some(a => flatT(a.title) === flatT(title + " (bản " + n + ")"))) n++; title += " (bản " + n + ")"; }
          const path = "apps/" + f.cur + "/" + (unitId || "khac") + "/" + id + "." + ext;
          await gh.putFile(path, b64, "Đăng " + (kF === "app" ? "app" : "tài liệu") + ": " + title);
          apps.push({ id, title, cur: f.cur, unit: unitId || "", file: path, kind, orig: f.file.name, size: f.file.size, desc: f.desc.trim(), added: nowIso });
          await gh.writeManifest(m2, "Thêm vào danh mục: " + title);
          L.state.manifest = m2; okBox("Đã đăng \"" + title + "\" ✓. GitHub Pages cần khoảng 1–3 phút để cập nhật trang, sau đó học viên mở được. Cô có thể bấm 'Xem thử' sau ít phút.", id);
        }
        reset();
      } catch (e) { status.innerHTML = ""; status.append(h("div.err", e.message)); }
      btn.disabled = false;
    };
    const btn = h("button.btn", { style: "margin-top:14px", onclick: doUpload }, "⬆️ Đăng lên web");
    const linkIn = h("input", { type: "text", placeholder: "https://youtu.be/…  hoặc link Google Drive / Google Slides", oninput: e => f.link = e.target.value.trim() });
    body.append(h("div.card", h("h3", { style: "margin-bottom:10px" }, "Đăng app, game, tài liệu, video"), pick, drop,
      h("div.two", { style: "margin-top:12px" },
        h("label.field", h("span", "Giáo trình"), selCur(m, f.cur, v => { f.cur = v; f.unit = ""; drawUnit(); })), kindBox),
      h("div", { style: "margin-top:8px" }, unitBox),
      h("label.field", { style: "margin-top:8px" }, h("span", "Tên hiển thị"), titleIn),
      h("label.field", { style: "margin-top:8px" }, h("span", "Mô tả ngắn (không bắt buộc)"), h("input", { type: "text", placeholder: "Ví dụ: Ôn từ vựng và so sánh hơn", oninput: e => f.desc = e.target.value })),
      h("details.fold", h("summary", "Hoặc dán link YouTube / Google Drive thay vì tải file lên (video dài, nặng)"),
        h("p.small.muted", { style: "margin:8px 0" }, "Video nặng nên đăng lên YouTube ở chế độ “Không công khai” (Unlisted), rồi dán link vào đây. Link Google Drive phải để chế độ “Bất kỳ ai có đường liên kết đều xem được”. Khi dán link thì không cần chọn file ở trên."), linkIn),
      h("div.hint", { style: "margin-top:10px" }, h("div", h("b", "Lưu ý: ")), h("div", "• PowerPoint (.pptx) mở qua trình xem Office Online, nên dưới khoảng 10 MB; cách chắc nhất là xuất PowerPoint ra PDF rồi đăng PDF."), h("div", "• Video mp4 nên dưới 40 MB (nén bớt hoặc dùng YouTube). Ghi âm mp3/m4a thường rất nhẹ."), h("div", "• Nếu tên file hoặc tên hiển thị trùng một mục đã có, web sẽ hỏi cô muốn thay thế hay giữ cả hai.")),
      btn, status));
    drawUnit();

    /* Cách 2: khai báo file đã có sẵn trong kho */
    const g = { title: "", path: "", cur: m.curricula[0] && m.curricula[0].id, unit: "", kind: "app" };
    const unitBox2 = h("div");
    const drawUnit2 = () => { unitBox2.innerHTML = ""; unitBox2.append(h("label.field", h("span", "Unit"), selUnit(L.cur(g.cur), g.unit, v => g.unit = v))); };
    drawUnit2();
    body.append(h("details.fold", h("summary", "Cách 2: cô đã tự kéo file vào GitHub, chỉ cần khai báo"),
      h("p.small.muted", "Dùng khi file quá lớn hoặc cô muốn đăng bằng trang GitHub. Đặt file vào thư mục apps/ của kho, rồi điền đường dẫn (ví dụ apps/gs8/unit2.html)."),
      h("div.two", h("label.field", h("span", "Giáo trình"), selCur(m, g.cur, v => { g.cur = v; g.unit = ""; drawUnit2(); })), unitBox2),
      h("label.field", { style: "margin-top:8px" }, h("span", "Tên hiển thị"), h("input", { type: "text", oninput: e => g.title = e.target.value })),
      h("label.field", { style: "margin-top:8px" }, h("span", "Đường dẫn file trong kho"), h("input", { type: "text", placeholder: "apps/gs8/ten-file.html", oninput: e => g.path = e.target.value.trim() })),
      h("button.btn.sm", { style: "margin-top:10px", onclick: async () => {
        if (!g.title.trim() || !/^apps\/.+\.(html?|pdf|pptx?|docx?|xlsx?|mp4|webm|mov|m4v|mp3|m4a|wav|ogg|png|jpe?g|gif|webp)$/i.test(g.path)) { toast("Cần tên và đường dẫn dạng apps/…/tên-file.html (hoặc .pdf, .pptx, .mp4, .mp3…)"); return; }
        const dupA = (L.state.manifest.apps || []).filter(a => a.file === g.path || (a.cur === g.cur && flatT(a.title) === flatT(g.title)));
        if (dupA.length && !(await L.confirmBox("Danh mục đã có mục trùng: " + dupA.map(a => "\"" + a.title + "\"").join(", ") + (dupA.some(a => a.file === g.path) ? " (cùng file)" : " (cùng tên)") + ". Vẫn khai báo thêm để giữ cả hai?", "Giữ cả hai"))) return;
        const kF = L.fileKind(g.path);
        await editManifest(mm => { mm.apps = mm.apps || []; mm.apps.push({ id: slug(g.title) + "-" + uid("").slice(-4), title: g.title.trim(), cur: g.cur, unit: g.unit, file: g.path, kind: kF === "app" ? g.kind : kF, desc: "", added: new Date().toISOString() }); }, "Khai báo app: " + g.title);
        toast("Đã khai báo ✓");
      } }, "Khai báo")));
  }

  /* ---------- Giáo trình & unit ---------- */
  /* xoá một file trong kho GitHub (cần token); trả false nếu file không còn */
  gh.delFile = async (path, message) => {
    const ex = await gh.getFile(path); if (!ex || !ex.sha) return false;
    await gh.api("/contents/" + path.split("/").map(encodeURIComponent).join("/"), { method: "DELETE", body: { message, sha: ex.sha, branch: gh.cfg().branch } });
    return true;
  };
  /** gỡ app khỏi danh mục; tuỳ chọn xoá luôn file trên GitHub (chỉ khi không còn mục nào dùng chung file đó) */
  async function deleteApps(ids, deleteFiles, msg) {
    let removed = [];
    await editManifest(mm => { removed = (mm.apps || []).filter(a => ids.includes(a.id)); mm.apps = (mm.apps || []).filter(a => !ids.includes(a.id)); }, msg || "Gỡ app");
    let files = 0, failed = 0;
    if (deleteFiles && gh.configured()) {
      const used = new Set((L.state.manifest.apps || []).map(a => a.file));
      for (const f of [...new Set(removed.map(a => a.file))]) {
        if (!f || used.has(f) || !/^apps\//.test(f)) continue;
        try { if (await gh.delFile(f, "Xóa file app")) files++; } catch (e) { failed++; }
      }
    }
    return { removed: removed.length, files, failed };
  }
  async function deleteHws(list) { let n = 0; for (const x of list) { try { await L.api.call("hwDelete", { id: x.id }); n++; } catch (e) { console.warn(e); } } L.state.hwList = null; return n; }
  /** đổi giáo trình / unit của bài tập (hwGet rồi hwSave); curId/unitId = undefined thì giữ nguyên */
  async function relocateHws(list, curId, unitId) {
    let n = 0;
    for (const x of list) { try { const hw = (await L.api.call("hwGet", { id: x.id })).hw; if (curId !== undefined) hw.curId = curId; if (unitId !== undefined) hw.unitId = unitId; await L.api.call("hwSave", { hw }); n++; } catch (e) { console.warn(e); } }
    L.state.hwList = null; return n;
  }
  const nextTint = mm => { const used = new Set(mm.curricula.map(x => x.tint)); for (let k = 0; k < 16; k++) if (!used.has(k)) return k; return mm.curricula.length % 16; };
  const chk = (label, checked, onchange, sub) => h("label.row", { style: "gap:8px;cursor:pointer;align-items:flex-start;margin:6px 0" }, h("input", { type: "checkbox", style: "width:20px;height:20px;margin-top:2px", checked, onchange: e => onchange(e.target.checked) }), h("span", h("b", label), sub ? h("div.small.muted", sub) : null));

  async function tContent(body) {
    let sel = (L.state.manifest.curricula[0] || {}).id;
    let assigns = {}; try { (await L.api.call("appAssignList")).list.forEach(x => assigns[x.appId] = x.names); } catch (e) { console.warn(e); }
    const picked = new Set();      // các unit đang được tích chọn (để chuyển / xoá nhiều unit cùng lúc)
    const hwIn = async (curId, unitIds) => { try { return (await L.loadHw(true)).filter(x => x.curId === curId && (!unitIds || unitIds.includes(x.unitId || ""))); } catch (e) { return []; } };
    const done = (msg) => { toast(msg, 6000); L.state.hwList = null; };

    /* ----- xoá app (một hoặc nhiều) ----- */
    const deleteAppsModal = (apps, why) => {
      if (!apps.length) return;
      const o = { files: gh.configured() };
      modal(close => h("div", h("h3", { style: "margin:0 0 6px" }, "🗑️ Xóa " + (apps.length === 1 ? "app \"" + apps[0].title + "\"" : apps.length + " app/game")),
        h("p.small.muted", { style: "margin-top:0" }, why || "App sẽ biến mất khỏi danh mục, học sinh không thấy nữa. Lịch sử chơi và điểm đã lưu vẫn được giữ."),
        gh.configured() ? chk("Xóa luôn file HTML khỏi GitHub", o.files, v => { o.files = v; }, "Nên chọn để kho nhẹ hơn. Nếu file đó đang được dùng ở mục khác thì app sẽ giữ lại file.") : h("div.hint", "Chưa kết nối GitHub (Cài đặt) nên chỉ gỡ khỏi danh mục trên máy này."),
        h("div.row", { style: "justify-content:flex-end;margin-top:14px" }, h("button.btn.ghost", { onclick: close }, "Huỷ"),
          h("button.btn.rose", { onclick: async e => { e.target.disabled = true; try { const r = await deleteApps(apps.map(a => a.id), o.files, "Xóa app"); close(); done("Đã xóa " + r.removed + " app" + (r.files ? ", " + r.files + " file trên GitHub" : "") + (r.failed ? " (" + r.failed + " file chưa xóa được)" : "") + " ✓"); } catch (er) { toast(er.message, 6000); e.target.disabled = false; } draw(); } }, "Xóa"))), { sticky: true });
    };

    /* ----- xoá cả giáo trình ----- */
    const deleteCurModal = async () => {
      const c = L.cur(sel); if (!c) return;
      const apps = L.appsIn(sel), hws = await hwIn(sel), o = { files: gh.configured(), hw: true };
      modal(close => h("div", h("h3", { style: "margin:0 0 6px" }, "🗑️ Xóa giáo trình \"" + c.name + "\""),
        h("div.hint", { style: "margin-bottom:8px" }, "Trong giáo trình này đang có: ", h("b", (c.units || []).length + " unit"), " · ", h("b", apps.length + " app/game"), " · ", h("b", hws.length + " bài tập"), "."),
        chk("Xóa luôn " + apps.length + " app/game", true, () => { }, "Bắt buộc: app/game của giáo trình sẽ biến khỏi danh mục."),
        gh.configured() ? chk("Xóa các file HTML khỏi GitHub", o.files, v => { o.files = v; }, "Nên chọn để kho nhẹ hơn.") : null,
        chk("Xóa luôn " + hws.length + " bài tập trong giáo trình", o.hw, v => { o.hw = v; }, "Điểm và bài đã nộp của học sinh vẫn được giữ trong Google Sheet. Bỏ tích thì các bài tập sẽ vẫn còn trong danh sách Bài tập nhưng không thuộc giáo trình nào."),
        h("p.small", { style: "color:#b43a62;font-weight:800" }, "Không khôi phục được trên web. Cô chắc chắn chứ?"),
        h("div.row", { style: "justify-content:flex-end;margin-top:12px" }, h("button.btn.ghost", { onclick: close }, "Huỷ"),
          h("button.btn.rose", { onclick: async e => {
            e.target.disabled = true;
            try {
              const r = await deleteApps(apps.map(a => a.id), o.files, "Xóa giáo trình " + c.name);
              let nh = 0; if (o.hw) nh = await deleteHws(hws);
              await editManifest(mm => { mm.curricula = mm.curricula.filter(x => x.id !== c.id); }, "Xóa giáo trình " + c.name);
              sel = (L.state.manifest.curricula[0] || {}).id; picked.clear(); close();
              done("Đã xóa giáo trình \"" + c.name + "\" (" + r.removed + " app" + (r.files ? ", " + r.files + " file GitHub" : "") + (o.hw ? ", " + nh + " bài tập" : "") + ") ✓");
            } catch (er) { toast(er.message, 6000); e.target.disabled = false; }
            draw();
          } }, "Xóa giáo trình"))), { sticky: true });
    };

    /* ----- xoá unit (một hoặc nhiều): giữ nội dung hoặc xoá luôn ----- */
    const deleteUnitsModal = async ids => {
      const c = L.cur(sel); if (!c || !ids.length) return;
      const apps = (L.state.manifest.apps || []).filter(a => a.cur === sel && ids.includes(a.unit)), hws = await hwIn(sel, ids), o = { mode: "keep", files: gh.configured() };
      const names = (c.units || []).filter(u => ids.includes(u.id)).map(u => u.name);
      modal(close => { const box = h("div"); const draw2 = () => {
        box.innerHTML = "";
        box.append(h("h3", { style: "margin:0 0 6px" }, "🗑️ Xóa " + (names.length === 1 ? "unit \"" + names[0] + "\"" : names.length + " unit")),
          h("div.hint", { style: "margin-bottom:8px" }, "Bên trong có: ", h("b", apps.length + " app/game"), " · ", h("b", hws.length + " bài tập"), "."),
          h("label.row", { style: "gap:8px;cursor:pointer;margin:6px 0;align-items:flex-start" }, h("input", { type: "radio", name: "um", style: "width:20px;height:20px;margin-top:2px", checked: o.mode === "keep", onchange: () => { o.mode = "keep"; draw2(); } }), h("span", h("b", "Chỉ xóa unit, giữ nội dung"), h("div.small.muted", "App và bài tập chuyển về \"Chưa phân unit\" của giáo trình này (cô có thể xếp lại sau)."))),
          h("label.row", { style: "gap:8px;cursor:pointer;margin:6px 0;align-items:flex-start" }, h("input", { type: "radio", name: "um", style: "width:20px;height:20px;margin-top:2px", checked: o.mode === "all", onchange: () => { o.mode = "all"; draw2(); } }), h("span", h("b", "Xóa unit và TẤT CẢ nội dung bên trong"), h("div.small.muted", "Xóa " + apps.length + " app/game và " + hws.length + " bài tập (điểm đã nộp của học sinh vẫn được giữ)."))),
          o.mode === "all" && gh.configured() ? chk("Xóa luôn file HTML khỏi GitHub", o.files, v => { o.files = v; }) : null,
          o.mode === "all" ? h("p.small", { style: "color:#b43a62;font-weight:800" }, "Không khôi phục được trên web.") : null,
          h("div.row", { style: "justify-content:flex-end;margin-top:12px" }, h("button.btn.ghost", { onclick: close }, "Huỷ"),
            h("button.btn.rose", { onclick: async e => {
              e.target.disabled = true;
              try {
                let msg = "";
                if (o.mode === "all") { const r = await deleteApps(apps.map(a => a.id), o.files, "Xóa unit"); const nh = await deleteHws(hws); msg = " (đã xóa " + r.removed + " app, " + nh + " bài tập)"; }
                else if (hws.length) { await relocateHws(hws, undefined, ""); }
                await editManifest(mm => { const cc = mm.curricula.find(x => x.id === sel); cc.units = (cc.units || []).filter(u => !ids.includes(u.id)); (mm.apps || []).forEach(a => { if (a.cur === sel && ids.includes(a.unit)) a.unit = ""; }); }, "Xóa unit");
                ids.forEach(i => picked.delete(i)); close(); done("Đã xóa " + names.length + " unit" + msg + " ✓");
              } catch (er) { toast(er.message, 6000); e.target.disabled = false; }
              draw();
            } }, "Xóa")));
      }; draw2(); return box; }, { sticky: true });
    };

    /* ----- chuyển unit sang giáo trình khác (hoặc giáo trình mới) ----- */
    const moveUnitsModal = async ids => {
      const m0 = L.state.manifest, c = L.cur(sel); if (!c || !ids.length) return;
      const hws = await hwIn(sel, ids), apps = (m0.apps || []).filter(a => a.cur === sel && ids.includes(a.unit));
      const others = m0.curricula.filter(x => x.id !== sel), o = { dest: others[0] ? others[0].id : "__new", name: "", emoji: "📚", group: c.group || c.name || "" };
      const names = (c.units || []).filter(u => ids.includes(u.id)).map(u => u.name);
      modal(close => { const box = h("div"); const draw2 = () => {
        box.innerHTML = "";
        box.append(h("h3", { style: "margin:0 0 6px" }, "📦 Chuyển " + names.length + " unit sang giáo trình khác"),
          h("div.hint", { style: "margin-bottom:8px" }, "Các unit: ", h("b", names.join(", ")), ". Kèm theo ", h("b", apps.length + " app/game"), " và ", h("b", hws.length + " bài tập"), " trong các unit đó."),
          h("label.field", h("span", "Chuyển vào"), h("select", { onchange: e => { o.dest = e.target.value; draw2(); } }, others.map(x => h("option", { value: x.id, selected: o.dest === x.id }, (x.emoji || "") + " " + L.curLabel(x))), h("option", { value: "__new", selected: o.dest === "__new" }, "➕ Tạo giáo trình mới…"))),
          o.dest === "__new" ? h("div.two", { style: "margin-top:8px" }, h("label.field", h("span", "Tên giáo trình mới (ví dụ: Get Ready for Flyers)"), h("input", { type: "text", value: o.name, oninput: e => { o.name = e.target.value; } })), h("label.field", h("span", "Biểu tượng"), h("input", { type: "text", value: o.emoji, style: "width:80px", oninput: e => { o.emoji = e.target.value; } }))) : null,
          o.dest === "__new" ? h("label.field", { style: "margin-top:8px" }, h("span", "Nhóm (thư mục lớn chứa giáo trình mới, ví dụ: Flyers; để trống nếu không cần)"), h("input", { type: "text", list: "groupList", value: o.group, oninput: e => { o.group = e.target.value; } })) : null,
          h("div.row", { style: "justify-content:flex-end;margin-top:12px" }, h("button.btn.ghost", { onclick: close }, "Huỷ"),
            h("button.btn", { onclick: async e => {
              if (o.dest === "__new" && !o.name.trim()) { toast("Nhập tên giáo trình mới nhé"); return; }
              e.target.disabled = true;
              try {
                let destId = o.dest;
                await editManifest(mm => {
                  let dest = mm.curricula.find(x => x.id === o.dest);
                  if (!dest) { dest = { id: slug(o.name) + "-" + uid("").slice(-3), name: o.name.trim(), emoji: o.emoji || "📚", tint: nextTint(mm), units: [] }; if (o.group.trim()) dest.group = o.group.trim(); mm.curricula.push(dest); }
                  const src = mm.curricula.find(x => x.id === sel), moving = (src.units || []).filter(u => ids.includes(u.id));
                  src.units = (src.units || []).filter(u => !ids.includes(u.id)); dest.units = (dest.units || []).concat(moving);
                  (mm.apps || []).forEach(a => { if (a.cur === sel && ids.includes(a.unit)) a.cur = dest.id; });
                  destId = dest.id;
                }, "Chuyển unit sang giáo trình khác");
                const nh = hws.length ? await relocateHws(hws, destId, undefined) : 0;
                const destName = (L.cur(destId) || {}).name || "";
                sel = destId; picked.clear(); close(); done("Đã chuyển " + names.length + " unit (" + apps.length + " app, " + nh + " bài tập) sang \"" + destName + "\" ✓");
              } catch (er) { toast(er.message, 6000); e.target.disabled = false; }
              draw();
            } }, "Chuyển")));
      }; draw2(); return box; }, { sticky: true });
    };

    const draw = () => {
      body.innerHTML = "";
      const m = L.state.manifest, c = L.cur(sel);
      const save = async (fn, msg) => { try { await editManifest(fn, msg); toast("Đã lưu ✓"); } catch (e) { toast(e.message, 5000); } draw(); };
      body.append(h("div.card", h("div.row", h("h3", "Giáo trình"), h("span.grow"),
        h("button.btn.sm.ghost", { onclick: () => modal(close => { const n = h("input", { type: "text", placeholder: "Tên giáo trình mới" }), e = h("input", { type: "text", value: "📚", style: "width:70px" }), gi = h("input", { type: "text", list: "groupList", value: (L.cur(sel) || {}).group || "", placeholder: "Không bắt buộc, ví dụ: Flyers" }); return h("div", h("h3", { style: "margin-bottom:10px" }, "Thêm giáo trình"), h("label.field", h("span", "Tên"), n), h("label.field", { style: "margin-top:8px" }, h("span", "Nhóm (thư mục lớn chứa giáo trình này; để trống nếu không cần)"), gi),h("label.field", { style: "margin-top:8px" }, h("span", "Biểu tượng (emoji)"), e), h("div.row", { style: "justify-content:flex-end;margin-top:14px" }, h("button.btn.ghost", { onclick: close }, "Huỷ"), h("button.btn", { onclick: () => { if (!n.value.trim()) return; close(); sel = slug(n.value) + "-" + uid("").slice(-3); save(mm => mm.curricula.push({ id: sel, name: n.value.trim(), emoji: e.value || "📚", group: gi.value.trim() || undefined, tint: (() => { const used = new Set(mm.curricula.map(x => x.tint)); for (let k = 0; k < 16; k++) if (!used.has(k)) return k; return mm.curricula.length % 16; })(), units: [] }), "Thêm giáo trình " + n.value); } }, "Thêm"))); }) }, "+ Thêm giáo trình")),
        h("div.tabs", { style: "margin-top:10px" }, m.curricula.map(x => h("button" + (x.id === sel ? ".on" : ""), { onclick: () => { sel = x.id; picked.clear(); draw(); } }, (x.emoji || "") + " " + L.curLabel(x))),
          h("datalist#groupList", [...new Set(m.curricula.map(x => x.group).filter(Boolean))].map(g => h("option", { value: g }))))));
      if (!c) return;
      /* tên giáo trình */
      body.append(h("div.card", h("div.row", h("input", { type: "text", value: c.name, style: "max-width:320px", id: "curName" }), h("button.btn.sm", { onclick: () => { const v = $("#curName").value.trim(); if (v) save(mm => { mm.curricula.find(x => x.id === sel).name = v; }, "Đổi tên giáo trình"); } }, "Đổi tên"),
        h("input", { type: "text", list: "groupList", id: "curGroup", value: c.group || "", placeholder: "Nhóm (thư mục lớn), ví dụ: Flyers", title: "Giáo trình cùng nhóm sẽ nằm chung trong một thư mục lớn ở trang chủ. Để trống = không thuộc nhóm nào.", style: "max-width:260px" }),
        h("button.btn.sm.sky", { onclick: () => { const v = $("#curGroup").value.trim(); save(mm => { const cc = mm.curricula.find(x => x.id === sel); if (v) cc.group = v; else delete cc.group; }, "Đổi nhóm giáo trình"); } }, "Lưu nhóm"), h("span.grow"),
        h("button.btn.sm.rose", { title: "Xóa cả giáo trình này cùng các unit, app và bài tập bên trong", onclick: () => deleteCurModal() }, "🗑️ Xóa giáo trình"))));
      /* unit */
      const unitCard = h("div.card", h("div.row", h("h3", "Unit / chủ đề của " + c.name), h("span.grow")));
      const nu = h("input", { type: "text", placeholder: "Tên unit mới (do cô đặt)", style: "max-width:340px" });
      unitCard.append(h("div.row", { style: "margin:8px 0" }, nu, h("button.btn.sm", { onclick: () => { const v = nu.value.trim(); if (!v) return; save(mm => { const cc = mm.curricula.find(x => x.id === sel); cc.units = cc.units || []; cc.units.push({ id: slug(v) + "-" + uid("").slice(-4), name: v }); }, "Thêm unit " + v); } }, "+ Thêm unit")));
      unitCard.append(h("div.small.muted", { style: "margin:0 0 6px" }, "Unit có số trong tên (UNIT 1, UNIT 2, …) tự xếp từ nhỏ đến lớn. Unit không có số (REVIEW, SPEAKING…) đứng ở đầu nếu nằm trước các unit có số, còn lại xuống cuối. Nút ↑ ↓ chỉ đổi chỗ được cho các unit không có số."));
      /* chọn nhiều unit để chuyển sang giáo trình khác hoặc xoá cùng lúc */
      if ((c.units || []).length) unitCard.append(h("div.row", { style: "margin:4px 0 8px;gap:8px;flex-wrap:wrap" },
        h("button.btn.sm.ghost", { onclick: () => { if (picked.size === c.units.length) picked.clear(); else c.units.forEach(u => picked.add(u.id)); draw(); } }, picked.size === c.units.length ? "Bỏ chọn hết" : "Chọn tất cả unit"),
        h("span.small.muted", picked.size ? "Đã chọn " + picked.size + " unit:" : "Tích ô vuông bên trái unit để chọn nhiều unit"),
        picked.size ? h("button.btn.sm.sky", { onclick: () => moveUnitsModal([...picked]) }, "📦 Chuyển sang giáo trình khác…") : null,
        picked.size ? h("button.btn.sm.rose", { onclick: () => deleteUnitsModal([...picked]) }, "🗑️ Xóa các unit đã chọn…") : null));
      (c.units || []).forEach((u, i) => {
        const nameIn = h("input", { type: "text", value: u.name, style: "flex:1;min-width:160px" });
        const nApps = L.appsIn(sel, u.id).length;
        const pick = h("input", { type: "checkbox", style: "width:20px;height:20px;flex:none", checked: picked.has(u.id), title: "Chọn unit này", onchange: e => { e.target.checked ? picked.add(u.id) : picked.delete(u.id); draw(); } });
        unitCard.append(h("div.item", pick, nameIn, h("span.pill", nApps + " app"),
          h("button.btn.sm.ghost", { title: "Lên", disabled: i === 0, onclick: () => save(mm => { const a = mm.curricula.find(x => x.id === sel).units; [a[i - 1], a[i]] = [a[i], a[i - 1]]; }, "Sắp xếp unit") }, "↑"),
          h("button.btn.sm.ghost", { title: "Xuống", disabled: i === (c.units.length - 1), onclick: () => save(mm => { const a = mm.curricula.find(x => x.id === sel).units; [a[i + 1], a[i]] = [a[i], a[i + 1]]; }, "Sắp xếp unit") }, "↓"),
          h("button.btn.sm", { onclick: () => { const v = nameIn.value.trim(); if (v) save(mm => { mm.curricula.find(x => x.id === sel).units[i].name = v; }, "Đổi tên unit"); } }, "Lưu"),
          h("button.btn.sm.rose", { onclick: () => deleteUnitsModal([u.id]) }, "Xoá")));
      });
      if (!(c.units || []).length) unitCard.append(h("div.empty", "Chưa có unit. Thêm unit đầu tiên ở trên."));
      /* app chưa xếp vào unit nào (hiện ở giáo trình dưới tên "Chưa phân unit") */
      const loose = L.appsIn(sel, "");
      if (loose.length) unitCard.append(h("div.item", { style: "background:#FFF8EA;flex-wrap:wrap" }, h("div.grow", h("b", "Chưa phân unit"), h("div.small.muted", loose.length + " app/game chưa thuộc unit nào: " + loose.map(a => a.title).join(", ").slice(0, 120))),
        h("button.btn.sm.rose", { onclick: () => deleteAppsModal(loose, "Các app này đang nằm ở mục \"Chưa phân unit\". Xóa thì app biến khỏi danh mục, học sinh không thấy nữa (điểm đã lưu vẫn giữ).") }, "🗑️ Xóa các app này")));
      body.append(unitCard);
      /* app */
      const apps = L.appsIn(sel);
      const appCard = h("div.card", h("h3", { style: "margin-bottom:6px" }, "App & game trong " + c.name));
      apps.forEach(a => {
        const t = h("input", { type: "text", value: a.title, style: "flex:1;min-width:150px" });
        const un = selUnit(c, a.unit, v => { a._unit = v; });
        appCard.append(h("div.item", { style: "flex-wrap:wrap" }, h("div.ic." + L.kindUI(a)[1], L.kindUI(a)[0]), t, un,
          h("button.btn.sm", { onclick: () => save(mm => { const x = mm.apps.find(z => z.id === a.id); x.title = t.value.trim() || x.title; if (a._unit !== undefined) x.unit = a._unit; }, "Sửa app") }, "Lưu"),
          h("a.btn.sm.ghost", { href: "#/play/" + a.id }, "Mở"),
          h("button.btn.sm.ghost", { title: "Giao app này cho học viên nào", onclick: () => pickStudents(assigns[a.id] || [], async v => { try { await L.api.call("appAssignSave", { appId: a.id, names: v }); if (v.length) assigns[a.id] = v; else delete assigns[a.id]; toast("Đã lưu ✓"); } catch (e) { toast(e.message, 5000); } draw(); }, "App này chỉ hiện trong danh sách của các học viên được chọn (không chọn ai = tất cả đều thấy). Đây là ẩn trên giao diện, không phải khoá kín.") }, "👥 " + ((assigns[a.id] || []).length ? (assigns[a.id].length + " em") : "Tất cả")),
          h("button.btn.sm.rose", { title: "Xóa app này khỏi danh mục (có thể xóa luôn file)", onclick: () => deleteAppsModal([a]) }, "🗑️ Xóa")));
      });
      if (!apps.length) appCard.append(h("div.empty", "Chưa có app nào.", h("div", h("a.btn.sm", { style: "margin-top:8px", href: "#/teacher/upload" }, "⬆️ Đăng app"))));
      body.append(appCard);
      if (!gh.configured()) body.append(h("div.hint", { style: "margin-top:14px" }, "Chưa kết nối GitHub nên thay đổi này chỉ lưu trên máy này (để cô thử giao diện). Muốn học viên thấy, hãy nhập token GitHub ở tab Cài đặt."));
    };
    draw();
  }

  /* ---------- Thư viện hình ---------- */
  /** thu nhỏ ảnh (cạnh dài tối đa 640px) và đổi sang WebP để nhẹ kho GitHub */
  async function shrinkImage(file, max) {
    const url = URL.createObjectURL(file);
    try {
      const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("Không đọc được ảnh " + file.name)); i.src = url; });
      const k = Math.min(1, (max || 640) / Math.max(im.naturalWidth, im.naturalHeight));
      const w = Math.max(1, Math.round(im.naturalWidth * k)), hh = Math.max(1, Math.round(im.naturalHeight * k));
      const cv = document.createElement("canvas"); cv.width = w; cv.height = hh; cv.getContext("2d").drawImage(im, 0, 0, w, hh);
      let blob = await new Promise(r => cv.toBlob(r, "image/webp", 0.85)), ext = "webp";
      if (!blob || blob.type !== "image/webp") { blob = await new Promise(r => cv.toBlob(r, "image/png")); ext = "png"; }
      return { blob, ext, w, h: hh };
    } finally { URL.revokeObjectURL(url); }
  }
  async function readImages() {
    if (gh.configured()) { const f = await gh.getFile("data/images.json"); if (f) { try { return JSON.parse(L.base64ToText(f.content)).images || {}; } catch (e) { } } return {}; }
    return Object.assign({}, await L.imgs.load(true));
  }
  async function writeImages(mut, msg) {
    const f = await gh.getFile("data/images.json"); let j = { version: 1, images: {} };
    if (f) { try { j = JSON.parse(L.base64ToText(f.content)); } catch (e) { } }
    j.images = j.images || {}; mut(j.images);
    await gh.putFile("data/images.json", L.textToBase64(JSON.stringify(j, null, 2) + "\n"), msg || "Cập nhật thư viện hình");
    L.imgs.setMap(Object.assign({}, j.images)); return j.images;
  }

  async function tImages(body) {
    let lib = {}; try { lib = await readImages(); } catch (e) { body.append(h("div.err", e.message)); }
    L.imgs.setMap(Object.assign({}, lib));
    let staged = [];
    const stagedBox = h("div"), status = h("div"), libBox = h("div");
    const pick = h("input", { type: "file", accept: "image/png,image/jpeg,image/webp,image/gif", multiple: true, class: "hidden", onchange: e => { addFiles(Array.from(e.target.files)); pick.value = ""; } });
    const drop = h("div.drop", { onclick: () => pick.click() }, h("div", { style: "font-size:34px" }, "🖼️"), h("b", "Chọn nhiều ảnh cùng lúc"), h("div.small.muted", "Bấm vào đây hoặc kéo thả. Tên file = từ vựng (apple.png → \"apple\"). Ảnh được tự thu nhỏ để trang tải nhanh."));
    drop.addEventListener("dragover", e => { e.preventDefault(); drop.classList.add("over"); });
    drop.addEventListener("dragleave", () => drop.classList.remove("over"));
    drop.addEventListener("drop", e => { e.preventDefault(); drop.classList.remove("over"); addFiles(Array.from(e.dataTransfer.files)); });
    function addFiles(files) {
      files.filter(f => /^image\//.test(f.type) && f.type !== "image/svg+xml").forEach(f => staged.push({ file: f, key: slug(f.name.replace(/\.[^.]+$/, "")), url: URL.createObjectURL(f) }));
      drawStaged();
    }
    function drawStaged() {
      stagedBox.innerHTML = "";
      if (!staged.length) return;
      stagedBox.append(h("div.imglib", { style: "margin-top:12px" }, staged.map((s, i) => h("div.im", h("img", { src: s.url, alt: "" }),
        h("input", { type: "text", value: s.key, style: "padding:4px 6px;font-size:13px", title: "Từ vựng gắn với ảnh này", oninput: e => { s.key = slug(e.target.value); } }),
        lib[s.key] ? h("div.small", { style: "color:var(--warn)" }, "đã có – sẽ thay") : null,
        h("button.btn.sm.ghost", { style: "margin-top:4px", onclick: () => { staged.splice(i, 1); drawStaged(); } }, "Bỏ")))),
        h("div.row", { style: "margin-top:12px" }, h("button.btn", { onclick: upload }, "⬆️ Tải lên " + staged.length + " hình"), h("button.btn.ghost", { onclick: () => { staged = []; drawStaged(); } }, "Xoá danh sách")));
    }
    async function upload() {
      if (!gh.configured()) { toast("Cần nhập token GitHub ở tab Cài đặt để tải hình lên"); return; }
      status.innerHTML = ""; const done = {}; let n = 0, failed = [];
      const bar = h("div.hint"); status.append(bar);
      for (const s of staged) {
        if (!s.key) { failed.push(s.file.name + " (tên trống)"); continue; }
        bar.textContent = "Đang tải " + (++n) + "/" + staged.length + ": " + s.key + "…";
        try {
          const r = await shrinkImage(s.file, 640);
          const path = "assets/img/" + s.key + "." + r.ext;
          await gh.putFile(path, await L.fileToBase64(r.blob), "Thêm hình " + s.key);
          done[s.key] = path;
        } catch (e) { failed.push(s.key + ": " + e.message); }
      }
      if (Object.keys(done).length) { try { lib = await writeImages(m => Object.assign(m, done), "Thêm " + Object.keys(done).length + " hình vào thư viện"); } catch (e) { failed.push("Ghi danh mục: " + e.message); } }
      status.innerHTML = "";
      status.append(failed.length ? h("div.err", failed.map(x => h("div", "• " + x))) : null, Object.keys(done).length ? h("div.ok-box", "Đã tải " + Object.keys(done).length + " hình ✓. GitHub Pages cần 1–3 phút để học viên thấy ảnh.") : null);
      staged = []; drawStaged(); drawLib();
    }
    let q = "";
    function drawLib() {
      libBox.innerHTML = "";
      const keys = Object.keys(lib).sort().filter(k => !q || k.includes(slug(q)));
      libBox.append(h("div.row", h("h3", "Thư viện (" + Object.keys(lib).length + " hình)"), h("span.grow"), h("input", { type: "text", placeholder: "Tìm từ…", style: "max-width:200px", value: q, oninput: e => { q = e.target.value; drawLib2(); } })));
      libBox.append(h("div#libGrid"));
      drawLib2();
    }
    function drawLib2() {
      const g = $("#libGrid", libBox); if (!g) return; g.innerHTML = "";
      const keys = Object.keys(lib).sort().filter(k => !q || k.includes(slug(q)));
      if (!keys.length) { g.append(h("div.empty", Object.keys(lib).length ? "Không có hình khớp." : "Chưa có hình nào. Tải ảnh ở trên.")); return; }
      g.append(h("div.imglib", { style: "margin-top:10px" }, keys.map(k => h("div.im", h("img", { src: lib[k], alt: k, loading: "lazy" }), h("div", k),
        h("button.btn.sm.rose", { style: "margin-top:4px", onclick: async () => {
          if (!(await L.confirmBox("Xoá hình \"" + k + "\" khỏi thư viện?", "Xoá"))) return;
          try {
            if (gh.configured()) { const f = await gh.getFile(lib[k]); if (f) await gh.api("/contents/" + lib[k].split("/").map(encodeURIComponent).join("/"), { method: "DELETE", body: { message: "Xoá hình " + k, sha: f.sha, branch: gh.cfg().branch } }); }
            lib = await writeImages(m => { delete m[k]; }, "Gỡ hình " + k); drawLib();
          } catch (e) { toast(e.message, 5000); }
        } }, "Xoá")))));
    }
    body.append(
      h("div.card", h("h3", { style: "margin-bottom:6px" }, "Thư viện hình cho từ vựng"),
        h("p.small.muted", { style: "margin:0 0 10px" }, "Cô tải ảnh của mình lên đây (ảnh tự chụp hoặc ảnh cô có quyền dùng). Trong bài tập, viết ", h("code", "IMG: apple"), " thì trang tự lấy ảnh tên \"apple\". Chưa có ảnh thì trang dùng emoji gợi ý nếu có (🍎)."),
        gh.configured() ? null : h("div.hint", { style: "margin-bottom:10px" }, "Cần nhập token GitHub ở tab Cài đặt thì mới tải hình lên được."),
        drop, pick, stagedBox, status),
      h("div.card", libBox));
    drawLib();
  }

  /* ---------- Học viên: tài khoản riêng ---------- */
  const CODE_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
  const genCode = () => { let c = ""; const a = new Uint32Array(5); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => a[i] = Math.floor(Math.random() * 4e9)); a.forEach(v => c += CODE_ALPHABET[v % CODE_ALPHABET.length]); return c; };

  /** hộp chọn học viên (dùng cho giao bài / giao app) */
  function pickStudents(current, onSave, note) {
    modal(close => {
      const box = h("div", h("h3", { style: "margin-bottom:6px" }, "Chọn học viên"), h("div.small.muted", { style: "margin-bottom:10px" }, note || ""), h("div.empty", h("span.spinner")));
      L.api.call("studentList").then(r => {
        const list = r.list.filter(x => x.active);
        const chosen = new Set(current.map(n => L.plain(n)));
        box.innerHTML = "";
        box.append(h("h3", { style: "margin-bottom:6px" }, "Chọn học viên"), h("div.small.muted", { style: "margin-bottom:10px" }, note || ""));
        if (!list.length) { box.append(h("div.hint", "Chưa có học viên nào trong danh sách. Vào tab \"👥 Học viên\" để thêm, rồi quay lại đây."), h("div.row", { style: "justify-content:flex-end;margin-top:12px" }, h("button.btn.ghost", { onclick: close }, "Đóng"))); return; }
        const boxes = list.map(x => { const cb = h("input", { type: "checkbox", style: "width:20px;height:20px", checked: chosen.has(L.plain(x.name)) }); return { x, cb }; });
        box.append(h("div.row", { style: "margin-bottom:8px" },
          h("button.btn.sm.ghost", { onclick: () => boxes.forEach(b => b.cb.checked = true) }, "Chọn tất cả"),
          h("button.btn.sm.ghost", { onclick: () => boxes.forEach(b => b.cb.checked = false) }, "Bỏ chọn hết")),
          h("div", { style: "max-height:48vh;overflow:auto" }, boxes.map(b => h("label.row", { style: "gap:10px;padding:6px 2px;cursor:pointer" }, b.cb, h("span", b.x.name)))),
          h("div.row", { style: "justify-content:flex-end;margin-top:14px" }, h("button.btn.ghost", { onclick: close }, "Huỷ"),
            h("button.btn", { onclick: () => { const v = boxes.filter(b => b.cb.checked).map(b => b.x.name); close(); onSave(v.length === boxes.length ? [] : v); } }, "Lưu")));
      }).catch(e => { box.innerHTML = ""; box.append(h("div.err", e.message), h("div.row", { style: "justify-content:flex-end;margin-top:12px" }, h("button.btn.ghost", { onclick: close }, "Đóng"))); });
      return box;
    });
  }

  async function tStudents(body) {
    let data = await L.api.call("studentList");
    let profs = []; try { profs = (await L.api.call("profileList")).list || []; } catch (e) { }
    const profOf = nm => profs.find(p => L.sameName(p.name, nm));
    /* giáo trình nào em nào được xem: lưu trong bảng appAssign với mã "cur:<id giáo trình>" (có dòng = chỉ các em trong dòng đó thấy; "__none__" = chưa em nào) */
    let cass = {}; try { (await L.api.call("appAssignList")).list.forEach(x => { if (/^cur:/.test(x.appId)) cass[x.appId.slice(4)] = x.names; }); } catch (e) { console.warn(e); }
    let curs = []; try { curs = ((await L.loadManifest()) || {}).curricula || []; } catch (e) { }
    const redraw = async () => { data = await L.api.call("studentList"); draw(); };
    const guard = async (fn) => { try { await fn(); } catch (e) { toast(e.message, 5000); } };
    /** bảng "mỗi em được xem giáo trình nào": tick = em thấy giáo trình đó; không tick = em không thấy (cô luôn thấy hết) */
    const accessCard = () => {
      const stu = data.list.filter(x => x.active);
      const card = h("div.card", h("h3", { style: "margin-bottom:6px" }, "🔐 Mỗi em được xem giáo trình nào"));
      if (!stu.length || !curs.length) { card.append(h("div.hint", !stu.length ? "Thêm học viên ở dưới trước, rồi quay lại đây để chọn giáo trình cho từng em." : "Chưa có giáo trình nào.")); return card; }
      const nameOf = c => (c.group ? c.group + " › " : "") + c.name;
      const unset = curs.filter(c => !(c.id in cass));
      const cb = {};   // cb[studentName][curId]
      stu.forEach(x => { cb[x.name] = {}; curs.forEach(c => { const ns = cass[c.id]; const on = ns ? ns.some(n => L.sameName(n, x.name)) : true; cb[x.name][c.id] = h("input", { type: "checkbox", style: "width:22px;height:22px", checked: on }); }); });
      const setCol = (cid, v) => stu.forEach(x => cb[x.name][cid].checked = v);
      const setRow = (nm, v) => curs.forEach(c => cb[nm][c.id].checked = v);
      const mini = "padding:2px 8px;font-size:12px";
      /* mỗi em một khối, các giáo trình xếp dọc/đủ hàng → không bị cắt cột trên điện thoại */
      const blocks = stu.map(x => h("div", { style: "border:2px solid var(--line);border-radius:14px;padding:10px 12px;margin-bottom:10px" },
        h("div.row", { style: "margin-bottom:6px" }, h("b", x.name), h("span.grow"),
          h("button.btn.sm.ghost", { style: mini, onclick: () => setRow(x.name, true) }, "Tick hết"), h("button.btn.sm.ghost", { style: mini, onclick: () => setRow(x.name, false) }, "Bỏ hết")),
        h("div", curs.map(c => h("label.row", { style: "gap:10px;padding:6px 2px;cursor:pointer" }, cb[x.name][c.id], h("span", nameOf(c)))))));
      const table = h("div", { style: "max-height:65vh;overflow:auto" },
        h("div.row", { style: "flex-wrap:wrap;margin-bottom:8px;gap:6px" }, h("span.small.muted", "Cả lớp:"), curs.map(c => h("span.row", { style: "gap:4px" }, h("span.small", nameOf(c)),
          h("button.btn.sm.ghost", { style: mini, title: "Tick giáo trình này cho tất cả các em", onclick: () => setCol(c.id, true) }, "✓ tất cả"), h("button.btn.sm.ghost", { style: mini, onclick: () => setCol(c.id, false) }, "✗")))),
        blocks);
      const saveBtn = h("button.btn", { onclick: async () => {
        saveBtn.disabled = true; saveBtn.textContent = "Đang lưu…";
        try {
          for (const c of curs) {
            const names = stu.filter(x => cb[x.name][c.id].checked).map(x => x.name);
            await L.api.call("appAssignSave", { appId: "cur:" + c.id, names: names.length ? names : ["__none__"] });
            cass[c.id] = names.length ? names : ["__none__"];
          }
          toast("Đã lưu quyền xem giáo trình ✓");
        } catch (e) { toast(e.message, 5000); }
        draw();
      } }, "💾 Lưu quyền xem");
      card.append(
        h("div.small.muted", { style: "margin-bottom:8px" }, "Tick giáo trình mà em được xem. Em chỉ thấy các giáo trình (và app, bài tập, game trong đó) đã tick; không tick thì em không thấy. Cô đăng nhập bằng mật khẩu giáo viên thì luôn thấy tất cả. Ví dụ em chỉ học Flyers: chỉ tick cột Flyers."),
        unset.length ? h("div.hint", { style: "margin-bottom:8px" }, "Giáo trình chưa giao cho ai (đang hiện cho mọi em): " + unset.map(nameOf).join(", ") + ". Bấm \"Lưu\" để áp dụng tick bên dưới.") : null,
        h("div", { style: "overflow:auto;max-height:60vh;border:2px solid var(--line);border-radius:14px" }, table),
        h("div.row", { style: "justify-content:flex-end;margin-top:12px" }, saveBtn),
        h("div.small.muted", { style: "margin-top:8px" }, "Em mới thêm sau này sẽ chưa thấy giáo trình nào cho đến khi cô tick cho em ở bảng này. Đổi tên một em thì cô tick lại cho em đó. Lưu ý: đây là cách ẩn trên trang học, nhằm giúp em không bị rối; không phải là khoá bảo mật."));
      return card;
    };
    const draw = () => {
      body.innerHTML = "";
      const active = data.list.filter(x => x.active).length;
      body.append(h("div.card",
        h("h3", { style: "margin-bottom:6px" }, "Tài khoản học viên"),
        data.roster
          ? h("div.ok-box", "Đang bật tài khoản riêng: học viên phải nhập đúng tên và mật khẩu của chính mình. Mật khẩu lớp chung không còn dùng để đăng nhập.")
          : h("div.hint", "Chưa có học viên nào trong danh sách, nên hiện vẫn dùng mật khẩu lớp chung. Thêm học viên ở dưới (ít nhất 1 em) để chuyển sang mật khẩu riêng từng em."),
        h("p.small.muted", { style: "margin:8px 0 0" }, "Khi bật mật khẩu riêng: em A chỉ xem được lịch sử và điểm của em A. Cô có thể giao bài tập hoặc app riêng cho từng em (nút \"Giao cho\" ở bài tập và ở tab Giáo trình & unit).")));

      body.append(accessCard());

      /* thêm hàng loạt */
      const ta = h("textarea", { style: "min-height:110px;font-family:var(--bfont)", placeholder: "Mỗi dòng một học viên. Ví dụ:\nBin\nLan Anh\nMinh, minh2024   (gõ thêm dấu phẩy + mật khẩu nếu cô muốn tự đặt)", spellcheck: "false" });
      body.append(h("div.card", h("h3", { style: "margin-bottom:6px" }, "Thêm học viên"),
        h("div.small.muted", { style: "margin-bottom:8px" }, "Dán danh sách tên, trang tự tạo mật khẩu 5 ký tự dễ gõ (chữ thường và số) cho từng em. Hai em trùng tên thì thêm chữ phân biệt, ví dụ \"An A\" và \"An B\"."),
        ta, h("div.row", { style: "justify-content:flex-end;margin-top:10px" }, h("button.btn", { onclick: () => guard(async () => {
          const items = ta.value.split(/\n/).map(l => l.trim()).filter(Boolean).map(l => { const p = l.split(/[,;\t]/).map(x => x.trim()); return { name: p[0], code: p[1] || genCode(), active: true }; });
          const exist = new Set(data.list.map(x => L.plain(x.name)));
          const fresh = items.filter(x => !exist.has(L.plain(x.name)));
          if (!fresh.length) throw new Error("Các tên này đã có trong danh sách rồi");
          await L.api.call("studentSave", { list: fresh });
          toast("Đã thêm " + fresh.length + " học viên ✓"); await redraw();
        }) }, "Thêm vào danh sách"))));

      /* danh sách */
      const list = h("div.card", h("div.row", h("h3", "Danh sách (" + data.list.length + ")"), h("span.pill.mint", active + " đang hoạt động"), h("span.grow"),
        data.list.length ? h("button.btn.sm.ghost", { onclick: () => L.copyText(data.list.map(x => x.name + ": " + x.code).join("\n")) }, "📋 Sao chép tên + mật khẩu") : null));
      list.append(h("div.small.muted", { style: "margin:6px 0 10px" }, "Gửi mật khẩu riêng cho từng em hoặc phụ huynh. Đừng đăng danh sách này lên nơi công khai."));
      data.list.forEach(x => {
        const nameIn = h("input", { type: "text", value: x.name, style: "flex:1;min-width:130px" });
        const codeIn = h("input", { type: "text", value: x.code, style: "width:130px", spellcheck: "false", autocapitalize: "off" });
        const noteIn = h("input", { type: "text", value: x.note, placeholder: "Ghi chú (tuỳ chọn)", style: "flex:1;min-width:120px" });
        const act = h("input", { type: "checkbox", style: "width:20px;height:20px", checked: x.active, title: "Bỏ tick = tạm khoá, em không đăng nhập được" });
        const collect = () => ({ name: nameIn.value.trim(), code: codeIn.value.trim(), active: act.checked, note: noteIn.value.trim() });
        const pf = profOf(x.name), petN = pf && pf.pet && L.pet.SP[pf.pet] ? L.pet.SP[pf.pet].n : "";
        list.append(h("div.item", { style: "flex-wrap:wrap;gap:8px" }, nameIn, codeIn, noteIn, pf ? h("span.small.muted", { title: "Dữ liệu trong game (xu, chuỗi ngày, thú nuôi)" }, "🪙 " + pf.coins + (pf.streak ? " · 🔥 " + pf.streak + " ngày" : "") + (petN ? " · 🐾 " + petN : "")) : null, h("label.row", { style: "gap:4px;cursor:pointer" }, act, h("span.small", "Hoạt động")),
          h("button.btn.sm", { onclick: () => guard(async () => { await L.api.call("studentSave", { list: [collect()], oldName: x.name }); toast("Đã lưu ✓"); await redraw(); }) }, "Lưu"),
          h("button.btn.sm.ghost", { title: "Tạo mật khẩu mới", onclick: () => { codeIn.value = genCode(); } }, "🔄"),
          h("button.btn.sm.rose", { onclick: async () => { if (await L.confirmBox("Xoá \"" + x.name + "\" khỏi danh sách? (Lịch sử học của em vẫn được giữ.)", "Xoá")) guard(async () => { await L.api.call("studentDelete", { name: x.name }); await redraw(); }); } }, "Xoá")));
      });
      if (!data.list.length) list.append(h("div.empty", "Chưa có học viên nào."));
      body.append(list);
    };
    draw();
  }

  /* ---------- Bài tập: danh sách ---------- */
  async function tHwList(body) {
    const list = await L.loadHw(true);
    const m = L.state.manifest;
    /** Sửa nhanh: chỉ tiêu đề, mô tả, giáo trình, unit. Đổi xong tự lưu (không cần vào cả trang sửa bài). Nội dung các phần của bài được giữ nguyên. */
    const quickEditModal = async (x) => {
      let hw;
      try { hw = (await L.api.call("hwGet", { id: x.id })).hw; } catch (e) { toast(e.message, 5000); return; }
      hw.meta = hw.meta || {};
      modal(close => {
        const status = h("div.small.muted", { style: "min-height:22px;margin-top:10px" }, "Đổi xong bài tự lưu.");
        const say = (txt, bad) => { status.textContent = txt; status.style.color = bad ? "#b43a62" : ""; status.style.fontWeight = bad ? "800" : ""; };
        let timer = null, saving = false, again = false;
        const save = async () => {
          clearTimeout(timer);
          if (saving) { again = true; return; }
          if (!hw.title.trim()) { say("Tiêu đề không được để trống, bài chưa lưu.", true); return; }
          saving = true; say("Đang lưu…");
          try {
            hw.title = hw.title.trim(); hw.meta.title = hw.title;
            await L.api.call("hwSave", { hw: JSON.parse(JSON.stringify(hw)) });
            x.title = hw.title; x.curId = hw.curId; x.unitId = hw.unitId;
            L.state.hwList = null; say("Đã lưu ✓"); draw();
          } catch (e) { say("Chưa lưu được: " + e.message, true); }
          saving = false;
          if (again) { again = false; save(); }
        };
        const later = () => { clearTimeout(timer); timer = setTimeout(save, 1000); };
        const unitBox = h("div");
        const drawUnit = () => { unitBox.innerHTML = ""; unitBox.append(h("label.field", h("span", "Unit / chủ đề"), selUnit(L.cur(hw.curId), hw.unitId, v => { hw.unitId = v; save(); }))); };
        drawUnit();
        return h("div", h("h3", { style: "margin:0 0 10px" }, "⚡ Sửa nhanh"),
          h("label.field", h("span", "Tiêu đề bài tập *"), h("input", { type: "text", value: hw.title, oninput: e => { hw.title = e.target.value; later(); }, onchange: save })),
          h("label.field", { style: "margin-top:8px" }, h("span", "Mô tả / hướng dẫn cho học viên (không bắt buộc)"), h("textarea", { style: "min-height:70px;font-family:var(--bfont)", oninput: e => { hw.desc = e.target.value; later(); }, onchange: save }, hw.desc || "")),
          h("div.two", { style: "margin-top:8px" }, h("label.field", h("span", "Giáo trình"), selCur(m, hw.curId, v => { hw.curId = v; hw.unitId = ""; drawUnit(); save(); })), unitBox),
          status,
          h("div.row", { style: "justify-content:space-between;margin-top:12px" }, h("a.btn.sm.ghost", { href: "#/teacher/hw-edit/" + x.id, onclick: close }, "Sửa cả nội dung bài"), h("button.btn", { onclick: async () => { await save(); close(); } }, "Xong")));
      }, { sticky: true });
    };
    /* ===== Gom theo giáo trình → unit (tăng dần), bài mới nhất lên trước, kèm dòng "học viên nào đã làm" ===== */
    const SORT_KEY = "lse_hw_sort", OPEN_KEY = "lse_hw_open";
    let sortMode = "unit"; try { sortMode = localStorage.getItem(SORT_KEY) === "new" ? "new" : "unit"; } catch (e) { }
    let openSet = null; try { const v = JSON.parse(sessionStorage.getItem(OPEN_KEY) || "null"); if (Array.isArray(v)) openSet = new Set(v); } catch (e) { }
    const saveOpen = () => { try { sessionStorage.setItem(OPEN_KEY, JSON.stringify([...openSet])); } catch (e) { } };
    let q = "";
    let doneBy = null, doneState = "loading";          // doneBy[hwId] = [{name, final, last}] (người làm gần nhất đứng trước)
    const ts = x => +new Date(x.created) || 0;
    const sd = t => { const d = new Date(t), p = n => String(n).padStart(2, "0"); return p(d.getDate()) + "/" + p(d.getMonth() + 1); };
    const isNew = x => ts(x) && Date.now() - ts(x) < 3 * 86400000;
    const byNew = (a, b) => ts(b) - ts(a);
    const norm = t => String(t || "").toLowerCase();

    const loadDone = async () => {
      try {
        let subs; const c = L.state.hwSubsCache;
        if (c && Date.now() - c.t < 60000) subs = c.subs;
        else { subs = (await L.api.call("report")).subs || []; L.state.hwSubsCache = { t: Date.now(), subs }; }
        const rule = {}; list.forEach(x => { rule[x.id] = x.scoreRule || "highest"; });
        const by = {};
        subs.forEach(s => {
          if (!s.hwId || !(s.hwId in rule) || s.name === CFG.teacherName) return;
          const o = by[s.hwId] = by[s.hwId] || {};
          (o[s.name] = o[s.name] || []).push(s);
        });
        doneBy = {};
        Object.keys(by).forEach(id => {
          doneBy[id] = Object.keys(by[id]).map(n => {
            const a = by[id][n].slice().sort((p, r) => p.attempt - r.attempt), sc = a.map(s => +s.scaled || 0);
            const fin = rule[id] === "last" ? sc[sc.length - 1] : rule[id] === "avg" ? L.round2(sc.reduce((p, r) => p + r, 0) / sc.length) : Math.max(...sc);
            return { name: n, final: fin, last: Math.max(...a.map(s => +new Date(s.time) || 0)) };
          }).sort((p, r) => r.last - p.last);
        });
        doneState = "ok";
      } catch (e) { doneState = "fail"; }
      if (body.isConnected) draw();
    };
    /** dòng chữ nhỏ dưới tên bài: ai đã làm + điểm (bấm vào để xem chi tiết) */
    const doneLine = x => {
      if (doneState === "loading") return h("div.small.muted.hwdone", "⏳ Đang kiểm tra bài nộp…");
      if (doneState === "fail") return null;
      const a = (doneBy && doneBy[x.id]) || [];
      if (!a.length) return h("div.small.muted.hwdone", "⏳ Chưa có học viên nào làm");
      return h("button.hwdone.has", { title: "Bấm để xem kết quả chi tiết", onclick: () => hwResultsModal(x) },
        "✅ " + a.length + " học viên đã làm: " + a.slice(0, 4).map(r => r.name + " " + r.final).join(" · ") + (a.length > 4 ? " … +" + (a.length - 4) + " bạn" : "") + " · gần nhất " + sd(a[0].last));
    };

    const matches = x => {
      if (!q) return true;
      const c = L.cur(x.curId);
      return norm(x.title + " " + (c ? c.name + " " + L.unitName(c, x.unitId) : "")).includes(q);
    };
    const groups = () => {
      const items = list.filter(matches), known = new Set(m.curricula.map(c => c.id)), out = [];
      m.curricula.forEach(c => { const a = items.filter(x => x.curId === c.id); if (a.length) out.push({ key: c.id, name: c.name, c, items: a }); });
      const other = items.filter(x => !known.has(x.curId));
      if (other.length) out.push({ key: "_other", name: "Chưa chọn giáo trình", c: null, items: other });
      out.forEach(g => { g.newest = Math.max(...g.items.map(ts)); });
      if (sortMode === "new") out.sort((a, b) => b.newest - a.newest);   // chế độ "Mới nhất trước": giáo trình có bài mới nhất lên đầu
      return out;
    };
    /* note nhỏ "🎮 Chơi game được" cho bài trắc nghiệm Global 7, 8 (chỉ cô thấy ở danh sách này; học sinh thấy ở trang unit) */
    const gameNote = x => { if (!L.mcq || !L.mcq.isGameCur(x.curId)) return null; const el = h("span"); L.mcq.badge(x, el, true); return el; };
    const rowOf = x => {
      const c = L.cur(x.curId);
      return h("div.item", { style: "flex-wrap:wrap" }, h("div.ic.tint3", "📝"),
            h("div.grow", h("b", x.title), h("div.small.muted", (c ? c.name + (x.unitId ? " · " + L.unitName(c, x.unitId) : "") + " · " : "") + (x.nItems || 0) + " ý · " + (x.nSections || 0) + " phần" + (ts(x) ? " · tạo " + sd(ts(x)) : "")), h("span.pill." + (x.open ? "mint" : "rose"), x.open ? "Đang mở" : "Đã đóng"), isNew(x) ? h("span.pill.butter", { style: "margin-left:6px" }, "🆕 Mới") : null, gameNote(x), doneLine(x), assignChip(x)),
            h("button.btn.sm.mint", { title: "Sao chép link để dán vào Zalo gửi học sinh", onclick: () => L.copyHwLink(x) }, "🔗 Sao chép link"),
            h("button.btn.sm.sky", { title: "Đổi nhanh tiêu đề, mô tả, giáo trình, unit (tự lưu)", onclick: () => quickEditModal(x) }, "⚡ Sửa nhanh"),
            h("a.btn.sm", { href: "#/teacher/hw-edit/" + x.id, title: "Sửa toàn bộ nội dung bài" }, "Sửa"),
            h("button.btn.sm.sky", { onclick: () => hwResultsModal(x) }, "Kết quả"),
            (() => {
              /* các nút ít dùng gom vào menu ⋯ cho đỡ rối */
              const menu = h("details.moremenu");
              /* hàng đang mở menu nổi lên trên các hàng bên dưới (nếu không các nút của hàng dưới sẽ đè lên menu) */
              menu.addEventListener("toggle", () => { const it = menu.closest(".item"); if (it) it.classList.toggle("mm-open", menu.open); });
              const item = (tag, props, label) => h(tag + ".btn.sm.ghost", Object.assign({}, props, props.onclick ? { onclick: e => { menu.open = false; props.onclick(e); } } : {}), label);
              menu.append(h("summary.btn.sm.ghost", { title: "Thêm" }, "⋯"), h("div.mm",
                item("a", { href: "#/hw/" + x.id }, "👀 Xem thử"),
                item("a", { href: "#/print/" + x.id, title: "In phiếu A4 kèm đáp án / lưu PDF" }, "🖨️ In phiếu"),
                (() => { if (!L.mcq || !L.mcq.isGameCur(x.curId)) return null;   /* chỉ hiện khi bài thật sự chơi game được */
                  const a = item("a", { href: L.mcq.hubHref(x), title: "Mở Trung tâm trò chơi với các câu trắc nghiệm của bài này" }, "🕹️ Chơi game với bài này"); a.style.display = "none";
                  L.mcq.gameCount(x).then(n => { if (L.mcq.playable(n)) a.style.display = ""; }); return a; })(),
                item("button", { title: "Lấy từ vựng của bài này để tạo các bài game (lật thẻ, tìm từ, ô chữ…)", onclick: () => L.gameModal && L.gameModal(x) }, "🎮 Biến thành game"),
                item("button", { onclick: async () => { try { await L.api.call("hwSetOpen", { id: x.id, open: !x.open }); x.open = !x.open; L.state.hwList = null; draw(); } catch (e) { toast(e.message); } } }, x.open ? "🔒 Đóng bài" : "🔓 Mở bài"),
                h("button.btn.sm.rose", { onclick: async () => { menu.open = false; if (await L.confirmBox("Xoá bài tập \"" + x.title + "\"? Bài nộp của học viên vẫn được giữ trong bảng tính.", "Xoá")) { try { await L.api.call("hwDelete", { id: x.id }); list.splice(list.indexOf(x), 1); L.state.hwList = null; draw(); } catch (e) { toast(e.message); } } } }, "🗑️ Xoá")));
              return menu;
            })());
    };
    /* giao bài cho học viên ngay trên danh sách (không phải mở từng bài): lưu = đọc bài, đổi meta.assignedTo, ghi lại; [] = tất cả học viên */
    const saveAssign = async (x, v) => {
      const hw = (await L.api.call("hwGet", { id: x.id })).hw; hw.meta = hw.meta || {};
      hw.meta.assignedTo = v; await L.api.call("hwSave", { hw }); x.assignedTo = v;
    };
    const assignChip = x => {
      const a = Array.isArray(x.assignedTo) ? x.assignedTo : [];
      return h("button.hwasg" + (a.length ? ".some" : ""), { title: "Bấm để chọn học viên được thấy bài này", onclick: () => pickStudents(a, async v => {
        try { await saveAssign(x, v); L.state.hwList = null; toast(v.length ? "Đã giao riêng cho " + v.length + " học viên ✓" : "Bài này hiện cho tất cả học viên ✓"); draw(); } catch (e) { toast(e.message, 5000); }
      }, "Bài \"" + x.title + "\" chỉ hiện cho các học viên được chọn. Chọn tất cả hoặc không chọn ai = cả lớp đều thấy.") },
        a.length ? "👥 Giao riêng: " + a.slice(0, 3).join(", ") + (a.length > 3 ? " +" + (a.length - 3) : "") : "👥 Cả lớp");
    };
    const unitHead = (name, n, items) => h("div", { style: "margin:14px 2px 0;font-weight:800;color:var(--lav-d);display:flex;gap:8px;align-items:center;flex-wrap:wrap" }, "🔖 " + name, h("span.small.muted", n + " bài"),
      items && items.length > 1 ? h("button.btn.sm.ghost", { title: "Chọn học viên một lần cho tất cả bài trong unit này", onclick: () => pickStudents([], async v => {
        let ok = 0; toast("Đang giao " + items.length + " bài…", 4000);
        for (const x of items) { try { await saveAssign(x, v); ok++; } catch (e) { console.warn(e); } }
        L.state.hwList = null; toast("Đã giao " + ok + "/" + items.length + " bài" + (v.length ? " cho " + v.length + " học viên" : " cho cả lớp") + " ✓", 5000); draw();
      }, "Áp dụng cho cả " + items.length + " bài trong " + name + ". Chọn tất cả hoặc không chọn ai = cả lớp đều thấy (ghi đè cách giao cũ của các bài này).") }, "👥 Giao cả unit") : null);
    const groupBox = g => {
      const kids = [];
      if (sortMode === "unit" && g.c) {
        const used = new Set();
        L.unitsNewestFirst(g.c.units).forEach(u => {   // unit có số: cao nhất (học sinh đang học tới) nằm trên, Unit 1 nằm dưới; unit dạng chữ (REVIEW…) xuống sau cùng
          const a = g.items.filter(x => x.unitId === u.id); if (!a.length) return;
          a.forEach(x => used.add(x)); kids.push(unitHead(u.name, a.length, a)); a.sort(byNew).forEach(x => kids.push(rowOf(x)));
        });
        const rest = g.items.filter(x => !used.has(x));
        if (rest.length) { kids.push(unitHead("Chưa gắn unit", rest.length, rest)); rest.sort(byNew).forEach(x => kids.push(rowOf(x))); }
      } else g.items.slice().sort(byNew).forEach(x => kids.push(rowOf(x)));
      const det = h("details.fold.hwgrp", h("summary", h("span", "📚 " + g.name), h("span.pill.sky", g.items.length + " bài"), g.newest ? h("span.small.muted", "mới nhất " + sd(g.newest)) : null), h("div", kids));
      det.open = !!q || openSet.has(g.key);
      det.addEventListener("toggle", () => { if (q) return; if (det.open) openSet.add(g.key); else openSet.delete(g.key); saveOpen(); });
      return det;
    };

    const listBox = h("div"), tabsBox = h("div.tabs", { style: "margin:0" });
    const drawTabs = () => {
      tabsBox.innerHTML = "";
      [["unit", "Theo unit (mới học nhất ở trên)"], ["new", "Mới nhất trước"]].forEach(([k, t]) => tabsBox.append(h("button" + (sortMode === k ? ".on" : ""), { title: k === "unit" ? "Trong mỗi giáo trình: Unit 1, 2, 3… và bài mới nhất nằm trên cùng mỗi unit" : "Giáo trình có bài mới nhất lên đầu; trong giáo trình, bài mới tạo nằm trên cùng", onclick: () => { sortMode = k; try { localStorage.setItem(SORT_KEY, k); } catch (e) { } drawTabs(); draw(); } }, t)));
    };
    const draw = () => {
      listBox.innerHTML = "";
      if (!list.length) { listBox.append(h("div.empty", "Chưa có bài tập nào.")); return; }
      const gs = groups();
      if (!openSet) { const top = groups().slice().sort((a, b) => b.newest - a.newest)[0]; openSet = new Set(top ? [top.key] : []); saveOpen(); }   // lần đầu: chỉ mở giáo trình có bài mới nhất
      if (!gs.length) { listBox.append(h("div.empty", "Không có bài nào khớp \"" + q + "\".")); return; }
      gs.forEach(g => listBox.append(groupBox(g)));
    };
    const setAll = on => { if (on) groups().forEach(g => openSet.add(g.key)); else openSet.clear(); saveOpen(); draw(); };
    /* đóng menu ⋯ khi bấm ra ngoài (1 listener chung cho cả danh sách) */
    const closeMenus = ev => { if (!body.isConnected) { document.removeEventListener("pointerdown", closeMenus, true); return; } body.querySelectorAll("details.moremenu[open]").forEach(mn => { if (!mn.contains(ev.target)) mn.open = false; }); };
    document.addEventListener("pointerdown", closeMenus, true);

    body.innerHTML = "";
    body.append(h("div.card", h("div.row", h("h3", "Bài tập đã tạo"), h("span.grow"), h("button.btn.mint", { title: "Nhập file Word (.docx) hoặc PDF có chữ", onclick: () => docxModal((title, secs, loc, guide) => { sessionStorage.setItem("lse_hw_draft", JSON.stringify({ title, desc: guide || "", sections: secs, curId: loc && loc.curId, unitId: loc && loc.unitId })); L.go("/teacher/hw-edit/new"); }, { pickLoc: true }) }, "📄 Tạo từ file Word / PDF"), h("button.btn", { title: "Chụp/chọn ảnh sách hoặc dán chữ vào khung, AI tự soạn cả bài (khung lý thuyết + các phần câu hỏi có đáp án)", onclick: () => aiHwModal((title, secs, loc, guide) => { sessionStorage.setItem("lse_hw_draft", JSON.stringify({ title, desc: guide || "", sections: secs, curId: loc && loc.curId, unitId: loc && loc.unitId })); L.go("/teacher/hw-edit/new"); }) }, "✨ AI soạn bài (ảnh / dán chữ)"), h("button.btn.peach", { title: "Bốc ngẫu nhiên câu từ các bài tập có sẵn trong unit để làm bài mix", onclick: () => L.mixModal && L.mixModal() }, "🎲 Tạo bài tổng hợp"), h("a.btn", { href: "#/teacher/hw-edit/new" }, "+ Tạo bài tập mới")),
      h("div.row", { style: "margin:12px 0 2px;gap:8px;flex-wrap:wrap" }, tabsBox,
        h("input", { type: "search", placeholder: "🔍 Tìm bài tập…", style: "padding:8px 14px;border-radius:999px;border:2px solid var(--line);font:inherit;min-width:170px", oninput: e => { q = norm(e.target.value.trim()); draw(); } }),
        h("span.grow"), h("button.btn.sm.ghost", { onclick: () => setAll(true) }, "Mở hết"), h("button.btn.sm.ghost", { onclick: () => setAll(false) }, "Thu gọn hết")),
      listBox));
    drawTabs(); draw(); loadDone();
  }

  /** Chi tiết MỘT bài nộp của MỘT học viên: phần nào → câu nào → đề, em chọn gì, đáp án đúng.
      sub = {name, hwId, hwTitle, attempt, time, score, max, scaled} (một dòng trong bảng submissions) */
  const okOf_ = a => a.ok === true || a.ok === "TRUE" || a.ok === 1 || a.ok === "1";
  /** đề bài của một ý; với câu điền từ, bỏ phần " → đáp án" ở cuối vì đã có cột "Đáp án đúng" */
  const qText_ = a => { const q = String(a.q || a.qid || ""); const i = q.lastIndexOf(" → "); return a.key && i > 0 ? q.slice(0, i) : q; };
  function subDetailText(sub, rows, onlyWrong) {
    const bySec = []; rows.forEach(a => { const k = String(a.sec || ""); let g = bySec.find(x => x.k === k); if (!g) bySec.push(g = { k, rows: [] }); g.rows.push(a); });
    const L2 = ["BÀI TẬP: " + (sub.hwTitle || sub.hwId), "Học viên: " + sub.name + " · Lần " + sub.attempt + " · " + fmtDate(sub.time), "Điểm: " + sub.scaled + " (" + sub.score + "/" + sub.max + " ý)"];
    bySec.forEach(g => {
      const list = onlyWrong ? g.rows.filter(a => !okOf_(a)) : g.rows; if (!list.length) return;
      const tn = typeNameOf((hwTypeMap[String(sub.hwId)] || {})[secIdOf((g.rows[0] || {}).qid)]);
      L2.push("", "▶ " + (g.k || "Phần không tên") + (tn ? " [" + tn + "]" : "") + " — đúng " + g.rows.filter(okOf_).length + "/" + g.rows.length + " ý");
      list.forEach(a => { L2.push("- " + (a.no ? "Câu " + a.no + ": " : "") + qText_(a)); if (a.ans || a.key) L2.push("    Em chọn: " + (a.ans || "—") + (okOf_(a) ? "  ✓" : "   |   Đáp án đúng: " + (a.key || "—"))); });
    });
    if (onlyWrong && !rows.some(a => !okOf_(a))) L2.push("", "Không sai câu nào 🎉");
    return L2.join("\n");
  }
  function subDetailModal(sub) {
    modal(close => {
      const box = h("div"); let rows = null, err = "", showAll = false;
      const draw = () => {
        box.innerHTML = "";
        box.append(h("h3", { style: "margin-bottom:2px" }, sub.hwTitle || sub.hwId),
          h("div.small.muted", { style: "margin-bottom:10px" }, sub.name + " · Lần " + sub.attempt + " · " + fmtDate(sub.time) + " · Điểm " + sub.scaled + " (" + sub.score + "/" + sub.max + " ý)"));
        if (err) { box.append(h("div.err", err)); }
        else if (!rows) { box.append(h("div.empty", h("span.spinner"), " Đang tải chi tiết…")); }
        else {
          const wrong = rows.filter(a => !okOf_(a)), hasDetail = rows.some(a => a.ans || a.key);
          box.append(h("div.row", { style: "margin-bottom:8px" },
            h("div.tabs", { style: "margin:0" }, [[false, "Chỉ câu sai (" + wrong.length + ")"], [true, "Tất cả (" + rows.length + ")"]].map(([v, t]) => h("button" + (showAll === v ? ".on" : ""), { onclick: () => { showAll = v; draw(); } }, t))),
            h("span.grow"), h("button.btn.sm.sky", { onclick: () => L.copyText(subDetailText(sub, rows, !showAll)) }, "📋 Sao chép")));
          if (!rows.length) box.append(h("div.hint", "Chưa có chi tiết từng câu cho bài nộp này (bài nộp cũ hoặc chưa cập nhật Apps Script, xem HUONG-DAN.md)."));
          else if (!hasDetail) box.append(h("div.hint", { style: "margin-bottom:8px" }, "Bài nộp này được lưu trước khi app ghi lại đáp án em chọn, nên chỉ có đề và đúng/sai. Các bài nộp từ nay sẽ có đủ đáp án em chọn và đáp án đúng."));
          const bySec = []; rows.forEach(a => { const k = String(a.sec || ""); let g = bySec.find(x => x.k === k); if (!g) bySec.push(g = { k, rows: [] }); g.rows.push(a); });
          bySec.forEach(g => {
            const list = showAll ? g.rows : g.rows.filter(a => !okOf_(a));
            const right = g.rows.filter(okOf_).length;
            const tId = ((hwTypeMap[String(sub.hwId)] || {})[secIdOf((g.rows[0] || {}).qid)]);
            box.append(h("h4", { style: "margin:14px 0 4px;font-size:16px" }, g.k || "Phần không tên", h("span.pill" + (right === g.rows.length ? ".mint" : ".rose"), { style: "margin-left:8px" }, right + "/" + g.rows.length + " ý"), tId && typeFull(tId) ? h("span.pill.sky", { style: "margin-left:6px" }, typeFull(tId)) : null));
            if (!list.length) { box.append(h("div.small.muted", "Phần này em làm đúng hết 🎉")); return; }
            box.append(h("div.scroll-x", h("table.tbl", h("thead", h("tr", ["Câu", "Đề bài", hasDetail ? "Em chọn" : null, hasDetail ? "Đáp án đúng" : null, ""].filter(x => x != null).map(t => h("th", t)))),
              h("tbody", list.map(a => { const ok = okOf_(a);
                return h("tr", { style: ok ? "" : "background:#FFF5F8" }, h("td", { style: "white-space:nowrap;font-weight:800" }, a.no || ""), h("td", qText_(a)),
                  hasDetail ? h("td", { style: "font-weight:800;color:" + (ok ? "var(--good,#1f7c60)" : "#b43a62") }, a.ans || "—") : null,
                  hasDetail ? h("td", { style: "font-weight:800;color:var(--good,#1f7c60)" }, a.key || "—") : null,
                  h("td", ok ? "✓" : "✗")); })))));
          });
        }
        box.append(h("div.row", { style: "justify-content:flex-end;margin-top:12px" }, h("button.btn.ghost", { onclick: close }, "Đóng")));
      };
      draw();
      L.api.call("hwDetail", { id: sub.hwId, student: sub.name, attempt: sub.attempt }).then(async r => { rows = r.answers || []; try { await loadHwTypes(rows.map(a => Object.assign({}, a, { source: "hw", sourceId: sub.hwId }))); } catch (e) { } draw(); }).catch(e => { err = e.message || String(e); draw(); });
      return box;
    }, { wide: true });
  }

  /* ----- Unit của từng câu app: app Review gửi nhãn dạng "Từ vựng Flyers – Unit 6 · Jobs Dream jobs" -> lấy số unit để gom/hiện ----- */
  const unitNoOf = t => { const m = /Unit\s*(\d+)/i.exec(String(t || "")); return m ? +m[1] : 0; };
  const playRows = (rep, p) => (rep.answers || []).filter(a => a.source === "app" && String(a.sourceId) === String(p.appId) && String(a.attempt) === String(p.attempt) && L.sameName(a.name, p.name));
  /* "Unit 6" hoặc "Mix: Unit 6, 7" (các unit em có làm ít nhất 1 từ trong lượt này); "" nếu app không ghi unit */
  const unitsText = rows => {
    const ns = [...new Set(rows.map(a => unitNoOf(a.topic)).filter(Boolean))].sort((x, y) => x - y);
    if (!ns.length) return "";
    if (ns.length === 1) return "Unit " + ns[0];
    return "Mix: Unit " + (ns.length > 8 ? ns[0] + " → " + ns[ns.length - 1] + " (" + ns.length + " unit)" : ns.join(", "));
  };
  /* "[Nhìn & gõ từ] manager = quản lý" -> {type:"Nhìn & gõ từ", word:"manager", vi:"quản lý"} */
  const splitAppQ = a => { const q = String(a.q || a.qid || ""), m = /^\[([^\[\]]{1,40})\]\s*(.+)$/.exec(q), t = m ? m[2] : q, e = t.indexOf(" = "); return { type: m ? m[1] : "", word: e > 0 ? t.slice(0, e) : t, vi: e > 0 ? t.slice(e + 3) : "" }; };

  /* Chi tiết MỘT lượt chơi app: các câu em làm trong lượt đó, CHIA THEO UNIT (lấy từ dữ liệu báo cáo đã tải, không cần gọi máy chủ) */
  function playDetailModal(p, rep) {
    const rows = playRows(rep, p);
    modal(close => {
      const box = h("div"); let showAll = false;
      const draw = () => {
        box.innerHTML = "";
        const wrong = rows.filter(a => !okOf_(a)), ut = unitsText(rows);
        box.append(h("h3", { style: "margin-bottom:2px" }, p.appTitle || p.appId),
          h("div.small.muted", { style: "margin-bottom:6px" }, p.name + " · " + [p.cur, p.unit].filter(Boolean).join(" · ") + (p.cur || p.unit ? " · " : "") + "Lần " + p.attempt + " · " + fmtDate(p.updated || p.time) + (+p.max ? " · Đúng " + p.score + "/" + p.max + " (" + pct(p.score / p.max) + "%)" : "")),
          ut ? h("div", { style: "margin-bottom:10px" }, h("span.pill.sky", "📚 " + ut)) : null);
        if (!rows.length) box.append(h("div.hint", "Lượt chơi này chưa có chi tiết từng câu (app này không ghi lại đáp án, hoặc dữ liệu quá cũ)."));
        else {
          box.append(h("div.tabs", { style: "margin:0 0 8px" }, [[false, "Chỉ câu sai (" + wrong.length + ")"], [true, "Tất cả (" + rows.length + ")"]].map(([v, t]) => h("button" + (showAll === v ? ".on" : ""), { onclick: () => { showAll = v; draw(); } }, t))));
          if (!(showAll ? rows : wrong).length) box.append(h("div.small.muted", "Lượt này em làm đúng hết 🎉"));
          else {
            const hasAns = rows.some(a => a.ans || a.key), hasType = rows.some(a => splitAppQ(a).type), hasVi = rows.some(a => splitAppQ(a).vi);
            if (!hasAns && wrong.length) box.append(h("div.hint", { style: "margin-bottom:8px" }, "Lượt chơi này được lưu trước khi app ghi lại đáp án em chọn/gõ nên chỉ có đề và đúng/sai. Các lượt chơi từ nay sẽ có đủ."));
            /* gom theo unit (unit nhỏ trước); câu không rõ unit xếp cuối */
            const groups = []; rows.forEach(a => { const n = unitNoOf(a.topic); let g = groups.find(x => x.n === n); if (!g) groups.push(g = { n, rows: [] }); g.rows.push(a); });
            groups.sort((x, y) => (x.n || 999) - (y.n || 999));
            const showHead = groups.some(g => g.n);
            groups.forEach(g => {
              const right = g.rows.filter(okOf_).length, list = showAll ? g.rows : g.rows.filter(a => !okOf_(a));
              if (showHead) box.append(h("h4", { style: "margin:14px 0 4px;font-size:17px" }, g.n ? "Unit " + g.n : "Chưa rõ unit", h("span.pill" + (right === g.rows.length ? ".mint" : ".rose"), { style: "margin-left:8px" }, "đúng " + right + "/" + g.rows.length + " từ")));
              if (!list.length) { box.append(h("div.small.muted", "Unit này em làm đúng hết 🎉")); return; }
              box.append(h("div.scroll-x", h("table.tbl", h("thead", h("tr", [hasVi ? "Từ" : "Nội dung", hasVi ? "Nghĩa" : null, hasType ? "Dạng bài" : null, hasAns ? "Em trả lời" : null, hasAns ? "Đáp án đúng" : null, ""].filter(t => t != null).map(t => h("th", t)))),
                h("tbody", list.map(a => { const ok = okOf_(a), x = splitAppQ(a);
                  return h("tr", { style: ok ? "" : "background:#FFF5F8" }, h("td", { style: "font-weight:800" }, x.word), hasVi ? h("td", x.vi) : null, hasType ? h("td.small", x.type) : null,
                    hasAns ? h("td", { style: "font-weight:800;color:" + (ok ? "var(--good,#1f7c60)" : "#b43a62") }, ok ? "" : (a.ans || "—")) : null,
                    hasAns ? h("td", { style: "font-weight:800;color:var(--good,#1f7c60)" }, ok ? "" : (a.key || "—")) : null, h("td", ok ? "✓" : "✗")); })))));
            });
          }
        }
        box.append(h("div.row", { style: "justify-content:flex-end;margin-top:12px" }, h("button.btn.ghost", { onclick: close }, "Đóng")));
      };
      draw();
      return box;
    }, { wide: true });
  }

  /* ===== ĐỀ THI: xem bài làm của em theo từng câu (câu hỏi · em chọn/viết · đáp án đúng), chia theo từng phần của đề ===== */
  const isExamPlay = p => L.api.isExamApp(p.appId);
  /* "Đề 2 · Câu 51: Sắp xếp thành câu: …" -> {no:"51", text:"Sắp xếp thành câu: …"} (đọc được cả dữ liệu cũ "Đề 2 câu 51: 51…") */
  function examRow(a) {
    const q = String(a.q || a.qid || ""), m = /^(.*?)\bcâu\s+([\dA-Za-z]+(?:[.\-][\dA-Za-z]+)?)\s*[:.]?\s*(.*)$/i.exec(q);
    if (!m) return { no: "", text: q };
    let no = m[2].replace("-", "."), text = m[3].trim();
    text = text.replace(new RegExp("^" + no.replace(/\./g, "\\.") + "(?=\\D)"), "").replace(/^\d+\s*ô chữ\s*·\s*dấu cuối câu:.*$/i, "").trim();   // dữ liệu cũ: số câu dính vào đầu, "4 ô chữ · dấu cuối câu"
    return { no, text };
  }
  const blankAns = v => !v || /^\(bỏ trống\)$/.test(v);
  /* Đáp án của đề (data/exam-keys/<mã app>.json: mã câu -> nội dung câu + đáp án đúng): giúp các lượt làm CŨ
     (lúc đề chưa gửi câu trả lời) vẫn hiện được câu hỏi và đáp án đúng. Không có file thì bỏ qua. */
  const examKeyCache = {};
  function examKeys(appId) {
    if (!examKeyCache[appId]) examKeyCache[appId] = fetch("data/exam-keys/" + encodeURIComponent(appId) + ".json?v=20261220b").then(r => r.ok ? r.json() : {}).catch(() => ({}));
    return examKeyCache[appId];
  }
  /* bổ sung câu hỏi/đáp án đúng từ file đáp án; old = lượt cũ (không biết em chọn gì) */
  function enrichExam(rows, keys) {
    return rows.map(a => {
      const k = keys && keys[a.qid]; if (!k) return a;
      const x = Object.assign({}, a), old = !a.ans && !a.key;
      if (old || !examRow(a).text) x.q = k.q;
      if (!okOf_(a) && !a.key) { x.key = k.key; x.oldAns = true; }
      if (okOf_(a)) x.okKey = k.key;
      return x;
    });
  }
  const score10 = p => +p.max ? String(Math.round(p.score / p.max * 100) / 10).replace(".", ",") : "";
  function examParts(rows) {
    const parts = []; rows.forEach(a => { const k = String(a.topic || "Khác"); let g = parts.find(x => x.k === k); if (!g) parts.push(g = { k, rows: [] }); g.rows.push(a); });
    return parts;
  }
  function examText(p, rows, onlyWrong) {
    const L2 = ["KẾT QUẢ ĐỀ THI · " + p.name, (p.appTitle || p.appId) + " · Lần " + (p.partAttempt || p.attempt) + " · " + fmtDate(p.updated || p.time)];
    if (+p.max) L2.push("Điểm: " + score10(p) + "/10 (đúng " + p.score + "/" + p.max + " câu)");
    const parts = examParts(rows);
    if (parts.length) { L2.push("", "Từng phần:"); parts.forEach(g => L2.push("- " + g.k + ": đúng " + g.rows.filter(okOf_).length + "/" + g.rows.length)); }
    const wrong = rows.filter(a => !okOf_(a));
    L2.push("", onlyWrong ? (wrong.length ? "Các câu con làm sai:" : "Con không sai câu nào 🎉") : "Chi tiết từng câu:");
    parts.forEach(g => {
      const list = onlyWrong ? g.rows.filter(a => !okOf_(a)) : g.rows; if (!list.length) return;
      L2.push("", "▶ " + g.k);
      list.forEach(a => { const x = examRow(a), ok = okOf_(a);
        L2.push((ok ? "✓ " : "✗ ") + (x.no ? "Câu " + x.no + ": " : "") + (x.text || "(không có nội dung câu)"));
        if (!ok && a.oldAns) L2.push("    Đáp án đúng: " + a.key);
        else if (!ok && (a.ans || a.key)) L2.push("    Con " + (blankAns(a.ans) ? "bỏ trống" : "trả lời: " + a.ans) + "  →  Đáp án đúng: " + (a.key || "—")); });
    });
    return L2.join("\n");
  }
  /* ===== ĐỀ THI NHIỀU ĐỀ (vd. "Ôn thi … (10 đề)"): mỗi lượt làm là một đề cụ thể =====
     - Lượt mới: tên lượt có " · Đề 3" (trang tự tách mỗi đề thành một lượt, lưu ngay lúc em bắt đầu).
     - Lượt cũ (trước khi tách): một lượt có thể gồm nhiều đề -> tách lại theo mã câu "…-d3-q5" / "Đề 3 · Câu 5". */
  const PART_RE = /\s*·\s*(Đề\s*\d+)\s*$/i;
  const partNoOf = s => { const m = /Đề\s*(\d+)/i.exec(String(s || "")); return m ? +m[1] : 0; };
  const baseTitleOf = p => String(p.appTitle || p.appId || "").replace(PART_RE, "");
  function rowPartNo(a) { const m = /-d(\d+)-q\d+/i.exec(String(a.qid || "")); return m ? +m[1] : partNoOf(/^\s*Đề\s*\d+/i.test(String(a.q || "")) ? a.q : ""); }
  /** số đề của app (đọc "(10 đề)" trong tên app ở danh mục); 0 = app một đề */
  function partCountOf(appId) {
    const m = L.state && L.state.manifest, x = m && (m.apps || []).find(a => a.id === appId), t = x ? x.title : "";
    const k = /\((\d+)\s*đề\)/i.exec(String(t || "")); return k ? +k[1] : 0;
  }
  /** danh sách lượt đề thi đã tách theo đề: mỗi phần tử có thêm part ("Đề 3"), partNo, partAttempt (lần thứ mấy của đề đó), _rows */
  function splitExamPlays(plays, rep) {
    const out = [];
    plays.forEach(p => {
      const pm = PART_RE.exec(String(p.appTitle || ""));
      if (pm) { out.push(Object.assign({}, p, { part: pm[1].replace(/\s+/, " "), partNo: partNoOf(pm[1]) })); return; }
      const rows = playRows(rep, p), groups = {};
      rows.forEach(a => { const n = rowPartNo(a); (groups[n] = groups[n] || []).push(a); });
      const ks = Object.keys(groups).map(Number).filter(n => n > 0).sort((a, b) => a - b);
      if (!ks.length) { out.push(Object.assign({}, p, { part: "", partNo: 0 })); return; }
      if (ks.length === 1 && !groups[0]) { out.push(Object.assign({}, p, { part: "Đề " + ks[0], partNo: ks[0], appTitle: baseTitleOf(p) + " · Đề " + ks[0] })); return; }
      ks.forEach(n => { const g = groups[n], right = g.filter(okOf_).length;
        out.push(Object.assign({}, p, { part: "Đề " + n, partNo: n, appTitle: baseTitleOf(p) + " · Đề " + n, score: right, max: g.length, _rows: g, _merged: true })); });
    });
    /* "Lần" theo từng đề (Đề 3 lần 1, lần 2…), tính theo thời gian bắt đầu */
    const cnt = {};
    out.slice().sort((a, b) => String(a.time || a.updated).localeCompare(String(b.time || b.updated))).forEach(p => {
      if (!p.partNo) return; const k = p.name + "||" + p.appId + "||" + p.partNo; p.partAttempt = cnt[k] = (cnt[k] || 0) + 1;
    });
    return out;
  }
  const examRowsOf = (rep, p) => p._rows || playRows(rep, p);
  /** trạng thái một lượt: done (đã nộp, có điểm) · doing (đang làm: lượt mới nhất của em, vừa cập nhật trong 3 giờ) · left (chưa nộp) */
  function examStatus(p, latestSid) {
    if (+p.max) return "done";
    const fresh = Date.now() - +new Date(p.updated || p.time) < 3 * 3600000;
    return fresh && p.sid === latestSid ? "doing" : "left";
  }
  const latestExamSid = list => { let b = null; list.forEach(p => { if (!b || String(p.updated || p.time) > String(b.updated || b.time)) b = p; }); return b ? b.sid : ""; };
  /** thẻ tiến độ các đề của một app cho một em: Đề 1 ⭐8,5 · Đề 2 ⏳ đang làm · Đề 3 chưa làm */
  function examProgress(list, appId) {
    const n = Math.max(partCountOf(appId), ...list.map(p => p.partNo || 0)); if (!n) return null;
    const latest = latestExamSid(list), chips = [];
    for (let i = 1; i <= n; i++) {
      const mine = list.filter(p => p.partNo === i), done = mine.filter(p => +p.max), doing = mine.find(p => examStatus(p, latest) === "doing");
      const best = done.reduce((b, p) => !b || p.score / p.max > b.score / b.max ? p : b, null);
      let cls = "", txt = "chưa làm";
      if (doing) { cls = ".peach"; txt = "⏳ đang làm"; }
      else if (best) { const x = best.score / best.max; cls = x >= .8 ? ".mint" : x < .5 ? ".rose" : ".sky"; txt = "⭐ " + score10(best) + (done.length > 1 ? " (" + done.length + " lần)" : ""); }
      else if (mine.length) { cls = ".rose"; txt = "chưa nộp"; }
      chips.push(h("span.pill" + cls, { style: "font-size:13px" + (cls ? "" : ";opacity:.55") }, h("b", "Đề " + i), " " + txt));
    }
    return h("div.row", { style: "gap:6px;flex-wrap:wrap;margin:4px 0 8px" }, chips);
  }
  function examDetailModal(p, rep) {
    let rows = examRowsOf(rep, p);
    modal(close => {
      const box = h("div"); let showAll = false;
      const draw = () => {
        box.innerHTML = "";
        const wrong = rows.filter(a => !okOf_(a)), parts = examParts(rows), hasAns = rows.some(a => a.ans || a.key), isOld = rows.some(a => a.oldAns);
        box.append(h("h3", { style: "margin-bottom:2px" }, "📝 " + baseTitleOf(p), p.part ? h("span.pill.sky", { style: "margin-left:8px;font-size:16px" }, p.part) : null),
          h("div.small.muted", { style: "margin-bottom:8px" }, p.name + (p.part ? " · " + p.part : "") + " · Lần " + (p.partAttempt || p.attempt) + " · " + fmtDate(p.updated || p.time)),
          +p.max ? h("div.row", { style: "gap:8px;margin-bottom:10px;flex-wrap:wrap" }, h("span.pill" + (p.score / p.max >= .8 ? ".mint" : p.score / p.max < .5 ? ".rose" : ".sky"), { style: "font-size:16px" }, "Điểm " + score10(p) + "/10"), h("span.pill", "Đúng " + p.score + "/" + p.max + " câu (" + pct(p.score / p.max) + "%)"), wrong.length ? h("span.pill.rose", "Sai " + wrong.length + " câu") : null) : null);
        if (!rows.length) { box.append(h("div.hint", "Lượt làm này chưa có chi tiết từng câu (em thoát ra trước khi nộp bài, hoặc dữ liệu quá cũ).")); }
        else {
          /* bảng tóm tắt từng phần: nhìn là biết em yếu phần nào */
          if (parts.length > 1) box.append(h("div.scroll-x", h("table.tbl", { style: "margin-bottom:8px" }, h("thead", h("tr", ["Phần", "Đúng", ""].map(t => h("th", t)))),
            h("tbody", parts.map(g => { const r = g.rows.filter(okOf_).length, x = r / g.rows.length; return h("tr", h("td", h("b", g.k)), h("td", { style: "white-space:nowrap" }, r + "/" + g.rows.length), h("td", { style: "min-width:120px" }, h("div.bar" + (x < .6 ? ".bad" : x < .8 ? "" : ".good"), { style: "margin:0" }, h("i", { style: "width:" + pct(x) + "%" })))); })))));
          if (isOld) box.append(h("div.hint", { style: "margin-bottom:8px" }, "Lượt làm này được lưu trước khi đề thi ghi lại câu trả lời của em: cô vẫn xem được câu hỏi và đáp án đúng (lấy từ đề), nhưng không biết em đã chọn gì. Từ lần làm sau sẽ có đủ cả câu em chọn/viết."));
          else if (!hasAns && wrong.length) box.append(h("div.hint", { style: "margin-bottom:8px" }, "Lượt làm này được lưu trước khi đề thi ghi lại câu trả lời của em, nên chỉ biết đúng/sai. Từ lần làm sau (sau khi cập nhật), cô sẽ thấy đủ: câu hỏi, em chọn/viết gì và đáp án đúng."));
          box.append(h("div.row", { style: "margin-bottom:8px" },
            h("div.tabs", { style: "margin:0" }, [[false, "Chỉ câu sai (" + wrong.length + ")"], [true, "Tất cả (" + rows.length + ")"]].map(([v, t]) => h("button" + (showAll === v ? ".on" : ""), { onclick: () => { showAll = v; draw(); } }, t))),
            h("span.grow"), h("button.btn.sm.sky", { title: "Chép báo cáo dạng chữ để gửi phụ huynh qua Zalo/tin nhắn", onclick: () => L.copyText(examText(p, rows, !showAll)) }, "📋 Sao chép gửi phụ huynh")));
          parts.forEach(g => {
            const right = g.rows.filter(okOf_).length, list = showAll ? g.rows : g.rows.filter(a => !okOf_(a));
            box.append(h("h4", { style: "margin:14px 0 4px;font-size:16px" }, g.k, h("span.pill" + (right === g.rows.length ? ".mint" : ".rose"), { style: "margin-left:8px" }, "đúng " + right + "/" + g.rows.length)));
            if (!list.length) { box.append(h("div.small.muted", "Phần này em làm đúng hết 🎉")); return; }
            box.append(h("div.scroll-x", h("table.tbl", h("thead", h("tr", ["Câu", "Câu hỏi", hasAns ? "Em chọn / viết" : null, hasAns ? "Đáp án đúng" : null, ""].filter(t => t != null).map(t => h("th", t)))),
              h("tbody", list.map(a => { const ok = okOf_(a), x = examRow(a);
                return h("tr", { style: ok ? "" : "background:#FFF5F8" }, h("td", { style: "white-space:nowrap;font-weight:800" }, x.no), h("td", x.text || h("span.muted", "(không có nội dung câu)")),
                  hasAns ? h("td", { style: "font-weight:800;color:" + (ok ? "var(--good,#1f7c60)" : "#b43a62") }, ok ? "✓ đúng" : a.oldAns ? h("span.small.muted", "(lượt cũ, không lưu)") : blankAns(a.ans) ? h("i", "Bỏ trống") : a.ans) : null,
                  hasAns ? h("td", { style: "font-weight:800;color:var(--good,#1f7c60)" }, ok ? (a.okKey || "") : (a.key || "—")) : null,
                  h("td", ok ? "✓" : "✗")); })))));
          });
        }
        box.append(h("div.row", { style: "justify-content:flex-end;margin-top:12px" }, h("button.btn.ghost", { onclick: close }, "Đóng")));
      };
      draw();
      examKeys(p.appId).then(k => { rows = enrichExam(rows, k); draw(); });
      return box;
    }, { wide: true });
  }

  async function hwResultsModal(x) {
    modal(close => {
      const box = h("div", h("h3", { style: "margin-bottom:8px" }, "Kết quả: " + x.title), h("div.empty", h("span.spinner")));
      L.api.call("hwResults", { id: x.id }).then(r => {
        const rule = x.scoreRule || "highest";
        const by = {}; r.subs.forEach(s => (by[s.name] = by[s.name] || []).push(s));
        const rows = Object.keys(by).map(n => {
          const a = by[n].sort((p, q) => p.attempt - q.attempt), sc = a.map(s => +s.scaled);
          const fin = rule === "last" ? sc[sc.length - 1] : rule === "avg" ? L.round2(sc.reduce((p, q) => p + q, 0) / sc.length) : Math.max(...sc);
          return h("tr", h("td", h("b", n)), h("td", a.length), h("td", sc.join(", ")), h("td", h("b", String(fin))), h("td", fmtDate(a[a.length - 1].time)),
            h("td", h("div.row", { style: "gap:4px" }, a.map(s => h("button.btn.sm.sky", { title: "Xem từng câu: em chọn gì, đáp án đúng", onclick: () => subDetailModal(Object.assign({ hwTitle: x.title, hwId: x.id }, s)) }, "Lần " + s.attempt)))));
        });
        box.innerHTML = ""; box.append(h("h3", { style: "margin-bottom:8px" }, "Kết quả: " + x.title), h("div.small.muted", "Điểm cuối theo cách tính: " + ({ highest: "điểm cao nhất", last: "lần làm cuối", avg: "trung bình" }[rule]) + " · Bấm \"Lần …\" để xem từng câu em chọn gì và đáp án đúng."),
          rows.length ? h("div.scroll-x", h("table.tbl", h("thead", h("tr", ["Học viên", "Số lần", "Điểm từng lần", "Điểm cuối", "Lần gần nhất", "Chi tiết"].map(t => h("th", t)))), h("tbody", rows))) : h("div.empty", "Chưa có ai nộp bài."),
          h("div.row", { style: "justify-content:flex-end;margin-top:12px" }, h("button.btn.ghost", { onclick: close }, "Đóng")));
      }).catch(e => { box.innerHTML = ""; box.append(h("div.err", e.message)); });
      return box;
    }, { wide: true });
  }

  /* ---------- Bài tập: trình soạn ---------- */
  const defMeta = { timeLimit: 0, start: "", end: "", maxAttempts: 0, scoreRule: "highest", scale: 10, showAfter: "full", assignedTo: [] };
  const toLocalInput = iso => { if (!iso) return ""; const d = new Date(iso); if (isNaN(d)) return ""; const p = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" + p(d.getHours()) + ":" + p(d.getMinutes()); };
  const newSection = () => ({ id: "s" + uid("").slice(-5), title: "", type: "mcq1", desc: "", media: { img: "", audio: "", yt: "" }, raw: "", topic: "", shuffleQ: false, tfLabels: "en" });

  /* ---------- Tìm dòng bị lỗi trong ô nội dung (để tô đỏ) ---------- */
  const META_LINE = /^\s*(EXP|TOPIC|IMG|AUDIO|TASK|BANK|LEVEL|ANS)\s*[:：]/i;
  function itemStarts(sec) {                      // số dòng (1-based) mở đầu mỗi câu/nhóm
    const ls = String(sec.raw || "").replace(/\r/g, "").split("\n"), out = [];
    const optRe = /^\s*\*?\s*[A-Ha-h][.)]\s/;
    if (["mcq1", "mcqN"].includes(sec.type)) {
      let prevOpt = true;
      ls.forEach((l, i) => { if (!l.trim() || META_LINE.test(l)) return; const isOpt = optRe.test(l); if (!isOpt && prevOpt) out.push(i + 1); prevOpt = isOpt; });
      return out;
    }
    if (["tf4", "match", "order", "classify", "wordpick", "wordsearch", "crossword", "memory"].includes(sec.type)) {
      let startBlock = true; ls.forEach((l, i) => { if (!l.trim()) { startBlock = true; return; } if (startBlock && !META_LINE.test(l)) { out.push(i + 1); startBlock = false; } else if (startBlock) startBlock = false; });
      return out;
    }
    ls.forEach((l, i) => { if (l.trim() && !META_LINE.test(l)) out.push(i + 1); });
    return out;
  }
  function errLine(sec, e) {
    const ls = String(sec.raw || "").replace(/\r/g, "").split("\n"); let m;
    if ((m = e.match(/^Dòng (\d+)\b/))) return +m[1] <= ls.length ? +m[1] : 0;
    if ((m = e.match(/^(?:Câu|Nhóm|Ván|Ô chữ|Đoạn) (\d+)\b/))) return itemStarts(sec)[+m[1] - 1] || 0;
    if ((m = e.match(/^Dòng '(.+?)'/))) { const i = ls.findIndex(l => l.toLowerCase().includes(m[1].toLowerCase())); return i >= 0 ? i + 1 : 0; }
    if ((m = e.match(/: (.{3,40})$/))) { const t = m[1].trim().toLowerCase(); const i = ls.findIndex(l => l.toLowerCase().includes(t)); return i >= 0 ? i + 1 : 0; }
    return 0;
  }
  function locateErrors(sec, errors) {
    const map = new Map();
    errors.forEach(e => { const n = errLine(sec, e); if (n) map.set(n, map.has(n) ? map.get(n) + " | " + e : e); });
    return map;
  }

  async function tHwEdit(body, rest) {
    const id = rest[0] || "new";
    let hw;
    if (id === "new") hw = { id: "hw" + uid("").slice(-6), title: "", desc: "", curId: (L.state.manifest.curricula[0] || {}).id || "", unitId: "", open: true, sections: [newSection()], meta: Object.assign({}, defMeta) };
    else hw = (await L.api.call("hwGet", { id })).hw;
    if (id === "new") { try { const dr = JSON.parse(sessionStorage.getItem("lse_hw_draft") || "null"); if (dr && dr.sections && dr.sections.length) { hw.title = dr.title || ""; if (dr.desc) hw.desc = dr.desc; hw.sections = dr.sections.map(x => Object.assign(newSection(), x)); if (dr.curId) { hw.curId = dr.curId; hw.unitId = dr.unitId || ""; } } sessionStorage.removeItem("lse_hw_draft"); } catch (e) { } }
    hw.meta = Object.assign({}, defMeta, hw.meta || {});
    const m = L.state.manifest;
    try { await L.imgs.load(); } catch (e) { }
    let dirty = false; const markDirty = () => { dirty = true; };
    const secsBox = h("div"), unitBox = h("div");
    const assignInfo = h("span.pill");
    const paintAssign = () => { const n = (hw.meta.assignedTo || []).length; assignInfo.textContent = n ? "Giao riêng cho " + n + " học viên" : "Tất cả học viên"; assignInfo.className = "pill " + (n ? "peach" : "mint"); };
    const assignRow = () => { paintAssign(); return h("div.row", { style: "margin-top:10px" }, h("b", "Giao cho:"), assignInfo, h("button.btn.sm.ghost", { onclick: () => pickStudents(hw.meta.assignedTo || [], v => { hw.meta.assignedTo = v; markDirty(); paintAssign(); }, "Bài tập này chỉ hiện cho các học viên được chọn. Không chọn ai = tất cả học viên đều thấy.") }, "Chọn học viên…")); };

    const drawUnit = () => { unitBox.innerHTML = ""; unitBox.append(h("label.field", h("span", "Unit / chủ đề"), selUnit(L.cur(hw.curId), hw.unitId, v => { hw.unitId = v; markDirty(); }))); };
    const info = h("div.card", h("h3", { style: "margin-bottom:10px" }, id === "new" ? "Bài tập mới" : "Sửa bài tập"),
      h("label.field", h("span", "Tiêu đề bài tập *"), h("input", { type: "text", value: hw.title, placeholder: "Ví dụ: Present simple – ôn tập", oninput: e => { hw.title = e.target.value; markDirty(); } })),
      h("label.field", { style: "margin-top:8px" }, h("span", "Mô tả / hướng dẫn cho học viên (không bắt buộc)"), h("textarea", { style: "min-height:70px;font-family:var(--bfont)", oninput: e => { hw.desc = e.target.value; markDirty(); } }, hw.desc || "")),
      h("div.two", { style: "margin-top:8px" }, h("label.field", h("span", "Giáo trình"), selCur(m, hw.curId, v => { hw.curId = v; hw.unitId = ""; drawUnit(); markDirty(); })), unitBox),
      h("details.fold", { open: true }, h("summary", "Thời gian, lượt làm và điểm"),
        h("div.two", { style: "margin-top:10px" },
          h("label.field", h("span", "Thời gian làm bài (phút, 0 = không giới hạn)"), h("input", { type: "number", min: 0, value: hw.meta.timeLimit, oninput: e => { hw.meta.timeLimit = +e.target.value || 0; markDirty(); } })),
          h("label.field", h("span", "Số lượt làm tối đa (0 = không giới hạn)"), h("input", { type: "number", min: 0, value: hw.meta.maxAttempts, oninput: e => { hw.meta.maxAttempts = +e.target.value || 0; markDirty(); } })),
          h("label.field", h("span", "Bắt đầu mở (để trống = mở ngay)"), h("input", { type: "datetime-local", value: toLocalInput(hw.meta.start), onchange: e => { hw.meta.start = e.target.value ? new Date(e.target.value).toISOString() : ""; markDirty(); } })),
          h("label.field", h("span", "Hạn nộp (để trống = không giới hạn)"), h("input", { type: "datetime-local", value: toLocalInput(hw.meta.end), onchange: e => { hw.meta.end = e.target.value ? new Date(e.target.value).toISOString() : ""; markDirty(); } })),
          h("label.field", h("span", "Cách lấy điểm cuối cùng"), h("select", { onchange: e => { hw.meta.scoreRule = e.target.value; markDirty(); } }, [["highest", "Điểm cao nhất"], ["last", "Lần làm cuối"], ["avg", "Trung bình các lần"]].map(([v, t]) => h("option", { value: v, selected: hw.meta.scoreRule === v }, t)))),
          h("label.field", h("span", "Thang điểm"), h("input", { type: "number", min: 1, value: hw.meta.scale, oninput: e => { hw.meta.scale = +e.target.value || 10; markDirty(); } }))),
        h("label.field", { style: "margin-top:10px" }, h("span", "Sau khi nộp bài, học viên được xem"), h("select", { onchange: e => { hw.meta.showAfter = e.target.value; markDirty(); } }, [["full", "Điểm + đáp án + giải thích"], ["verdict", "Điểm + biết câu đúng/sai (không hiện đáp án)"], ["score", "Chỉ xem tổng điểm"], ["done", "Chỉ xác nhận hoàn thành"]].map(([v, t]) => h("option", { value: v, selected: hw.meta.showAfter === v }, t)))),
        h("label.row", { style: "margin-top:10px;gap:8px;cursor:pointer" }, h("input", { type: "checkbox", style: "width:20px;height:20px", checked: hw.meta.instant !== false, onchange: e => { hw.meta.instant = e.target.checked; markDirty(); } }), h("span", h("b", "Báo đúng/sai ngay sau mỗi câu"), h("span.small.muted", " (chỉ dùng khi cho xem đáp án hoặc xem đúng/sai ở trên)"))),
        h("label.field", { style: "margin-top:10px" }, h("span", "Mỗi lần em làm bài (hoặc luyện tập), xáo thứ tự câu hỏi"), h("select", { onchange: e => { hw.meta.shuffleMode = e.target.value; markDirty(); } }, [["always", "Xáo mỗi lần làm, kể cả lần đầu (khuyên dùng)"], ["retake", "Chỉ xáo từ lần làm lại thứ 2"], ["off", "Không xáo (giữ thứ tự như file Word)"]].map(([v, t]) => h("option", { value: v, selected: (hw.meta.shuffleMode || "always") === v }, t)))),
        h("label.row", { style: "margin-top:10px;gap:8px;cursor:pointer" }, h("input", { type: "checkbox", style: "width:20px;height:20px", checked: !!hw.meta.shuffleOpts, onchange: e => { hw.meta.shuffleOpts = e.target.checked; markDirty(); } }), h("span", h("b", "Xáo cả thứ tự đáp án A-B-C-D"), h("span.small.muted", " (chỉ bật khi lời giải không nhắc tới chữ cái, ví dụ \"loại C vì…\")"))),
        assignRow(),
        h("label.row", { style: "margin-top:10px;gap:8px;cursor:pointer" }, h("input", { type: "checkbox", style: "width:20px;height:20px", checked: hw.open, onchange: e => { hw.open = e.target.checked; markDirty(); } }), h("b", "Mở bài này cho học viên làm"))));
    drawUnit();

    /* ----- từng phần ----- */
    const drawSecs = () => {
      secsBox.innerHTML = "";
      hw.sections.forEach((sec, i) => secsBox.append(sectionEditor(sec, i)));
    };
    function sectionEditor(sec, i) {
      const T = () => L.hw.TYPE[sec.type];
      const rule = h("details.fold"), prev = h("div.preview.hidden"), status = h("div");
      const bk = h("div.lnbk");
      const ta = h("textarea.lned", { style: "min-height:190px;max-height:520px", placeholder: "Dán bài tập (theo cú pháp) vào đây…", spellcheck: "false", wrap: "soft", oninput: e => { sec.raw = e.target.value; markDirty(); paintLines(); check(); }, onscroll: () => syncBk() }, sec.raw || "");
      const taWrap = h("div.lnwrap", bk, ta);

      /* ---- Gạch chân / in đậm: bôi đen chữ rồi bấm U hoặc B (dùng cho bài "đặt câu hỏi cho phần gạch chân") ---- */
      const afterEdit = () => { sec.raw = ta.value; markDirty(); paintLines(); check(); };
      const wrapSel = (a, b) => {
        let s0 = ta.selectionStart, e0 = ta.selectionEnd; const v = ta.value;
        if (s0 === e0) { toast("Bôi đen (chọn) chữ cần " + (a === "<u>" ? "gạch chân" : "in đậm") + " trước, rồi bấm lại nhé.", 3500); return; }
        while (s0 < e0 && /\s/.test(v[s0])) s0++;
        while (e0 > s0 && /\s/.test(v[e0 - 1])) e0--;
        if (s0 >= e0) return;
        if (v.slice(s0 - a.length, s0) === a && v.slice(e0, e0 + b.length) === b) {               // đã bọc: bấm lại để bỏ gạch chân/in đậm
          ta.value = v.slice(0, s0 - a.length) + v.slice(s0, e0) + v.slice(e0 + b.length);
          ta.setSelectionRange(s0 - a.length, e0 - a.length);
        } else {
          ta.value = v.slice(0, s0) + a + v.slice(s0, e0) + b + v.slice(e0);
          ta.setSelectionRange(s0 + a.length, e0 + a.length);
        }
        afterEdit();
      };
      /* dán từ Word / Google Docs: chữ gạch chân (u hoặc text-decoration:underline) được đổi thành <u>…</u>; khối nào không có gạch chân thì dán như cũ */
      const htmlToMarked = html => {
        const doc = new DOMParser().parseFromString(html, "text/html"); let out = "", inU = false;
        const underlined = el => el.tagName === "U" || /text-decoration[^;]*underline/i.test(el.getAttribute("style") || "");
        const nl = () => { if (out && !out.endsWith("\n")) out += "\n"; };
        (function walk(node) {
          for (const c of node.childNodes) {
            if (c.nodeType === 3) { out += c.nodeValue.replace(/[\s\u00a0]+/g, " "); continue; }
            if (c.nodeType !== 1 || /^(STYLE|SCRIPT|HEAD|TITLE|META|XML)$/.test(c.tagName)) continue;
            if (c.tagName === "BR") { out += "\n"; continue; }
            const blk = /^(P|DIV|LI|TR|H[1-6]|UL|OL|TABLE|BLOCKQUOTE)$/.test(c.tagName), u = !inU && underlined(c);
            if (blk) nl(); if (u) { out += "<u>"; inU = true; }
            walk(c);
            if (u) { out += "</u>"; inU = false; } if (blk) nl(); else if (/^(TD|TH)$/.test(c.tagName)) out += " ";
          }
        })(doc.body);
        return out.replace(/<u>(\s+)/g, "$1<u>").replace(/(\s+)<\/u>/g, "</u>$1").replace(/<u><\/u>/g, "").replace(/<\/u>( ?)<u>/g, "$1")
          .replace(/[ \t]*\n[ \t]*/g, "\n").replace(/\n{3,}/g, "\n\n").replace(/ {2,}/g, " ").trim();
      };
      ta.addEventListener("paste", ev => {
        const cd = ev.clipboardData, html = cd && cd.getData("text/html");
        if (!html || !/underline|<u[\s>]/i.test(html)) return;                      // không có gạch chân -> dán bình thường
        const txt = htmlToMarked(html); if (!txt || txt.indexOf("<u>") < 0) return;
        ev.preventDefault();
        let ok = false; try { ok = document.execCommand && document.execCommand("insertText", false, txt); } catch (e) { }
        if (!ok) { ta.setRangeText(txt, ta.selectionStart, ta.selectionEnd, "end"); afterEdit(); }
        toast("Đã giữ chữ gạch chân khi dán ✓", 2500);
      });
      const fmtBar = h("div.row", { style: "gap:8px;margin:2px 0 6px;align-items:center;flex-wrap:wrap" },
        h("button.btn.sm.sky", { type: "button", title: "Bôi đen chữ rồi bấm để gạch chân (bấm lại để bỏ)", onmousedown: e => e.preventDefault(), onclick: () => wrapSel("<u>", "</u>") }, h("u", "U"), " Gạch chân"),
        h("button.btn.sm.sky", { type: "button", title: "Bôi đen chữ rồi bấm để in đậm (bấm lại để bỏ)", onmousedown: e => e.preventDefault(), onclick: () => wrapSel("**", "**") }, h("b", "B"), " In đậm"),
        h("span.small.muted", "Bôi đen chữ rồi bấm. Dán từ Word thì gạch chân tự được giữ."));
      let badLines = new Map();
      const syncBk = () => { const sb = ta.offsetWidth - ta.clientWidth - 4; bk.style.paddingRight = (12 + Math.max(0, sb)) + "px"; bk.scrollTop = ta.scrollTop; };
      const paintLines = () => {
        bk.innerHTML = "";
        String(ta.value).split("\n").forEach((t, i) => { const bad = badLines.get(i + 1); bk.append(h("div.ln" + (bad ? ".bad" : ""), { "data-n": String(i + 1), title: bad || null }, t || "\u200b")); });
        syncBk();
      };
      const gotoLine = n => {
        const el = bk.children[n - 1]; if (!el) return;
        ta.scrollIntoView({ block: "center", behavior: "smooth" });
        ta.scrollTop = Math.max(0, el.offsetTop - 60); syncBk(); ta.focus({ preventScroll: true });
        el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
      };
      let showKey = false, timer = null;
      const check = () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          status.innerHTML = ""; prev.innerHTML = "";
          if (!sec.raw.trim()) { prev.classList.add("hidden"); badLines = new Map(); paintLines(); return; }
          const p = L.hw.parseSection(sec);
          const n = L.hw.countItems(sec);
          badLines = locateErrors(sec, p.errors); paintLines();
          status.append(h("div.row", h("span.pill." + (p.questions.length ? "mint" : "rose"), "Nhận được " + p.questions.length + " câu · " + n + " ý chấm điểm"), p.errors.length ? h("span.pill.peach", p.errors.length + " lỗi cần xem") : null));
          if (p.errors.length) status.append(h("div.err", { style: "margin-top:8px" }, p.errors.slice(0, 8).map(e => { const ln = errLine(sec, e); return h("div", ln ? { style: "cursor:pointer;text-decoration:underline dotted", title: "Bấm để nhảy tới dòng này", onclick: () => gotoLine(ln) } : null, "• " + (ln && !/^Dòng/.test(e) ? "[dòng " + ln + "] " : "") + e); }), p.errors.length > 8 ? h("div", "… và " + (p.errors.length - 8) + " lỗi nữa") : null));
          const cards = [...badLines.entries()].map(([ln, msg]) => h("div.qbad", { title: "Bấm để tới dòng này trong ô soạn", onclick: () => gotoLine(ln) }, h("b", "⚠️ Dòng " + ln + " chưa nhận được"), h("div.small", msg), h("code", String(sec.raw).split("\n")[ln - 1] || "")));
          if (!p.questions.length && cards.length) { prev.classList.remove("hidden"); prev.append(h("div.row", { style: "margin-bottom:6px" }, h("b", "Các câu bị lỗi")), cards); }
          if (p.questions.length) {
            prev.classList.remove("hidden");
            const rt = showKey ? L.hw.keyRuntime(sec) : L.hw.buildRuntime(sec, { keepOrder: true });
            prev.append(h("div.row", { style: "margin-bottom:6px" }, h("b", "Xem trước"), h("span.grow"), h("button.btn.sm.ghost", { onclick: () => { showKey = !showKey; check(); } }, showKey ? "Ẩn đáp án" : "Hiện đáp án")),
              L.hw.renderSection(rt, showKey ? "review" : "do", true, 1, null));
            if (cards.length) {                       // chèn thẻ đỏ đúng vị trí câu lỗi (nếu đếm khớp), không thì đặt trên đầu
              const starts = itemStarts(sec), qs = [...prev.querySelectorAll(".q")];
              const idxOf = ln => { let k = -1; starts.forEach((st, x) => { if (st <= ln) k = x; }); return k; };
              const errIdx = [...badLines.keys()].map(idxOf);
              if (starts.length && !errIdx.includes(-1) && starts.length - new Set(errIdx).size === qs.length) {
                let valid = 0; const lns = [...badLines.keys()];
                starts.forEach((st, x) => { const ci = errIdx.indexOf(x); if (ci >= 0) { const card = cards[ci]; (qs[valid] ? qs[valid].before(card) : qs[qs.length - 1].after(card)); lns.forEach((_, c2) => { if (c2 !== ci && errIdx[c2] === x) card.after(cards[c2]); }); } else valid++; });
              } else prev.prepend(...cards);
            }
          } else prev.classList.add("hidden");
        }, 250);
      };
      /* các dạng bài chia nhóm cho dễ chọn */
      const TYPE_GROUPS = [["Trắc nghiệm · Đúng/Sai", ["mcq1", "mcqN", "tf", "tf4"]], ["Điền từ · Trả lời ngắn", ["fill", "fillhint", "fillbank", "fillchoose", "short"]], ["Ngữ pháp", ["errfix", "transform", "sentence"]], ["Ghép · Sắp xếp · Phân loại", ["match", "order", "classify", "wordpick"]], ["Từ vựng & trò chơi", ["listen", "meanpick", "scramble", "memory", "wordsearch", "crossword"]], ["Nghe", ["dict"]]];
      const optOf = t => h("option", { value: t.id, selected: t.id === sec.type }, t.emoji + " " + t.label);
      const grouped = TYPE_GROUPS.map(([label, ids]) => [label, ids.map(id => L.hw.TYPES.find(t => t.id === id)).filter(Boolean)]);
      const known = new Set(TYPE_GROUPS.flatMap(g => g[1])), others = L.hw.TYPES.filter(t => !known.has(t.id));
      const typeSel = h("select", { onchange: e => { sec.type = e.target.value; markDirty(); fillRule(); check(); } },
        grouped.filter(g => g[1].length).map(([label, ts]) => h("optgroup", { label }, ts.map(optOf))), others.length ? h("optgroup", { label: "Khác" }, others.map(optOf)) : null);
      const tfSel = h("label.field", h("span", "Nhãn Đúng/Sai"), h("select", { onchange: e => { sec.tfLabels = e.target.value; markDirty(); check(); } }, h("option", { value: "en", selected: sec.tfLabels !== "vi" }, "True / False"), h("option", { value: "vi", selected: sec.tfLabels === "vi" }, "Đúng / Sai")));
      const clsSel = h("label.field", h("span", "Cách làm (Phân loại)"), h("select", { onchange: e => { sec.clsMode = e.target.value; markDirty(); check(); } }, h("option", { value: "drag", selected: sec.clsMode !== "choose" }, "Kéo thẻ vào cột của nhóm (khuyên dùng)"), h("option", { value: "choose", selected: sec.clsMode === "choose" }, "Bấm chọn nhóm cho từng mục")));
      /* 🎧 Nghe chép chính tả: tải file nghe + dán lời → tự cắt câu (js/dictation.js) */
      const dictBox = h("div.dictbox.hidden",
        h("button.btn.sky", { type: "button", onclick: () => L.dict.openCutTool({
          raw: sec.raw,
          upload: async f => {
            if (!gh.configured()) throw new Error("Cần nhập token GitHub ở tab Cài đặt để tải file nghe lên website.");
            const ext = (f.name.split(".").pop() || "mp3").toLowerCase().replace(/[^a-z0-9]/g, "") || "mp3";
            const path = "assets/listening/" + slug(f.name.replace(/\.[^.]+$/, "")) + "-" + uid("").slice(-4) + "." + ext;
            await gh.putFile(path, await L.fileToBase64(f), "Tải file nghe " + f.name);
            return path;
          },
          onSave: raw => { ta.value = sec.raw = raw; markDirty(); paintLines(); check(); toast("Đã đưa các câu vào bài ✓ Bấm Lưu bài tập để lưu. File nghe hiện trên web sau 1–3 phút.", 6000); }
        }) }, sec.raw && /\[\s*\d/.test(sec.raw) ? "🎧 Mở lại để nghe và chỉnh điểm cắt" : "🎧 Tải file nghe & tự cắt câu"),
        h("span.small.muted", " Chọn file MP3, dán lời bài nghe, hệ thống tự cắt từng câu. Học sinh nghe 3 tốc độ và gõ từ còn thiếu."));
      const fillRule = () => {
        clsSel.classList.toggle("hidden", sec.type !== "classify");
        rule.innerHTML = ""; rule.append(h("summary", "📘 Xem cú pháp của dạng này"), h("div.hint", { style: "margin-top:8px" }, T().rule), h("div.small", { style: "margin-top:6px" }, h("b", "Gắn hình cho câu: "), "thêm dòng ", h("code", "IMG: apple"), " ngay trước câu (hoặc dòng đầu của khối câu). Sau IMG: có thể là emoji (🍎), tên từ (tra trong tab 🖼️ Hình), hoặc đường dẫn ảnh. ", sec.type === "match" ? h("span", "Ở dạng ghép: vế trái viết ", h("code", "img:dog = con chó"), " để vế trái là hình.") : null));
        tfSel.classList.toggle("hidden", !["tf", "tf4"].includes(sec.type));
        dictBox.classList.toggle("hidden", sec.type !== "dict");
      };
      const mediaField = (key, label, ph, accept) => {
        const inp = h("input", { type: "url", value: sec.media[key] || "", placeholder: ph, oninput: e => { sec.media[key] = e.target.value.trim(); markDirty(); } });
        const file = h("input", { type: "file", accept, class: "hidden", onchange: async e => {
          const f = e.target.files[0]; if (!f) return;
          if (!gh.configured()) { toast("Cần nhập token GitHub ở tab Cài đặt để tải file lên"); return; }
          try { toast("Đang tải lên…"); const ext = (f.name.split(".").pop() || "bin").toLowerCase(); const path = "assets/media/" + slug(f.name.replace(/\.[^.]+$/, "")) + "-" + uid("").slice(-4) + "." + ext; await gh.putFile(path, await L.fileToBase64(f), "Tải lên " + f.name); inp.value = sec.media[key] = path; markDirty(); toast("Đã tải lên ✓ (hiện sau 1–3 phút)"); } catch (er) { toast(er.message, 5000); }
        } });
        return h("label.field", h("span", label), h("div.row", { style: "flex-wrap:nowrap" }, h("div.grow", inp), file, key === "yt" ? null : h("button.btn.sm.ghost", { onclick: () => file.click() }, "Tải lên")));
      };
      const box = h("div.secbox",
        h("div.hd", h("span.pill", "Phần " + (i + 1)), h("input", { type: "text", value: sec.title, placeholder: "Tiêu đề phần (ví dụ: Part 1 – Chọn đáp án đúng)", style: "flex:1;min-width:200px", oninput: e => { sec.title = e.target.value; markDirty(); } }),
          h("button.btn.sm.ghost", { disabled: i === 0, onclick: () => { [hw.sections[i - 1], hw.sections[i]] = [hw.sections[i], hw.sections[i - 1]]; markDirty(); drawSecs(); } }, "↑"),
          h("button.btn.sm.ghost", { disabled: i === hw.sections.length - 1, onclick: () => { [hw.sections[i + 1], hw.sections[i]] = [hw.sections[i], hw.sections[i + 1]]; markDirty(); drawSecs(); } }, "↓"),
          h("button.btn.sm.rose", { onclick: async () => { if (hw.sections.length < 2) { toast("Bài cần ít nhất 1 phần"); return; } if (await L.confirmBox("Xoá phần " + (i + 1) + "?", "Xoá")) { hw.sections.splice(i, 1); markDirty(); drawSecs(); } } }, "Xoá")),
        h("div.two", h("label.field", h("span", "Dạng bài"), typeSel), h("label.field", h("span", "Chủ điểm mặc định (dùng cho báo cáo)"), h("input", { type: "text", value: sec.topic, placeholder: "Ví dụ: present simple", oninput: e => { sec.topic = e.target.value; markDirty(); check(); } }))),
        tfSel, clsSel, rule,
        h("label.field", { style: "margin-top:10px" }, h("span", "Nội dung chung của phần (đoạn văn, đề bài chung… không bắt buộc). Muốn in đậm một từ, gõ **từ đó**"), h("textarea", { style: "min-height:80px;font-family:var(--bfont)", oninput: e => { sec.desc = e.target.value; markDirty(); } }, sec.desc || "")),
        h("details.fold", h("summary", "Thêm hình, âm thanh, YouTube"), h("div.stack", { style: "margin-top:8px" }, mediaField("img", "Hình (đường dẫn hoặc link)", "https://… hoặc assets/media/…", "image/*"), mediaField("audio", "Âm thanh MP3", "https://… hoặc assets/media/…", "audio/*"), mediaField("yt", "Video YouTube", "https://youtu.be/…", ""))),
        h("label.row", { style: "margin-top:10px;gap:8px;cursor:pointer" }, h("input", { type: "checkbox", style: "width:20px;height:20px", checked: !!sec.speak, onchange: e => { sec.speak = e.target.checked; markDirty(); check(); } }), "Hiện nút 🔊 nghe từ trong phần này (dùng cho bài từ vựng; bài ngữ pháp thì không cần)"),
        h("label.row", { style: "margin-top:10px;gap:8px;cursor:pointer" }, h("input", { type: "checkbox", style: "width:20px;height:20px", checked: !!sec.shuffleQ, onchange: e => { sec.shuffleQ = e.target.checked; markDirty(); } }), "Xáo thứ tự câu hỏi mỗi lần làm (riêng phần này, kể cả lần đầu)"),
        h("label.row", { style: "margin-top:10px;gap:8px;cursor:pointer" }, h("input", { type: "checkbox", style: "width:20px;height:20px", checked: !!sec.numFresh, onchange: e => { sec.numFresh = e.target.checked; markDirty(); } }), "Đánh số câu bắt đầu lại từ 1 ở phần này (ví dụ Task 2 bắt đầu từ Câu 1)"),
        dictBox,
        h("div.row", { style: "margin:12px 0 6px" }, h("b", "Nội dung bài tập (cú pháp)"), h("span.grow"),
          h("button.btn.sm.ghost", { onclick: () => { ta.value = sec.raw = T().sample; markDirty(); paintLines(); check(); } }, "Dùng mẫu"),
          h("button.btn.sm.ghost", { title: "Tự gắn hình (ảnh trong Thư viện hình hoặc emoji) cho các câu có từ vựng cụ thể", onclick: () => {
            const r = L.imgs.suggest(sec.type, sec.raw);
            if (r.unsupported) { toast("Dạng bài này chưa gợi ý hình tự động. Cô thêm dòng IMG: thủ công nhé."); return; }
            if (!r.added) { toast(r.total ? "Không tìm thấy hình phù hợp cho các câu (hoặc đã có IMG:)" : "Chưa có nội dung"); return; }
            ta.value = sec.raw = r.raw; markDirty(); paintLines(); check(); toast("Đã gắn hình cho " + r.added + "/" + r.total + " câu. Cô xem lại và xoá dòng IMG: nếu chưa đúng ý nhé.", 5000);
          } }, "🪄 Gợi ý hình"),
          h("button.btn.sm.sky", { onclick: () => promptModal(sec.type, sec.topic) }, "🤖 Prompt cho AI")),
        fmtBar, taWrap, status, prev);
      box.jumpErr = () => {
        badLines = locateErrors(sec, L.hw.parseSection(sec).errors); paintLines();
        const first = [...badLines.keys()].sort((a, b) => a - b)[0];
        if (first) gotoLine(first); else { box.scrollIntoView({ block: "center", behavior: "smooth" }); box.classList.remove("secflash"); void box.offsetWidth; box.classList.add("secflash"); }
      };
      fillRule(); check(); paintLines();
      return box;
    }

    const addBtn = h("div.row", { style: "margin-top:14px" }, h("button.btn.ghost", { onclick: () => { hw.sections.push(newSection()); markDirty(); drawSecs(); } }, "+ Thêm phần (có thể chọn dạng bài khác)"),
      h("button.btn.mint", { onclick: () => docxModal((title, secs, loc, guide) => { if (hw.sections.length === 1 && !hw.sections[0].raw.trim()) hw.sections = []; if (!hw.title.trim() && title) hw.title = title; if (guide && !(hw.desc || "").trim()) hw.desc = guide; secs.forEach(x => hw.sections.push(Object.assign(newSection(), x))); markDirty(); drawSecs(); toast("Đã thêm " + secs.length + " phần từ file Word. Cô xem lại từng phần nhé."); }) }, "📄 Thêm phần từ file Word / PDF"));
    const saveStatus = h("div");
    /* ---- Cảnh báo trùng THEO NỘI DUNG (không dựa vào tên bài) ----
       Mỗi bài có "dấu vân tay" nội dung (meta.sig, tạo lúc lưu): gom chữ của các phần câu hỏi (bỏ dấu, bỏ ký hiệu, bỏ dòng EXP/TOPIC/IMG…),
       cắt thành cụm 3 từ rồi lấy 96 mã min-hash. Hai bài càng nhiều cụm chung thì độ giống càng cao, đặt tên khác vẫn bị phát hiện.
       Bài cũ chưa có dấu vân tay thì tải nội dung 1 lần, nhớ lại trong máy để lần sau không phải tải nữa. */
    const SIGN = 96, SIGMIN = 12, SIMDUP = 0.7;
    const hwSig = (x) => {
      const txt = (x.sections || []).map(s => String(s.raw || "").split(/\r?\n/).filter(l => !META_LINE.test(l)).join(" ")).join(" ");
      const w = L.plain(txt).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
      if (w.length < SIGMIN) return null;
      const sh = new Set();
      for (let i = 0; i + 3 <= w.length; i++) {
        let hh = 2166136261; const t = w[i] + " " + w[i + 1] + " " + w[i + 2];
        for (let k = 0; k < t.length; k++) { hh ^= t.charCodeAt(k); hh = Math.imul(hh, 16777619) >>> 0; }
        sh.add(hh);
      }
      let out = "";
      for (let j = 0; j < SIGN; j++) {
        const A = (Math.imul(j + 1, 2654435761) | 1) >>> 0, B = Math.imul(j + 7, 40503) >>> 0; let m = 0xffffffff;
        sh.forEach(v => { const r = (Math.imul(v, A) + B) >>> 0; if (r < m) m = r; });
        out += ((m >>> 8) + 36 ** 5).toString(36).slice(-5);       /* 24 bit → đúng 5 ký tự */
      }
      return out;
    };
    const sigSim = (p, q) => { if (!p || !q || p.length !== q.length) return 0; let n = 0; const T = p.length / 5; for (let i = 0; i < T; i++) if (p.substr(i * 5, 5) === q.substr(i * 5, 5)) n++; return n / T; };
    const SIGK = "lse_hwsig_v1";
    const dupCheck = async () => {
      if (id !== "new") return true;
      const mine = hwSig(hw);
      if (!mine) return true;                                      /* bài còn quá ngắn, chưa đủ chữ để so */
      let all = []; try { all = await L.loadHw(true); } catch (e) { return true; }
      const cands = all.filter(o => o.id !== hw.id && o.curId === hw.curId);
      let cache = {}; try { cache = JSON.parse(localStorage.getItem(SIGK) || "{}"); } catch (e) { }
      const need = cands.filter(o => !o.sig && !(cache[o.id] && cache[o.id].u === (o.updated || o.created)));
      if (need.length) {
        toast("Đang đối chiếu nội dung với " + need.length + " bài cũ (chỉ chậm lần đầu)…", 4000);
        let i = 0;
        await Promise.all([0, 1, 2, 3].map(async () => {
          while (i < need.length) {
            const o = need[i++];
            try { const g = (await L.api.call("hwGet", { id: o.id })).hw; cache[o.id] = { u: o.updated || o.created, sig: hwSig(g) || "" }; } catch (e) { }
          }
        }));
        try { localStorage.setItem(SIGK, JSON.stringify(cache)); } catch (e) { }
      }
      const found = cands.map(o => ({ o, s: sigSim(mine, o.sig || (cache[o.id] || {}).sig || "") })).filter(x => x.s >= SIMDUP).sort((a, b) => b.s - a.s);
      if (!found.length) return true;
      const sub = L.state.hwSubsCache, who = o => { if (!sub) return ""; const n = new Set(sub.subs.filter(x => x.hwId === o.id && x.name !== CFG.teacherName).map(x => x.name)).size; return n ? ", " + n + " học viên đã làm" : ", chưa ai làm"; };
      const c = L.cur(hw.curId);
      return L.confirmBox("Nội dung bài này giống bài đã có: " + found.slice(0, 3).map(({ o, s }) => "“" + o.title + "” (" + (s >= 0.97 ? "giống hệt" : "giống khoảng " + Math.round(s * 100) + "%") + ", " + (c ? c.name : "") + (o.unitId && c ? " · " + L.unitName(c, o.unitId) : "") + (o.created ? ", tạo " + sdShort(o.created) : "") + who(o) + ")").join("; ") + (found.length > 3 ? " …" : "") + ". Vẫn lưu thêm bài mới?", "Vẫn lưu");
    };
    const sdShort = t => { const d = new Date(t), p = n => String(n).padStart(2, "0"); return isNaN(d) ? "" : p(d.getDate()) + "/" + p(d.getMonth() + 1); };
    const doSave = async (after) => {
      saveStatus.innerHTML = "";
      if (!hw.title.trim()) { saveStatus.append(h("div.err", "Nhập tiêu đề bài tập.")); return; }
      let nItems = 0, bad = [];
      hw.sections.forEach((s, i) => { const p = L.hw.parseSection(s); if (!p.questions.length) bad.push("Phần " + (i + 1) + " chưa có câu hỏi hợp lệ"); if (p.errors.length) bad.push("Phần " + (i + 1) + ": " + p.errors.length + " lỗi cú pháp (các câu lỗi sẽ bị bỏ qua)"); nItems += L.hw.countItems(s); });
      const firstBad = hw.sections.findIndex(s => { const p = L.hw.parseSection(s); return !p.questions.length || p.errors.length; });
      if (firstBad >= 0 && secsBox.children[firstBad] && secsBox.children[firstBad].jumpErr) secsBox.children[firstBad].jumpErr();
      if (bad.some(b => /chưa có câu/.test(b))) { saveStatus.append(h("div.err", bad.filter(b => /chưa có câu/.test(b)).map(b => h("div", "• " + b)))); return; }
      if (bad.length && !(await L.confirmBox(bad.join("\n") + "\nVẫn lưu bài?", "Vẫn lưu"))) return;
      hw.title = hw.title.trim();
      if (!(await dupCheck())) return;
      hw.meta.nItems = nItems; hw.meta.nSections = hw.sections.length;
      hw.meta.sig = hwSig(hw) || "";   /* dấu vân tay nội dung để báo trùng, làm mới mỗi lần lưu */
      if (L.mcq) hw.meta.gameMcq = L.mcq.mcqCount(hw);   /* số câu trắc nghiệm chơi được trong game (để danh sách hiện note 🎮 mà không phải mở từng bài) */
      hw.meta.title = hw.title;
      try {
        const payload = JSON.parse(JSON.stringify(hw));
        await L.api.call("hwSave", { hw: payload });
        L.state.hwList = null; dirty = false; toast("Đã lưu bài tập ✓");
        if (after === "view") L.go("/hw/" + hw.id); else if (id === "new") L.go("/teacher/hw-edit/" + hw.id); else if (after === "list") L.go("/teacher/hw");
      } catch (e) { saveStatus.append(h("div.err", "Chưa lưu được: " + e.message)); }
    };
    body.append(info, h("h3", { style: "margin:20px 2px 0" }, "Các phần của bài"), secsBox, addBtn,
      h("div.card", { style: "position:sticky;bottom:10px" }, saveStatus, h("div.row", h("button.btn.mint", { onclick: () => doSave("stay") }, "💾 Lưu"), h("button.btn", { onclick: () => doSave("view") }, "Lưu & xem thử"), id === "new" ? null : h("button.btn.sky", { title: "Sao chép link để dán vào Zalo gửi học sinh", onclick: () => L.copyHwLink(hw) }, "🔗 Sao chép link"), h("a.btn.ghost", { href: "#/teacher/hw" }, "← Danh sách"))));
    drawSecs();
  }

  /* ---------- Ảnh sách -> bài tập (OCR miễn phí) ---------- */
  function ocrModal(onDone) {
    const st = { files: [], rot: 0, enhance: true, vie: false, text: "", urls: [] };
    L.modal(close => {
      const box = h("div");
      const finish = () => { L.ocr.stopWorker(); st.urls.forEach(u => URL.revokeObjectURL(u)); close(); };
      const draw1 = () => {
        box.innerHTML = "";
        const thumbs = h("div.row", { style: "gap:8px" });
        st.urls.forEach(u => thumbs.append(h("img", { src: u, style: "height:90px;border-radius:10px;border:2px solid var(--line,#eee);transform:rotate(" + st.rot + "deg)" })));
        const fi = h("input", { type: "file", accept: "image/*", multiple: true, class: "hidden", onchange: e => { st.files = Array.from(e.target.files); st.urls.forEach(u => URL.revokeObjectURL(u)); st.urls = st.files.map(f => URL.createObjectURL(f)); draw1(); } });
        const prog = h("div"), go = h("button.btn", { disabled: !st.files.length, onclick: async () => {
          go.disabled = true; prog.innerHTML = "";
          const bar = h("div", { style: "height:12px;border-radius:8px;background:#eee;overflow:hidden;margin-top:10px" }, h("div", { style: "height:100%;width:0;background:var(--mint,#8fddba);transition:width .2s" }));
          const msg = h("div.small.muted", { style: "margin-top:6px" }, "Đang chuẩn bị bộ đọc chữ… (lần đầu mất khoảng 10–30 giây để nạp, sau đó nhanh hơn)");
          prog.append(bar, msg);
          try {
            const out = [];
            for (let i = 0; i < st.files.length; i++) {
              const r = await L.ocr.read(st.files[i], { rotate: st.rot, enhance: st.enhance, lang: st.vie ? "eng+vie" : "eng" }, m => {
                if (m.status === "recognizing text") { bar.firstChild.style.width = Math.round(m.progress * 100) + "%"; msg.textContent = "Đang đọc ảnh " + (i + 1) + "/" + st.files.length + "… " + Math.round(m.progress * 100) + "%"; }
                else if (m.status) msg.textContent = "Đang nạp: " + m.status + "…";
              });
              out.push(r.text);
            }
            st.text = L.ocr.clean(out.join("\n\n")); draw2();
          } catch (e) { prog.innerHTML = ""; prog.append(h("div.err", "Chưa đọc được: " + e.message)); go.disabled = false; }
        } }, "🔍 Đọc chữ trong ảnh");
        box.append(h("h3", { style: "margin-top:0" }, "📷 Tạo bài tập từ ảnh sách"),
          h("div.hint", "Chụp (hoặc chọn) ảnh trang sách/phiếu bài tập có chữ in tiếng Anh. Web đọc chữ ngay trên máy cô (miễn phí, ảnh không gửi đi đâu), cô xem và sửa lại, rồi web dựng bài từ chính những chữ đó. ", h("b", "Lưu ý: "), "đọc tốt chữ in tiếng Anh, chụp thẳng – đủ sáng – không nghiêng; nếu có tiếng Việt thì tick ô \"có tiếng Việt\" (vẫn có thể sai dấu); chữ viết tay đọc kém; web không \"hiểu\" bài như AI nên cô cần xem lại."),
          h("div.row", { style: "margin-top:10px" }, h("button.btn.sky", { onclick: () => fi.click() }, "🖼️ Chọn ảnh (có thể chọn nhiều)"), fi,
            h("button.btn.sm.ghost", { onclick: () => { st.rot = (st.rot + 90) % 360; draw1(); } }, "↻ Xoay ảnh"),
            h("label.row", { style: "gap:6px;cursor:pointer" }, h("input", { type: "checkbox", style: "width:18px;height:18px", checked: st.enhance, onchange: e => { st.enhance = e.target.checked; } }), "Làm rõ chữ (khuyên bật với ảnh chụp điện thoại)"),
            h("label.row", { style: "gap:6px;cursor:pointer" }, h("input", { type: "checkbox", style: "width:18px;height:18px", checked: st.vie, onchange: e => { st.vie = e.target.checked; } }), "Trong ảnh có tiếng Việt (nghĩa của từ) – đọc chậm hơn")),
          thumbs, h("div", { style: "margin-top:12px" }, go), prog,
          h("div.row", { style: "justify-content:flex-end;margin-top:14px" }, h("button.btn.ghost", { onclick: finish }, "Đóng")));
      };
      const draw2 = () => {
        box.innerHTML = "";
        const ta = h("textarea", { style: "min-height:260px;font-family:var(--bfont);width:100%", spellcheck: "false", oninput: e => { st.text = e.target.value; upd(); } }, st.text);
        const info = h("div.small.muted");
        const upd = () => { const s = L.ocr.generate(st.text, { types: ["fill", "match", "sentence"] }).stats; info.textContent = "Nhận được " + s.sentences + " câu dùng được · " + s.pairs + " cặp \"từ - nghĩa\" · " + s.words + " từ/cụm từ rời."; };
        const chk = {}; const TY = [["fill", "✏️ Điền từ (bỏ từ trong câu)"], ["fillbank", "🧺 Điền từ có khung từ"], ["sentence", "🧱 Sắp xếp câu"], ["match", "🔗 Ghép từ – nghĩa"], ["mcq1", "🔘 Trắc nghiệm nghĩa của từ"], ["short", "💬 Viết từ tiếng Anh theo nghĩa"], ["meanpick", "🎯 Nhìn nghĩa chọn từ"], ["listen", "🔊 Nghe chọn từ"], ["scramble", "🔤 Xếp chữ cái"], ["memory", "🃏 Lật thẻ ghép cặp"], ["wordsearch", "🔎 Tìm từ trong bảng"]];
        const checks = h("div.stack", TY.map(([id, t]) => h("label.row", { style: "gap:8px;cursor:pointer" }, chk[id] = h("input", { type: "checkbox", style: "width:18px;height:18px", checked: id === "fill" || id === "match" || id === "sentence" }), t)));
        const bl = h("select", [1, 2, 3].map(n => h("option", { value: n }, n + " chỗ trống/câu")));
        const mx = h("select", [8, 12, 20, 30].map(n => h("option", { value: n, selected: n === 12 }, "tối đa " + n + " câu/phần")));
        const topic = h("input", { type: "text", placeholder: "Chủ điểm (dùng cho báo cáo), ví dụ: Unit 2 – animals" });
        const msg = h("div");
        box.append(h("h3", { style: "margin-top:0" }, "Bước 2 · Xem và sửa chữ đã đọc"),
          h("div.hint", "So với ảnh gốc, cô sửa chữ bị đọc sai. ", h("b", "Mẹo: "), "muốn bỏ trống từ nào thì tự bọc ", h("code", "[[từ]]"), " ngay ở đây (web sẽ dùng đúng từ cô chọn thay vì tự chọn). Dòng \"từ - nghĩa\" (ví dụ ", h("code", "dog - con chó"), ") dùng cho bài ghép cặp/trắc nghiệm."),
          h("div.two", { style: "align-items:start;margin-top:8px" },
            h("div", h("b", "Ảnh gốc"), h("div", { style: "max-height:300px;overflow:auto;margin-top:6px;border:1px solid #eee;border-radius:10px" }, st.urls.map(u => h("img", { src: u, style: "width:100%;display:block;transform:rotate(" + st.rot + "deg)" })))),
            h("div", h("b", "Chữ đọc được (sửa tại đây)"), ta, info)),
          h("h4", { style: "margin:14px 0 6px" }, "Bước 3 · Chọn dạng bài muốn tạo"), checks,
          h("div.row", { style: "margin-top:8px" }, bl, mx), h("label.field", { style: "margin-top:8px" }, h("span", "Chủ điểm"), topic), msg,
          h("div.row", { style: "justify-content:flex-end;margin-top:14px" },
            h("button.btn.ghost", { onclick: () => { st.text = ""; draw1(); } }, "← Chọn ảnh khác"), h("button.btn.ghost", { onclick: finish }, "Đóng"),
            h("button.btn.mint", { onclick: () => {
              const types = TY.map(x => x[0]).filter(id => chk[id].checked);
              if (!types.length) { msg.innerHTML = ""; msg.append(h("div.err", "Chọn ít nhất 1 dạng bài.")); return; }
              const r = L.ocr.generate(st.text, { types, blanks: +bl.value, max: +mx.value, topic: topic.value.trim() });
              if (!r.sections.length) { msg.innerHTML = ""; msg.append(h("div.err", r.notes.length ? r.notes.map(n => h("div", "• " + n)) : "Chưa tạo được phần nào.")); return; }
              if (r.notes.length && !(r.sections.length)) return;
              const doneFn = () => { finish(); onDone(r.sections); };
              if (r.notes.length) { msg.innerHTML = ""; msg.append(h("div.hint", r.notes.map(n => h("div", "• " + n)), h("div", "Các dạng còn lại vẫn được tạo."))); setTimeout(doneFn, 1200); } else doneFn();
            } }, "✨ Tạo bài (cô sẽ xem lại)")));
        upd();
      };
      draw1();
      return box;
    }, { wide: true, sticky: true });
  }

  /* ---------- AI soạn bài từ ảnh sách (Gemini) ---------- */
  function aiHwModal(onDone) {
    if (L.api.isDemo()) { toast("Chế độ demo chưa dùng được AI. Cần kết nối Apps Script thật.", 4500); return; }
    const A = L.aihw;
    L.modal(close => {
      let lastCur = ""; try { lastCur = localStorage.getItem("lse_last_cur") || ""; } catch (e) { }
      if (!L.cur(lastCur)) lastCur = "";
      const st = { files: [], urls: [], text: "", cur: lastCur, unit: "", theory: true, note: "", pick: {}, busy: false, err: "", res: null, keyMissing: false };
      A.allowed().forEach(c => { st.pick[c[0]] = { on: c[2], n: c[1] }; });
      const box = h("div"), tName = id => ((L.hw.TYPE || {})[id] || {}).label || id;
      const finish = () => { st.urls.forEach(u => URL.revokeObjectURL(u)); close(); };
      L.api.call("spgInfo").then(r => { if (r && r.hasKey === false) { st.keyMissing = true; draw(); } }).catch(() => { });
      const run = async () => {
        const types = A.allowed().filter(c => st.pick[c[0]].on).map(c => ({ id: c[0], n: st.pick[c[0]].n }));
        st.err = "";
        const text = st.text.trim();
        if (!st.files.length && text.length < A.MIN_TEXT) { st.err = "Chọn ảnh sách, hoặc dán nội dung bài vào khung chữ bên dưới nhé."; draw(); return; }
        if (text.length > A.MAX_TEXT) { st.err = "Nội dung dán dài quá (" + text.length + " ký tự, tối đa " + A.MAX_TEXT + "). Cô chia thành nhiều lần hoặc bớt đoạn không cần."; draw(); return; }
        if (!types.length) { st.err = "Chọn ít nhất 1 dạng bài để AI soạn."; draw(); return; }
        if (!st.cur) { st.err = "Chọn giáo trình cho bài tập trước nhé."; draw(); return; }
        st.busy = true; draw();
        try {
          const imgs = []; let tot = 0;
          for (const f of st.files.slice(0, A.MAX_IMAGES)) { const x = await A.shrink(f); tot += x.data.length; imgs.push({ mimeType: x.mimeType, data: x.data }); }
          if (!imgs.length) imgs.push(A.blankImage());   // chỉ dán chữ: máy chủ vẫn cần 1 ảnh, gửi ảnh trắng nhỏ (AI được dặn bỏ qua)
          if (tot > A.MAX_TOTAL_B64) throw new Error("Ảnh quá nặng. Chọn ít ảnh hơn rồi thử lại.");
          const cu = L.cur(st.cur), un = cu && (cu.units || []).find(u => u.id === st.unit);
          const level = [cu && cu.name, un && un.name].filter(Boolean).join(" – ");
          const prompt = A.buildPrompt({ types, theory: st.theory, note: st.note, level, hasImages: st.files.length > 0, text });
          const r = await L.api.call("hwAi", { prompt, images: imgs });
          st.res = A.check(r.raw, types.map(t => t.id));
          try { localStorage.setItem("lse_last_cur", st.cur); } catch (e) { }
        } catch (e) { st.err = e.message || String(e); if (/Hành động không hợp lệ/.test(st.err)) st.err = "Máy chủ Apps Script chưa được cập nhật bản mới có tính năng AI soạn bài. Cô dán lại file apps-script/Code.gs rồi Triển khai → Quản lý triển khai → Sửa → Phiên bản mới (xem HUONG-DAN.md)."; }
        st.busy = false; draw();
      };
      const draw = () => {
        box.innerHTML = "";
        box.append(h("h3", { style: "margin-top:0" }, "✨ AI soạn bài tập (từ ảnh sách hoặc chữ dán vào)"));
        if (st.busy) {
          box.append(h("div.hint", { style: "text-align:center;padding:26px 10px" }, h("div", { style: "font-size:34px" }, "🤖"), h("b", st.files.length ? "AI đang đọc ảnh và soạn bài…" : "AI đang đọc nội dung và soạn bài…"), h("div.small.muted", { style: "margin-top:6px" }, "Thường mất 30–90 giây. Cô đừng đóng cửa sổ này nhé.")));
          return;
        }
        if (st.res) {
          const r = st.res;
          box.append(h("div.hint", { style: "margin-bottom:10px" }, h("b", "Xong rồi! "), "AI soạn được " + r.secs.length + " phần" + (r.desc ? " + khung lý thuyết đầu bài" : "") + ". Cô bấm \"Mở để xem & chỉnh\", đọc lại từng câu và đáp án rồi mới lưu nhé (AI có thể sai)."));
          if (r.title) box.append(h("div", { style: "margin-bottom:6px" }, h("b", "Tên bài: "), r.title));
          if (r.desc) box.append(h("details", { style: "margin-bottom:8px" }, h("summary", { style: "cursor:pointer;font-weight:700" }, "Xem khung lý thuyết đầu bài"), h("div.shared.guide", L.richBlock ? L.richBlock(r.desc) : r.desc)));
          box.append(h("div", { style: "max-height:36vh;overflow:auto" }, r.secs.map((s, i) => h("div.item", { style: "flex-wrap:wrap" }, h("div.ic.tint3", String(i + 1)),
            h("div.grow", h("b", s.title), h("div.small.muted", tName(s.type) + " · " + s.n + " câu"), s.errors.length ? h("div.small", { style: "color:#b4234a;margin-top:3px" }, "⚠ " + s.errors.join(" · ")) : null)))));
          if (r.notes.length) box.append(h("div.hint", { style: "margin-top:8px;background:var(--butter,#fff6d6)" }, h("b", "AI ghi chú cho cô:"), r.notes.map(n => h("div.small", "• " + n))));
          box.append(h("div.row", { style: "justify-content:flex-end;margin-top:12px" },
            h("button.btn.ghost", { onclick: () => { st.res = null; draw(); } }, "← Soạn lại"), h("button.btn.ghost", { onclick: finish }, "Đóng"),
            h("button.btn.mint", { onclick: () => { const secs = r.secs.map(s => ({ title: s.title, type: s.type, desc: "", topic: "", raw: s.raw, tfLabels: "en" })); finish(); onDone(r.title, secs, { curId: st.cur, unitId: st.unit }, r.desc || ""); } }, "✨ Mở để xem & chỉnh")));
          return;
        }
        box.append(h("div.hint", "Chọn ảnh trang sách (rõ nét, chữ in), hoặc nếu không có ảnh/file thì dán chữ vào khung bên dưới, rồi bấm soạn. AI chỉ dùng nội dung cô đưa (ảnh và chữ dán), soạn cả khung lý thuyết và các phần câu hỏi có đáp án. Ảnh và chữ đều được gửi cho Gemini để đọc."));
        if (st.keyMissing) box.append(h("div.hint", { style: "margin-top:8px;background:var(--rose,#ffe1e8)" }, "Chưa cài khoá Gemini nên chưa soạn được. Vào Apps Script › Cài đặt dự án › Thuộc tính tập lệnh, thêm GEMINI_API_KEY (giống phần Chấm Speaking)."));
        const fi = h("input", { type: "file", accept: "image/*", multiple: true, class: "hidden", onchange: e => { st.files = Array.from(e.target.files).slice(0, A.MAX_IMAGES); st.urls.forEach(u => URL.revokeObjectURL(u)); st.urls = st.files.map(f => URL.createObjectURL(f)); draw(); } });
        box.append(h("div.row", { style: "margin-top:10px" }, h("button.btn.sky", { onclick: () => fi.click() }, "🖼️ Chọn ảnh sách (tối đa " + A.MAX_IMAGES + " ảnh)"), fi), h("div.row", { style: "gap:8px;margin-top:8px" }, st.urls.map(u => h("img", { src: u, style: "height:84px;border-radius:10px;border:2px solid var(--line,#eee)" }))));
        const cnt = h("span.small.muted", st.text.length + " / " + A.MAX_TEXT + " ký tự");
        box.append(h("label.field", { style: "margin-top:12px" }, h("span", "✍️ Hoặc dán nội dung vào đây (khi không có ảnh)"),
          h("textarea", { rows: 7, placeholder: "Dán từ vựng, đoạn văn, ngữ pháp hoặc đề bài cô muốn AI dựa vào. Ví dụ:\nUnit 3 – Healthy living: balanced diet (chế độ ăn cân bằng), vegetables (rau củ), exercise (tập thể dục)…\nCấu trúc: should / shouldn't + V…", oninput: e => { st.text = e.target.value; cnt.textContent = st.text.length + " / " + A.MAX_TEXT + " ký tự"; cnt.style.color = st.text.length > A.MAX_TEXT ? "#b4234a" : ""; } }, st.text), cnt));
        const lc = L.cur(st.cur);
        box.append(h("div.two", { style: "margin-top:12px" },
          h("label.field", h("span", "Giáo trình *"), selCur(L.state.manifest, st.cur, v => { st.cur = v; st.unit = ""; draw(); }, "— Chọn giáo trình —")),
          h("label.field", h("span", "Unit / chủ đề"), selUnit(lc, st.unit, v => { st.unit = v; }))));
        box.append(h("label.row", { style: "gap:8px;cursor:pointer;margin-top:10px" }, h("input", { type: "checkbox", style: "width:20px;height:20px", checked: st.theory, onchange: e => { st.theory = e.target.checked; } }), "📖 Soạn khung lý thuyết ở đầu bài (bảng, ví dụ lấy từ ảnh)"));
        box.append(h("h4", { style: "margin:14px 0 6px" }, "Các dạng bài muốn AI soạn"));
        box.append(h("div.stack", A.allowed().map(c => {
          const p = st.pick[c[0]];
          return h("div.row", { style: "gap:8px;align-items:center" },
            h("label.row", { style: "gap:8px;cursor:pointer;flex:1" }, h("input", { type: "checkbox", style: "width:20px;height:20px", checked: p.on, onchange: e => { p.on = e.target.checked; } }), (L.hw.TYPE[c[0]].emoji || "") + " " + tName(c[0])),
            h("select", { style: "width:92px", onchange: e => { p.n = +e.target.value; } }, A.COUNTS.map(n => h("option", { value: n, selected: n === p.n }, n + " câu"))));
        })));
        box.append(h("label.field", { style: "margin-top:12px" }, h("span", "Dặn thêm AI (không bắt buộc)"), h("textarea", { rows: 3, placeholder: "Ví dụ: câu dễ hơn; chỉ dùng từ trong bảng trang 2; mỗi câu có giải thích ngắn…", oninput: e => { st.note = e.target.value; } }, st.note)));
        if (st.err) box.append(h("div.err", { style: "margin-top:8px" }, st.err));
        box.append(h("div.row", { style: "justify-content:flex-end;margin-top:14px" }, h("button.btn.ghost", { onclick: finish }, "Đóng"), h("button.btn.mint", { onclick: run }, "✨ Soạn bài")));
      };
      draw();
      return box;
    }, { wide: true, sticky: true });
  }

  /* ---------- File Word -> bài tập ---------- */
  function docxModal(onDone, o) {
    o = o || {};
    L.modal(close => {
      let lastCur = ""; try { lastCur = localStorage.getItem("lse_last_cur") || ""; } catch (e) { }
      if (!L.cur(lastCur)) lastCur = "";
      const box = h("div"), st = { res: null, err: "", loc: { cur: lastCur, unit: "", unitSet: false } };
      const typeName = id => ((L.hw.TYPE || {})[id] || {}).label || id;
      const draw = () => {
        box.innerHTML = "";
        box.append(h("h3", { style: "margin-bottom:6px" }, "📄 Tạo bài tập từ file Word / PDF"));
        if (!st.res) {
          const inp = h("input", { type: "file", accept: ".docx,.pdf,application/pdf", style: "display:none", onchange: async e => {
            const f = e.target.files[0]; if (!f) return;
            box.innerHTML = ""; box.append(h("div.empty", h("span.spinner"), " Đang đọc file…"));
            try { st.res = await L.docx.parseFile(f); st.err = ""; } catch (er) { st.err = er.message || String(er); }
            draw();
          } });
          box.append(h("p.small.muted", { style: "margin-top:0" }, "Chọn file Word (.docx) hoặc PDF có chữ (không phải ảnh scan) với các câu hỏi (Question 1. / Câu 1. / 1.) và bảng ĐÁP ÁN ở cuối. Web sẽ tự tách thành các phần bài; cô xem lại rồi mới lưu. Với PDF, chữ gạch chân / in đậm không được giữ lại và bảng phức tạp có thể lệch, nên có bản Word thì nên dùng Word."),
            h("div.hint", { style: "margin-bottom:10px" }, h("div", h("b", "Nhận ra được: ")), h("div", "• Trắc nghiệm A/B/C/D (kể cả chữ gạch chân phát âm/trọng âm, điền chỗ trống trong đoạn văn, đọc hiểu có đoạn văn)"), h("div", "• Điền từ có gợi ý trong ngoặc, ví dụ  ____ (BENEFIT)"), h("div", "• Chia động từ trong ngoặc (vd  I ____ (do) my homework; câu hỏi 2 chỗ trống  ____ you ____ (listen) …? với đáp án \"Are ... listening\"; bảng đáp án có thể thêm cột Từ nhận biết)"), h("div", "• Tìm lỗi sai (A)(B)(C)(D) với đáp án dạng \"C (find → finds)\""), h("div", "• Viết lại câu (dòng thứ hai bắt đầu bằng →)"), h("div", "• Sắp xếp từ thành câu (các từ cách nhau bằng dấu /, đáp án là câu hoàn chỉnh)"), h("div", "• Bài đọc dạng phiếu: đoạn văn + \"Task 1: Match…\" (cột 1, 2, 3 và a, b, c) + \"Task 2: … True (T) or False (F)\" + bảng đáp án (Task 1 và Task 2 có thể đánh số lại từ 1)")),
            st.err ? h("div.err", st.err) : null, inp,
            h("div.row", { style: "justify-content:flex-end;margin-top:10px" }, h("button.btn.ghost", { onclick: close }, "Đóng"), h("button.btn.mint", { onclick: () => inp.click() }, "Chọn file Word / PDF")));
          return;
        }
        const r = st.res;
        box.append(h("p.small", "Tiêu đề: ", h("b", r.title || "(chưa có)"), " · ", h("b", String(r.nQ)), " câu · ", h("b", String(r.sections.length)), " phần"));
        if (r.warns.length || r.sections.some(s => s.warns.length)) box.append(h("div.err", { style: "margin-bottom:10px;max-height:150px;overflow:auto" }, h("b", "Cần cô lưu ý:"), r.warns.map(w => h("div", "• " + w)), r.sections.map(s => s.warns.map(w => h("div", "• [" + s.title + "] " + w)))));
        /* xếp bài tập vào giáo trình / unit ngay từ đây (nếu không, bài sẽ rơi vào giáo trình đầu tiên, chưa phân unit) */
        if (o.pickLoc) {
          const lc = L.cur(st.loc.cur);
          if (lc && !st.loc.unitSet) {   // gợi ý unit theo số "Unit N" trong tiêu đề file Word
            st.loc.unitSet = true;
            if (r.unitNo) { const n1 = new RegExp("unit\\s*0*" + r.unitNo + "(?!\\d)", "i"), n2 = new RegExp("(?:^|\\D)0*" + r.unitNo + "(?!\\d)"), us = lc.units || [], u = us.find(x => n1.test(x.name)) || us.find(x => n2.test(x.name)); if (u) { st.loc.unit = u.id; st.loc.guess = r.unitNo; } }
          }
          box.append(h("div.hint", { style: "margin-bottom:10px" }, h("b", "Xếp bài tập vào đâu? "), h("span.small", "(học sinh sẽ thấy bài trong đúng giáo trình/unit này)"),
            h("div.two", { style: "margin-top:8px" },
              h("label.field", h("span", "Giáo trình *"), selCur(L.state.manifest, st.loc.cur, v => { st.loc.cur = v; st.loc.unit = ""; st.loc.unitSet = false; st.loc.guess = 0; draw(); }, "— Chọn giáo trình —")),
              h("label.field", h("span", "Unit / chủ đề"), selUnit(lc, st.loc.unit, v => { st.loc.unit = v; st.loc.unitSet = true; st.loc.guess = 0; }))),
            st.loc.guess ? h("div.small.muted", { style: "margin-top:4px" }, "Gợi ý unit theo tên file (Unit " + st.loc.guess + "). Cô kiểm tra lại nhé.") : null));
        }
        if (r.guide) box.append(h("div.hint", { style: "margin-bottom:8px" }, "💡 Có khung mẹo/bảng ở đầu file: sẽ đưa lên ĐẦU BÀI (rộng hết khổ, bảng hiện thành bảng thật), không tách riêng ra bên cạnh câu hỏi."));
        box.append(h("div", { style: "max-height:48vh;overflow:auto" }, r.sections.map((s, i) => {
          const first = s.raw.split(/\n\n|\n(?=[^A-H*E])/)[0].replace(/<\/?u>/g, "").slice(0, 130);
          return h("div.item", { style: "flex-wrap:wrap" }, h("div.ic.tint3", String(i + 1)),
            h("div.grow", h("b", s.title), h("div.small.muted", typeName(s.type) + " · " + s.n + " câu" + (s.desc ? " · có đoạn văn/yêu cầu" : "") + (s.topic ? " · chủ điểm: " + s.topic : "")), h("div.small", { style: "opacity:.75;margin-top:3px" }, first + "…")));
        })));
        box.append(h("div.row", { style: "justify-content:flex-end;margin-top:12px" }, h("button.btn.ghost", { onclick: () => { st.res = null; draw(); } }, "← Chọn file khác"), h("button.btn.ghost", { onclick: close }, "Đóng"),
          r.sections.length ? h("button.btn.mint", { onclick: () => { if (o.pickLoc && !st.loc.cur) { toast("Chọn giáo trình cho bài tập trước nhé", 3500); return; } const secs = r.sections.map(s => ({ title: s.title, type: s.type, desc: s.desc, topic: s.topic, raw: s.raw, numFresh: !!s.numFresh, tfLabels: s.tfLabels || "en" })); if (o.pickLoc) { try { localStorage.setItem("lse_last_cur", st.loc.cur); } catch (e) { } } close(); onDone(r.title, secs, o.pickLoc ? { curId: st.loc.cur, unitId: st.loc.unit } : null, r.guide || ""); } }, "✨ Đưa vào bài tập (cô xem lại)") : null));
      };
      draw();
      return box;
    }, { wide: true, sticky: true });
  }

  function promptModal(typeId, topic) {
    modal(close => {
      const o = { n: 10, topic: topic || "", level: "", extra: "" };
      const out = h("div.codebox");
      const upd = () => { out.textContent = L.hw.aiPrompt(typeId, o); };
      const f = (label, key, type, ph) => h("label.field", h("span", label), h("input", { type, value: o[key], placeholder: ph || "", oninput: e => { o[key] = type === "number" ? (+e.target.value || 10) : e.target.value; upd(); } }));
      upd();
      return h("div", h("h3", { style: "margin-bottom:6px" }, "Prompt gửi AI khác"), h("p.small.muted", { style: "margin-top:0" }, "Copy prompt này gửi cho ChatGPT/Gemini/NotebookLM…, rồi dán kết quả vào ô nội dung bài tập. Prompt đã kèm quy tắc để AI trả đúng cú pháp."),
        h("div.two", f("Số câu", "n", "number"), f("Chủ điểm", "topic", "text", "Ví dụ: past simple")), h("div.two", { style: "margin-top:8px" }, f("Trình độ", "level", "text", "Ví dụ: Flyers / lớp 7"), f("Yêu cầu thêm", "extra", "text", "Ví dụ: có 3 câu khó")),
        h("div", { style: "margin:12px 0 6px" }, out),
        h("div.row", { style: "justify-content:flex-end" }, h("button.btn.ghost", { onclick: close }, "Đóng"), h("button.btn", { onclick: () => L.copyText(L.hw.aiPrompt(typeId, o)) }, "Sao chép prompt")));
    }, { wide: true });
  }

  /* ---------- Dạng bài (trắc nghiệm, điền từ, sắp xếp câu…) của từng câu bài tập ----------
     Máy chủ chỉ lưu mã câu dạng "<mã phần>-<số câu>#<ý>". Mã phần + định nghĩa bài tập cho biết phần đó thuộc dạng nào,
     nên suy ra được dạng bài (cả bài đã nộp từ trước) mà không cần sửa Google Sheets/Apps Script. */
  const hwTypeMap = (L.state.hwTypeMap = L.state.hwTypeMap || {});          // hwId -> { mã phần: id dạng bài }
  const secIdOf = qid => { const m = /^(.*)-\d+#\d+$/.exec(String(qid || "")); return m ? m[1] : ""; };
  const typeNameOf = id => (L.hw.TYPE[id] || {}).label || "";
  const typeFull = id => { const t = L.hw.TYPE[id]; return t ? t.emoji + " " + t.label : ""; };
  async function loadHwTypes(answers) {
    const todo = [...new Set(answers.filter(a => a.source === "hw" && a.sourceId).map(a => String(a.sourceId)))].filter(id => !hwTypeMap[id]);
    let i = 0;
    const work = async () => { while (i < todo.length) { const id = todo[i++]; try { const hw = (await L.api.call("hwGet", { id })).hw || {}; const mp = {}; (hw.sections || []).forEach(s => { mp[s.id] = s.type; }); hwTypeMap[id] = mp; } catch (e) { /* bài đã xoá hoặc lỗi mạng: bỏ qua, các câu đó chỉ không có nhãn dạng bài */ } } };
    await Promise.all([work(), work(), work(), work()]);
  }
  function tagTypes(answers) {
    answers.forEach(a => { if (a.source !== "hw") return; const mp = hwTypeMap[String(a.sourceId)], t = mp && mp[secIdOf(a.qid)]; if (t && typeNameOf(t)) a.qtype = typeNameOf(t); });
  }

  /** bảng cả lớp cho đề thi nhiều đề: mỗi em một dòng, mỗi đề một cột (điểm cao nhất · ⏳ đang làm · chưa nộp) */
  function examClassPanel(rep, names) {
    const all = splitExamPlays((rep.plays || []).filter(p => isExamPlay(p) && names.some(n => L.sameName(n, p.name))), rep).filter(p => p.partNo);
    const apps = [...new Set(all.map(p => p.appId))]; if (!apps.length) return null;
    return h("div.card", { style: "margin-bottom:12px" }, apps.map(id => {
      const list = all.filter(p => p.appId === id), n = Math.max(partCountOf(id), ...list.map(p => p.partNo));
      const who = names.filter(nm => list.some(p => L.sameName(p.name, nm)));
      return h("div", { style: "margin-bottom:6px" },
        h("h4", { style: "margin:0 0 6px;font-size:18px" }, "🗂 " + baseTitleOf(list[0]) + " · em nào làm đề nào"),
        h("div.scroll-x", h("table.tbl", h("thead", h("tr", h("th", "Học viên"), Array.from({ length: n }, (_, i) => h("th", { style: "text-align:center;white-space:nowrap" }, "Đề " + (i + 1))))),
          h("tbody", who.map(nm => { const mine = list.filter(p => L.sameName(p.name, nm)), latest = latestExamSid(mine);
            return h("tr", h("td", h("b", nm)), Array.from({ length: n }, (_, i) => {
              const ps = mine.filter(p => p.partNo === i + 1), done = ps.filter(p => +p.max), doing = ps.some(p => examStatus(p, latest) === "doing");
              const best = done.reduce((b, p) => !b || p.score / p.max > b.score / b.max ? p : b, null);
              const x = best ? best.score / best.max : 0;
              return h("td", { style: "text-align:center;white-space:nowrap" }, doing ? h("span.pill.peach", "⏳ đang làm") : best ? h("span.pill" + (x >= .8 ? ".mint" : x < .5 ? ".rose" : ".sky"), score10(best) + (done.length > 1 ? " ×" + done.length : "")) : ps.length ? h("span.small", { style: "color:#b43a62;font-weight:800" }, "chưa nộp") : h("span.muted", "·"));
            }));
          })))),
        h("div.small.muted", { style: "margin-top:4px" }, "Số = điểm cao nhất /10 (×2 = đã làm 2 lần) · ⏳ đang làm = em đang mở đề đó · chưa nộp = mở đề nhưng thoát ra trước khi nộp · dấu chấm = chưa làm. Bấm vào tên em ở danh sách bên dưới để xem từng lượt."));
    }));
  }

  /* ---------- Báo cáo học viên ---------- */
  async function tReport(body) {
    body.append(h("div.empty", h("span.spinner"), " Đang tải báo cáo…"));
    try { await L.loadManifest(); } catch (e) { /* không tải được danh mục: vẫn nhận đề thi theo mã app */ }
    const raw = await L.api.call("report");
    try { await loadHwTypes(raw.answers || []); tagTypes(raw.answers || []); } catch (e) { /* không có nhãn dạng bài thì báo cáo vẫn chạy bình thường */ }
    let range = 0;                       // 0 = tất cả; số ngày
    let q = "", sortBy = "recent";       // ô tìm tên + cách sắp xếp (giữ nguyên khi đổi khoảng ngày)
    const given = n => String(n || "").trim().split(/\s+/).pop();   // tên gọi = chữ cuối ("Bảo An" -> "An")
    const SORTS = { recent: ["🕒 Học gần nhất", null], az: ["🔤 Tên A → Z", (x, y) => given(x.name).localeCompare(given(y.name), "vi") || x.name.localeCompare(y.name, "vi")], weak: ["⚠️ Cần ôn nhiều nhất", (x, y) => y.weakAll.length - x.weakAll.length || String(y.lastTime).localeCompare(String(x.lastTime))], acc: ["📉 Đúng ít nhất lên đầu", null] };
    const accOf = x => x.stat.acc;   // chưa có dữ liệu -> xuống cuối
    SORTS.acc[1] = (x, y) => accOf(x) - accOf(y);
    const draw = () => {
      body.innerHTML = "";
      const cut = range ? Date.now() - range * 86400000 : 0;
      const inR = x => !cut || +new Date(x.time) >= cut;
      const rep = { plays: raw.plays.filter(inR), subs: raw.subs.filter(inR), answers: raw.answers.filter(inR) };
      const studs = L.api.aggregate(rep).filter(s => s.name !== CFG.teacherName);
      const listBox = h("div"), count = h("span.muted.small");
      const drawList = () => {
        listBox.innerHTML = "";
        const f = flatT(q), fn = SORTS[sortBy][1];
        let list = studs.filter(s => !f || flatT(s.name).includes(f));
        if (fn) list = list.slice().sort(fn);
        count.textContent = (f ? list.length + "/" : "") + studs.length + " học viên";
        if (!list.length) { listBox.append(h("div.card.empty", "Không có học viên nào tên \"" + q + "\".")); return; }
        list.forEach(s => listBox.append(studentCard(s, rep)));
      };
      const search = h("input", { type: "search", placeholder: "🔍 Gõ tên học viên để tìm (không cần dấu)", value: q, style: "max-width:300px", oninput: e => { q = e.target.value; drawList(); } });
      const sortSel = h("select", { onchange: e => { sortBy = e.target.value; drawList(); } }, Object.keys(SORTS).map(k => h("option", { value: k, selected: k === sortBy }, SORTS[k][0])));
      body.append(h("div.row", { style: "margin-bottom:12px;gap:8px;flex-wrap:wrap" }, h("div.tabs", { style: "margin:0" }, [[0, "Tất cả"], [30, "30 ngày"], [7, "7 ngày"]].map(([d, t]) => h("button" + (range === d ? ".on" : ""), { onclick: () => { range = d; draw(); } }, t))), search, sortSel, h("span.grow"), count));
      if (!studs.length) { body.append(h("div.card.empty", "Chưa có dữ liệu. Khi học viên chơi app hoặc nộp bài, kết quả sẽ hiện ở đây.")); return; }
      body.append(h("div.row", { style: "margin-bottom:10px" }, h("button.btn.peach", { onclick: () => parentReportModal(studs.map(x => x.name)) }, "📨 Báo cáo tuần cho phụ huynh (cả lớp)"), h("span.small.muted", "Tự tính từ dữ liệu 7 ngày gần nhất; cô đọc lại và thêm lời nhắn trước khi gửi.")));
      body.append(h("div.hint", { style: "margin-bottom:12px" }, "Chủ điểm \"cần ôn\" = thuộc dưới 70% và đã gặp từ 3 từ trở lên. Báo cáo tính theo TỪ khác nhau (làm lại nhiều lần vẫn chỉ tính 1 từ, lấy kết quả lần cuối). Chủ điểm lấy từ nhãn trong app hoặc dòng TOPIC: của bài tập."));
      try { const ep = examClassPanel(rep, studs.map(x => x.name)); if (ep) body.append(ep); } catch (e) { console.warn("examClassPanel", e); }
      body.append(listBox); drawList();
    };
    draw();
  }


  /* ---------- Báo cáo tuần cho phụ huynh ---------- */
  const dmy = d => String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0");
  function weekStats(raw, name, from, to) {
    const inR = x => { const t = +new Date(x.time || x.updated); return t >= from && t < to; };
    const mine = x => L.sameName(x.name, name);
    const rep = { plays: raw.plays.filter(x => mine(x) && inR(x)), subs: raw.subs.filter(x => mine(x) && inR(x)), answers: raw.answers.filter(x => mine(x) && inR(x)) };
    const agg = L.api.aggregate(rep)[0] || null;
    const days = new Set([...rep.plays, ...rep.subs, ...rep.answers].map(x => { const d = new Date(x.time || x.updated); return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate(); }));
    const st = agg ? agg.stat : { appDen: 0, appRight: 0, hwN: 0, hwRight: 0 }, right = st.appRight + st.hwRight, tot = st.appDen + st.hwN;
    return { agg, st, days: days.size, plays: rep.plays.length, subs: rep.subs.length, right, tot };
  }
  function parentReportText(raw, name, prof) {
    const now = Date.now(), cur = weekStats(raw, name, now - 7 * 86400000, now + 1), prev = weekStats(raw, name, now - 14 * 86400000, now - 7 * 86400000);
    const a = cur.agg, d1 = new Date(now - 6 * 86400000), d2 = new Date(now);
    const L1 = ["BÁO CÁO HỌC TẬP TUẦN · " + name, "Tuần " + dmy(d1) + " – " + dmy(d2) + "/" + d2.getFullYear() + " · " + CFG.siteName + " (cô " + CFG.teacherName.replace(/^Miss\s+/i, "") + ")", ""];
    if (!a || !cur.tot && !cur.plays && !cur.subs) {
      L1.push("Tuần này con chưa có dữ liệu luyện tập trên hệ thống.", "Mỗi ngày chỉ cần 10 phút (làm 1 bài luyện tập hoặc mục \"Ôn lại hôm nay\") là con sẽ nhớ bài tốt hơn rất nhiều. Phụ huynh nhắc con giúp cô nhé!");
      return L1.join("\n");
    }
    L1.push("1) Mức độ chăm chỉ", "- Số ngày con có học trong tuần: " + cur.days + "/7", "- Số lượt chơi app/game: " + cur.plays + " · Số bài tập đã nộp: " + cur.subs, "- Số từ (app, mỗi từ tính 1 lần) + số ý bài tập con đã làm: " + cur.tot + (prof && prof.streak ? " · Chuỗi ngày học liên tiếp hiện tại: " + prof.streak + " ngày" : ""), "");
    const acc = cur.tot ? Math.round(100 * cur.right / cur.tot) : null, pacc = prev.tot ? Math.round(100 * prev.right / prev.tot) : null;
    const cmp = pacc == null ? "" : acc > pacc ? " — tăng so với tuần trước (" + pacc + "%) 🎉" : acc < pacc ? " — thấp hơn tuần trước (" + pacc + "%)" : " — bằng tuần trước";
    L1.push("2) Kết quả");
    if (acc == null) L1.push("- Tuần này con chưa có câu trả lời chi tiết được ghi lại.");
    else {
      if (cur.st.appDen) L1.push("- App/từ vựng: THUỘC " + Math.round(100 * cur.st.appRight / cur.st.appDen) + "% (" + cur.st.appRight + "/" + cur.st.appDen + " từ; mỗi từ tính 1 lần, lấy kết quả lần làm cuối)" + (cur.st.hwN ? "" : cmp));
      if (cur.st.hwN) L1.push("- Bài tập: đúng " + Math.round(100 * cur.st.hwRight / cur.st.hwN) + "% (" + cur.st.hwRight + "/" + cur.st.hwN + " ý)" + cmp);
    }
    L1.push("");
    /* mỗi bài tập nộp trong tuần một dòng (không gộp các bài lại với nhau) */
    const wsubs = raw.subs.filter(x => L.sameName(x.name, name) && +new Date(x.time) >= now - 7 * 86400000).sort((p, c) => String(p.time).localeCompare(String(c.time)));
    /* đề thi làm trong tuần: mỗi lần làm một dòng (chi tiết câu sai: cô mở "Xem bài làm" ở báo cáo rồi bấm "Sao chép gửi phụ huynh") */
    const wex = splitExamPlays(raw.plays.filter(x => L.sameName(x.name, name) && isExamPlay(x) && +new Date(x.updated || x.time) >= now - 7 * 86400000), raw).sort((p, c) => String(p.updated || p.time).localeCompare(String(c.updated || c.time)));
    if (wex.length) { L1.push("Các đề thi con đã làm tuần này:"); wex.forEach(p => L1.push("  • " + (p.appTitle || p.appId) + " (lần " + (p.partAttempt || p.attempt) + ", " + dmy(new Date(p.updated || p.time)) + "): " + (+p.max ? score10(p) + "/10 — đúng " + p.score + "/" + p.max + " câu" : "chưa nộp bài"))); L1.push(""); }
    if (wsubs.length) { L1.push("Các bài tập con đã nộp tuần này:"); wsubs.forEach(p => L1.push("  • " + (p.hwTitle || p.hwId) + " (lần " + p.attempt + ", " + dmy(new Date(p.time)) + "): " + p.scaled + " điểm" + (p.max ? " — đúng " + p.score + "/" + p.max + " ý" : ""))); L1.push(""); }
    const hw = a.hw || { topicList: [], weak: [], wrongList: [] };
    const strong = a.topicList.concat(hw.topicList).filter(t => t.n >= 3 && t.acc >= 0.8).slice(-3).reverse(), weak = a.weakAll.slice(0, 3);
    L1.push("3) Điểm mạnh");
    if (strong.length) strong.forEach(t => L1.push("- " + t.topic + (t.den != null ? (t.scope ? " (nhóm " + t.scope.label + ")" : "") + ": thuộc " : ": đúng ") + Math.round(t.acc * 100) + "%")); else L1.push("- Con đang làm quen dần; cô sẽ tiếp tục theo dõi.");
    L1.push("", "4) Phần cần ôn thêm");
    if (weak.length) weak.forEach(t => L1.push(t.den != null ? "- " + t.topic + (t.scope ? " (nhóm " + t.scope.label + ")" : "") + ": thuộc " + t.right + "/" + t.den + " từ (" + Math.round(t.acc * 100) + "%)" : "- " + t.topic + ": đúng " + Math.round(t.acc * 100) + "% (" + t.right + "/" + t.n + " ý)"));
    else L1.push("- Tuần này con không có chủ điểm nào thuộc dưới 70%. Rất tốt!");
    /* từ/câu con CHƯA THUỘC trong tuần = đã làm đi làm lại mà lần làm cuối vẫn sai (mỗi từ một dòng, không đếm theo lượt) */
    const unlearned = a.wrongList.filter(w => !w.fixed), healedN = a.wrongList.length - unlearned.length;
    if (a.topicList.length || !hw.wrongList.length) {
    L1.push("", "5) Từ vựng con CHƯA THUỘC tuần này (làm lại nhiều lần vẫn sai) — cần ôn lại");
    if (unlearned.length) {
      unlearned.slice(0, 25).forEach(w => { const x = answerParts(w), un = unitNoOf(w.topic); L1.push("  ✗ " + (un ? "[Unit " + un + "] " : "") + (w.scope ? "[Nhóm " + w.scope.label + "] " : "") + x.word + (x.key && !x.word.includes(x.key) ? " → " + x.key : "") + " (sai " + w.n + " lần)"); });
      L1.push("  → Tổng " + unlearned.length + " từ/câu chưa thuộc" + (unlearned.length > 25 ? " (đang hiện 25)" : "") + (healedN ? "; còn " + healedN + " từ/câu sai lúc đầu nhưng sau đó con đã làm đúng ✓" : "") + ". Phụ huynh cho con ôn lại các dòng có dấu ✗ trước nhé.");
    } else L1.push(a.wrongList.length ? "- Con đã sửa được hết các từ sai trong tuần (" + a.wrongList.length + " từ) 🎉" : "- Tuần này con không sai từ/câu nào được ghi lại. Rất tốt!");
    }
    /* bài tập: giữ NGUYÊN cách báo cáo cũ (câu sai nhiều nhất) */
    if (hw.wrongList.length) {
      const top = hw.wrongList.slice().sort((p, c) => c.n - p.n || (p.fixed ? 1 : 0) - (c.fixed ? 1 : 0) || String(c.last).localeCompare(String(p.last))).slice(0, 8);
      L1.push("", "Bài tập: câu con sai nhiều nhất tuần này — cần ôn lại");
      top.forEach(w => { const k = w.key && !String(w.q).includes(w.key) ? " → " + w.key : ""; L1.push("  • " + w.q + k + " (sai " + w.n + " lần" + (w.fixed ? "; sau đó con đã làm đúng ✓" : "; con chưa nhớ được ✗") + ")"); });
      const left = hw.wrongList.filter(w => !w.fixed).length;
      L1.push(left ? "  → Còn " + left + " câu chưa sửa được; phụ huynh cho con ôn lại các dòng có dấu ✗ trước nhé." : "  → Con đã sửa được hết các câu sai trong tuần 🎉");
    }
    L1.push("", "6) Gợi ý cho phụ huynh", weak.length ? "- Mỗi ngày dành 10 phút cho con vào mục \"Ôn lại hôm nay\" và luyện lại các phần trên; con sai câu nào thì câu đó sẽ tự quay lại đúng lúc để con nhớ lâu." : "- Phụ huynh khen con và khuyến khích con duy trì mỗi ngày một chút nhé.", cur.days < 3 ? "- Tuần này con học chưa đều (" + cur.days + "/7 ngày). Chia nhỏ 10 phút mỗi ngày hiệu quả hơn học dồn một buổi." : "- Con học khá đều, mong gia đình tiếp tục đồng hành cùng con.", "", "Lời nhắn của cô: ………………………………………………");
    return L1.join("\n");
  }
  async function parentReportModal(names) {
    let raw, profs = [];
    try { await L.loadManifest(); } catch (e) { }
    try { raw = await L.api.call("report"); } catch (e) { toast(e.message); return; }
    try { profs = (await L.api.call("profileList")).list || []; } catch (e) { }
    const text = names.map(n => parentReportText(raw, n, profs.find(p => L.sameName(p.name, n)))).join("\n\n" + "—".repeat(30) + "\n\n");
    modal(close => {
      const ta = h("textarea", { style: "min-height:380px;font-family:var(--bfont);font-size:15px;line-height:1.5", spellcheck: "false" }); ta.value = text;
      return h("div", h("h3", { style: "margin-bottom:6px" }, "📨 Báo cáo tuần cho phụ huynh"), h("div.small.muted", { style: "margin-bottom:8px" }, "Báo cáo tự tính từ dữ liệu 7 ngày gần nhất. Cô có thể sửa trực tiếp trong khung dưới rồi sao chép gửi Zalo/tin nhắn, hoặc in ra giấy."), ta,
        h("div.row", { style: "justify-content:flex-end;margin-top:12px" }, h("button.btn.ghost", { onclick: close }, "Đóng"),
          h("button.btn.sky", { onclick: () => { L.copyText(ta.value); } }, "📋 Sao chép"),
          h("button.btn", { onclick: () => { const box = h("div.printonly.paper", ta.value.split("\n").map(l => h("div", { style: "min-height:1.2em;white-space:pre-wrap" }, l))); document.body.appendChild(box); document.body.classList.add("printing-extra"); window.print(); setTimeout(() => { box.remove(); document.body.classList.remove("printing-extra"); }, 500); } }, "🖨️ In")));
    });
  }

  /* "Em trả lời: gõ sai A (2 lần), B · Đáp án đúng: C" cho một câu sai (chỉ có khi app đã gửi đáp án) */
  function givenText(w) {
    const g = w.ans ? Object.keys(w.ans).map(k => "“" + k + "”" + (w.ans[k] > 1 ? " (" + w.ans[k] + " lần)" : "")).join(", ") : "";
    if (!g && !w.key) return "";
    return (g ? "Em trả lời: " + g : "") + (g && w.key ? " · " : "") + (w.key ? "Đáp án đúng: " + w.key : "");
  }
  /* gom các câu sai theo CHỦ ĐIỂM (cùng thứ tự với bảng độ chính xác: chủ điểm yếu nhất lên đầu) */
  function wrongByTopic(s) {
    return s.topicList.map(t => ({ t, items: s.wrongList.filter(w => w.topic === t.topic) })).filter(g => g.items.length).map(g => Object.assign(g, { mixed: new Set(g.items.map(w => w.src + "|" + w.srcId)).size > 1 }));   // mixed = chủ điểm này có câu sai từ nhiều app/bài khác nhau -> hiện thêm nguồn nhỏ dưới mỗi câu
  }
  /* các lúc em làm sai một câu, gộp theo lượt: "Lần 1 · 19:05 (Sắp xếp chữ, Nhìn & gõ từ) · Lần 2 · 19:30" */
  function wrongTimesText(w, withDay) {
    const g = []; (w.times || []).forEach(e => { const k = e.att + "|" + e.t; let x = g.find(y => y.k === k); if (!x) g.push(x = { k, e, modes: [] }); if (e.mode && !x.modes.includes(e.mode)) x.modes.push(e.mode); });
    return g.map(x => (x.e.att ? "Lần " + x.e.att + " · " : "") + hmd(x.e.t, withDay) + (x.modes.length ? " (" + x.modes.join(", ") + ")" : "")).join("  |  ");
  }
  /* một nhóm báo cáo: "Irregular verbs · V1 → V2 & V3 · nhóm B–H" — đúng/sai trên tổng số từ của nhóm + danh sách từ chưa thuộc */
  const sameGroup = (w, g) => w.topic === g.topic && (w.scope ? w.scope.label : "") === (g.scope ? g.scope.label : "");
  function groupCard(g, s) {
    const items = s.wrongList.filter(w => sameGroup(w, g)), bad = items.filter(w => !w.fixed), healed = items.filter(w => w.fixed);
    const ratio = g.den ? g.right / g.den : 0, hasAns = bad.some(w => givenText(w));
    return h("div.card", { style: "margin:10px 0 0;padding:12px 14px;box-shadow:none;border:2px solid var(--line,#eadff5)" },
      h("div.row", { style: "gap:8px;align-items:center;flex-wrap:wrap" }, h("b", { style: "font-size:16px" }, g.topic), g.scope ? h("span.pill.sky", "📚 Nhóm " + g.scope.label + " · " + g.scope.total + " từ") : null, h("span.grow"),
        h("span.pill" + (g.n >= 3 && g.acc < .7 ? ".rose" : g.acc >= .8 ? ".mint" : ""), "thuộc " + g.right + "/" + g.den + " từ")),
      h("div.bar" + (g.n < 3 ? "" : ratio < .6 ? ".bad" : ratio < .8 ? "" : ".good"), { style: "margin:8px 0" }, h("i", { style: "width:" + pct(ratio) + "%" })),
      h("div", { style: "font-weight:800" }, "Đã trả " + g.n + (g.den > g.n ? "/" + g.den : "") + " từ: ✓ thuộc " + g.right + " · ✗ chưa thuộc " + g.wrong),
      h("div.small.muted", (g.den > g.n ? "Còn " + (g.den - g.n) + " từ trong nhóm chưa trả tới. " : "") + (g.healed ? g.healed + " từ sai lúc đầu nhưng làm lại đã đúng (đã tính là thuộc)." : "")),
      bad.length ? h("div.scroll-x", h("table.tbl", { style: "margin-top:6px" }, h("thead", h("tr", ["Từ CHƯA THUỘC (" + bad.length + ")", "Đáp án đúng", hasAns ? "Em trả lời" : null, "Số lần sai"].filter(t => t != null).map(t => h("th", t)))),
        h("tbody", bad.slice(0, 60).map(w => { const x = answerParts(w); return h("tr", h("td", { style: "font-weight:800;color:#b43a62" }, "✗ " + x.word), h("td", { style: "font-weight:800" }, x.key || "—"), hasAns ? h("td.small", x.given || "—") : null, h("td", { style: "white-space:nowrap" }, "× " + w.n)); })))) : h("div.small", { style: "margin-top:6px;font-weight:800;color:var(--good,#1f7c60)" }, g.n ? "Không có từ nào chưa thuộc 🎉" : ""),
      bad.length > 60 ? h("div.small.muted", "Chỉ hiện 60 từ đầu; bấm \"Sao chép báo cáo\" để lấy danh sách." ) : null,
      healed.length ? h("div.small.muted", { style: "margin-top:6px" }, "Sai nhưng đã sửa được: " + healed.map(w => answerParts(w).word).join(", ")) : null);
  }
  /* từ + đáp án đúng + em trả lời của một từ sai */
  function answerParts(w) {
    const given = w.ans ? Object.keys(w.ans).map(k => "“" + k + "”" + (w.ans[k] > 1 ? " ×" + w.ans[k] : "")).join(", ") : "";
    return { word: String(w.q || ""), key: w.key || "", given };
  }
  function pct(x) { return Math.round(x * 100); }
  /* ----- chia dữ liệu theo NGÀY / giờ để cô không bị lẫn khi em làm nhiều lượt trong cùng một ngày ----- */
  const p2 = n => String(n).padStart(2, "0");
  const dayKey = t => { const d = new Date(t); return isNaN(d) ? "" : d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); };
  const dayLabel = k => { const q = k.split("-"); return q[2] + "/" + q[1]; };
  const hm = t => { const d = new Date(t); return isNaN(d) ? "" : p2(d.getHours()) + ":" + p2(d.getMinutes()); };
  const hmd = (t, withDay) => withDay ? dayLabel(dayKey(t)) + " " + hm(t) : hm(t);
  function studentCard(s, rep) {
    rep = rep || { plays: [], subs: [] };
    const mySubsAll = rep.subs.filter(x => L.sameName(x.name, s.name)).sort((a, b) => String(b.time).localeCompare(String(a.time)));
    const myPlaysAll = (rep.plays || []).filter(x => L.sameName(x.name, s.name)).sort((a, b) => String(b.updated || b.time).localeCompare(String(a.updated || a.time)));
    const myAns = (rep.answers || []).filter(x => L.sameName(x.name, s.name));
    const myExamAll = splitExamPlays(myPlaysAll.filter(isExamPlay), rep).sort((a, b) => String(b.updated || b.time).localeCompare(String(a.updated || a.time)));
    const examLatest = latestExamSid(myExamAll), examDoing = myExamAll.find(p => p.part && examStatus(p, examLatest) === "doing");
    /* ngày nào em có học (mới nhất lên đầu) + số lượt chơi / bài nộp của ngày đó */
    const days = {}; const bump = (t, f) => { const k = dayKey(t); if (!k) return; (days[k] || (days[k] = { plays: 0, subs: 0 }))[f]++; };
    myPlaysAll.forEach(x => bump(x.time || x.updated, "plays")); mySubsAll.forEach(x => bump(x.time, "subs"));
    const dayList = Object.keys(days).sort().reverse();
    let sel = "";                                   // "" = gộp tất cả các ngày; "2026-11-28" = chỉ ngày đó
    const st = s.stat, tot0 = st.appDen + st.hwN;
    const detail = h("div.hidden");
    const head = h("div.row", { style: "cursor:pointer" }, h("div.grow", h("b", { style: "font-family:var(--hfont);font-size:20px" }, s.name), h("div.small.muted", "Lần cuối: " + fmtDate(s.lastTime) + " · " + s.plays + " lượt chơi app · " + s.subs + " bài nộp" + (st.appDen ? " · app: thuộc " + pct(st.appRight / st.appDen) + "% (" + st.appRight + "/" + st.appDen + " từ)" : "") + (st.hwN ? " · bài tập: đúng " + pct(st.hwRight / st.hwN) + "% (" + st.hwRight + "/" + st.hwN + " ý)" : ""))),
      s.weakAll.length ? h("span.pill.rose", s.weakAll.length + " chủ điểm cần ôn") : (tot0 ? h("span.pill.mint", "Ổn") : myPlaysAll.some(isExamPlay) ? h("span.pill.sky", "📝 Có làm đề thi") : h("span.pill", "Chưa có dữ liệu")),
      examDoing ? h("span.pill.peach", { style: "margin-left:6px", title: baseTitleOf(examDoing) }, "⏳ Đang làm " + examDoing.part) : null);
    const card = h("div.card", head, s.weakAll.length ? h("div.row", { style: "margin-top:8px;gap:6px" }, s.weakAll.slice(0, 5).map(t => h("span.pill.rose", t.topic + (t.den != null ? (t.scope ? " · nhóm " + t.scope.label : "") + " · thuộc " : " · ") + pct(t.acc) + "%"))) : null, detail);
    const draw = () => {
      detail.innerHTML = "";
      const inDay = x => !sel || dayKey(x.time || x.updated) === sel;
      const mySubs = mySubsAll.filter(inDay), myExams = myExamAll.filter(inDay), myPlays = myPlaysAll.filter(x => inDay(x) && !isExamPlay(x));
      /* thống kê chủ điểm: tất cả các ngày, hoặc chỉ ngày đang chọn (tính lại từ đúng các lượt của ngày đó) */
      let sx = s;
      if (sel) {
        const rn = x => Object.assign({}, x, { name: s.name });
        sx = L.api.aggregate({ plays: myPlays.map(rn), subs: mySubs.map(rn), answers: myAns.filter(inDay).map(rn) })[0] || { name: s.name, topicList: [], wrongList: [], weak: [], plays: 0, subs: 0, lastTime: "" };
      }
      if (dayList.length) detail.append(h("div", { style: "margin:12px 0 6px" },
        h("div.small", { style: "font-weight:800;margin-bottom:4px" }, "📅 Xem theo ngày (mọi phần bên dưới đổi theo ngày chọn)"),
        h("div.row", { style: "gap:6px;flex-wrap:wrap" },
          [["", "Tất cả các ngày"]].concat(dayList.slice(0, 14).map(k => [k, dayLabel(k) + " · " + (days[k].plays + days[k].subs) + " lượt"])).map(([k, t]) => h("button.btn.sm" + (sel === k ? ".sky" : ".ghost"), { onclick: e => { e.stopPropagation(); sel = k; draw(); } }, t))),
        dayList.length > 14 ? h("div.small.muted", { style: "margin-top:4px" }, "Chỉ hiện 14 ngày gần nhất. Dùng nút \"7 ngày\"/\"30 ngày\" ở trên để lọc.") : null));
      /* TỪNG BÀI ĐÃ NỘP: mỗi bài một dòng, bấm "Xem chi tiết" để thấy phần nào, câu nào, em chọn gì, đáp án đúng */
      detail.append(h("h4", { style: "margin:14px 0 4px;font-size:18px" }, "📝 Từng bài đã nộp" + (sel ? " · ngày " + dayLabel(sel) : "")),
        mySubs.length ? h("div.scroll-x", h("table.tbl", h("thead", h("tr", ["Bài tập", "Lần", sel ? "Giờ" : "Ngày giờ", "Điểm", "Đúng", ""].map(t => h("th", t)))),
          h("tbody", mySubs.map(p => h("tr", h("td", h("b", p.hwTitle || p.hwId)), h("td", "Lần " + p.attempt), h("td", sel ? hm(p.time) : fmtDate(p.time)), h("td", h("b", String(p.scaled))),
            h("td", p.max ? p.score + "/" + p.max + " (" + pct(p.score / p.max) + "%)" : "—"),
            h("td", h("button.btn.sm.sky", { onclick: () => subDetailModal(p) }, "Xem chi tiết"))))))) : h("div.small.muted", sel ? "Ngày này chưa nộp bài tập nào." : "Chưa nộp bài tập nào."),
        h("div.hint", { style: "margin:8px 0 0" }, "Muốn biết em chọn gì ở từng câu của " + (sel ? "ngày " + dayLabel(sel) : "mỗi bài") + " → bấm \"Xem chi tiết\" ở bảng. Phần bên dưới là báo cáo từ vựng của app: tính theo TỪ (mỗi từ 1 lần, lấy kết quả lần làm cuối)."));
      /* ĐỀ THI ĐÃ LÀM: mỗi lần làm đề một dòng, bấm "Xem bài làm" để thấy từng câu: câu hỏi, em chọn/viết gì, đáp án đúng */
      if (myExams.length) {
        /* tiến độ từng đề (tính trên mọi ngày đang xem): đề nào đã làm, điểm cao nhất, đề nào đang làm dở */
        const apps = [...new Set(myExamAll.map(p => p.appId))].filter(id => myExamAll.some(p => p.appId === id && p.partNo));
        const prog = apps.map(id => { const list = myExamAll.filter(p => p.appId === id), el = examProgress(list, id); return el ? h("div", { style: "margin-top:6px" }, h("div.small", { style: "font-weight:800" }, "🗂 " + baseTitleOf(list[0])), el) : null; }).filter(Boolean);
        const stTxt = p => { const st = examStatus(p, examLatest); return st === "done" ? null : st === "doing" ? h("span.pill.peach", "⏳ Đang làm") : h("span.pill.rose", "Chưa nộp bài"); };
        detail.append(h("h4", { style: "margin:16px 0 4px;font-size:18px" }, "📝 Đề thi đã làm" + (sel ? " · ngày " + dayLabel(sel) : "")),
          ...prog,
          h("div.scroll-x", h("table.tbl", h("thead", h("tr", ["Đề thi", "Đề số", "Lần", sel ? "Giờ" : "Ngày giờ", "Điểm", "Đúng", ""].map(t => h("th", t)))),
            h("tbody", myExams.slice(0, 40).map(p => h("tr", h("td", h("b", baseTitleOf(p)), [p.cur, p.unit].filter(Boolean).length ? h("div.small.muted", [p.cur, p.unit].filter(Boolean).join(" · ")) : null),
              h("td", { style: "white-space:nowrap" }, p.part ? h("span.pill.sky", { style: "font-size:15px" }, p.part) : h("span.muted", "—")),
              h("td", { style: "white-space:nowrap" }, "Lần " + (p.partAttempt || p.attempt)), h("td", sel ? hm(p.updated || p.time) : fmtDate(p.updated || p.time)),
              h("td", +p.max ? h("b", score10(p) + "/10") : stTxt(p)), h("td", +p.max ? p.score + "/" + p.max + " câu (" + pct(p.score / p.max) + "%)" + (p.durationSec ? " · " + Math.round(p.durationSec / 60) + " phút" : "") : (p.durationSec >= 60 ? "đã làm " + Math.round(p.durationSec / 60) + " phút" : "—")),
              h("td", +p.max || examRowsOf(rep, p).length ? h("button.btn.sm.sky", { onclick: () => examDetailModal(p, rep) }, "Xem bài làm") : null)))))),
          h("div.hint", { style: "margin:8px 0 0" }, "Cột \"Đề số\" cho biết em làm đề nào; \"⏳ Đang làm\" = em đang mở đề đó (chưa nộp). Bấm \"Xem bài làm\" để thấy từng câu em sai: câu hỏi, em chọn/viết gì, đáp án đúng; có nút sao chép để gửi phụ huynh. Đề thi không tính vào báo cáo từ vựng bên dưới."));
      }
      /* TỪNG LƯỢT CHƠI APP: mỗi lượt một dòng (giống "Từng bài đã nộp"), bấm "Xem chi tiết" để thấy các câu sai trong lượt đó */
      if (myPlays.length) {
        const PLAY_MAX = 30;
        detail.append(h("h4", { style: "margin:16px 0 4px;font-size:18px" }, "🎮 Từng lượt chơi app" + (sel ? " · ngày " + dayLabel(sel) : "")),
          h("div.scroll-x", h("table.tbl", h("thead", h("tr", ["App", "Lần", sel ? "Giờ" : "Ngày giờ", "Đúng", ""].map(t => h("th", t)))),
            h("tbody", myPlays.slice(0, PLAY_MAX).map(p => h("tr", h("td", h("b", p.appTitle || p.appId), unitsText(playRows(rep, p)) ? h("div.small", { style: "font-weight:800;color:#3b6fb0;margin-top:2px" }, "📚 " + unitsText(playRows(rep, p))) : null, [p.cur, p.unit].filter(Boolean).length ? h("div.small.muted", [p.cur, p.unit].filter(Boolean).join(" · ")) : null), h("td", "Lần " + p.attempt), h("td", sel ? hm(p.time || p.updated) : fmtDate(p.updated || p.time)),
              h("td", +p.max ? p.score + "/" + p.max + " (" + pct(p.score / p.max) + "%)" : "—"),
              h("td", h("button.btn.sm.sky", { onclick: () => playDetailModal(p, rep) }, "Xem chi tiết"))))))),
          myPlays.length > PLAY_MAX ? h("div.small.muted", { style: "margin-top:6px" }, "Đang hiện " + PLAY_MAX + " lượt gần nhất (trong " + myPlays.length + " lượt). Chọn một ngày ở trên hoặc \"7 ngày\"/\"30 ngày\" để lọc.") : null);
      }
      /* BÁO CÁO THEO TỪ: mỗi nhóm một thẻ — đã trả bao nhiêu từ, thuộc/chưa thuộc trên tổng số từ của nhóm, rồi liệt kê từ chưa thuộc */
      detail.append(h("h4", { style: "margin:14px 0 4px;font-size:18px" }, "📚 Từ vựng em đã trả " + (sel ? "(ngày " + dayLabel(sel) + ")" : "(gộp tất cả các ngày)")),
        h("div.small.muted", { style: "margin-bottom:4px" }, "Tính theo TỪ khác nhau, không đếm số lần làm: một từ làm nhiều dạng bài hay làm đi làm lại vẫn chỉ là 1 từ và lấy kết quả của lần làm CUỐI. Đúng ở lần cuối = ĐÃ THUỘC; sai ở lần cuối = CHƯA THUỘC."),
        sx.topicList.length ? sx.topicList.map(g => groupCard(g, sx)) : h("div.small.muted", "Chưa có câu trả lời chi tiết nào" + (sel ? " trong ngày này." : ".")),
        (sx.typeList || []).length ? [h("h4", { style: "margin:16px 0 4px;font-size:18px" }, "🧩 Em làm theo dạng bài nào" + (sel ? " (ngày " + dayLabel(sel) + ")" : "")),
          h("div.small.muted", { style: "margin-bottom:4px" }, "Mỗi từ chỉ tính 1 lần trong mỗi dạng bài (lấy lần làm cuối của từ ở dạng đó). Dạng yếu nhất ở trên cùng."),
          sx.typeList.map(t => h("div.topic-row", h("div", { style: "font-weight:800" }, t.type, h("div.small.muted", t.n + " từ/câu · thuộc " + t.right + " · chưa thuộc " + t.wrong + (t.hw && t.app ? " (bài tập " + t.hw + " · app " + t.app + ")" : t.app ? " · app" : " · bài tập"))), h("div.bar" + (t.n < 3 ? "" : t.acc < .6 ? ".bad" : t.acc < .8 ? "" : ".good"), h("i", { style: "width:" + pct(t.acc) + "%" })), h("b", pct(t.acc) + "%")))] : null);
      detail.append(
        h("div.row", { style: "margin-top:12px" }, h("button.btn.sm.sky", { onclick: () => L.copyText(reportText(sx, mySubs, sel)) }, "📋 Sao chép báo cáo"), h("button.btn.sm.peach", { onclick: () => parentReportModal([s.name]) }, "📨 Báo cáo tuần cho phụ huynh")));
    };
    head.addEventListener("click", () => {
      if (!detail.classList.contains("hidden")) { detail.classList.add("hidden"); return; }
      detail.classList.remove("hidden"); draw();
    });
    return card;
  }
  function reportText(s, subs, day) {
    const lines = ["BÁO CÁO: " + s.name + (day ? " · ngày " + dayLabel(day) : ""), "Lần học gần nhất: " + fmtDate(s.lastTime), ""];
    if (subs && subs.length) { lines.push("Các bài đã nộp (mỗi bài một dòng):"); subs.slice(0, 20).forEach(p => lines.push("- " + (p.hwTitle || p.hwId) + " · lần " + p.attempt + " · " + fmtDate(p.time) + " · điểm " + p.scaled + (p.max ? " (" + p.score + "/" + p.max + " ý)" : ""))); lines.push(""); }
    const hw = s.hw || { topicList: [], weak: [], typeList: [], wrongList: [] };
    if (s.topicList.length || !hw.topicList.length) {
    lines.push("TỪ VỰNG ĐÃ TRẢ (tính theo từ khác nhau, lấy kết quả lần làm cuối; không đếm số lần làm lại):");
    if (!s.topicList.length) lines.push("- Chưa có câu trả lời chi tiết nào.");
    s.topicList.forEach(g => {
      lines.push("", "• " + g.topic + (g.scope ? " · nhóm " + g.scope.label : "") + ": đã trả " + g.n + (g.den > g.n ? "/" + g.den : "") + " từ → thuộc " + g.right + ", chưa thuộc " + g.wrong + (g.den > g.n ? ", chưa trả tới " + (g.den - g.n) : ""));
      const bad = s.wrongList.filter(w => sameGroup(w, g) && !w.fixed), healed = s.wrongList.filter(w => sameGroup(w, g) && w.fixed);
      if (bad.length) { lines.push("   Từ chưa thuộc:"); bad.slice(0, 40).forEach(w => { const x = answerParts(w); lines.push("   ✗ " + x.word + (x.key ? " → " + x.key : "") + " (sai " + w.n + " lần)" + (x.given ? " · em trả lời: " + x.given : "")); }); }
      if (healed.length) lines.push("   Sai nhưng đã sửa được: " + healed.map(w => answerParts(w).word).join(", "));
    });
    if ((s.typeList || []).length) { lines.push("", "Theo dạng bài (yếu nhất ở trên; mỗi từ tính 1 lần):"); s.typeList.forEach(t => lines.push("- " + t.type + ": thuộc " + t.right + "/" + t.n + " từ (" + pct(t.acc) + "%)")); }
    }
    /* BÀI TẬP giao qua link: giữ NGUYÊN báo cáo cũ (theo câu/ý của từng bài) */
    if (hw.topicList.length) {
      lines.push("", "BÀI TẬP (đếm theo câu/ý của từng bài):", hw.weak.length ? "Cần ôn lại:" : "Chưa có chủ điểm nào dưới 70%.");
      hw.weak.forEach(t => lines.push("- " + t.topic + ": đúng " + pct(t.acc) + "% (" + t.right + "/" + t.n + " ý)"));
      lines.push("", "Chủ điểm khác:");
      hw.topicList.filter(t => !hw.weak.includes(t)).forEach(t => lines.push("- " + t.topic + ": " + pct(t.acc) + "% (" + t.n + " ý)"));
      if ((hw.typeList || []).length) { lines.push("", "Theo dạng bài (yếu nhất ở trên):"); hw.typeList.forEach(t => lines.push("- " + t.type + ": " + pct(t.acc) + "% (" + t.right + "/" + t.n + " ý)")); }
      if (hw.wrongList.length) {
        lines.push("", "Các câu/ý hay sai, theo chủ điểm (✓ = sau đó em đã làm đúng, ✗ = vẫn chưa sửa được):");
        wrongByTopic(hw).slice(0, 8).forEach(g => { lines.push("• " + g.t.topic + " (đúng " + pct(g.t.acc) + "%):"); g.items.slice(0, 4).forEach(w => { lines.push("   - " + (w.fixed ? "✓ " : "✗ ") + w.q + " (sai " + w.n + " lần: " + wrongTimesText(w, !day) + ")"); const gt = givenText(w); if (gt) lines.push("       " + gt); }); });
      }
    }
    return lines.join("\n");
  }

  /* ---------- Cài đặt ---------- */
  async function tSettings(body) {
    const c = gh.cfg();
    const f = { owner: c.owner, repo: c.repo, branch: c.branch, token: c.token };
    const out = h("div");
    const row = (label, key, type, ph) => h("label.field", h("span", label), h("input", { type, value: f[key], placeholder: ph || "", autocomplete: "off", oninput: e => f[key] = e.target.value.trim() }));
    body.append(
      h("div.card", h("h3", { style: "margin-bottom:6px" }, "Kết nối GitHub (để đăng app lên web)"),
        h("p.small.muted", { style: "margin-top:0" }, "Token chỉ lưu trong trình duyệt của cô trên máy này, không gửi đi đâu ngoài GitHub. Nên tạo token riêng (fine-grained) chỉ cho đúng kho website này, quyền Contents: Read and write. Xem HUONG-DAN.md bước 5."),
        h("div.two", row("Tài khoản GitHub (owner)", "owner", "text", "ten-github-cua-co"), row("Tên kho (repository)", "repo", "text", "little-sprout-english")),
        h("div.two", { style: "margin-top:8px" }, row("Nhánh", "branch", "text", "main"), row("Token", "token", "password", "github_pat_…")),
        h("div.row", { style: "margin-top:12px" }, h("button.btn", { onclick: async () => {
          gh.save(f); out.innerHTML = "";
          try { const r = await gh.test(); out.append(h("div.ok-box", "Kết nối được kho " + r.full_name + " ✓")); L.state.manifest = null; await L.loadManifest(true); } catch (e) { out.append(h("div.err", e.message)); }
        } }, "Lưu & kiểm tra"), h("button.btn.ghost", { onclick: () => { localStorage.removeItem(GK); toast("Đã xoá token khỏi trình duyệt này"); L.route(); } }, "Xoá token")), out),
      h("div.card", h("h3", { style: "margin-bottom:6px" }, "Kết nối Google Sheets (lịch sử & bài tập)"),
        L.api.isDemo() ? h("div.hint", "Đang ở chế độ DEMO. Dán địa chỉ Web App của Apps Script vào file js/config.js (dòng apiUrl) rồi đưa file lên GitHub. Xem HUONG-DAN.md bước 3 và 4.") : h("div.ok-box", "Đã cấu hình: " + CFG.apiUrl.slice(0, 60) + "…"),
        L.api.isDemo() ? h("div.row", { style: "margin-top:10px" }, h("button.btn.sm.rose", { onclick: async () => { if (await L.confirmBox("Xoá toàn bộ dữ liệu DEMO (bài tập, lịch sử) trong trình duyệt này?", "Xoá")) { localStorage.removeItem("lse_demo_v1"); localStorage.removeItem(MK); L.state.hwList = L.state.manifest = null; toast("Đã xoá"); L.route(); } } }, "Xoá dữ liệu demo")) : null),
      h("div.card", h("h3", { style: "margin-bottom:6px" }, "Sao lưu"), h("p.small.muted", { style: "margin-top:0" }, "Tải bản sao danh mục (giáo trình, unit, app) về máy."),
        h("button.btn.sm.ghost", { onclick: () => { const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(L.state.manifest, null, 2)], { type: "application/json" })), download: "manifest-" + new Date().toISOString().slice(0, 10) + ".json" }); document.body.appendChild(a); a.click(); a.remove(); } }, "⬇️ Tải manifest.json")));
  }
})(window.LSE);
