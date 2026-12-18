/* Khu giáo viên › 🀄 Tự học tiếng Trung: sửa bài, thẻ từ, luyện phát âm, ôn nhanh, bài tập, lý thuyết, hỏi gia sư.
   Phần dùng chung (lưu trữ, âm thanh, pinyin, ghi âm) ở js/zh.js. */
(function (L) {
  "use strict";
  const { h, toast, modal, confirmBox, uid, shuffle, fmtDate } = L;
  const Z = L.zh;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const r1 = x => Math.round(x * 10) / 10;
  const plainPy = s => Z.sylls(s).map(x => Z.parseSyl(x).base).join("");
  let cur = null;   // bài đang mở (giữ trong bộ nhớ khi chuyển qua lại các tab con)

  function newLesson() { return { id: uid("zh"), title: "", created: new Date().toISOString(), files: [], words: [], sentences: [], theory: "", sets: [], prog: {}, meta: { emoji: "🐼" } }; }
  function fixLesson(l) {
    l.files = l.files || []; l.words = l.words || []; l.sentences = l.sentences || []; l.sets = l.sets || []; l.prog = l.prog || {}; l.meta = l.meta || {}; l.theory = l.theory || "";
    l.words.forEach(w => { if (!w.id) w.id = uid("w"); });
    l.sentences.forEach(s => { if (!s.id) s.id = uid("s"); });
    return l;
  }
  async function loadLesson(id) {
    if (cur && cur.id === id) return cur;
    await Z.flush();
    cur = fixLesson(await Z.store.get(id));
    return cur;
  }
  const audioFiles = l => l.files.filter(f => f.kind === "audio");
  const docFiles = l => l.files.filter(f => f.kind === "doc");

  /** tên file có chữ Hán hoặc pinyin của từ -> nối luôn cả file (khớp "key" trước: "B,P,M, F.aac" -> bpmf) */
  function autoByNameL(l) {
    audioFiles(l).forEach(f => {
      const nm = String(f.name).replace(/\.\w+$/, ""), np = nm.toLowerCase().replace(/[^a-zü]/g, "");
      const byKey = l.words.find(w => w.key && w.key === np);
      if (byKey) { if (!byKey.clip || byKey.clip.f !== f.id) byKey.clip = { f: f.id, s: 0, e: null }; return; }
      const w = l.words.find(w => !w.key && !w.clip && ((w.hz && nm.includes(w.hz)) || (np.length > 1 && plainPy(w.py) === np)));
      if (w) w.clip = { f: f.id, s: 0, e: null };
    });
  }
  /** Gemini đọc sẵn một từ/câu -> gắn w.ai (file WAV trong Drive) */
  async function makeAiVoice(w) {
    if (Z.waitOn) Z.waitOn();
    let r, err;
    for (let k = 0; k < 3 && !r; k++) {   // Gemini đọc từ ngắn đôi khi trả về chữ thay vì tiếng: thử lại
      try { r = await L.api.call("zhSpeak", { hz: w.hz, py: w.py }); } catch (e) { err = e; if (/hết lượt|429|quota/i.test(e.message)) break; await wait(800); }
    }
    if (!r) throw err || new Error("Chưa tạo được giọng đọc");
    const bin = atob(r.data), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    try { const d = await new Promise((res, rej) => { const q = indexedDB.open("lse_zh", 1); q.onsuccess = () => res(q.result); q.onerror = rej; }); d.transaction("files", "readwrite").objectStore("files").put(new Blob([u], { type: r.mimeType || "audio/wav" }), r.fileId); } catch (e) { }
    w.ai = r.fileId;
  }

  /* Bài 1 dựng sẵn (từ slide và tin nhắn của thầy). Giọng thầy gắn sau bằng thư mục Drive: tên file khớp "key". */
  const G = (key, hz, py, vi, note) => ({ key, hz, py, vi, pos: "thanh mẫu", note });
  Z.STARTER = {
    title: "Bài 1 · Ngữ âm", meta: { emoji: "🐼", starter: "bai1-phien-am", drive: "1Op3r7qJIyyJhX4ee--_ki3MXnH-3G5xB" },
    words: [
      G("bpmf", "玻坡摸佛", "bō pō mō fó", "Nhóm âm môi b, p, m, f (đọc kèm o)", "p bật hơi, b không bật hơi"),
      G("dtnl", "得特讷勒", "dé tè nè lè", "Nhóm đầu lưỡi d, t, n, l (đọc kèm e)", "e đọc như “ưa” trượt sang “ơ”. t bật hơi"),
      G("gkh", "哥科喝", "gē kē hē", "Nhóm cuống lưỡi g, k, h (đọc kèm e)", "k bật hơi; h là luồng hơi nhẹ từ cổ"),
      G("jqx", "鸡欺西", "jī qī xī", "Nhóm mặt lưỡi j, q, x (đọc kèm i)", "q bật hơi"),
      G("zhchsh", "知吃诗", "zhī chī shī", "Nhóm cong lưỡi zh, ch, sh", "Lưỡi cuốn lên chạm hàm trên. ch bật hơi, sh luồng hơi nhẹ"),
      G("r", "日", "rì", "Âm r (cong lưỡi)", "Lưỡi cuốn như zh, ch, sh"),
      G("zcs", "资刺思", "zī cì sī", "Nhóm thẳng lưỡi z, c, s", "Đầu lưỡi chạm chân răng hàm dưới. c bật hơi, s luồng hơi nhẹ"),
      G("yw", "衣乌", "yī wū", "Hai âm y, w", ""),
      { hz: "哥", py: "gē", vi: "anh", note: "" },
      { hz: "哥哥", py: "gēge", vi: "anh trai; anh (gọi người thân thiết)", note: "Chữ sau đọc thanh nhẹ" },
      { hz: "你好", py: "nǐ hǎo", vi: "xin chào", note: "Hai thanh 3 liền nhau: đọc ní hǎo" },
      { hz: "喜欢", py: "xǐhuan", vi: "thích", note: "h: luồng hơi nhẹ" },
      { hz: "知道", py: "zhīdào", vi: "biết", note: "zh: cong lưỡi, không bật hơi" },
      { hz: "吃饭", py: "chīfàn", vi: "ăn cơm", note: "ch: cong lưỡi, bật hơi" },
      { hz: "老师", py: "lǎoshī", vi: "thầy, cô giáo", note: "sh: cong lưỡi, luồng hơi nhẹ" }
    ],
    sentences: [
      { hz: "你好！", py: "nǐ hǎo!", vi: "Xin chào!" },
      { hz: "我喜欢你。", py: "wǒ xǐhuan nǐ.", vi: "Tôi thích bạn." },
      { hz: "我知道了！", py: "wǒ zhīdào le!", vi: "Tôi biết rồi!" },
      { hz: "我吃饭了！", py: "wǒ chīfàn le!", vi: "Tôi ăn cơm rồi!" }
    ],
    theory: [
      "## Thanh mẫu là gì?",
      "- Thanh mẫu là phụ âm đứng đầu một âm tiết, ví dụ b trong bō, zh trong zhī.",
      "- Khi tập riêng thanh mẫu, ta đọc kèm một nguyên âm cho dễ nghe: b p m f đọc kèm o; d t n l và g k h đọc kèm e; j q x đọc kèm i.",
      "## Bật hơi và không bật hơi",
      "- Sáu cặp b/p, d/t, g/k, j/q, zh/ch, z/c: chữ thứ hai bật hơi mạnh ra ngoài.",
      "- Mẹo: để tờ giấy trước miệng. Đọc p, t, k, q, ch, c thì giấy rung; đọc b, d, g, j, zh, z thì giấy gần như đứng yên.",
      "- b, d, g không bật hơi nghe gần giống p, t, c của tiếng Việt, không phải b, đ, g tiếng Việt.",
      "## Âm h",
      "- h là luồng hơi nhẹ đi ra từ cổ họng, hơi giống kh tiếng Việt nhưng nhẹ hơn: 好 hǎo, 喜欢 xǐhuan.",
      "## Cong lưỡi: zh, ch, sh, r",
      "- Đầu lưỡi cuốn lên, đặt vào phần cứng của hàm trên.",
      "- zh không bật hơi: 知道 zhīdào (biết).",
      "- ch bật hơi: 吃饭 chīfàn (ăn cơm).",
      "- sh là luồng hơi nhẹ: 老师 lǎoshī (thầy, cô giáo).",
      "- r giữ lưỡi như sh nhưng có rung: 日 rì.",
      "- Đi với zh ch sh r, chữ i đọc gần như “ư”: zhī nghe như “trư”.",
      "## Thẳng lưỡi: z, c, s",
      "- Lưỡi để thẳng, đầu lưỡi chạm vào chân răng hàm dưới.",
      "- z không bật hơi, c bật hơi, s là luồng hơi nhẹ.",
      "- Đi với z c s, chữ i cũng đọc gần như “ư”: zī, cì, sī.",
      "## Bốn thanh điệu và thanh nhẹ",
      "- Thanh 1 (ā): cao và ngang.",
      "- Thanh 2 (á): đi lên, giống dấu sắc.",
      "- Thanh 3 (ǎ): xuống thấp rồi hơi lên, giống dấu hỏi kéo dài.",
      "- Thanh 4 (à): rơi mạnh từ cao xuống, giống đang ra lệnh.",
      "- Thanh nhẹ (a): ngắn và nhẹ, như chữ ge thứ hai trong 哥哥 gēge.",
      "## Biến điệu thanh 3",
      "- Hai thanh 3 đứng liền nhau thì chữ đầu đọc thành thanh 2.",
      "- 你好 viết nǐ hǎo nhưng đọc ní hǎo.",
      "## Mẫu câu “… 了”",
      "- Thêm 了 le cuối câu để nói việc đã xảy ra: 我知道了 (Tôi biết rồi), 我吃饭了 (Tôi ăn cơm rồi)."
    ].join("\n")
  };
  Z.makeStarter = async function () {
    const S = Z.STARTER, l = newLesson();
    l.title = S.title; l.meta = Object.assign({}, S.meta); l.theory = S.theory;
    l.words = S.words.map(w => Object.assign({ id: uid("w"), pos: "", note: "", clip: null }, w));
    l.sentences = S.sentences.map(s => Object.assign({ id: uid("s") }, s));
    await Z.store.save(l); cur = null; return l;
  };

  /* ============================================================
     A. SỬA / THÊM BÀI
     ============================================================ */
  Z.editView = async function (body, id) {
    let l;
    if (id === "new") l = newLesson();
    else { body.append(h("div.empty", h("span.spinner"), " Đang mở bài…")); try { l = JSON.parse(JSON.stringify(await loadLesson(id))); } catch (e) { body.innerHTML = ""; body.append(h("div.err", e.message)); return; } body.innerHTML = ""; }
    fixLesson(l);
    body.append(Z.banner(id === "new" ? "Thêm bài mới" : "Sửa bài"));
    const hintBox = h("div"); body.append(hintBox); Z.noKeyHint(hintBox);

    /* --- tên bài --- */
    const title = h("input.zh-title-in", { value: l.title, placeholder: "Ví dụ: Bài 2 · Chào hỏi", oninput: e => { l.title = e.target.value; } });
    const emo = h("div.zh-emojis", Z.EMOJI.map(e => h("button" + ((l.meta.emoji || "🐼") === e ? ".on" : ""), { onclick: ev => { l.meta.emoji = e; emo.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === ev.currentTarget)); } }, e)));
    body.append(h("div.card.zh-sec", h("label.field", h("span", "Tên bài"), title), h("div.small.muted", { style: "margin:10px 0 4px" }, "Biểu tượng của bài"), emo));

    /* --- lấy cả thư mục Google Drive --- */
    const drvIn = h("input.zh-title-in", { placeholder: "https://drive.google.com/drive/folders/…", style: "font-size:15px" }), drvMsg = h("div");
    const drvBtn = h("button.btn.sky", { onclick: importDrive }, "📁 Lấy file");
    async function importDrive() {
      if (L.api.isDemo()) { toast("Chế độ DEMO không đọc được Google Drive"); return; }
      if (!drvIn.value.trim()) { toast("Cô dán link thư mục Drive vào ô trước nhé"); return; }
      drvBtn.disabled = true; drvMsg.innerHTML = ""; const b = Z.busy("Đang chép file từ thư mục Drive…"); drvMsg.append(b);
      try {
        const r = await L.api.call("zhImportDrive", { folder: drvIn.value.trim() });
        const have = new Set(l.files.map(f => f.name + "|" + f.size)); let na = 0, nd = 0;
        for (const f of r.files || []) {
          if (have.has(f.name + "|" + f.size)) continue;
          const kind = /^(audio|video)\//.test(f.mime) || /\.(m4a|mp3|aac|wav|ogg|amr|opus)$/i.test(f.name) ? "audio" : "doc";
          const x = { id: f.id, name: f.name, mime: f.mime, size: f.size, kind };
          if (kind === "audio") { b.querySelector("b").textContent = "Đang mở “" + f.name + "”…"; try { const buf = await Z.fileBuf(f.id); x.dur = r1(buf.duration); } catch (e) { } na++; } else nd++;
          l.files.push(x);
        }
        b.remove(); autoByName(); drawDocs(); drawAud(); drawWords();
        const matched = l.words.filter(w => w.clip).length;
        drvMsg.append(h("div.hint", "📁 Lấy được " + nd + " tài liệu và " + na + " file giọng thầy từ “" + (r.folderName || "thư mục") + "”." + (na ? " Đã nối " + matched + "/" + l.words.length + " từ với giọng thầy." : "") + ((r.skipped || []).length ? " Bỏ qua: " + r.skipped.join(", ") + "." : "") + " Nhớ bấm Lưu bài."));
      } catch (e) { b.remove(); drvMsg.append(h("div.err", e.message + (/Hành động không hợp lệ/.test(e.message) ? " (cần dán Code.gs mới và triển khai phiên bản mới)" : ""))); }
      drvBtn.disabled = false;
    }
    body.append(h("div.card.zh-sec", h("h3", "📁 Lấy file từ thư mục Google Drive"),
      h("p.small.muted", "Dán link thư mục có PDF, ảnh và file giọng thầy. Web chép file vào thư mục LittleSprout_TiengTrung, bản gốc giữ nguyên. Tên file giống tên từ (ví dụ “B,P,M, F.aac”) thì tự nối giọng."),
      h("div.zh-askrow", drvIn, drvBtn), drvMsg));

    /* --- 1. tài liệu --- */
    const docList = h("div.zh-files"), docMsg = h("div");
    const text = h("textarea.zh-ta", { rows: 5, placeholder: "Hoặc dán chữ trong tin nhắn của thầy vào đây (có thể dán cùng lúc với ảnh)…", oninput: e => { l.srcText = e.target.value; } }); text.value = l.srcText || "";
    const docIn = h("input", { type: "file", multiple: true, accept: "application/pdf,.pdf,image/*", style: "display:none", onchange: e => addFiles(e.target.files, "doc") });
    function drawDocs() {
      docList.innerHTML = "";
      docFiles(l).forEach(f => docList.append(h("span.zh-file", /pdf/.test(f.mime) ? "📄 " : "🖼️ ", f.name, h("button", { title: "Bỏ file này khỏi bài", onclick: () => { l.files = l.files.filter(x => x !== f); drawDocs(); } }, "✕"))));
    }
    const readBtn = h("button.btn.rose", { onclick: readLesson }, "✨ Gemini đọc bài, lấy từ vựng và lý thuyết");
    body.append(h("div.card.zh-sec",
      h("h3", "1️⃣ Tài liệu của thầy"),
      h("p.small.muted", "Chọn file PDF hoặc ảnh chụp slide, ảnh chụp tin nhắn của thầy (chọn nhiều ảnh cùng lúc được). Gemini sẽ đọc và lấy ra từ vựng, câu mẫu, lý thuyết."),
      h("label.zh-drop", h("span.zh-dropico", "📚"), h("span", h("b", "Bấm để chọn PDF hoặc ảnh"), h("br"), h("span.small.muted", "Ảnh được tự thu nhỏ cho nhẹ")), docIn),
      docList, text, h("div.row", { style: "margin-top:10px" }, readBtn), docMsg));
    drawDocs();

    async function addFiles(list, kind) {
      const files = Array.from(list || []); if (!files.length) return;
      const box = kind === "doc" ? docMsg : audMsg;
      for (const f of files) {
        const line = h("div.small.muted", "⏳ Đang gửi “" + f.name + "”…"); box.append(line);
        try {
          const r = await Z.store.putFile(f); r.kind = kind;
          if (kind === "audio") { try { const b = await Z.fileBuf(r.id); r.dur = r1(b.duration); } catch (e) { line.className = "err"; line.textContent = "“" + f.name + "”: " + e.message; continue; } }
          l.files.push(r); line.remove();
        } catch (e) { line.className = "err"; line.textContent = "“" + f.name + "”: " + e.message; }
      }
      if (kind === "doc") drawDocs(); else { autoByName(); drawAud(); drawWords(); }
    }
    async function readLesson() {
      if (!docFiles(l).length && !(l.srcText || "").trim()) { toast("Cô chọn file hoặc dán chữ trước nhé"); return; }
      readBtn.disabled = true; docMsg.innerHTML = ""; const b = Z.busy("Gấu Trúc đang đọc bài của thầy…"); docMsg.append(b);
      try {
        const r = await Z.ai("extract", { fileIds: docFiles(l).map(f => f.id), text: l.srcText || "" });
        b.remove();
        const words = (r.words || []).filter(w => w && (w.hz || w.py)).map(w => ({ id: uid("w"), hz: String(w.hz || "").trim(), py: String(w.py || "").trim(), vi: String(w.vi || "").trim(), pos: w.pos || "", note: w.note || "", clip: null }));
        const sents = (r.sentences || []).filter(s => s && s.hz).map(s => ({ id: uid("s"), hz: s.hz, py: s.py || "", vi: s.vi || "" }));
        if (l.words.length && words.length) {
          if (await confirmBox("Bài đã có " + l.words.length + " từ. Thay bằng " + words.length + " từ Gemini vừa đọc? (Bấm Huỷ để chỉ thêm các từ mới vào cuối)", "Thay hết")) l.words = words;
          else { const have = new Set(l.words.map(w => w.hz)); l.words.push(...words.filter(w => !have.has(w.hz))); }
        } else if (words.length) l.words = words;
        if (sents.length) { if (!l.sentences.length || await confirmBox("Thay " + l.sentences.length + " câu mẫu cũ bằng " + sents.length + " câu mới?", "Thay")) l.sentences = sents; }
        if (r.theory) { if (!l.theory.trim() || await confirmBox("Thay phần lý thuyết cũ bằng bản Gemini vừa viết?", "Thay")) l.theory = r.theory; }
        if (!l.title.trim() && r.title) { l.title = r.title; title.value = r.title; }
        autoByName(); drawWords(); sentTa.value = sentText(); theoryTa.value = l.theory;
        docMsg.append(h("div.hint", "🐼 Xong! Gemini lấy được " + words.length + " từ, " + sents.length + " câu mẫu" + (r.theory ? " và phần lý thuyết" : "") + ". Cô xem lại bên dưới (AI có thể sai), rồi bấm Lưu bài."));
      } catch (e) { b.remove(); docMsg.append(h("div.err", e.message)); }
      readBtn.disabled = false;
    }

    /* --- 2. giọng thầy --- */
    const audList = h("div.zh-files"), audMsg = h("div");
    const audIn = h("input", { type: "file", multiple: true, accept: "audio/*,video/*,.m4a,.mp3,.aac,.wav,.ogg,.amr,.opus,.webm", style: "display:none", onchange: e => addFiles(e.target.files, "audio") });
    const alignBtn = h("button.btn.mint", { onclick: () => align(false) }, "🔗 Gemini tự nối giọng thầy với từng từ");
    const orderBtn = h("button.btn.ghost", { onclick: byOrder }, "Nối theo thứ tự file");
    const aiBtn = h("button.btn.ghost", { onclick: aiVoices }, "🔈 Tạo giọng đọc chuẩn cho từ chưa có giọng thầy");
    function drawAud() {
      audList.innerHTML = "";
      audioFiles(l).forEach(f => audList.append(h("span.zh-file", h("button", { title: "Nghe cả file", onclick: async () => { try { const b = await Z.fileBuf(f.id); Z.playBuf(b, 0, b.duration); } catch (e) { toast(e.message, 3500); } } }, "▶"), " 🎵 ", f.name, f.dur ? h("span.muted", " · " + f.dur + "s") : null, h("button", { title: "Bỏ file này khỏi bài", onclick: () => { l.files = l.files.filter(x => x !== f); l.words.forEach(w => { if (w.clip && w.clip.f === f.id) w.clip = null; }); drawAud(); drawWords(); } }, "✕"))));
      orderBtn.style.display = audioFiles(l).length >= 2 ? "" : "none";
    }
    /** tên file có chữ Hán hoặc pinyin của từ -> nối luôn cả file */
    function autoByName() { autoByNameL(l); }
    function byOrder() {
      const fs = audioFiles(l).slice().sort((a, b) => String(a.name).localeCompare(String(b.name), undefined, { numeric: true }));
      fs.forEach((f, i) => { if (l.words[i]) l.words[i].clip = { f: f.id, s: 0, e: null }; });
      drawWords(); toast("Đã nối " + Math.min(fs.length, l.words.length) + " file theo thứ tự tên file. Cô bấm 🔊 nghe thử từng từ nhé.", 4000);
    }
    async function align(all) {
      if (!l.words.length) { toast("Chưa có từ vựng. Cô cho Gemini đọc bài trước nhé"); return; }
      const fs = audioFiles(l); if (!fs.length) { toast("Cô chọn file giọng thầy trước nhé"); return; }
      alignBtn.disabled = true; audMsg.innerHTML = ""; const b = Z.busy("Gấu Trúc đang nghe giọng thầy…"); audMsg.append(b);
      let got = 0;
      try {
        for (const f of fs) {
          const buf = await Z.fileBuf(f.id), dur = buf.duration, wins = [];
          if (dur <= 240) wins.push([0, dur]); else for (let a = 0; a < dur; a += 170) wins.push([a, Math.min(dur, a + 180)]);
          for (const [a, e] of wins) {
            const need = l.words.map((w, i) => ({ i, hz: w.hz, py: w.py, w })).filter(x => all || !x.w.clip);
            if (!need.length) break;
            b.querySelector("b").textContent = "Gấu Trúc đang nghe “" + f.name + "”" + (wins.length > 1 ? " (đoạn " + Math.round(a) + "s)" : "") + "…";
            const x = await Z.toMono16k(buf, a, e);
            const r = await Z.ai("align", { audio: { mimeType: "audio/wav", data: Z.wavB64(x, 16000) }, words: need.map(({ i, hz, py }) => ({ i, hz, py })), duration: e - a });
            (r.items || []).forEach(it => {
              const w = l.words[+it.i]; if (!w || (!all && w.clip && w.clip.f !== f.id && w.clip._new !== true && w.clip)) return;
              let s = +it.s + a, en = +it.e + a; if (!(en > s) || en - s > 10 || s < 0 || en > dur + 0.5) return;
              if (w.clip && w.clip._run) return;   // đã nối trong lượt này
              w.clip = { f: f.id, s: r1(s), e: r1(Math.min(dur, en)), _run: true }; got++;
            });
          }
        }
        l.words.forEach(w => { if (w.clip) delete w.clip._run; });
        b.remove(); audMsg.append(h("div.hint", "🐼 Gemini nối được " + got + " từ với giọng thầy. Cô bấm 🔊 ở từng từ để nghe thử; chỗ nào lệch thì sửa số giây (bắt đầu, kết thúc) rồi Lưu bài."));
      } catch (e) { b.remove(); audMsg.append(h("div.err", e.message)); l.words.forEach(w => { if (w.clip) delete w.clip._run; }); }
      alignBtn.disabled = false; drawWords();
    }
    async function aiVoices() {
      if (L.api.isDemo()) { toast("Chế độ DEMO chưa nối Gemini"); return; }
      const todo = l.words.filter(w => !w.clip && !w.ai && (w.hz || w.py)).concat(l.sentences.filter(s => !s.ai && s.hz));
      if (!todo.length) { toast("Từ và câu nào cũng đã có giọng đọc rồi 🐼"); return; }
      aiBtn.disabled = true; audMsg.innerHTML = ""; const b = Z.busy("Đang tạo giọng đọc chuẩn…"); audMsg.append(b);
      let ok = 0, err = "";
      for (let i = 0; i < todo.length; i++) {
        b.querySelector("b").textContent = "Đang tạo giọng đọc " + (i + 1) + "/" + todo.length + ": " + (todo[i].hz || todo[i].py);
        try { await makeAiVoice(todo[i]); ok++; } catch (e) { err = e.message; if (/hết lượt|429/.test(err)) break; }
      }
      b.remove(); audMsg.append(h(err ? "div.err" : "div.hint", "🔈 Đã tạo " + ok + "/" + todo.length + " giọng đọc." + (err ? " Lỗi: " + err : " Khi có giọng thầy, web sẽ ưu tiên giọng thầy.") + " Nhớ bấm Lưu bài."));
      aiBtn.disabled = false; drawWords();
    }
    body.append(h("div.card.zh-sec",
      h("h3", "2️⃣ Giọng thầy đọc"),
      h("p.small.muted", "Chọn các file ghi âm thầy đọc từ vựng (một file dài hoặc nhiều file nhỏ đều được). Tên file có chữ Hán hoặc pinyin của từ thì web tự nối; còn lại bấm nút Gemini để nối."),
      h("label.zh-drop.mint", h("span.zh-dropico", "🎧"), h("span", h("b", "Bấm để chọn file giọng thầy"), h("br"), h("span.small.muted", "m4a, mp3, aac, wav… mỗi file tối đa 19 MB")), audIn),
      audList, h("div.row", { style: "margin-top:10px" }, alignBtn, orderBtn, aiBtn),
      h("div.zh-tip", "💡 Không lưu được tin nhắn thoại từ Zalo? Mở tin nhắn thoại của thầy trên điện thoại, để gần máy tính, rồi bấm 🎙 ở dòng từ đó bên dưới để thu lại. Chưa có giọng thầy thì web dùng giọng đọc chuẩn (🔈) hoặc máy đọc (🤖)."),
      audMsg));
    drawAud();

    /* --- 3. từ vựng --- */
    const wordBox = h("div.zh-wtable");
    const fileSel = (w, onch) => h("select.zh-fsel", { onchange: e => onch(e.target.value) }, h("option", { value: "" }, "— chưa có —"), audioFiles(l).map(f => h("option", { value: f.id, selected: w.clip && w.clip.f === f.id }, f.name)));
    async function recTeacher(w, btn) {
      if (Z.recording()) { const blob = await Z.recStop(); btn.classList.remove("rec"); btn.textContent = "🎙"; if (!blob) return; try {
        const file = new File([blob], "thay_" + (w.hz || "tu") + ".webm", { type: blob.type || "audio/webm" });
        const r = await Z.store.putFile(file); r.kind = "audio"; const buf = await Z.fileBuf(r.id); r.dur = r1(buf.duration); l.files.push(r);
        const x = await Z.toMono16k(buf), t = Z.trimSilence(x), off = x.indexOf(t[0]);
        const s = Math.max(0, off / 16000), e = Math.min(buf.duration, s + t.length / 16000);
        w.clip = { f: r.id, s: r1(s), e: r1(e) }; drawAud(); drawWords(); toast("Đã lưu giọng thầy cho " + (w.hz || w.py) + " 🎉");
      } catch (e) { toast(e.message, 4000); } return; }
      try { await Z.recStart(15, () => recTeacher(w, btn)); btn.classList.add("rec"); btn.textContent = "■"; toast("Đang thu… bật tin nhắn thoại của thầy gần micro, xong bấm ■", 4000); } catch (e) { toast(e.message, 4000); }
    }
    function drawWords() {
      wordBox.innerHTML = "";
      if (!l.words.length) wordBox.append(h("div.muted.small", "Chưa có từ nào. Cho Gemini đọc bài ở bước 1, hoặc bấm “Thêm từ”."));
      l.words.forEach((w, i) => {
        const inp = (k, ph, cls) => h("input." + cls, { value: w[k] || "", placeholder: ph, oninput: e => { w[k] = e.target.value; } });
        const sIn = h("input.zh-sec-in", { type: "number", step: "0.1", min: "0", value: w.clip ? w.clip.s : "", title: "Bắt đầu (giây)", oninput: e => { if (w.clip) w.clip.s = +e.target.value || 0; } });
        const eIn = h("input.zh-sec-in", { type: "number", step: "0.1", min: "0", value: w.clip && w.clip.e != null ? w.clip.e : "", placeholder: "hết", title: "Kết thúc (giây), để trống = hết file", oninput: e => { if (w.clip) w.clip.e = e.target.value === "" ? null : +e.target.value; } });
        const nud = (inpEl, key, d) => h("button.zh-nud", { title: (d > 0 ? "+" : "") + d + " giây", onclick: () => { if (!w.clip) return; const v = r1(Math.max(0, (w.clip[key] == null ? 0 : +w.clip[key]) + d)); w.clip[key] = v; inpEl.value = v; Z.playClip(w.clip).catch(() => { }); } }, d > 0 ? "›" : "‹");
        const recB = h("button.zh-play", { title: "Thu giọng thầy từ loa điện thoại", onclick: () => recTeacher(w, recB) }, "🎙");
        wordBox.append(h("div.zh-wrow",
          h("span.zh-wno", i + 1),
          h("div.zh-wmain", h("div.zh-wline", inp("hz", "汉字", "zh-in-hz"), inp("py", "pinyin (nǐ hǎo)", "zh-in-py"), inp("vi", "Nghĩa tiếng Việt", "zh-in-vi")), h("div.zh-wline", inp("note", "Ghi chú (không bắt buộc)", "zh-in-note"))),
          h("div.zh-wclip", Z.btnPlay(w), fileSel(w, v => { w.clip = v ? { f: v, s: 0, e: null } : null; drawWords(); }), w.clip ? h("span.zh-secs", nud(sIn, "s", -0.1), sIn, nud(sIn, "s", 0.1), "→", nud(eIn, "e", -0.1), eIn, nud(eIn, "e", 0.1)) : null, recB, w.ai ? h("span.pill.sky", { title: "Đã có giọng đọc chuẩn" }, "🔈") : null),
          h("button.zh-del", { title: "Xoá từ này", onclick: () => { l.words.splice(i, 1); drawWords(); } }, "✕")));
      });
    }
    body.append(h("div.card.zh-sec", h("div.row.space", h("h3", "3️⃣ Từ vựng (" + "" + ")"), h("button.btn.sm.ghost", { onclick: () => { l.words.push({ id: uid("w"), hz: "", py: "", vi: "", clip: null }); drawWords(); } }, "➕ Thêm từ")),
      h("p.small.muted", "🔊 giọng thầy · 🔈 giọng đọc chuẩn · 🤖 máy đọc. Ô số giây: đoạn thầy đọc từ đó trong file; nút ‹ › chỉnh 0,1 giây và phát thử."), wordBox));
    body.lastChild.querySelector("h3").textContent = "3️⃣ Từ vựng";
    drawWords();

    /* --- 4. câu mẫu, 5. lý thuyết --- */
    const sentText = () => l.sentences.map(s => [s.hz, s.py, s.vi].join(" | ")).join("\n");
    const sentTa = h("textarea.zh-ta", { rows: 5, placeholder: "我喜欢你 | wǒ xǐhuan nǐ | Tôi thích bạn" }); sentTa.value = sentText();
    const theoryTa = h("textarea.zh-ta", { rows: 10, placeholder: "## Biến điệu thanh 3\n- Thanh 3 + thanh 3 → thanh 2 + thanh 3: 你好 (nǐ hǎo đọc thành ní hǎo)" }); theoryTa.value = l.theory;
    body.append(h("div.card.zh-sec", h("h3", "4️⃣ Câu mẫu"), h("p.small.muted", "Mỗi dòng một câu: chữ Hán | pinyin | nghĩa"), sentTa),
      h("div.card.zh-sec", h("h3", "5️⃣ Lý thuyết (giải thích lại)"), h("p.small.muted", "Dòng bắt đầu bằng ## là tiêu đề, bằng - là gạch đầu dòng. Bài tập sẽ được soạn dựa trên phần này."), theoryTa));

    /* --- lưu --- */
    const saveBtn = h("button.btn.rose", { onclick: save }, "💾 Lưu bài");
    async function save() {
      l.title = (title.value || "").trim() || "Bài chưa đặt tên";
      l.theory = theoryTa.value;
      const old = new Map(l.sentences.map(s => [s.hz, s]));
      l.sentences = sentTa.value.split("\n").map(x => x.split("|").map(t => t.trim())).filter(p => p[0]).map(p => { const o = old.get(p[0]) || {}; return { id: o.id || uid("s"), hz: p[0], py: p[1] || "", vi: p[2] || "", ai: o.py === (p[1] || "") ? o.ai : undefined }; });
      l.words = l.words.filter(w => (w.hz || "").trim() || (w.py || "").trim());
      saveBtn.disabled = true; saveBtn.textContent = "Đang lưu…";
      try { await Z.store.save(l); cur = fixLesson(JSON.parse(JSON.stringify(l))); toast("Đã lưu bài 🐼"); Z.go("l/" + encodeURIComponent(l.id)); }
      catch (e) { toast(e.message, 5000); saveBtn.disabled = false; saveBtn.textContent = "💾 Lưu bài"; }
    }
    body.append(h("div.zh-savebar",
      id !== "new" ? h("button.btn.ghost", { onclick: async () => { if (!await confirmBox("Xoá hẳn bài “" + (l.title || "") + "”? Từ vựng, tiến độ và các file của bài sẽ chuyển vào Thùng rác Google Drive.", "Xoá bài")) return; try { await Z.store.del(l.id); cur = null; toast("Đã xoá bài"); Z.go(""); } catch (e) { toast(e.message, 4000); } } }, "🗑 Xoá bài") : null,
      h("span.grow"), h("button.btn.ghost", { onclick: () => Z.go(id === "new" ? "" : "l/" + encodeURIComponent(id)) }, "Huỷ"), saveBtn));
  };

  /* ============================================================
     B. TRANG HỌC MỘT BÀI
     ============================================================ */
  const SUBS = [["cards", "📇 Thẻ từ"], ["speak", "🎤 Luyện phát âm"], ["quiz", "⚡ Ôn nhanh"], ["ex", "📝 Bài tập"], ["theory", "📖 Bài học"], ["chude", "👪 Theo chủ đề"], ["ask", "🐼 Hỏi gia sư"]];
  Z.lessonView = async function (body, id, sub) {
    body.append(h("div.empty", h("span.spinner"), " Đang mở bài…"));
    let l; try { l = await loadLesson(id); } catch (e) { body.innerHTML = ""; body.append(h("div.err", e.message), h("a.btn.ghost", { href: "#/teacher/zh", style: "margin-top:10px" }, "← Về danh sách bài")); return; }
    body.innerHTML = "";
    if (l.meta && l.meta.starter === "bai1-phien-am" && Z.bai1View) return Z.bai1View(body, l, sub);
    const known = Z.knownCount(l), n = l.words.length;
    body.append(h("div.zh-lhead",
      h("a.zh-back", { href: "#/teacher/zh" }, "← Các bài"),
      h("div.zh-lh-in", h("span.zh-lh-emo", l.meta.emoji || "🐼"), h("div.grow", h("h2", l.title || "Bài chưa đặt tên"), h("div.small.muted", n + " từ · thuộc " + known + "/" + n + " · " + l.sentences.length + " câu mẫu")),
        h("a.btn.sm.ghost", { href: "#/teacher/zh/edit/" + encodeURIComponent(l.id) }, "✏️ Sửa bài")),
      h("div.zh-bar", h("i", { style: "width:" + (n ? Math.round(100 * known / n) : 0) + "%" }))));
    body.append(h("div.tabs.zh-subtabs", SUBS.map(([k, t]) => h("button" + (k === sub ? ".on" : ""), { onclick: () => Z.go("l/" + encodeURIComponent(l.id) + "/" + k) }, t))));
    const box = h("div"); body.append(box);
    const fn = { cards: cardsView, speak: speakView, quiz: quizView, ex: exView, theory: theoryView, ask: askView, chude: (bx, ll) => { bx.classList.add("b1"); return Z.B1 && Z.B1.chudeView ? Z.B1.chudeView(bx, ll) : null; } }[sub] || cardsView;
    try { await fn(box, l); } catch (e) { console.error(e); box.append(h("div.err", e.message)); }
  };
  const needWords = (box, l, k) => { if (l.words.length >= (k || 1)) return false; box.append(h("div.zh-empty", h("div.zh-bigpanda", "🐼"), h("p", "Bài này cần ít nhất " + (k || 1) + " từ vựng."), h("a.btn.rose", { href: "#/teacher/zh/edit/" + encodeURIComponent(l.id) }, "✏️ Thêm từ vựng"))); return true; };

  /* ---------- B1. Thẻ từ (lật thẻ, nhớ/chưa nhớ, tự hẹn ngày ôn lại) ---------- */
  function cardsView(box, l) {
    if (needWords(box, l)) return;
    let front = localStorage.getItem("lse_zh_front") || "hz", auto = localStorage.getItem("lse_zh_auto") !== "0";
    const now = Date.now();
    let queue = l.words.slice().sort((a, b) => (Z.prog(l, a).d || 0) - (Z.prog(l, b).d || 0));
    const due = queue.filter(w => (Z.prog(l, w).d || 0) <= now).length;
    if (!due) queue = shuffle(queue);
    let i = 0, flipped = false, done = 0;
    const stage = h("div");
    const opts = h("div.row.zh-cardopts",
      h("span.pill." + (due ? "rose" : "mint"), due ? due + " từ cần ôn hôm nay" : "Hôm nay ôn xong rồi, ôn thêm cho nhớ lâu nhé"),
      h("span.grow"),
      h("label.zh-switch", h("input", { type: "checkbox", checked: front === "vi", onchange: e => { front = e.target.checked ? "vi" : "hz"; localStorage.setItem("lse_zh_front", front); flipped = false; draw(); } }), " Hiện nghĩa trước"),
      h("label.zh-switch", h("input", { type: "checkbox", checked: auto, onchange: e => { auto = e.target.checked; localStorage.setItem("lse_zh_auto", auto ? "1" : "0"); } }), " Tự phát âm"));
    box.append(opts, stage);
    function draw() {
      stage.innerHTML = "";
      if (i >= queue.length) {
        stage.append(h("div.zh-done", h("div.zh-bigpanda.bob", "🎉"), h("h3", "Xong " + done + " thẻ!"), h("p.muted", "Thuộc " + Z.knownCount(l) + "/" + l.words.length + " từ. Từ nào chưa nhớ sẽ quay lại sớm."), h("div.row", { style: "justify-content:center" }, h("button.btn.rose", { onclick: () => { i = 0; queue = shuffle(l.words); done = 0; draw(); } }, "🔁 Ôn lại"), h("button.btn.ghost", { onclick: () => Z.go("l/" + encodeURIComponent(l.id) + "/speak") }, "🎤 Luyện phát âm"))));
        L.confetti && L.confetti(70); Z.flush(); return;
      }
      const w = queue[i], p = Z.prog(l, w);
      const showHz = front === "hz" ? !false : flipped;
      const faceA = front === "hz"
        ? h("div.zh-face", Z.toneHz(w.hz, w.py, "big"), h("div.small.muted", "Bấm để lật thẻ"))
        : h("div.zh-face", h("div.zh-vi-big", w.vi || "(chưa có nghĩa)"), h("div.small.muted", "Nhớ ra chữ Hán chưa? Bấm để lật"));
      const faceB = h("div.zh-face", Z.toneHz(w.hz, w.py, "big"), Z.tonePy(w.py), h("div.zh-vi", w.vi), w.pos ? h("span.pill.lav", w.pos) : null, w.note ? h("div.small.muted", { style: "margin-top:6px" }, "💡 " + w.note) : null);
      const card = h("div.zh-card" + (flipped ? ".flip" : ""), { onclick: () => { flipped = !flipped; draw(); if (flipped && auto) Z.sayWord(w); } }, flipped ? faceB : faceA, h("div.zh-card-corner", Z.btnPlay(w)), h("div.zh-box", "Hộp " + p.b));
      stage.append(h("div.zh-progress", h("i", { style: "width:" + Math.round(100 * i / queue.length) + "%" })), h("div.small.muted.center", (i + 1) + " / " + queue.length), card,
        h("div.row.zh-cardbtns",
          h("button.btn.ghost", { onclick: () => { Z.mark(l, w, false); queue.push(w); i++; done++; flipped = false; draw(); } }, "😵 Chưa nhớ"),
          h("button.btn.mint", { onclick: () => { Z.mark(l, w, true); i++; done++; flipped = false; draw(); } }, "😊 Nhớ rồi")));
      if (!flipped && auto && front === "hz") Z.sayWord(w);
      void showHz;
    }
    draw();
  }

  /* ---------- B2. Luyện phát âm (ghi âm -> Gemini chấm + đường thanh điệu) ---------- */
  function scoreLabel(s) { return s >= 90 ? ["Xuất sắc", "🌟", "good"] : s >= 75 ? ["Tốt lắm", "👏", "good"] : s >= 50 ? ["Gần được rồi", "💪", "mid"] : ["Thử lại nhé", "🐼", "bad"]; }
  /** ghi âm xong -> chấm. Trả về {res, mine, ref} */
  async function grade(target, blob) {
    const mineBuf = await Z.decodeBlob(blob);
    const mine = Z.trimSilence(await Z.toMono16k(mineBuf));
    if (Z.peak(mine) < 0.03 || mine.length < 16000 * 0.25) throw new Error("Gấu Trúc chưa nghe thấy tiếng. Cô nói to và gần micro hơn chút nhé.");
    let ref = null, refKind = "";
    try {
      if (target.clip && target.clip.f) { const b = await Z.fileBuf(target.clip.f), r = Z.clipRange(target.clip, b.duration); ref = Z.trimSilence(await Z.toMono16k(b, r.s, r.e)); refKind = "thầy"; }
      else if (target.ai) { const b = await Z.fileBuf(target.ai); ref = Z.trimSilence(await Z.toMono16k(b)); refKind = "mẫu"; }
    } catch (e) { ref = null; }
    const res = await Z.ai("pron", { target: { hz: target.hz, py: target.py, vi: target.vi }, audio: { mimeType: "audio/wav", data: Z.wavB64(mine, 16000) }, ref: ref ? { mimeType: "audio/wav", data: Z.wavB64(ref, 16000) } : null });
    return { res, mine, ref, refKind };
  }
  function resultCard(g, onAgain) {
    const r = g.res || {}, s = Math.max(0, Math.min(100, Math.round(+r.score || 0))), [lab, ico, tone] = scoreLabel(s);
    const cv = h("canvas.zh-pitch");
    const card = h("div.zh-result." + tone,
      h("div.zh-res-top", h("div.zh-stamp", h("b", s), h("span", "/100")), h("div.grow", h("h3", ico + " " + lab), r.verdict ? h("div", r.verdict) : null, r.heard ? h("div.small.muted", "Gấu Trúc nghe được: ", h("b", r.heard)) : null),
        h("div.zh-minis", h("span.pill.sky", "Thanh điệu " + Math.round(+r.tones || 0)), h("span.pill.lav", "Âm " + Math.round(+r.sounds || 0)))),
      Array.isArray(r.syllables) && r.syllables.length ? h("div.zh-syls", r.syllables.map(x => {
        const ok = x.initialOk !== false && x.finalOk !== false && x.toneOk !== false;
        return h("div.zh-syl" + (ok ? ".ok" : ".no"), h("div.zh-syl-hz", x.hz || ""), h("div.zh-syl-py", x.py || ""), !ok && x.heardPy ? h("div.zh-syl-heard", "nghe: " + x.heardPy) : null,
          h("div.zh-syl-marks", h("span" + (x.initialOk === false ? ".x" : ""), "đầu"), h("span" + (x.finalOk === false ? ".x" : ""), "vần"), h("span" + (x.toneOk === false ? ".x" : ""), "thanh")), x.tip ? h("div.zh-syl-tip", x.tip) : null);
      })) : null,
      Array.isArray(r.tips) && r.tips.length ? h("ul.zh-tips", r.tips.map(t => h("li", t))) : null,
      r.praise ? h("div.zh-praise", "🐼 " + r.praise) : null,
      h("div.zh-pitchbox", h("div.row.space", h("b", "〰️ Đường thanh điệu"), h("span.small", g.ref ? h("span.zh-leg.t", "giọng " + g.refKind) : null, " ", h("span.zh-leg.m", "giọng mình"))), cv,
        h("div.small.muted", "So hình dáng lên xuống của giọng, không cần cao bằng thầy. Thanh 1 ngang, thanh 2 đi lên, thanh 3 xuống thấp rồi lên, thanh 4 rơi mạnh.")),
      h("div.row", { style: "margin-top:10px" }, h("button.btn.sm.ghost", { onclick: () => playF32(g.mine) }, "▶ Nghe lại mình"), g.ref ? h("button.btn.sm.ghost", { onclick: () => playF32(g.ref) }, "▶ Nghe giọng " + g.refKind) : null, onAgain ? h("button.btn.sm.rose", { onclick: onAgain }, "🎙 Nói lại") : null));
    requestAnimationFrame(() => drawPitchSafe(cv, g));
    return card;
  }
  function drawPitchSafe(cv, g) { try { Z.drawPitch(cv, [{ data: g.ref ? Z.pitchTrack(g.ref, 16000) : null, color: "#7A64D4" }, { data: Z.pitchTrack(g.mine, 16000), color: "#DE5481" }]); } catch (e) { console.warn(e); } }
  function playF32(x) { const c = new (window.AudioContext || window.webkitAudioContext)(), b = c.createBuffer(1, x.length, 16000); b.copyToChannel ? b.copyToChannel(x, 0) : b.getChannelData(0).set(x); const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(); s.onended = () => c.close(); }

  /** khối ghi âm + chấm dùng chung (trang Luyện phát âm và câu “nói” trong bài tập) */
  function speakBox(target, onGraded) {
    const out = h("div"), btn = h("button.zh-mic", { onclick: toggle }, h("span", "🎙"), h("b", "Bấm rồi nói"));
    let busy = false;
    async function toggle() {
      if (busy) return;
      if (Z.recording()) return stop();
      try { await Z.recStart(target.hz && target.hz.length > 6 ? 15 : 8, stop); btn.classList.add("rec"); btn.querySelector("b").textContent = "Đang nghe… bấm để dừng"; out.innerHTML = ""; }
      catch (e) { toast(e.message, 4000); }
    }
    async function stop() {
      const blob = await Z.recStop(); btn.classList.remove("rec"); btn.querySelector("b").textContent = "Bấm rồi nói"; if (!blob) return;
      busy = true; btn.disabled = true; out.innerHTML = ""; out.append(Z.busy("Gấu Trúc đang nghe cô đọc…"));
      try { const g = await grade(target, blob); out.innerHTML = ""; out.append(resultCard(g, toggle)); if (onGraded) onGraded(g); }
      catch (e) { out.innerHTML = ""; out.append(h("div.err", e.message)); }
      busy = false; btn.disabled = false;
    }
    return h("div.zh-speakbox", btn, out);
  }

  function speakView(box, l) {
    if (!l.words.length && !l.sentences.length) { needWords(box, l); return; }
    let mode = l.words.length ? "w" : "s", idx = 0;
    const list = h("div.zh-chips"), main = h("div");
    const items = () => mode === "w" ? l.words : l.sentences;
    const tabs = h("div.tabs", { style: "margin:0 0 10px" }, [["w", "Từ vựng (" + l.words.length + ")"], ["s", "Câu mẫu (" + l.sentences.length + ")"]].map(([k, t]) => h("button" + (k === mode ? ".on" : ""), { disabled: k === "s" && !l.sentences.length, onclick: e => { mode = k; idx = 0; tabs.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === e.currentTarget)); draw(); } }, t)));
    box.append(tabs, list, main);
    function draw() {
      list.innerHTML = "";
      items().forEach((w, i) => { const p = mode === "w" ? Z.prog(l, w) : (l.prog[w.id] || {}); list.append(h("button.zh-chip" + (i === idx ? ".on" : ""), { onclick: () => { idx = i; draw(); } }, h("span.zh-chip-hz", mode === "w" ? w.hz : (w.hz.length > 8 ? w.hz.slice(0, 8) + "…" : w.hz)), p.ps != null ? h("span.zh-chip-sc." + scoreLabel(p.ps)[2], p.ps) : null)); });
      const w = items()[idx]; main.innerHTML = "";
      if (!w) return;
      main.append(h("div.card.zh-speak",
        h("div.zh-target", Z.toneHz(w.hz, w.py, mode === "w" ? "big" : "mid"), Z.tonePy(w.py), h("div.zh-vi", w.vi || ""), w.note ? h("div.small.muted", "💡 " + w.note) : null),
        h("div.row", { style: "justify-content:center;gap:8px" }, h("button.btn.sm.ghost", { onclick: () => Z.sayWord(w) }, Z.VOICE_ICON[Z.voiceKind(w)] + " " + (w.clip ? "Nghe thầy" : w.ai ? "Nghe mẫu" : "Máy đọc")), h("button.btn.sm.ghost", { onclick: () => Z.tts(w.hz || w.py, 0.55) }, "🐢 Máy đọc chậm")),
        speakBox(w, g => { const p = l.prog[w.id] || (l.prog[w.id] = { b: 0, d: 0, ok: 0, bad: 0 }); const s = Math.round(+g.res.score || 0); p.pl = s; p.ps = Math.max(p.ps || 0, s); Z.dirty(l); if (s >= 90) L.confetti && L.confetti(50); draw2(); }),
        h("div.row.space", { style: "margin-top:12px" }, h("button.btn.sm.ghost", { disabled: idx === 0, onclick: () => { idx--; draw(); } }, "← Trước"), h("button.btn.sm.ghost", { disabled: idx >= items().length - 1, onclick: () => { idx++; draw(); } }, "Tiếp →"))));
    }
    function draw2() { const keep = main.firstChild; list.innerHTML = ""; items().forEach((w, i) => { const p = l.prog[w.id] || {}; list.append(h("button.zh-chip" + (i === idx ? ".on" : ""), { onclick: () => { idx = i; draw(); } }, h("span.zh-chip-hz", mode === "w" ? w.hz : (w.hz.length > 8 ? w.hz.slice(0, 8) + "…" : w.hz)), p.ps != null ? h("span.zh-chip-sc." + scoreLabel(p.ps)[2], p.ps) : null)); }); void keep; }
    draw();
  }

  /* ---------- B3. Ôn nhanh (không cần AI) ---------- */
  function makeQuiz(l, n) {
    const ws = l.words.filter(w => w.hz && w.vi), qs = [];
    const pool = shuffle(ws.slice().sort((a, b) => (Z.prog(l, a).b || 0) - (Z.prog(l, b).b || 0)).slice(0, Math.max(n, 8)));
    const others = (w, k, f) => shuffle(ws.filter(x => x !== w && f(x) && f(x) !== f(w))).slice(0, k);
    for (let i = 0; i < n && pool.length; i++) {
      const w = pool[i % pool.length], kinds = ["listen", "mean", "hz"]; if (Z.sylls(w.py).length) kinds.push("tone");
      const k = kinds[Math.floor(Math.random() * kinds.length)];
      if (k === "tone") { const v = Z.toneVariants(w.py, 3); if (v.length >= 3) { qs.push({ k, w, q: "Pinyin nào đúng thanh điệu?", opts: shuffle(v), ans: v[0] }); continue; } }
      if (k === "listen") { const o = others(w, 3, x => x.hz); qs.push({ k, w, q: "Nghe và chọn chữ đúng", opts: shuffle([w.hz, ...o.map(x => x.hz)]), ans: w.hz }); continue; }
      if (k === "mean") { const o = others(w, 3, x => x.vi); qs.push({ k, w, q: "Nghĩa của từ này là gì?", opts: shuffle([w.vi, ...o.map(x => x.vi)]), ans: w.vi }); continue; }
      const o = others(w, 3, x => x.hz); qs.push({ k: "hz", w, q: "“" + w.vi + "” viết là?", opts: shuffle([w.hz, ...o.map(x => x.hz)]), ans: w.hz });
    }
    return qs;
  }
  function quizView(box, l) {
    if (needWords(box, l, 4)) return;
    let qs = makeQuiz(l, 10), i = 0, right = 0;
    const stage = h("div.card.zh-quiz"); box.append(stage);
    function draw() {
      stage.innerHTML = "";
      if (i >= qs.length) { const good = right >= qs.length * 0.8; if (good && L.confetti) L.confetti(80); Z.flush();
        stage.append(h("div.zh-done", h("div.zh-bigpanda.bob", good ? "🏆" : "🐼"), h("h3", right + "/" + qs.length + " câu đúng"), h("p.muted", good ? "Giỏi quá! 加油!" : "Ôn thêm chút là thuộc hết thôi."), h("button.btn.rose", { onclick: () => { qs = makeQuiz(l, 10); i = 0; right = 0; draw(); } }, "🔁 Làm lượt mới"))); return; }
      const q = qs[i]; let picked = false;
      const head = q.k === "listen" ? h("div.zh-qbig", h("button.zh-bigplay", { onclick: () => Z.sayWord(q.w) }, "🔊"))
        : q.k === "mean" ? h("div.zh-qbig", Z.toneHz(q.w.hz, q.w.py, "big"))
        : q.k === "tone" ? h("div.zh-qbig", h("span.zh-hz.big", q.w.hz), h("div.small.muted", q.w.vi))
        : h("div.zh-qbig", h("div.zh-vi-big", q.w.vi));
      const opts = h("div.zh-opts" + (q.k === "mean" ? "" : ".zh"), q.opts.map(o => h("button.zh-opt", { onclick: e => {
        if (picked) return; picked = true; const ok = o === q.ans; if (ok) right++;
        Z.mark(l, q.w, ok); e.currentTarget.classList.add(ok ? "ok" : "no");
        opts.querySelectorAll("button").forEach(b => { if (b.textContent === q.ans) b.classList.add("ok"); });
        if (q.k !== "listen") Z.sayWord(q.w);
        foot.append(h("div.zh-reveal", Z.toneHz(q.w.hz, q.w.py), " ", Z.tonePy(q.w.py), " · ", q.w.vi), h("button.btn.rose", { onclick: () => { i++; draw(); } }, i + 1 < qs.length ? "Câu tiếp →" : "Xem kết quả"));
      } }, o)));
      const foot = h("div.zh-qfoot");
      stage.append(h("div.zh-progress", h("i", { style: "width:" + Math.round(100 * i / qs.length) + "%" })), h("div.row.space", h("b", q.q), h("span.small.muted", (i + 1) + "/" + qs.length)), head, opts, foot);
      if (q.k === "listen") setTimeout(() => Z.sayWord(q.w), 250);
    }
    draw();
  }

  /* ---------- B4. Bài tập do Gemini soạn từ lý thuyết + từ vựng ---------- */
  function exView(box, l) {
    const list = h("div"), gen = h("div.card.zh-gen");
    const cnt = h("select", [10, 15, 20].map(n => h("option", { value: n, selected: n === 12 }, n + " câu")));
    const focus = h("select", [["mix", "Trộn đủ dạng"], ["vocab", "Từ vựng, thanh điệu"], ["grammar", "Ngữ pháp, mẫu câu"], ["listen", "Nghe"], ["speak", "Nói (Gemini chấm)"]].map(([v, t]) => h("option", { value: v }, t)));
    const msg = h("div"), gbtn = h("button.btn.rose", { onclick: generate }, "✨ Soạn bài tập mới");
    gen.append(h("h3", "✨ Nhờ Gấu Trúc soạn bài tập"), h("p.small.muted", "Bài tập dựa trên từ vựng, câu mẫu và phần lý thuyết của bài này."), h("div.row", cnt, focus, gbtn), msg);
    box.append(gen, list);
    async function generate() {
      if (!l.words.length && !l.theory.trim()) { toast("Bài chưa có từ vựng hay lý thuyết"); return; }
      gbtn.disabled = true; msg.innerHTML = ""; msg.append(Z.busy("Gấu Trúc đang soạn bài tập…"));
      try {
        const r = await Z.ai("exercises", { count: +cnt.value, focus: focus.value, words: l.words.map(w => ({ hz: w.hz, py: w.py, vi: w.vi })), sentences: l.sentences.map(s => ({ hz: s.hz, py: s.py, vi: s.vi })), theory: l.theory });
        const items = cleanItems(r.items);
        if (!items.length) throw new Error("Gemini chưa soạn được câu nào dùng được. Cô thử lại nhé.");
        const set = { id: uid("ex"), title: r.title || ("Bộ " + (l.sets.length + 1)), created: new Date().toISOString(), focus: focus.value, items, best: null };
        l.sets.unshift(set); await Z.store.save(l); msg.innerHTML = ""; play(set);
      } catch (e) { msg.innerHTML = ""; msg.append(h("div.err", e.message)); }
      gbtn.disabled = false;
    }
    function drawList() {
      list.innerHTML = "";
      if (!l.sets.length) { list.append(h("div.card.muted.center", "Chưa có bộ bài tập nào. Bấm “Soạn bài tập mới” nhé 🐼")); return; }
      list.append(h("h3", { style: "margin:16px 0 8px" }, "📝 Các bộ đã soạn"));
      l.sets.forEach(s => list.append(h("div.item", h("div.ic.tint5", "📝"), h("div.grow", h("b", s.title), h("div.small.muted", s.items.length + " câu · " + fmtDate(s.created) + (s.best != null ? " · cao nhất " + s.best + "%" : ""))),
        h("button.btn.sm.rose", { onclick: () => play(s) }, "Làm bài"),
        h("button.btn.sm.ghost", { title: "Xoá bộ này", onclick: async () => { if (!await confirmBox("Xoá bộ “" + s.title + "”?", "Xoá")) return; l.sets = l.sets.filter(x => x !== s); Z.dirty(l); drawList(); } }, "🗑"))));
    }
    function play(set) {
      box.innerHTML = ""; const stage = h("div.card.zh-quiz"); box.append(h("button.btn.sm.ghost", { style: "margin-bottom:10px", onclick: () => { box.innerHTML = ""; exView(box, l); } }, "← Các bộ bài tập"), stage);
      let i = 0, pts = 0;
      const finish = () => { const pct = Math.round(100 * pts / set.items.length); set.best = Math.max(set.best || 0, pct); Z.dirty(l); if (pct >= 80 && L.confetti) L.confetti(90);
        stage.innerHTML = ""; stage.append(h("div.zh-done", h("div.zh-bigpanda.bob", pct >= 80 ? "🏆" : "🐼"), h("h3", "Được " + pct + "%"), h("p.muted", Math.round(pts * 10) / 10 + "/" + set.items.length + " câu đúng"), h("div.row", { style: "justify-content:center" }, h("button.btn.rose", { onclick: () => play(set) }, "🔁 Làm lại"), h("button.btn.ghost", { onclick: () => { box.innerHTML = ""; exView(box, l); } }, "Bộ khác")))); };
      function draw() {
        if (i >= set.items.length) return finish();
        const it = set.items[i]; stage.innerHTML = "";
        const foot = h("div.zh-qfoot"), next = () => h("button.btn.rose", { onclick: () => { i++; draw(); } }, i + 1 < set.items.length ? "Câu tiếp →" : "Xem kết quả");
        const explain = () => it.explain ? h("div.zh-explain", "🐼 " + it.explain) : null;
        stage.append(h("div.zh-progress", h("i", { style: "width:" + Math.round(100 * i / set.items.length) + "%" })), h("div.row.space", h("span.pill.lav", { mcq: "Chọn đáp án", order: "Sắp xếp câu", speak: "Đọc to" }[it.type]), h("span.small.muted", (i + 1) + "/" + set.items.length)));
        if (it.type === "mcq") {
          let picked = false;
          if (it.say) { stage.append(h("div.zh-qbig", h("button.zh-bigplay", { onclick: () => Z.tts(it.say) }, "🔊"))); setTimeout(() => Z.tts(it.say), 250); }
          stage.append(h("div.zh-q", it.q));
          const opts = h("div.zh-opts.zh", it.options.map((o, k) => h("button.zh-opt", { onclick: e => {
            if (picked) return; picked = true; const ok = k === it.answer; if (ok) pts++;
            e.currentTarget.classList.add(ok ? "ok" : "no"); opts.children[it.answer] && opts.children[it.answer].classList.add("ok");
            foot.append(explain(), it.say ? h("div.zh-reveal", it.say) : null, next());
          } }, o)));
          stage.append(opts, foot);
        } else if (it.type === "order") {
          const bank = h("div.zh-bank"), line = h("div.zh-line"), picked = [];
          const toks = shuffle(it.tokens.map((t, k) => ({ t, k })));
          const redraw = () => { bank.innerHTML = ""; line.innerHTML = ""; toks.forEach(x => { if (!picked.includes(x)) bank.append(h("button.zh-tok", { onclick: () => { picked.push(x); redraw(); } }, x.t)); }); picked.forEach((x, j) => line.append(h("button.zh-tok.in", { onclick: () => { picked.splice(j, 1); redraw(); } }, x.t))); if (!picked.length) line.append(h("span.muted.small", "Bấm các mảnh bên dưới theo đúng thứ tự")); };
          redraw();
          const chk = h("button.btn.mint", { onclick: () => {
            const ok = picked.map(x => x.t).join("") === it.tokens.join(""); if (ok) pts++;
            line.classList.add(ok ? "ok" : "no"); chk.remove();
            foot.append(h("div.zh-reveal", Z.toneHz(it.tokens.join(""), it.py), " ", it.py ? Z.tonePy(it.py) : null), h("button.btn.sm.ghost", { onclick: () => Z.tts(it.tokens.join("")) }, "🔊 Nghe câu"), explain(), next());
          } }, "Kiểm tra");
          stage.append(h("div.zh-q", "“" + it.q + "”"), line, bank, h("div.row", { style: "margin-top:10px" }, chk), foot);
        } else if (it.type === "speak") {
          const t = { hz: it.hz, py: it.py, vi: it.q }; let done = false;
          stage.append(h("div.zh-q", it.q), h("div.zh-target", Z.toneHz(it.hz, it.py, "mid"), Z.tonePy(it.py)), h("div.row", { style: "justify-content:center" }, h("button.btn.sm.ghost", { onclick: () => Z.tts(it.hz) }, "🤖 Nghe mẫu")),
            speakBox(t, g => { if (done) return; done = true; const s = Math.round(+g.res.score || 0); pts += s >= 75 ? 1 : s >= 50 ? 0.5 : 0; foot.append(explain(), next()); }),
            h("div.row", { style: "justify-content:flex-end" }, h("button.btn.sm.ghost", { onclick: () => { if (!done) { done = true; } i++; draw(); } }, "Bỏ qua câu này")), foot);
        }
      }
      draw();
    }
    drawList();
  }
  /** kiểm tra từng câu Gemini soạn: bỏ câu thiếu dữ liệu, sửa đáp án ngoài phạm vi */
  function cleanItems(items) {
    return (Array.isArray(items) ? items : []).map(it => {
      if (!it || typeof it !== "object") return null;
      const t = String(it.type || "").toLowerCase();
      if (t === "mcq") { const o = (it.options || []).map(String).filter(Boolean), a = +it.answer; if (o.length < 2 || !(a >= 0 && a < o.length) || !it.q) return null; return { type: "mcq", q: String(it.q), options: o, answer: a, explain: String(it.explain || ""), say: it.say ? String(it.say) : "" }; }
      if (t === "order") { const k = (it.tokens || []).map(x => String(x).trim()).filter(Boolean); if (k.length < 2) return null; return { type: "order", q: String(it.q || ""), tokens: k, py: String(it.py || ""), explain: String(it.explain || "") }; }
      if (t === "speak") { if (!it.hz) return null; return { type: "speak", q: String(it.q || "Đọc to câu này"), hz: String(it.hz), py: String(it.py || ""), explain: String(it.explain || "") }; }
      return null;
    }).filter(Boolean);
  }

  /* ---------- B5. Bài học: lý thuyết giải thích lại + câu mẫu + tài liệu gốc ---------- */
  function theoryView(box, l) {
    const card = h("div.card.zh-theory");
    if (!l.theory.trim()) card.append(h("p.muted", "Bài này chưa có phần lý thuyết. Vào “Sửa bài” để Gemini đọc tài liệu của thầy, hoặc tự gõ vào."));
    let ul = null;
    l.theory.split("\n").forEach(line => {
      const t = line.trim(); if (!t) { ul = null; return; }
      const han = Array.from(t).filter(Z.isHan).join(""), spk = han ? h("button.zh-play.sm", { title: "Nghe phần tiếng Trung", onclick: () => Z.tts(t.match(/[㐀-鿿，。！？]+/g).join("，")) }, "🔊") : null;
      if (/^#{1,3}\s/.test(t)) { ul = null; card.append(h("h3.zh-th", t.replace(/^#+\s*/, ""))); }
      else if (/^[-*•]\s/.test(t)) { if (!ul) { ul = h("ul.zh-ul"); card.append(ul); } ul.append(h("li", t.replace(/^[-*•]\s*/, ""), " ", spk)); }
      else { ul = null; card.append(h("p", t, " ", spk)); }
    });
    box.append(card);
    if (l.sentences.length) box.append(h("div.card", h("h3", { style: "margin-bottom:6px" }, "💬 Câu mẫu"), l.sentences.map(s => h("div.zh-sent", Z.btnPlay(s), h("div.grow", Z.toneHz(s.hz, s.py, "mid"), h("div", Z.tonePy(s.py)), h("div.small.muted", s.vi))))));
    if (l.words.length) box.append(h("div.card", h("h3", { style: "margin-bottom:6px" }, "📒 Từ vựng"), h("div.zh-vgrid", l.words.map(w => h("div.zh-vcell", Z.btnPlay(w), h("div.grow", Z.toneHz(w.hz, w.py), h("div", Z.tonePy(w.py)), h("div.small.muted", w.vi), w.note ? h("div.small", "💡 " + w.note) : null))))));
    const docs = docFiles(l);
    if (docs.length) box.append(h("div.card", h("h3", { style: "margin-bottom:6px" }, "📎 Tài liệu gốc của thầy"), h("div.row", docs.map(f => h("button.btn.sm.ghost", { onclick: async () => { const w = window.open("", "_blank"); try { const b = await Z.store.fileBlob(f.id); const u = URL.createObjectURL(b); if (w) w.location = u; else location.href = u; } catch (e) { if (w) w.close(); toast(e.message, 4000); } } }, (/pdf/.test(f.mime) ? "📄 " : "🖼️ ") + f.name)))));
  }

  /* ---------- B6. Hỏi gia sư Gấu Trúc ---------- */
  function askView(box, l) {
    const KEY = "lse_zh_chat_" + l.id;
    let hist = []; try { hist = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { }
    const log = h("div.zh-chat"), q = h("textarea.zh-ta", { rows: 2, placeholder: "Hỏi Gấu Trúc bất cứ điều gì về bài này…" });
    const send = h("button.btn.rose", { onclick: () => ask(q.value) }, "Gửi");
    const chips = ["Giải thích lại phần khó nhất của bài này", "zh, ch, sh khác z, c, s thế nào?", "Khi nào thanh 3 đổi thành thanh 2?", "Cho mình 5 câu luyện nói với từ của bài"];
    function draw() {
      log.innerHTML = "";
      if (!hist.length) log.append(h("div.zh-msg.bot", h("span.zh-ava", "🐼"), h("div.zh-bub", "Chào Thảo! Mình là Gấu Trúc 🐼 Cô hỏi gì về bài “" + (l.title || "") + "” cũng được nhé, mình giải thích bằng tiếng Việt.")));
      hist.forEach(m => log.append(h("div.zh-msg." + (m.who === "me" ? "me" : "bot"), m.who === "me" ? null : h("span.zh-ava", "🐼"), h("div.zh-bub", m.text))));
      log.scrollTop = log.scrollHeight;
    }
    async function ask(text) {
      text = String(text || "").trim(); if (!text) return;
      hist.push({ who: "me", text }); q.value = ""; draw(); send.disabled = true;
      const typing = h("div.zh-msg.bot", h("span.zh-ava.bob", "🐼"), h("div.zh-bub.muted", "Gấu Trúc đang nghĩ…")); log.append(typing); log.scrollTop = log.scrollHeight;
      try { const r = await Z.ai("ask", { question: text, history: hist.slice(-7, -1), words: l.words.map(w => ({ hz: w.hz, py: w.py, vi: w.vi })), theory: l.theory }); hist.push({ who: "bot", text: String(r.answer || "…") }); }
      catch (e) { hist.push({ who: "bot", text: "😿 " + e.message }); }
      hist = hist.slice(-30); try { localStorage.setItem(KEY, JSON.stringify(hist)); } catch (e) { }
      send.disabled = false; draw();
    }
    q.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(q.value); } });
    box.append(h("div.card.zh-askcard", log, h("div.zh-chips.wrap", chips.map(c => h("button.zh-chip", { onclick: () => ask(c) }, c))), h("div.zh-askrow", q, send),
      hist.length ? h("div.small.center", { style: "margin-top:8px" }, h("a", { href: "javascript:void 0", onclick: () => { hist = []; localStorage.removeItem(KEY); draw(); } }, "Xoá cuộc trò chuyện")) : null));
    draw();
  }
  Object.assign(Z, { askView, makeAiVoice, autoByNameL, fixLesson, loadLesson, audioFiles });
})(window.LSE);
