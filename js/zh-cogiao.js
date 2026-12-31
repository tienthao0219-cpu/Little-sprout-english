/* 👩‍🏫 Cô giáo Gemini: luyện nói phản xạ bằng một câu chuyện ngắn.
   - Chọn bài (Bài 1 chọn thêm ngày, các chủ đề của bài), Gemini soạn MỘT câu chuyện hỏi thăm (1 lần gọi cho cả buổi),
     chỉ dùng từ trong các bài đã chọn. Gemini bận / hết lượt thì dùng câu chuyện dựng sẵn từ các câu đã học.
   - Mỗi lượt: cô hỏi (máy đọc ngay), pinyin và nghĩa ẩn đến khi bấm, nút gợi ý có tiếng.
   - Trả lời: "Nhanh" = máy nghe (nhận giọng nói trên iPad, không tốn lượt Gemini); "Gemini chấm" = thu âm, Gemini chấm phát âm.
   - Cuối buổi: các câu còn vấp, lưu vào ⭐ Từ điển, luyện lại, câu chuyện mới. Chỉ hiện pinyin, không hiện chữ Hán. */
(function (L) {
  "use strict";
  const { h, toast, shuffle } = L;
  const Z = L.zh, B = Z.B1;
  const KEY = "lse_zh_cg_cfg", SHOWKEY = "lse_zh_cg_show";
  const bareHz = t => String(t || "").replace(/[！!。.？?，,、\s]/g, "");
  const isOld = x => / \(bản cũ\)\s*$/.test(x.title || "");
  const SR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
  const PARTICLES = ["ma", "le", "de", "bu", "mei", "you", "hao", "wo", "ni"];
  let srBroken = false;   // máy không cho nhận giọng nói: chuyển sang Gemini chấm

  /* ---------- pinyin ---------- */
  const syls = py => Z.sylls(String(py || "").replace(/[!?.,，。！？'’]/g, " ")).map(Z.parseSyl).filter(x => x && x.base);
  /* tách từ ghép thành âm tiết (xihuan -> xi huan) để so từng âm */
  const SYLB = /(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(iang|iong|uang|ang|eng|ing|ong|ian|iao|uai|uan|üan|ai|ao|an|ei|en|er|ia|ie|in|iu|ou|ua|uo|ui|un|üe|ue|ün|a|o|e|i|u|ü)(?![aeiouü])/g;
  const split = b => { const m = b.match(SYLB); return m && m.join("") === b ? m : [b]; };
  const bases = py => syls(py).reduce((a, x) => a.concat(split(x.base)), []).map(b => b.replace(/ü/g, "v"));
  function lcs(a, b) { const d = Array(b.length + 1).fill(0); for (let i = 1; i <= a.length; i++) { let prev = 0; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(d[j], d[j - 1]); prev = t; } } return d[b.length]; }
  const simArr = (x, y) => x.length && y.length ? lcs(x, y) / Math.max(x.length, y.length) : 0;
  /** cắt một từ có dấu thành từng âm (xǐhuan -> xǐ, huan) */
  function cutToned(tok) {
    const chars = Array.from(String(tok).normalize("NFC").toLowerCase()), b = chars.map(ch => Z.parseSyl(ch).base).join(""), m = b.match(SYLB);
    if (!m || m.join("") !== b || m.length < 2) return [tok];
    const out = []; let k = 0;
    m.forEach(sy => { let n = 0, t = ""; while (k < chars.length && n < sy.length) { t += chars[k]; n += Z.parseSyl(chars[k]).base.length; k++; } out.push(t); });
    return out;
  }
  const NUMS = new Set(["ling", "yi", "er", "san", "si", "wu", "liu", "qi", "ba", "jiu", "shi", "bai", "qian", "wan", "liang", "yao"]);
  /** thay cụm âm chỉ số bằng # (để "wǒ sānshí suì" khớp với tuổi thật của bạn) */
  const maskNum = arr => arr.reduce((a, b) => { if (NUMS.has(b)) { if (a[a.length - 1] !== "#") a.push("#"); } else a.push(b); return a; }, []);
  /** bảng chữ Hán -> âm (lấy từ các từ, câu đã học) để đổi câu máy nghe được sang pinyin */
  function charMap(items) {
    const m = new Map();
    items.forEach(x => { const c = [...bareHz(x.hz)].filter(ch => /[\u4e00-\u9fff]/.test(ch)), s = Z.sylls(String(x.py || "").replace(/[!?.,，。！？]/g, " ")).reduce((a, t) => a.concat(cutToned(t)), []); if (c.length && c.length === s.length) c.forEach((ch, k) => { if (!m.has(ch)) m.set(ch, s[k]); }); });
    return m;
  }

  /* ---------- nghe câu trả lời bằng máy (nhận giọng nói tiếng Trung của iPad / Chrome) ---------- */
  function listen(onText) {
    const R = SR(), r = new R();
    r.lang = "zh-CN"; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
    let alts = [], last = "", tm = null;
    const done = new Promise((res, rej) => {
      r.onresult = e => {
        const fin = [];
        for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) { for (let k = 0; k < x.length; k++) fin.push(x[k].transcript); } else last = x[0].transcript; }
        if (fin.length) { alts = fin; last = fin[0]; }
        if (onText) onText(last);
      };
      r.onerror = e => { clearTimeout(tm); const err = new Error(e.error || "lỗi"); err.code = e.error; rej(err); };
      r.onend = () => { clearTimeout(tm); res(alts.length ? alts : last ? [last] : []); };
    });
    r.start();
    tm = setTimeout(() => { try { r.stop(); } catch (e) { } }, 9000);
    return { done, stop: () => { try { r.stop(); } catch (e) { } }, abort: () => { try { r.abort(); } catch (e) { } } };
  }
  const SR_MSG = { "not-allowed": "iPad chưa cho trang này dùng micro để nghe.", "service-not-allowed": "iPad chưa bật nhận giọng nói (Đọc chính tả).", "audio-capture": "Không mở được micro.", network: "Máy không kết nối được dịch vụ nhận giọng nói." };

  /* ---------- trang chính ---------- */
  Z.cogiaoView = async function (body) {
    try { if (Z.B1 && Z.B1.speedPill) Z.B1.speedPill(); } catch (e) { }
    body.classList.add("b1");
    body.append(h("div.b1-head", h("a.b1-back", { href: "#/teacher/zh" }, "← Các bài"),
      h("div.b1-head-in", h("div.grow", h("div.b1-kicker", "Luyện nói phản xạ"), h("h2", "👩‍🏫 Cô giáo Gemini"), h("div.b1-sub", "Cô hỏi thăm bạn bằng một câu chuyện ngắn, chỉ dùng từ trong các bài bạn chọn. Bạn nghe rồi trả lời bằng lời nói.")))));
    const box = h("div", h("div.empty", h("span.spinner"), " Đang tải các bài…")); body.append(box);
    let list = [];
    try { list = (await Z.store.list()).filter(x => !isOld(x)); } catch (e) { box.innerHTML = ""; box.append(h("div.err", e.message)); return; }
    list.sort((a, b) => (b.meta && b.meta.starter ? 1 : 0) - (a.meta && a.meta.starter ? 1 : 0) || String(a.title).localeCompare(String(b.title), "vi", { numeric: true }));
    const ls = [];
    for (const x of list) { try { const l = await Z.loadLesson(x.id); if (l.meta && l.meta.starter && B.addDays && B.addDays(l)) Z.store.save(l).catch(() => { }); if (B.prepAudio) B.prepAudio(l); ls.push(l); } catch (e) { } }
    if (!ls.length) { box.innerHTML = ""; box.append(h("div.err", "Chưa có bài nào để luyện. Mở Bài 1 trước nhé.")); return; }
    setup(box, ls);
  };

  function lessonParts(l) {
    const starter = !!(l.meta && l.meta.starter);
    const days = starter ? [...new Set(l.words.concat(l.sentences).filter(w => !w.key && w.hz).map(w => w.day || 1))].sort() : [];
    const tps = B.topicSets ? B.topicSets(l) : [];
    return { starter, days, tps };
  }
  /** các từ, câu theo lựa chọn */
  function collect(ls, cfg) {
    const items = [], seen = new Set();
    const add = (x, l) => { if (!x || !x.hz || !x.py || !x.vi || x.key) return; const k = bareHz(x.hz); if (seen.has(k)) return; seen.add(k); items.push(Object.assign({ _l: l }, x)); };
    ls.forEach(l => {
      const c = cfg.ls[l.id]; if (!c || !c.on) return;
      const p = lessonParts(l);
      l.words.concat(l.sentences).forEach(w => { if (!p.starter || c.days.includes(w.day || 1)) add(w, l); });
      p.tps.forEach(tp => { if (c.tps.includes(tp.t)) tp.items.forEach(x => add(x, l)); });
    });
    return items;
  }
  function loadCfg(ls) {
    let cfg = {}; try { cfg = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { }
    cfg.ls = cfg.ls || {}; cfg.turns = cfg.turns || 6; cfg.how = cfg.how || (SR() ? "fast" : "gemini");
    ls.forEach(l => { const p = lessonParts(l); const c = cfg.ls[l.id] || (cfg.ls[l.id] = { on: !!(l.meta && l.meta.starter) || ls.length === 1, days: p.days.slice(), tps: [] }); c.days = (c.days || []).filter(d => p.days.includes(d)); if (p.starter && !c.days.length) c.days = p.days.slice(); c.tps = (c.tps || []).filter(t => p.tps.some(x => x.t === t)); });
    if (!ls.some(l => cfg.ls[l.id].on)) cfg.ls[ls[0].id].on = true;
    return cfg;
  }

  function setup(box, ls) {
    box.innerHTML = "";
    const cfg = loadCfg(ls);
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { } };
    const count = h("p.b1-sub"), start = h("button.b1-submit", "👩‍🏫 Bắt đầu nói chuyện");
    const refresh = () => { const it = collect(ls, cfg); count.textContent = "Cô sẽ dùng " + it.length + " từ và câu trong phần bạn chọn."; start.disabled = it.length < 4; if (it.length < 4) count.textContent += " Chọn thêm để đủ nói chuyện nhé."; };
    const tick = (on, label, sub, onch) => h("label.mx-tick" + (on ? ".on" : ""), h("input", { type: "checkbox", checked: on, onchange: e => { e.target.parentNode.classList.toggle("on", e.target.checked); onch(e.target.checked); save(); refresh(); } }), h("span", h("b", label), sub ? h("small", sub) : null));
    const chip = (on, label, onclick) => h("button.zg-chip" + (on ? ".on" : ""), { onclick: e => { onclick(); e.currentTarget.classList.toggle("on"); save(); refresh(); } }, label);
    const lessonsEl = h("div.cg-lessons", ls.map(l => {
      const c = cfg.ls[l.id], p = lessonParts(l), sub = h("div.cg-sub");
      const paintSub = () => { sub.style.display = c.on ? "" : "none"; };
      const name = (l.meta && l.meta.emoji ? l.meta.emoji + " " : "") + (l.title === "Bài 1 · Phiên âm và phát âm" ? "Bài 1 · Ngữ âm" : l.title || "Bài chưa đặt tên");
      if (p.days.length > 1) sub.append(h("div.cg-subl", "Ngày học"), h("div.zg-chips", p.days.map(d => chip(c.days.includes(d), "Ngày " + d, () => { const i = c.days.indexOf(d); if (i >= 0) c.days.splice(i, 1); else c.days.push(d); }))));
      if (p.tps.length && B.multiPick) { const tsel = new Set(c.tps);
        sub.append(h("div.cg-subl", "Thêm chủ đề (từ và mẫu câu của tab 👪 Theo chủ đề)"), B.multiPick({ items: p.tps.map(tp => ({ k: tp.t, label: tp.ico + " " + tp.t, sub: tp.items.length + " từ và câu" })), sel: tsel, ico: "📂", title: "Chủ đề", placeholder: "Chọn chủ đề (không bắt buộc)", noun: "chủ đề",
          onchange: () => { c.tps = [...tsel]; save(); refresh(); } })); }
      paintSub();
      return h("div.cg-lesson", tick(c.on, name, (l.words.filter(w => !w.key).length) + " từ", on => { c.on = on; paintSub(); }), sub);
    }));
    const hasSR = !!SR() && !srBroken;
    const howEl = h("div.mx-grid",
      h("label.mx-tick" + (cfg.how === "fast" && hasSR ? ".on" : "") + (hasSR ? "" : ".dim"), h("input", { type: "radio", name: "cg-how", checked: cfg.how === "fast" && hasSR, disabled: !hasSR, onchange: () => { cfg.how = "fast"; save(); howEl.querySelectorAll(".mx-tick").forEach((e, k) => e.classList.toggle("on", k === 0)); } }),
        h("span", h("b", "⚡ Nhanh: máy nghe bạn nói"), h("small", hasSR ? "Trả lời xong là cô nói tiếp ngay, không tốn lượt Gemini" : "Trình duyệt này chưa nghe được tiếng Trung"))),
      h("label.mx-tick" + (cfg.how === "gemini" || !hasSR ? ".on" : ""), h("input", { type: "radio", name: "cg-how", checked: cfg.how === "gemini" || !hasSR, onchange: () => { cfg.how = "gemini"; save(); howEl.querySelectorAll(".mx-tick").forEach((e, k) => e.classList.toggle("on", k === 1)); } }),
        h("span", h("b", "🎯 Gemini chấm phát âm"), h("small", "Thu âm, Gemini nghe và nhận xét thanh điệu, chậm hơn"))));
    start.onclick = () => { save(); unlockSpeech(); begin(box, ls, cfg); };
    box.append(
      h("section.b1-card", h("div.b1-step", h("span.b1-num", "1"), h("div", h("h3", "Chọn bài để cô hỏi"), count)), lessonsEl),
      h("section.b1-card", h("div.b1-step", h("span.b1-num", "2"), h("div", h("h3", "Cô nghe bạn trả lời thế nào?"))), howEl),
      h("section.b1-card", h("div.b1-step", h("span.b1-num", "3"), h("div", h("h3", "Số lượt nói"))),
        h("div.zg-chips", [6, 8].map(v => h("button.zg-chip" + (v === cfg.turns ? ".on" : ""), { onclick: e => { cfg.turns = v; save(); e.currentTarget.parentNode.querySelectorAll(".zg-chip").forEach(b => b.classList.toggle("on", b === e.currentTarget)); } }, v + " lượt"))),
        h("div.b1-acts", start)));
    refresh();
  }
  /** iPad chỉ cho đọc khi đang chạm: đọc một tiếng rất nhỏ ngay lúc bấm để mở khoá giọng đọc cho cả buổi */
  function unlockSpeech() { try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; u.lang = "zh-CN"; speechSynthesis.speak(u); } catch (e) { } }

  /* ---------- Gemini soạn câu chuyện (1 lần gọi) ---------- */
  /* mỗi buổi một cảnh khác nhau (chỉ chọn cảnh mà vốn từ đủ để nói). k: nhóm câu hỏi dự phòng trong zh-cau.js */
  const SCENES = [
    { k: "an", t: "Đi ăn quán lẩu", need: /huǒguō|kǎoyā|kǎoyú/, en: "You two are at a hotpot restaurant: choose dishes, is it spicy, what she wants to eat, does she like it, invite her to try something." },
    { k: "cafe", t: "Hẹn ở quán cà phê", need: /kāfēi/, en: "You two meet at a café: offer a coffee, ask what she likes to drink, whether she is busy, what she is doing now." },
    { k: "mua", t: "Đi mua sắm", need: /mǎi/, en: "You two are shopping: what does she want to buy, this one or that one, does she find it pretty, whose phone is this." },
    { k: "quen", t: "Làm quen bạn mới", need: /jiào|shì/, en: "You play a new Chinese friend meeting her for the first time: name, nationality, is she a teacher, does she speak Chinese, is she busy." },
    { k: "nha", t: "Chuyện nhà và thú cưng", need: /māma|bàba|gǒu|māo/, en: "Chat about her family and pets: does she have a dog or a cat, what does mum like to eat, does she miss her family." },
    { k: "di", t: "Lên kế hoạch đi chơi", need: /qù/, en: "You two plan a trip: where does she want to go, what will she eat or buy there, if she has money what will she do, invite her along." },
    { k: "hoc", t: "Nói chuyện học tiếng Trung", need: /xué|kànshū|dǒng/, en: "Chat about studying: what is she learning, does she like it, what book is she reading, does she understand, can she speak a little Chinese." },
    { k: "dt", t: "Gọi điện hỏi thăm", need: /wéi/, en: "You phone her (start with 喂 wéi): what is she doing now, has she eaten, is she busy, invite her out to eat or drink." },
    { k: "sn", t: "Tiệc sinh nhật", need: /shēngrì/, en: "It is a birthday party: congratulate, offer food, ask what she likes, ask about the people there (who is good looking, famous, a teacher)." }
  ];
  const ASKED = "lse_zh_cg_asked", SCKEY = "lse_zh_cg_scene";
  const lsGet = k => { try { const v = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const lsPush = (k, xs, n) => { try { localStorage.setItem(k, JSON.stringify(lsGet(k).filter(x => !xs.includes(x)).concat(xs).slice(-n))); } catch (e) { } };
  /** chọn cảnh hợp vốn từ, tránh 4 cảnh vừa nói */
  function pickScene(items) {
    const ok = SCENES.filter(s => items.some(x => s.need.test(x.py))), last = lsGet(SCKEY), fresh = ok.filter(s => !last.includes(s.k));
    const s = shuffle(fresh.length ? fresh : ok.length ? ok : [SCENES[7]])[0]; lsPush(SCKEY, [s.k], Math.min(4, Math.max(0, ok.length - 1)) || 1); return s;
  }
  /** Bài soạn dài nên đi trong phần "theory" (câu hỏi chỉ nhận 2000 chữ, dài hơn là bị cắt mất phần dặn cuối) */
  function prompt(items, n, allowed, scene) {
    const name = items.some(x => /Qīngcǎo/.test(x.py)) ? "Her Chinese name in the lesson is 青草 Qīngcǎo; you may call her that. " : "";
    const sentences = items.filter(x => bareHz(x.hz).length > 4).length, words = items.filter(x => bareHz(x.hz).length <= 4 || items.length - sentences < 20);
    const has = p => allowed.includes(p), kinds = ["yes/no with 吗 ma (AT MOST " + Math.ceil(n / 3) + " turns)"];
    if (has("shenme")||has("shen")) kinds.push("open question with 什么 shénme (what do you eat / buy / like / read), at least 2 turns");
    if (has("juede") || has("jue")) kinds.push("opinion: 你觉得 … 吗 (nǐ juéde …)");
    if (has("zai")) kinds.push("what she is doing right now: 在 zài + verb");
    if (has("ruguo") || has("ru")) kinds.push("one “if” question: 如果 rúguǒ …, 你会 …");
    if (has("keyi") || has("ke")) kinds.push("a request, offer or invitation she accepts or refuses politely");
    kinds.push("a follow-up that reacts to what she probably just said");
    const old = lsGet(ASKED);
    return [
      "SPECIAL TASK (it replaces the usual answer style and the 150-word limit): you are her kind Mandarin teacher (a woman). Write ONE short natural role-play chat between you and her so she practises answering out loud by reflex.",
      "SCENE for today: " + scene.en + " Stay in this scene and let the turns follow each other like a real conversation, not like a questionnaire.",
      "Exactly " + n + " teacher turns. Each turn is ONE short line (2 to 10 syllables), and it must need an answer from her.",
      "VARY THE SENTENCES. Combine her words in NEW ways: do not copy the sentences of the lesson. Never use the same verb pattern in two turns in a row. Mix these kinds of turns: " + kinds.join("; ") + ".",
      old.length ? "She has already practised these questions recently, do NOT use them again: " + old.slice(-30).join(" / ") : "",
      "STRICT VOCABULARY: every Chinese line may use ONLY the words listed here and these grammar words: 吗 ma, 不 bù, 没 méi, 没有 méiyǒu, 了 le, 的 de, 好 hǎo, 我 wǒ, 你 nǐ. Allowed pinyin syllables (tones ignored): " + allowed.join(" ") + ". No other word at all (呢, 再见, 吧, 哪, 谁, 怎么 are not allowed unless listed). " + name,
      "ALL HER WORDS: " + words.map(x => bareHz(x.hz) + " " + x.py.replace(/[.!?]/g, "") + " = " + String(x.vi).split(/[;(]/)[0].trim()).join("; "),
      "If you ask her age or another number about her, give one example answer, the app accepts any number.",
      "For each turn give 2 or 3 DIFFERENT answers she could naturally say (positive, negative, or two different choices), full sentences of 3 to 9 syllables, only from the allowed words. For each answer add a short teacher reaction \"r\" that fits that answer (vary it, for example 我也喜欢！ or 好的！); omit r if it would need other words.",
      "\"g\" is a short hint in Vietnamese (at most 12 words) on how to answer. Pinyin with tone marks, words written together as in the list (chīfàn, xǐhuan, māma). Vietnamese meanings natural and short.",
      "OUTPUT: the \"answer\" field must contain ONLY minified JSON, no markdown, no other text: {\"title\":\"short Vietnamese title\",\"scene\":\"one short Vietnamese sentence that sets the scene\",\"turns\":[{\"q\":{\"h\":\"汉字\",\"p\":\"pinyin\",\"v\":\"nghĩa\"},\"a\":[{\"h\":\"\",\"p\":\"\",\"v\":\"\",\"r\":{\"h\":\"\",\"p\":\"\",\"v\":\"\"}}],\"g\":\"\"}],\"end\":{\"h\":\"\",\"p\":\"\",\"v\":\"\"}}",
      "Variation seed: " + Math.floor(Math.random() * 1e6)
    ].filter(Boolean).join("\n");
  }
  function parseStory(raw) {
    let a = raw && raw.answer != null ? raw.answer : raw;
    if (a && typeof a === "object" && a.turns) return a;
    a = String(a || ""); const i = a.indexOf("{"), j = a.lastIndexOf("}");
    if (i < 0 || j <= i) return null;
    try { return JSON.parse(a.slice(i, j + 1)); } catch (e) { return null; }
  }
  const L3 = o => o && o.h && o.p && o.v ? { hz: String(o.h).slice(0, 40), py: String(o.p).slice(0, 80), vi: String(o.v).slice(0, 80) } : null;
  /** chỉ giữ câu dùng âm trong bài; câu hỏi nào không còn câu trả lời hợp lệ thì bỏ */
  function cleanStory(st, allowedSet) {
    const okLine = x => x && bases(x.py).length && bases(x.py).every(b => allowedSet.has(b));
    const turns = (Array.isArray(st && st.turns) ? st.turns : []).map(t => {
      const q = L3(t && t.q); if (!okLine(q)) return null;
      const ans = (Array.isArray(t.a) ? t.a : []).map(a => { const x = L3(a); if (!okLine(x)) return null; const r = L3(a.r); x.r = okLine(r) ? r : null; return x; }).filter(Boolean).slice(0, 3);
      if (!ans.length) return null;
      return { q, ans, g: String(t.g || "").slice(0, 90) };
    }).filter(Boolean);
    const end = L3(st && st.end);
    return { title: String(st && st.title || "Trò chuyện với cô").slice(0, 60), scene: String(st && st.scene || "").slice(0, 120), turns, end: okLine(end) ? end : null };
  }
  /** câu chuyện dựng sẵn từ các câu hỏi đã học (khi Gemini bận / hết lượt) */
  function localStory(allowedSet, n, scene, days) {
    const okLine = x => x && bases(x.py).every(b => allowedSet.has(b)), key = q => bareHz(q.q.hz), old = new Set(lsGet(ASKED));
    const can = list => list.filter(q => okLine(q.q) && q.ans.some(okLine));
    const book = can(B.TR_QS || []), gen = can(B.cauQA && days && days.length ? B.cauQA(null, days) : []);
    const hello = book.filter(q => scene && scene.k === "dt" ? /^wéi/.test(q.q.py) : /^(nǐ hǎo|lǎoshī hǎo)/.test(q.q.py));
    /* câu hỏi đúng cảnh trước, mỗi khung một câu, câu mới hỏi gần đây để sau cùng; chỉ khoảng 1/4 lấy câu trong bài */
    const mine = q => !/你们/.test(q.q.hz) && (/^我/.test(q.q.hz) || /你/.test(q.q.hz) || /^(这个|那个)/.test(q.q.hz)), SC = { dt: ["an", "cafe"], sn: ["an", "mua"] };
    const open = q => /什么/.test(q.q.hz) || /^(我们|我可以|如果)/.test(q.q.hz);   // không chỉ hỏi có / không
    const g1 = gen.filter(mine), inSc = scene ? g1.filter(q => (SC[scene.k] || [scene.k]).includes(q.sc)) : [];
    const kindsOf = list => new Set(list.map(q => q.fr)).size;
    const pick = (list, m) => B.cauPick ? B.cauPick(list.filter(q => !old.has(key(q))).length >= m ? list.filter(q => !old.has(key(q))) : list, m, q => q.fr) : shuffle(list.slice()).slice(0, m);
    const rest = [], add = q => { if (q && !rest.some(z => key(z) === key(q)) && !hello.includes(q)) rest.push(q); };
    const so = inSc.filter(open), sy = inSc.filter(q => !open(q)), half = Math.ceil(n / 2);
    pick(so, Math.min(half, kindsOf(so))).forEach(add); pick(sy, Math.min(n - rest.length, kindsOf(sy))).forEach(add);
    pick(g1.filter(q => !rest.some(z => z.fr === q.fr)), n).forEach(add); shuffle(book).forEach(add);
    /* không để hai câu cùng nhóm đứng liền nhau */
    const body = rest.slice(0, n - (hello.length ? 1 : 0)), order = []; let left = shuffle(body);
    while (left.length) { const last = order[order.length - 1], q = left.find(x => !last || (x.grp || x.q.py.split(" ")[1]) !== (last.grp || last.q.py.split(" ")[1])) || left[0]; order.push(q); left = left.filter(x => x !== q); }
    const all = (hello.length ? [hello[0]] : []).concat(order).slice(0, n);
    const R = [{ hz: "好！", py: "hǎo!", vi: "Tốt quá!" }, { hz: "好的！", py: "hǎo de!", vi: "Được rồi!" }, { hz: "我知道了！", py: "wǒ zhīdào le!", vi: "Cô biết rồi!" }].filter(okLine), too = { hz: "我也喜欢！", py: "wǒ yě xǐhuan!", vi: "Cô cũng thích!" };
    const react = a => /^我(很)?喜欢/.test(a.hz) && okLine(too) && Math.random() < 0.6 ? too : R.length && Math.random() < 0.5 ? shuffle(R)[0] : null;
    const turns = all.map((q, k) => ({ q: q.q, ans: q.ans.filter(okLine).slice(0, 3).map(a => Object.assign({}, a, { r: k ? react(a) : null })), g: q.g || hintOf(q) }));
    const end = okLine({ py: "xièxie!" }) ? { hz: "谢谢！", py: "xièxie!", vi: "Cảm ơn bạn!" } : null;
    return { title: scene ? scene.t : "Trò chuyện với cô", scene: "", turns, end, local: true };
  }
  function hintOf(q) {
    const p = q.q.py;
    if (/duō dà|jǐ suì/.test(p)) return "Nói tuổi của bạn: wǒ + số + suì";
    if (/ma\??$/.test(p) && /yǒu/.test(p)) return "Có thì nói wǒ yǒu …, không có thì wǒ méiyǒu …";
    if (/le ma/.test(p)) return "Rồi: … le. Chưa: wǒ méi …";
    if (/ma\??$/.test(p)) return "Có: nhắc lại từ chính. Không: thêm bù phía trước.";
    return "Chào lại cô nhé.";
  }

  async function begin(box, ls, cfg, again) {
    box.innerHTML = "";
    const items = collect(ls, cfg);
    const l0 = ls.find(l => cfg.ls[l.id].on && l.meta && l.meta.starter) || ls.find(l => cfg.ls[l.id].on) || ls[0];
    const allowed = [...new Set(items.reduce((a, x) => a.concat(bases(x.py)), []).concat(PARTICLES))];
    const allowedSet = new Set(allowed);
    const map = charMap(items.concat(B.TR_BANK || []));
    if (again) return talk(box, ls, cfg, l0, items, map, again);
    const scene = pickScene(items), days = [...new Set(ls.filter(l => cfg.ls[l.id].on && l.meta && l.meta.starter).flatMap(l => cfg.ls[l.id].days))];
    const start = st => { lsPush(ASKED, st.turns.map(t => bareHz(t.q.hz)), 60); talk(box, ls, cfg, l0, items, map, st); };
    const t0 = performance.now(), sec = h("span", "0"), tick = setInterval(() => { sec.textContent = Math.round((performance.now() - t0) / 1000); }, 500);
    let gave = false;
    const useLocal = why => { if (gave) return; gave = true; clearInterval(tick); const st = localStory(allowedSet, cfg.turns, scene, days); if (why) toast(why, 4000); start(st); };
    box.append(h("section.b1-card.cg-wait", h("div.cg-ava.big", "👩‍🏫"), h("div.b1-msg", h("span.spinner"), " Cô đang soạn câu chuyện cho bạn… ", sec, " giây"),
      h("p.b1-sub", "Hôm nay: " + scene.t),
      h("p.b1-sub", "Cô chỉ dùng từ trong các bài bạn chọn."),
      h("div.b1-acts.center", h("button.b1-link", { onclick: () => { unlockSpeech(); useLocal(); } }, "⏭ Không chờ, nói chuyện bằng câu đã học"), h("button.b1-link.mut", { onclick: () => { gave = true; clearInterval(tick); setup(box, ls); } }, "← Chọn lại bài"))));
    if (L.api.isDemo()) return useLocal("Chưa nối Gemini, cô dùng câu đã học.");
    try {
      const words = items.slice(0, 20).map(x => ({ hz: x.hz, py: x.py, vi: x.vi }));   // đủ từ đã nằm trong prompt
      const raw = await Promise.race([Z.ai("ask", { question: "Do the SPECIAL TASK written in THEORY. Put only the minified JSON in the answer field.", words, theory: prompt(items, cfg.turns, allowed, scene), history: [] }), new Promise((_, rj) => setTimeout(() => rj(new Error("Gemini trả lời lâu quá")), 60000))]);
      if (gave) return;
      const st = cleanStory(parseStory(raw), allowedSet);
      if (st.turns.length < 3) return useLocal("Câu chuyện Gemini soạn có từ ngoài bài, cô dùng câu đã học nhé.");
      if (st.turns.length < cfg.turns) { const more = localStory(allowedSet, cfg.turns, scene, days).turns.filter(t => !st.turns.some(s => bareHz(s.q.hz) === bareHz(t.q.hz))); st.turns.splice(st.turns.length, 0, ...more.slice(0, cfg.turns - st.turns.length)); }
      gave = true; clearInterval(tick);
      start(st);
    } catch (e) {
      useLocal((/503|bận|overload|UNAVAILABLE/i.test(e.message) ? "Gemini đang bận" : /hết lượt|429|quota/i.test(e.message) ? "Gemini hết lượt hôm nay" : "Gemini chưa trả lời được") + ", cô dùng câu đã học để nói chuyện nhé.");
    }
  }

  /* ---------- trò chuyện ---------- */
  function talk(box, ls, cfg, l0, items, map, st) {
    box.innerHTML = ""; window.scrollTo(0, 0);
    let vis = {}; try { vis = JSON.parse(localStorage.getItem(SHOWKEY) || "{}") || {}; } catch (e) { }
    const turns = st.turns, missed = [], notHeard = [], hist = [];
    let i = 0, firstOk = 0, done = 0, cur = null, gen = 0;
    const how = () => (cfg.how === "fast" && SR() && !srBroken) ? "fast" : "gemini";
    const lessonOf = x => x._l || l0;
    const sayLine = (x, st2) => { Z.rate = B.pandaRate ? B.pandaRate() : 0.85; const p = B.trSay(lessonOf(x), x, st2, { noMake: true }); Promise.resolve(p).finally(() => { Z.rate = Z.baseRate ? Z.baseRate() : 1; }); return p; };
    const log = h("div.cg-log"), stage = h("div.cg-now");
    const pyChip = h("button.zg-chip" + (vis.py ? ".on" : ""), { onclick: () => { vis.py = !vis.py; pyChip.classList.toggle("on", vis.py); saveShow(); draw(true); } }, "Luôn hiện pinyin");
    const viChip = h("button.zg-chip" + (vis.vi ? ".on" : ""), { onclick: () => { vis.vi = !vis.vi; viChip.classList.toggle("on", vis.vi); saveShow(); draw(true); } }, "Luôn hiện nghĩa");
    const saveShow = () => { try { localStorage.setItem(SHOWKEY, JSON.stringify(vis)); } catch (e) { } };
    const count = h("span.b1-qcount");
    box.append(h("div.b1-qtop", h("button.b1-link", { onclick: () => { leave(); setup(box, ls); } }, "← Chọn bài khác"), h("b", "👩‍🏫 " + st.title)),
      h("section.b1-card.cg-card",
        h("div.cg-tools", h("div.zg-chips", pyChip, viChip), B.speedPick ? B.speedPick(() => turns[i] && sayLine(turns[i].q)) : null),
        st.scene ? h("p.b1-sub", "🎬 " + st.scene) : null, h("div.b1-qbar", h("i")), log, stage,
        h("div.tr-nav", h("button.b1-link.cg-prev", { onclick: () => { if (hist.length > 1) { hist.pop(); i = hist[hist.length - 1]; draw(); } } }, "◀ Lượt trước"), count, h("button.b1-link", { onclick: () => skip() }, "Bỏ qua ▶"))),
      st.local ? h("p.b1-sub.center", "Đang dùng câu chuyện dựng sẵn từ các câu đã học.") : null);
    function leave() { gen++; Z.stopAudio(); if (cur && cur._leave) cur._leave(); if (cur && cur.abort) cur.abort(); cur = null; }
    const bubble = (who, x, extra) => h("div.cg-b." + who, who === "t" ? h("span.cg-ava", "👩‍🏫") : null,
      h("div.cg-bt", x ? Z.tonePy(x.py) : null, x && x.vi ? h("small", x.vi) : null, extra || null),
      x && x.hz ? h("button.b1-play.sm", { onclick: () => sayLine(x) }, "🔊") : null);
    function addMissed(a) { if (a && !missed.some(m => bareHz(m.hz) === bareHz(a.hz))) missed.push(a); }
    function skip() { const t = turns[i]; if (t && !t.done) { t.done = true; addMissed(t.ans[0]); } next(null); }
    /** sang lượt sau: cô phản hồi (nếu có) rồi hỏi tiếp */
    async function next(react) {
      const me = ++gen;
      if (react) { log.append(bubble("t", react)); await sayLine(react); await pause(250); if (me !== gen) return; }
      i++; draw();
    }
    const pause = ms => new Promise(r => setTimeout(r, ms));
    function draw(keep) {
      if (!keep) leave(); stage.innerHTML = "";
      box.querySelector(".b1-qbar i").style.width = Math.round(100 * Math.min(i, turns.length) / turns.length) + "%";
      box.querySelector(".cg-prev").disabled = hist.length < 2 || i >= turns.length;
      if (i >= turns.length) return finish();
      if (hist[hist.length - 1] !== i) hist.push(i);
      count.textContent = "Lượt " + (i + 1) + " / " + turns.length;
      const t = turns[i], q = t.q, src = h("small.tr-src");
      const pyEl = vis.py ? Z.tonePy(q.py) : h("button.b1-link.cg-peek", { onclick: e => { e.currentTarget.replaceWith(Z.tonePy(q.py)); } }, "👀 Xem pinyin");
      const viEl = vis.vi ? h("small", q.vi) : h("button.b1-link.cg-peek", { onclick: e => { e.currentTarget.replaceWith(h("small", q.vi)); if (!notHeard.some(x => bareHz(x.hz) === bareHz(q.hz))) notHeard.push(q); } }, "🇻🇳 Xem nghĩa");
      const res = h("div.cg-res"), hint = h("div.cg-hint");
      const hintB = h("button.b1-btn.ghost", { onclick: () => {
        hint.innerHTML = ""; t.hinted = true;
        hint.append(t.g ? h("div.cg-g", "💡 " + t.g) : null, t.ans.map(a => h("div.cg-ans", h("button.b1-play.sm", { onclick: () => B.trSay(lessonOf(a), a, null, { noMake: true }) }, "🔊"), h("div.grow", Z.tonePy(a.py), h("small", a.vi)))));
        B.trSay(lessonOf(t.ans[0]), t.ans[0], null, { noMake: true });
      } }, "💡 Gợi ý câu trả lời");
      stage.append(h("div.cg-b.t.now", h("span.cg-ava", "👩‍🏫"), h("div.cg-bt", h("div.cg-py", pyEl), h("div.cg-vi", viEl), src), h("button.b1-play.big", { onclick: () => sayLine(q, src) }, "🔊")));
      const answer = how() === "fast" ? fastBox(t, res) : geminiBox(t, res);
      stage.append(h("div.cg-act", answer, hintB), hint, res);
      if (!keep) sayLine(q, src);
    }
    /** câu máy nghe được có khớp một câu trả lời không (so chữ Hán và so âm, bỏ qua thanh) */
    function judge(t, alts) {
      let best = null, sc = 0;
      const strip = s => s.replace(/^(我|你)/, "");
      alts.forEach(alt => {
        const z = bareHz(B.digitsToHz ? B.digitsToHz(alt) : alt), py = [...z].map(ch => map.get(ch) || ch).join(" ");
        t.ans.forEach(a => {
          const ah = bareHz(a.hz), s1 = simArr([...z], [...ah]), s2 = simArr(bases(py), bases(a.py)), s3 = simArr([...strip(z)], [...strip(ah)]);
          const m1 = maskNum(bases(py)), m2 = maskNum(bases(a.py)), s4 = m1.includes("#") && m2.includes("#") ? simArr(m1, m2) : 0;   // tuổi, giá: số nào cũng được
          const s = Math.max(s1, s2, s4, s3 >= 0.99 && strip(z).length ? 0.9 : 0);
          if (s > sc) { sc = s; best = a; }
        });
      });
      return { ok: sc >= 0.7, best: best || t.ans[0], sc };
    }
    const heardPy = alt0 => { const alt = B.digitsToHz ? B.digitsToHz(alt0) : alt0; return heardPy0(alt); };
  const heardPy0 = alt => [...bareHz(alt)].map(ch => map.get(ch) || (/[\u4e00-\u9fff]/.test(ch) ? "…" : ch)).join(" ").replace(/(… )+…/g, "…");
    function fastBox(t, res) {
      let on = null;
      const b = h("button.b1-btn.rec.tr-rec", { onclick: () => {
        if (on) { on.stop(); return; }
        Z.stopAudio(); res.innerHTML = "";
        const live = h("b"), msg = h("div.b1-msg.recing", h("span.b1-dot"), "Cô đang nghe… ", live);
        try { on = listen(txt => { live.textContent = heardPy(txt); }); } catch (e) { srFail(e, t, res); return; }
        cur = on; b.classList.add("on"); b.textContent = "■ Nói xong"; res.append(msg);
        const me = gen;
        on.done.then(alts => {
          on = null; b.classList.remove("on"); b.textContent = "🎙 Nói lại"; if (me !== gen) return; res.innerHTML = "";
          if (!alts.length) { res.append(h("div.b1-msg.bad", "Cô chưa nghe thấy gì. Bấm 🎙 rồi nói to, rõ hơn nhé.")); return; }
          const j = judge(t, alts); show(t, j.ok, j.best, heardPy(alts[0]), res);
        }, e => { on = null; b.classList.remove("on"); b.textContent = "🎙 Bấm để trả lời"; if (me !== gen) return; res.innerHTML = ""; if (e.code === "no-speech" || e.code === "aborted") { res.append(h("div.b1-msg.bad", "Cô chưa nghe thấy gì. Bấm 🎙 rồi nói nhé.")); return; } srFail(e, t, res); });
      } }, "🎙 Bấm để trả lời");
      return b;
    }
    function srFail(e, t, res) {
      srBroken = true;
      res.append(h("div.b1-msg.bad", (SR_MSG[e.code] || "Máy chưa nghe được (" + e.message + ").") + " Cô chuyển sang thu âm để Gemini chấm nhé."));
      const act = stage.querySelector(".cg-act"); if (act) act.firstChild.replaceWith(geminiBox(t, res));
    }
    function geminiBox(t, res) {
      const a0 = t.ans[0];
      cur = B.speakBox(lessonOf(a0), {
        target: { hz: t.ans.map(a => bareHz(a.hz)).join(" / ").slice(0, 40), py: t.ans.map(a => a.py.replace(/[.!?]/g, "")).join(" / ").slice(0, 80), vi: ("Trả lời “" + t.q.vi + "”: nói MỘT trong các câu này").slice(0, 80) },
        maxSec: 6, label: "🎙 Bấm để trả lời",
        onResult: (r, s, box2) => {
          const heard = String(r.heard || ""), best = t.ans.map(a => { const m1 = maskNum(bases(a.py)), m2 = maskNum(bases(heard)); return { a, s: Math.max(simArr(bases(a.py), bases(heard)), m1.includes("#") && m2.includes("#") ? simArr(m1, m2) : 0) }; }).sort((x, y) => y.s - x.s)[0];
          const ok = best && best.s >= 0.7;
          box2.append(h("div.b1-fb-line", r.verdict || ""));
          show(t, ok, best ? best.a : a0, heard, res, s);
        },
        onSkip: () => show(t, false, a0, "", res)
      });
      return cur;
    }
    /** kết quả một lượt: đúng thì cô phản hồi và hỏi tiếp; chưa đúng thì sửa nhẹ một dòng kèm câu đúng có tiếng */
    function show(t, ok, best, heard, res, score) {
      const first = !t.done; t.done = true; if (first) done++;
      res.querySelectorAll(".cg-fix,.cg-good").forEach(e => e.remove());
      if (ok) {
        if (first && !t.hinted && !t.tried) firstOk++;
        if (t.hinted || t.tried) addMissed(best);
        log.append(bubble("t", t.q), bubble("me", best, h("em", "✓")));
        res.append(h("div.cg-good", "✓ " + (score != null ? "Đúng ý, " + score + " điểm phát âm." : "Đúng rồi!") + (heard ? " Cô nghe: " : ""), heard ? h("b", heard) : null));
        if (how() === "fast") setTimeout(() => { if (turns[i] === t) next(best.r); }, 900);
        else res.append(h("div.b1-acts", h("button.b1-submit", { onclick: () => next(best.r) }, "Tiếp tục ▶")));
      } else {
        t.tried = true; addMissed(best);
        res.append(h("div.cg-fix", h("div", heard ? ["Gần đúng rồi! Cô nghe thành ", h("b", heard), "."] : "Không sao, mình nói thế này nhé:"),
          h("div.cg-ans", h("button.b1-play.sm", { onclick: () => B.trSay(lessonOf(best), best, null, { noMake: true }) }, "🔊"), h("div.grow", Z.tonePy(best.py), h("small", best.vi)), B.starBtn(lessonOf(best), best)),
          h("div.b1-acts", h("button.b1-link", { onclick: () => { log.append(bubble("t", t.q), bubble("me", best, h("em.no", "…"))); next(best.r); } }, "Tiếp tục ▶"))));
        B.trSay(lessonOf(best), best, null, { noMake: true });
      }
    }
    function finish() {
      leave(); stage.innerHTML = ""; count.textContent = "Xong";
      if (st.end) { log.append(bubble("t", st.end)); sayLine(st.end); }
      Z.flush();
      const all = missed.concat(notHeard.filter(q => !missed.some(m => bareHz(m.hz) === bareHz(q.hz))));
      const row = x => h("div.b1-missrow", h("button.b1-play", { onclick: () => B.trSay(lessonOf(x), x, null, { noMake: true }) }, "🔊"), h("div.grow", Z.tonePy(x.py), h("small", x.vi)), B.starBtn(lessonOf(x), x));
      const saveAll = all.length ? h("button.b1-btn", { onclick: e => { let n = 0; all.forEach(x => { const l = lessonOf(x); if (!B.isSaved(l, x)) { B.toggleSave(l, x); n++; } }); Z.flush(); e.currentTarget.disabled = true; e.currentTarget.textContent = "★ Đã lưu vào Từ điển"; stage.querySelectorAll(".b1-miss .tr-star").forEach(b => { b.textContent = "★"; b.classList.add("on"); }); toast(n ? "Đã lưu " + n + " câu vào ⭐ Từ điển" : "Các câu này đã có trong Từ điển", 2200); } }, "⭐ Lưu cả " + all.length + " câu vào Từ điển") : null;
      const pct = turns.length ? Math.round(100 * firstOk / turns.length) : 0; if (pct >= 80 && L.confetti) L.confetti(60);
      stage.append(h("div.b1-done",
        h("div.b1-done-n", firstOk + "/" + turns.length), h("p", "lượt bạn trả lời được ngay, không cần gợi ý. " + (pct >= 80 ? "Phản xạ tốt lắm! jiāyóu!" : pct >= 50 ? "Khá rồi, nói thêm một câu chuyện nữa cho quen miệng nhé." : "Không sao, nghe lại các câu bên dưới rồi nói chuyện lại nhé.")),
        missed.length ? h("div.b1-miss", h("div.b1-qq", "Câu trả lời nên ôn lại (" + missed.length + ")"), missed.map(row)) : null,
        notHeard.length ? h("div.b1-miss", h("div.b1-qq", "Câu cô hỏi bạn phải xem nghĩa (" + notHeard.length + ")"), notHeard.map(row)) : null,
        all.length ? h("div.b1-acts.center", saveAll) : null,
        h("div.b1-acts.center",
          h("button.b1-submit", { onclick: () => { unlockSpeech(); begin(box, ls, cfg); } }, "🔁 Câu chuyện mới"),
          missed.length ? h("button.b1-btn.teach", { onclick: () => { unlockSpeech(); const again = { title: "Nói lại các câu còn vấp", local: st.local, turns: turns.filter(t => t.ans.some(a => missed.includes(a))).map(t => ({ q: t.q, ans: t.ans, g: t.g })), end: null }; begin(box, ls, cfg, again); } }, "🎯 Nói lại các lượt còn vấp") : null,
          h("button.b1-btn", { onclick: () => setup(box, ls) }, "Chọn bài khác"))));
    }
    draw();
  }
})(window.LSE);
