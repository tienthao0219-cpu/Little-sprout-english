/* Khu giáo viên › 🀄 Tự học tiếng Trung › Bài 1: ba tab mới (17/12)
   - 🗣 Nói & dịch: nói chuyện phản xạ (nghe bạn hỏi, thu âm trả lời), xếp câu, nói câu, nghe hiểu.
   - 📖 Ngữ pháp: từng mẫu câu đã học, giải thích ngắn, bảng so sánh, câu ví dụ, bài dịch theo mẫu.
   - ⭐ Từ điển: mọi từ, câu đã học (tìm được), nút lưu ⭐ ở khắp nơi, ôn riêng phần đã lưu.
   Chỉ dùng từ và mẫu câu đã học ở Bài 1. Bài tập chỉ hiện pinyin, không hiện chữ Hán.
   Câu ghép từ từ đã học: có giọng thầy thì dùng giọng thầy, chưa có thì nhờ Gemini đọc một lần rồi lưu vào bài (l.aiv). */
(function (L) {
  "use strict";
  const { h, toast, shuffle } = L;
  const Z = L.zh, B = Z.B1;

  /* ---------- kho câu: chỉ từ đã học ---------- */
  const bareHz = t => String(t || "").replace(/[！!。.？?，,、\s]/g, "");
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  // danh từ: pinyin, chữ Hán, nghĩa
  const N = [["yīfu", "衣服", "quần áo"], ["yú", "鱼", "cá"], ["gǒu", "狗", "chó"], ["māo", "猫", "mèo"], ["huār", "花儿", "hoa"], ["shū", "书", "sách"], ["qián", "钱", "tiền"], ["qīngcǎo", "青草", "cỏ xanh"]];
  // người thân: pinyin, chữ Hán, "X bạn" (câu hỏi), "X tôi"
  const P = [["māma", "妈妈", "mẹ"], ["bàba", "爸爸", "bố"], ["gēge", "哥哥", "anh trai"], ["yéye", "爷爷", "ông nội"], ["nǎinai", "奶奶", "bà nội"], ["lǎogōng", "老公", "chồng"]];
  const HAVE = N.filter(n => ["qián", "gǒu", "māo", "shū"].includes(n[0]));
  const S = (py, hz, vi, pat) => ({ id: "tr_" + bareHz(hz), py, hz, vi, pat });
  function bank() {
    const a = [];
    N.forEach(([p, z, v]) => {
      a.push(S("wǒ xǐhuan " + p + ".", "我喜欢" + z + "。", "Tôi thích " + v + ".", "ma"));
      a.push(S("wǒ bù xǐhuan " + p + ".", "我不喜欢" + z + "。", "Tôi không thích " + v + ".", "bu"));
      a.push(S("nǐ xǐhuan " + p + " ma?", "你喜欢" + z + "吗？", "Bạn thích " + v + " không?", "ma"));
    });
    a.push(S("wǒ xǐhuan chī yú.", "我喜欢吃鱼。", "Tôi thích ăn cá.", "xh"), S("wǒ bù xǐhuan chī yú.", "我不喜欢吃鱼。", "Tôi không thích ăn cá.", "bu"), S("nǐ xǐhuan chī yú ma?", "你喜欢吃鱼吗？", "Bạn thích ăn cá không?", "ma"));
    HAVE.forEach(([p, z, v]) => {
      a.push(S("wǒ yǒu " + p + ".", "我有" + z + "。", "Tôi có " + v + ".", "mei"));
      a.push(S("wǒ méiyǒu " + p + ".", "我没有" + z + "。", "Tôi không có " + v + ".", "mei"));
      a.push(S("nǐ yǒu " + p + " ma?", "你有" + z + "吗？", "Bạn có " + v + " không?", "mei"));
    });
    P.forEach(([p, z, v], i) => {
      const n = N[(i * 3) % N.length], n2 = N[(i * 3 + 4) % N.length];
      a.push(S(p + " xǐhuan " + n[0] + ".", z + "喜欢" + n[1] + "。", cap(v) + " thích " + n[2] + ".", "xh"));
      a.push(S(p + " bù xǐhuan " + n2[0] + ".", z + "不喜欢" + n2[1] + "。", cap(v) + " không thích " + n2[2] + ".", "bu"));
      a.push(S("wǒ de " + p, "我的" + z, cap(v) + " của tôi", "de"));
    });
    a.push(
      S("wǒ chīfàn le!", "我吃饭了！", "Tôi ăn cơm rồi!", "le"), S("wǒ méi chīfàn.", "我没吃饭。", "Tôi chưa ăn cơm.", "mei"), S("nǐ chīfàn le ma?", "你吃饭了吗？", "Bạn ăn cơm chưa?", "le"),
      S("wǒ dǒng le!", "我懂了！", "Tôi hiểu rồi!", "le"), S("wǒ tīng bu dǒng.", "我听不懂。", "Tôi nghe không hiểu.", "tbd"), S("nǐ dǒng ma?", "你懂吗？", "Bạn hiểu không?", "ma"), S("wǒ bù dǒng.", "我不懂。", "Tôi không hiểu.", "tbd"),
      S("wǒ zhīdào le!", "我知道了！", "Tôi biết rồi!", "le"), S("wǒ bù zhīdào.", "我不知道。", "Tôi không biết.", "bu"), S("nǐ zhīdào ma?", "你知道吗？", "Bạn biết không?", "ma"),
      S("nǐ máng ma?", "你忙吗？", "Bạn bận không?", "ma"), S("wǒ bù máng.", "我不忙。", "Tôi không bận.", "bu"),
      S("wǒ xǐhuan nǐ.", "我喜欢你。", "Tôi thích bạn.", "xh"), S("nǐ xǐhuan wǒ ma?", "你喜欢我吗？", "Bạn thích tôi không?", "ma"),
      S("nǐ hǎo!", "你好！", "Xin chào!", "tone"), S("wéi, nǐ hǎo!", "喂，你好！", "Alô, xin chào!", "tone"), S("lǎoshī hǎo!", "老师好！", "Chào thầy!", "tone"), S("xièxie lǎoshī!", "谢谢老师！", "Cảm ơn thầy!", "tone"),
      S("bǎobèi, wǒ xǐhuan nǐ.", "宝贝，我喜欢你。", "Cục cưng, anh/em thích em/anh.", "xh"), S("nǐ fēng le!", "你疯了！", "Bạn điên rồi! (nói đùa)", "le"));
    const seen = new Set(); return a.filter(x => !seen.has(x.id) && seen.add(x.id));
  }
  const BANK = bank();
  const byHz = new Map(BANK.map(x => [bareHz(x.hz), x]));
  const it = hz => byHz.get(bareHz(hz));

  /* câu hỏi của người bạn (phản xạ): câu hỏi + các câu trả lời đúng ý + câu trả lời ngắn cũng được */
  const Q = (q, ans, short) => ({ q: it(q), ans: ans.map(it), short: short || [] });
  function questions() {
    const a = [];
    N.forEach(([, z]) => a.push(Q("你喜欢" + z + "吗", ["我喜欢" + z, "我不喜欢" + z], ["xǐhuan", "bù xǐhuan"])));
    a.push(Q("你喜欢吃鱼吗", ["我喜欢吃鱼", "我不喜欢吃鱼"], ["xǐhuan", "bù xǐhuan"]));
    HAVE.forEach(([, z]) => a.push(Q("你有" + z + "吗", ["我有" + z, "我没有" + z], ["méiyǒu", "yǒu", "wǒ yǒu", "wǒ méiyǒu"])));
    a.push(Q("你吃饭了吗", ["我吃饭了", "我没吃饭"], ["chī le", "méi chī", "méi chīfàn"]));
    a.push(Q("你懂吗", ["我懂了", "我听不懂", "我不懂"], ["dǒng le", "dǒng", "bù dǒng", "tīng bu dǒng"]));
    a.push(Q("你知道吗", ["我知道了", "我不知道"], ["zhīdào", "bù zhīdào", "wǒ zhīdào"]));
    a.push(Q("你忙吗", ["我不忙"], ["bù máng", "máng", "wǒ máng"]));
    a.push(Q("你喜欢我吗", ["我喜欢你", "我不喜欢你"], ["xǐhuan", "bù xǐhuan"]));
    a.push(Q("你好", ["你好"], []), Q("喂你好", ["喂你好", "你好"], []), Q("老师好", ["老师好"], ["nǐ hǎo"]));
    return a.filter(x => x.q && x.ans.every(Boolean));
  }
  const QS = questions();

  /* ---------- so khớp pinyin ---------- */
  const syl = py => Z.sylls(String(py || "").replace(/[!?.,，。！？]/g, " ")).map(Z.parseSyl).filter(x => x && x.base);
  const bases = py => syl(py).map(x => x.base.replace(/ü/g, "v"));
  function lcs(a, b) { const d = Array(b.length + 1).fill(0); for (let i = 1; i <= a.length; i++) { let prev = 0; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(d[j], d[j - 1]); prev = t; } } return d[b.length]; }
  const sim = (a, b) => { const x = bases(a), y = bases(b); return x.length && y.length ? lcs(x, y) / Math.max(x.length, y.length) : 0; };
  /** câu Gemini nghe được có đúng ý câu hỏi không: giống một câu trả lời mẫu (bỏ qua thanh điệu) */
  function fits(q, heard) {
    let best = null, sc = 0;
    q.ans.forEach(a => { const s = sim(a.py, heard); if (s > sc) { sc = s; best = a; } });
    q.short.forEach(p => { if (bases(p).join(" ") === bases(heard).join(" ") && 1 > sc) { sc = 1; best = { py: p, vi: "" }; } });
    return { ok: sc >= 0.75, best, sc };
  }
  const toks = py => String(py || "").replace(/[!?.,，。！？]/g, " ").trim().split(/\s+/).filter(Boolean);
  const normTok = t => String(t).normalize("NFC").toLowerCase();

  /* ---------- giọng đọc ---------- */
  const making = new Map();
  /** câu có trong bài (giọng thầy hoặc Gemini đã lưu) thì dùng của bài; câu ghép thêm thì Gemini đọc một lần, lưu vào l.aiv */
  function lessonItem(l, x) {   // trùng chữ thì ưu tiên bản có giọng thầy
    const k = bareHz(x.hz), m = l.words.concat(l.sentences).filter(w => !w.key && bareHz(w.hz) === k);
    return m.find(w => w.clip && w.clip.f) || m.find(w => B.hasTeacher(l, w)) || m.find(w => w.ai) || m[0];
  }
  /** giọng đã sẵn sàng (giọng thầy, hoặc Gemini đã đọc và lưu) thì trả về, chưa có thì null */
  function ready(l, x) {
    const w = lessonItem(l, x);
    if (w) return w.clip || w.ai || B.hasTeacher(l, w) ? { w, own: true } : null;
    const a = (l.aiv || {})[bareHz(x.hz)];
    return a ? { w: { hz: x.hz, py: x.py, ai: a }, own: false } : null;
  }
  /** nhờ Gemini đọc câu một lần (chạy ngầm), lưu lại cho các lần sau */
  function makeVoice(l, x) {
    const k = bareHz(x.hz);
    if (making.has(k)) return making.get(k);
    if (L.api.isDemo() || !Z.makeAiVoice) return Promise.reject(new Error("chưa nối Gemini"));
    const w = lessonItem(l, x), o = w || { hz: x.hz, py: x.py, ai: null };
    const p = Z.makeAiVoice(o).then(() => { if (!w) { l.aiv = l.aiv || {}; l.aiv[k] = o.ai; Z.dirty(l); } else Z.store.save(l).catch(() => {}); })
      .finally(() => making.delete(k));
    making.set(k, p); return p;
  }
  const KIND = { teacher: "🔊 Giọng thầy", ai: "🔈 Giọng Gemini" };
  /** phát câu. Gọi NGAY trong lúc bấm: iPad chỉ cho phát tiếng khi đang chạm.
      Có giọng thầy/Gemini thì phát giọng đó; chưa có thì máy đọc liền (không bắt chờ) và Gemini tạo giọng cho lần sau.
      st: dòng chữ nhỏ dưới nút 🔊 để biết đang nghe giọng nào */
  function say(l, x, st) {
    const set = t => { if (st) st.textContent = t; };
    const r = ready(l, x);
    if (r) {
      set((r.w.clip || (r.own && B.hasTeacher(l, r.w)) ? KIND.teacher : KIND.ai) + " · bấm để nghe lại");
      return (r.own ? B.sayItem(l, r.w) : Z.sayWord(r.w)).catch(e => toast("Chưa phát được: " + e.message, 3500));
    }
    const p = Z.tts(x.hz, 0.8);
    set("🤖 Máy đọc tạm · đang nhờ Gemini đọc câu này…");
    makeVoice(l, x).then(() => set("🔈 Đã có giọng Gemini · bấm 🔊 để nghe"))
      .catch(e => set(/hết lượt|429|quota/i.test(e && e.message || "") ? "🤖 Máy đọc · Gemini hết lượt đọc hôm nay" : "🤖 Máy đọc · bấm 🔊 để nghe lại"));
    return p;
  }
  /** tạo sẵn giọng cho câu sắp tới (chạy ngầm, từng câu một) */
  async function prefetch(l, list) {
    for (const x of list.slice(0, 2)) {
      try {
        if (!ready(l, x)) await makeVoice(l, x);
        const r = ready(l, x), w = r && r.w, f = w && (w.clip ? w.clip.f : w.ai);
        if (f && !Z.bufCache.has(f)) await Z.fileBuf(f);
      } catch (e) { if (/hết lượt|429|quota/i.test(e && e.message || "")) return; }
    }
  }
  /** đoạn giọng thầy của câu (để Gemini so), không có thì null */
  async function refOf(l, x) { const w = lessonItem(l, x); return w && w.clip ? B.refOf(l, w) : null; }

  /* ---------- ⭐ lưu từ khó (lưu trong bài nên iPad, iPhone, Mac đều thấy) ---------- */
  const saved = l => (l.saved = l.saved || []);
  const isSaved = (l, x) => saved(l).some(s => s.k === bareHz(x.hz));
  function toggleSave(l, x) {
    const k = bareHz(x.hz), a = saved(l), i = a.findIndex(s => s.k === k);
    if (i >= 0) a.splice(i, 1); else a.unshift({ k, hz: x.hz, py: x.py, vi: x.vi, at: Date.now() });
    Z.dirty(l);
    return i < 0;
  }
  function starBtn(l, x) {
    if (!x || !x.hz || !x.vi) return null;
    const b = h("button.tr-star", { type: "button", title: "Lưu để ôn lại trong ⭐ Từ điển", onclick: e => { e.stopPropagation(); const on = toggleSave(l, x); paint(); toast(on ? "Đã lưu vào ⭐ Từ đã lưu" : "Đã bỏ lưu", 1800); } });
    const paint = () => { const on = isSaved(l, x); b.textContent = on ? "★" : "☆"; b.classList.toggle("on", on); b.setAttribute("aria-label", on ? "Bỏ lưu" : "Lưu từ này"); };
    paint();
    return b;
  }

  /* ---------- thu âm + Gemini chấm (dùng chung cho Nói câu, Phản xạ, Ôn từ đã lưu) ---------- */
  /** opt: { target: {hz,py,vi}, ref: () => Promise<{buf,s,e}|null>, maxSec, label, onResult(r, s), onSkip() } */
  function speakBox(l, opt) {
    let mine = null, url = null, busy = false, left = false;
    const res = h("div.tr-res");
    const recB = h("button.b1-btn.rec.tr-rec", { onclick: toggle }, opt.label || "🎙 Bấm để nói");
    const box = h("div.tr-speak", recB, res);
    async function toggle() {
      if (busy) return;
      if (Z.recording()) { if (box._stop) box._stop(); return; }
      try {
        await Z.recStart(opt.maxSec || 7, () => box._stop && box._stop());
        recB.classList.add("on"); recB.textContent = "■ Nói xong"; res.innerHTML = "";
        res.append(h("div.b1-msg.recing", h("span.b1-dot"), "Đang nghe bạn nói… xong bấm ■ Nói xong"));
        box._stop = async () => {
          box._stop = null; const blob = await Z.recStop(); recB.classList.remove("on"); recB.textContent = "🎙 Nói lại"; res.innerHTML = ""; if (!blob) return;
          try {
            const buf = await Z.decodeBlob(blob), x = Z.trimSilence(await Z.toMono16k(buf)), pk = Z.peak(x);
            if (pk < 0.006 || x.length < 16000 * 0.15) { res.append(h("div.b1-msg.bad", "Chưa nghe thấy tiếng. Bạn nói to và gần micro hơn rồi bấm 🎙 Nói lại nhé.")); return; }
            if (pk < 0.3) { const g = Math.min(8, 0.6 / pk); for (let i = 0; i < x.length; i++) x[i] *= g; }
            if (url) try { URL.revokeObjectURL(url); } catch (e) { }
            mine = x; url = null; try { url = URL.createObjectURL(blob); } catch (e) { }
            grade();   // phản xạ: nói xong là gửi chấm luôn, không bắt bấm thêm
          } catch (e) { res.append(h("div.b1-msg.bad", e.message)); }
        };
      } catch (e) { res.innerHTML = ""; res.append(h("div.b1-msg.bad.mic", "🎙 " + e.message)); }
    }
    async function playMine() {
      if (!mine) return; Z.stopAudio();
      if (url) { try { const a = new Audio(url); a.setAttribute("playsinline", ""); await a.play(); return; } catch (e) { } }
      try { await B.playF32(mine); } catch (e) { toast("Chưa phát lại được: " + e.message); }
    }
    async function grade() {
      if (!mine || busy) return;
      busy = true; left = false; recB.disabled = true; res.innerHTML = "";
      const t0 = performance.now(), sec = h("span", "0"), tick = setInterval(() => { sec.textContent = Math.round((performance.now() - t0) / 1000); }, 500);
      res.append(h("div.b1-msg", h("span.spinner"), " Gemini đang nghe… ", sec, " giây"),
        h("div.b1-acts", h("button.b1-link", { onclick: () => { left = true; clearInterval(tick); busy = false; recB.disabled = false; res.innerHTML = ""; opt.onSkip && opt.onSkip(); } }, "⏭ Không chờ, xem câu mẫu")));
      try {
        const ref = opt.ref ? await Promise.race([opt.ref(), new Promise(r => setTimeout(() => r(null), 8000))]).catch(() => null) : null;
        const rf = ref ? Z.trimSilence(await Z.toMono16k(ref.buf, ref.s, ref.e)) : null;
        const r = await Z.ai("pron", { target: opt.target, audio: { mimeType: "audio/wav", data: Z.wavB64(mine, 16000) }, ref: rf ? { mimeType: "audio/wav", data: Z.wavB64(rf, 16000) } : null });
        if (left) return;
        const s = Math.max(0, Math.min(100, Math.round(+r.score || 0)));
        res.innerHTML = "";
        opt.onResult(r, s, res);
        res.append(h("div.b1-acts", h("button.b1-btn.me", { onclick: playMine }, "▶ Nghe lại giọng mình")));
      } catch (e) {
        if (left) return;
        res.innerHTML = ""; res.append(h("div.b1-msg.bad", e.message), h("div.b1-acts", h("button.b1-btn.send", { onclick: grade }, "📤 Gửi chấm lại"), h("button.b1-link", { onclick: () => { res.innerHTML = ""; opt.onSkip && opt.onSkip(); } }, "⏭ Xem câu mẫu")));
      } finally { clearInterval(tick); if (!left) { busy = false; recB.disabled = false; } }
    }
    box._leave = () => { left = true; box._stop = null; if (Z.recording()) Z.recStop(); };
    return box;
  }

  /* ---------- công thức đã học (thẻ nhỏ, mở ra khi cần) ---------- */
  function formulaCard(open) {
    const d = h("details.tr-formula" + (open ? "" : ""), { open: !!open },
      h("summary", "📌 Công thức đã học (bấm để mở)"),
      h("div.tr-fgrid",
        h("div", h("b", "Đánh vần 2 bước"), h("span", "1. Khẩu hình: thanh mẫu + vận mẫu (h + ao = hao)"), h("span", "2. Thanh điệu: đếm từ thanh 1 lên (hao1, hao2, hao3 → hǎo)")),
        h("div", h("b", "Câu hỏi có/không"), h("span", "Câu kể + ma (không?)"), h("span", "nǐ xǐhuan yú. (bạn thích cá) → nǐ xǐhuan yú ma? (bạn thích cá không?)")),
        h("div", h("b", "Trả lời"), h("span", "Lặp lại từ chính: xǐhuan (thích) / bù xǐhuan (không thích)"), h("span", "wǒ bù xǐhuan yú. (tôi không thích cá)")),
        h("div", h("b", "bù và méi"), h("span", "bù (không): thích, biết, bận, hiểu…"), h("span", "méi (chưa): việc chưa xảy ra; méiyǒu: không có")),
        h("div", h("b", "le cuối câu"), h("span", "Việc đã xảy ra: wǒ chīfàn le. (tôi ăn cơm rồi)"), h("span", "Chưa làm thì bỏ le: wǒ méi chīfàn. (tôi chưa ăn cơm)")),
        h("div", h("b", "Hai thanh 3 liền nhau"), h("span", "Chữ đầu đọc thành thanh 2"), h("span", "nǐ hǎo (xin chào) → đọc ní hǎo"))));
    return d;
  }

  /* ================= 🗣 Nói & dịch ================= */
  const MODES = [
    ["phanxa", "💬", "Nói chuyện phản xạ", "Nghe bạn hỏi, bấm nói câu trả lời"],
    ["xep", "🧱", "Xếp câu", "Đọc tiếng Việt, xếp thẻ pinyin thành câu"],
    ["noi", "🗣", "Nói câu", "Đọc tiếng Việt, nói bằng tiếng Trung"],
    ["nghe", "👂", "Nghe hiểu", "Nghe câu, chọn nghĩa tiếng Việt"],
    ["tron", "🎲", "Trộn tất cả", "Mỗi câu một dạng"]
  ];
  function dichView(box, l, opt) {
    opt = opt || {};
    box.innerHTML = "";
    box.append(formulaCard(false));
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "🗣"), h("div", h("h3", "Nói & dịch"), h("p.b1-sub", "Chỉ dùng từ và mẫu câu đã học ở Bài 1. Mỗi lượt 10 câu, câu sai sẽ quay lại sau vài câu khác."))),
      h("div.b1-modes", MODES.map(([k, ico, t, d]) => h("button.b1-mode" + (k === "phanxa" ? ".hot" : ""), { onclick: () => run(box, l, k, null, () => dichView(box, l)) }, h("span.b1-mode-ico", ico), h("b", t), h("small", d))))));
  }
  /** chạy một lượt. pat: chỉ lấy câu của một mẫu (từ tab Ngữ pháp) */
  function run(box, l, mode, pat, back, title) {
    box.innerHTML = "";
    const pool = Array.isArray(pat) ? pat : pat ? BANK.filter(x => x.pat === pat || (pat === "mei" && /méi/.test(x.py)) || (pat === "bu" && /\bbù\b/.test(x.py)) || (pat === "bumei" && /\bbù\b|méi/.test(x.py))) : BANK;
    const weight = x => { const p = l.prog && l.prog[x.id]; return (p ? p.b : -1) + Math.random() * 2.5; };   // câu chưa làm / hay sai ra trước
    const pickItems = n => pool.slice().sort((a, b) => weight(a) - weight(b)).slice(0, n);
    const kinds = ["phanxa", "xep", "noi", "nghe"];
    const qsOf = () => {
      const list = [];
      if (mode === "phanxa") shuffle(QS.slice()).slice(0, 10).forEach(q => list.push({ k: "phanxa", q }));
      else pickItems(10).forEach((x, i) => list.push({ k: mode === "tron" ? (i % 4 === 0 ? "phanxa" : kinds[i % 4]) : mode, x }));
      list.forEach(q => { if (q.k === "phanxa" && !q.q) q.q = shuffle(QS.filter(z => !pat || z.ans.some(a => a.pat === pat)).concat([]))[0] || shuffle(QS)[0]; });
      return shuffle(list);
    };
    let qs = qsOf(), i = 0, right = 0, tries = 0;
    const back2 = () => { leave(); back(); };
    const head = h("div.b1-qtop", h("button.b1-link", { onclick: back2 }, "← Chọn dạng khác"), h("b", title || (MODES.find(m => m[0] === mode) || []).slice(1, 3).join(" ")));
    const stage = h("div.b1-quiz");
    box.append(head, h("section.b1-card", stage));
    let cur = null;
    function leave() { Z.stopAudio(); if (cur && cur._leave) cur._leave(); }
    const hist = [];
    function draw() {
      leave(); stage.innerHTML = "";
      if (i >= qs.length) {
        const pct = tries ? Math.round(100 * right / tries) : 0; if (pct >= 80 && L.confetti) L.confetti(70); Z.flush();
        stage.append(h("div.b1-done", h("div.b1-done-n", right + "/" + tries), h("p", pct >= 80 ? "Giỏi quá! jiāyóu (cố lên)!" : pct >= 50 ? "Ổn rồi, làm thêm một lượt cho chắc nhé." : "Không sao, mở 📌 Công thức đã học rồi thử lại nhé."),
          h("div.b1-acts.center", h("button.b1-submit", { onclick: () => { qs = qsOf(); i = 0; right = 0; tries = 0; hist.length = 0; draw(); } }, "🔁 Lượt mới (xáo câu khác)"), h("button.b1-btn", { onclick: back2 }, "Chọn dạng khác"))));
        return;
      }
      const q = qs[i], foot = h("div.b1-qfoot");
      hist.push(i);
      stage.append(h("div.b1-qbar", h("i", { style: "width:" + Math.round(100 * i / qs.length) + "%" })),
        h("div.tr-nav", h("button.b1-link", { disabled: hist.length < 2, onclick: () => { hist.pop(); i = hist.pop(); draw(); } }, "◀ Câu trước"), h("span.b1-qcount", (i + 1) + " / " + qs.length), h("button.b1-link", { onclick: () => { i++; draw(); } }, "Bỏ qua ▶")));
      const nextB = () => h("button.b1-submit", { onclick: () => { i++; draw(); } }, i + 1 < qs.length ? "Câu tiếp →" : "Xem kết quả");
      const again = (x) => { if ((x._again = (x._again || 0) + 1) <= 2) qs.splice(Math.min(qs.length, i + 4), 0, Object.assign({}, x)); };   // sai: quay lại sau 3 câu khác
      const done = (ok, x, markItem) => { tries++; if (ok) right++; else again(x); if (markItem) Z.mark(l, markItem, ok); };
      const reveal = (x, extra) => h("div.b1-reveal.tr-rev", h("div.tr-revrow", Z.tonePy(x.py), h("button.b1-play", { onclick: () => say(l, x) }, "🔊"), starBtn(l, x)), h("span", x.vi), extra || null);
      prefetch(l, qs.slice(i, i + (q.k === "phanxa" || q.k === "nghe" ? 2 : 1)).map(z => z.k === "phanxa" ? z.q.q : z.x));   // tạo sẵn giọng câu này (và câu sau nếu là dạng nghe)

      if (q.k === "phanxa") {
        const Qx = q.q, qx = Qx.q;
        const hidden = h("div.tr-hidden", h("button.b1-link", { onclick: e => { e.currentTarget.parentNode.replaceWith(h("div.tr-peek", Z.tonePy(qx.py), h("small", qx.vi))); } }, "👀 Không nghe ra? Xem câu hỏi"));
        cur = speakBox(l, {
          target: { hz: Qx.ans.map(a => bareHz(a.hz)).join(" / ").slice(0, 40), py: Qx.ans.map(a => a.py.replace(/[.!?]/g, "")).join(" / ").slice(0, 80), vi: ("Trả lời “" + qx.vi + "”: nói MỘT trong các câu này").slice(0, 80) },
          maxSec: 6, label: "🎙 Bấm để trả lời",
          onResult: (r, s, res) => {
            const f = fits(Qx, r.heard || ""), good = f.ok;
            done(good, q, qx);
            res.append(h("div.tr-fit." + (good ? "ok" : "no"), good ? "✓ Trả lời đúng ý câu hỏi" : "✗ Câu trả lời chưa khớp câu hỏi"),
              h("div.b1-fb-line", r.verdict || ""), r.heard ? h("div.b1-fb-line.muted", "Gemini nghe thành: ", h("b", r.heard)) : null);
            showModel();
          },
          onSkip: () => { done(false, q, qx); showModel(); }
        });
        function showModel() {
          if (stage.querySelector(".tr-model")) return;
          const hid = stage.querySelector(".tr-hidden"); if (hid) hid.replaceWith(h("div.tr-peek", Z.tonePy(qx.py), h("small", qx.vi)));
          foot.append(h("div.tr-model", h("div.b1-qq", "Câu trả lời mẫu"), Qx.ans.map(a => reveal(a))), nextB());
        }
        const st = h("small.tr-src", "Bấm để nghe lại");
        stage.append(h("div.tr-friend", h("span.tr-ava", "🐼"), h("div", h("b", "Gấu Trúc hỏi bạn"), h("small", "Nghe rồi bấm 🎙 trả lời bằng tiếng Trung, nói tự nhiên như nói chuyện."))),
          h("div.b1-qbig", h("button.b1-play.big", { onclick: () => say(l, qx, st) }, "🔊"), st), hidden, cur, foot);
        say(l, qx, st);
        return;
      }
      const x = q.x;
      if (q.k === "xep") {
        const want = toks(x.py), pool2 = want.slice();
        const extra = ["bù", "méi", "ma", "le", "wǒ", "nǐ", "méiyǒu", "xǐhuan", "yǒu"].filter(t => !want.includes(t));
        const pref = /\bbù\b/.test(x.py) ? ["méi"] : /méi/.test(x.py) ? ["bù"] : /\bma\b/.test(x.py) ? ["le"] : /\ble\b/.test(x.py) ? ["ma"] : [];
        pool2.push(...(pref.length ? pref : []), ...shuffle(extra.filter(t => !pref.includes(t))).slice(0, pref.length ? 1 : 2));
        const tiles = shuffle(pool2.map((t, k) => ({ t, k })));
        const ans = h("div.tr-ans"), bank = h("div.tr-tiles");
        let picked = [], checked = false;
        const paint = () => {
          ans.innerHTML = ""; bank.innerHTML = "";
          if (!picked.length) ans.append(h("span.tr-ph", "Bấm các thẻ bên dưới theo đúng thứ tự"));
          picked.forEach((p, n) => ans.append(h("button.tr-tile.in", { disabled: checked, onclick: () => { picked.splice(n, 1); paint(); } }, Z.tonePy(p.t))));
          tiles.forEach(p => bank.append(h("button.tr-tile", { disabled: checked || picked.includes(p), onclick: () => { picked.push(p); paint(); } }, Z.tonePy(p.t))));
          chk.disabled = checked || !picked.length;
        };
        const chk = h("button.b1-submit", { onclick: () => {
          if (checked) return; checked = true;
          const ok = picked.map(p => normTok(p.t)).join(" ") === want.map(normTok).join(" ");
          done(ok, q, x); paint(); say(l, x);
          foot.append(h("div.b1-msg" + (ok ? ".good" : ".bad"), ok ? "✓ Chính xác!" : "Chưa đúng. Câu đúng là:"), reveal(x), nextB());
        } }, "Kiểm tra");
        stage.append(h("div.b1-qq", "Xếp thẻ thành câu tiếng Trung"), h("div.b1-qbig", h("div.b1-qvi", x.vi)), ans, bank, h("div.b1-acts", chk, h("button.b1-link", { onclick: () => { picked = []; paint(); } }, "↺ Xếp lại")), foot);
        paint();
      } else if (q.k === "noi") {
        cur = speakBox(l, {
          target: { hz: x.hz, py: x.py, vi: x.vi }, ref: () => refOf(l, x), maxSec: 7,
          onResult: (r, s, res) => { const ok = s >= 75; done(ok, q, x); res.append(h("div.b1-dscore." + B.scoreTone(s), h("b", s), h("span", ok ? "Đạt rồi!" : "Chưa đạt, câu này sẽ quay lại sau.")), B.feedback(r, s, l, x.py)); showModel(); },
          onSkip: () => { done(false, q, x); showModel(); }
        });
        function showModel() { if (!stage.querySelector(".tr-rev")) foot.append(reveal(x), nextB()); }
        stage.append(h("div.b1-qq", "Nói câu này bằng tiếng Trung"), h("div.b1-qbig", h("div.b1-qvi", x.vi)),
          h("div.tr-hidden", h("button.b1-link", { onclick: () => { showModel(); done(false, q, x); } }, "🤔 Chưa nghĩ ra? Xem đáp án")), cur, foot);
      } else if (q.k === "nghe") {
        const near = BANK.filter(y => y !== x && y.vi !== x.vi && (y.pat === x.pat || sim(y.py, x.py) >= 0.5));
        const opts = shuffle([x].concat(shuffle(near).slice(0, 3)).concat(shuffle(BANK.filter(y => y !== x && !near.includes(y))).slice(0, Math.max(0, 3 - near.length))));
        let picked = false;
        const wrap = h("div.b1-opts", opts.map(o => h("button.b1-opt", { onclick: e => {
          if (picked) return; picked = true; const ok = o === x; done(ok, q, x);
          e.currentTarget.classList.add(ok ? "ok" : "no"); [...wrap.children].forEach((b, k) => { if (opts[k] === x) b.classList.add("ok"); b.disabled = true; });
          foot.append(reveal(x), nextB());
        } }, o.vi)));
        const st = h("small.tr-src", "Bấm để nghe lại");
        stage.append(h("div.b1-qq", "Nghe câu này, nghĩa là gì?"), h("div.b1-qbig", h("button.b1-play.big", { onclick: () => say(l, x, st) }, "🔊"), st, h("div.b1-qpy", Z.tonePy(x.py))), wrap, foot);
        say(l, x, st);
      }
    }
    draw();
  }

  /* ================= 📖 Ngữ pháp =================
     Mỗi mẫu: công thức (pinyin + nghĩa) → giải thích 1-2 câu → câu biến đổi từng bước → ví dụ.
     Mọi pinyin đều kèm nghĩa tiếng Việt (nghĩa từng từ ngay dưới chữ). Không hiện chữ Hán. Ví dụ nào cũng có nút nghe. */
  const GL = { "wǒ": "tôi", "nǐ": "bạn", "xǐhuan": "thích", "yú": "cá", "ma": "không? (hỏi)", "máng": "bận", "dǒng": "hiểu", "chīfàn": "ăn cơm", "chī": "ăn",
    "le": "rồi", "bù": "không", "bu": "không", "méi": "chưa", "méiyǒu": "không có", "yǒu": "có", "qián": "tiền", "gǒu": "chó", "māo": "mèo", "shū": "sách",
    "huār": "hoa", "yīfu": "quần áo", "qīngcǎo": "cỏ xanh", "zhīdào": "biết", "tīng": "nghe", "de": "của", "māma": "mẹ", "bàba": "bố", "gēge": "anh trai",
    "yéye": "ông nội", "nǎinai": "bà nội", "lǎogōng": "chồng", "hǎo": "tốt, khỏe", "lǎoshī": "thầy, cô", "xièxie": "cảm ơn", "wéi": "alô", "fēng": "điên", "bǎobèi": "cục cưng",
    "zhè": "đây", "shì": "là", "tā": "anh ấy, cô ấy", "shéi": "ai", "jiějie": "chị gái", "dìdi": "em trai", "mèimei": "em gái", "lǎopó": "vợ", "érzi": "con trai", "nǚ'ér": "con gái", "jiā": "nhà, gia đình" };
  const glossOf = (l, t) => { const k = normTok(t); if (GL[k]) return GL[k]; const w = l.words.find(w => !w.key && normTok(w.py) === k); return w ? String(w.vi).split(/[,(;]/)[0].trim().toLowerCase() : ""; };
  /** câu theo từng chữ: pinyin to, nghĩa nhỏ ngay dưới, rồi nghĩa cả câu */
  function il(l, x) {
    return h("div.gp-il", h("div.gp-toks", toks(x.py).map(t => h("span.gp-t", Z.tonePy(t), h("small", glossOf(l, t) || " ")))),
      h("div.gp-vi", x.vi, x.note ? h("span.gp-note", " · " + x.note) : null),
      x.say ? h("div.gp-say", "Khi nói đọc là: ", Z.tonePy(x.say)) : null);
  }
  /** một câu ví dụ: nút nghe + câu theo từng chữ + nút lưu */
  function exRow(l, x) {
    const st = h("small.tr-src");
    return h("div.gp-ex", h("div.gp-play", h("button.b1-play", { "aria-label": "Nghe", onclick: () => say(l, x, st) }, "🔊")), h("div.grow", il(l, x), st), starBtn(l, x));
  }
  const W = (py, vi) => ({ w: py, vi }), SL = t => ({ s: t }), OP = t => ({ o: t });
  /** công thức: ô xám = chỗ thay từ của mình, ô màu = từ cố định (pinyin + nghĩa) */
  /** chữ Hán của các từ cố định trong công thức (để đọc được từng ô) */
  const PYHZ = { "zhè": "这", "shì": "是", "wǒ": "我", "tā": "他", "shéi": "谁", "nǐ": "你", "yǒu": "有", "ma": "吗", "xǐhuan": "喜欢", "bù": "不", "bu": "不",
    "méi": "没", "méiyǒu": "没有", "le": "了", "tīng": "听", "dǒng": "懂", "de": "的" };
  const fx = ws => ({ id: "fx_" + ws.map(p => PYHZ[p.w]).join(""), hz: ws.map(p => PYHZ[p.w]).join(""), py: ws.map(p => p.w).join(" "), vi: ws.map(p => p.vi).join(" ") });
  /** công thức: ô xám = chỗ thay từ của mình, ô màu = từ cố định (pinyin + nghĩa).
      Có l thì bấm từng ô để nghe, và nút "Ghép" đọc dần: zhè → zhè shì → zhè shì wǒ → câu ví dụ đầy đủ */
  function formula(parts, l, cands) {
    if (!l) return h("div.gp-f", parts.map(p => p.s ? h("span.gp-slot", p.s) : p.o ? h("span.gp-op", p.o) : h("span.gp-w", Z.tonePy(p.w), h("small", p.vi))));
    const chips = parts.map(p => p.s ? h("span.gp-slot", p.s) : p.o ? h("span.gp-op", p.o)
      : PYHZ[p.w] ? h("button.gp-w.gp-wb", { title: "Bấm để nghe", onclick: e => { const b = e.currentTarget; b.classList.add("on"); Promise.resolve(say(l, fx([p]))).finally(() => b.classList.remove("on")); } }, Z.tonePy(p.w), h("small", p.vi))
      : h("span.gp-w", Z.tonePy(p.w), h("small", p.vi)));
    // nhóm từ cố định liền nhau (ngắt ở ô trống, dấu → hoặc ?) để ghép dần
    const groups = []; let cur = [];
    parts.forEach((p, i) => { if (p.w && PYHZ[p.w]) cur.push(i); else if ((p.s || (p.o && /[→?]/.test(p.o))) && cur.length) { groups.push(cur); cur = []; } });
    if (cur.length) groups.push(cur);
    const steps = [];
    groups.forEach(g => g.forEach((_, k) => steps.push(g.slice(0, k + 1))));
    if (!steps.length) return h("div.gp-f", chips);
    // câu ví dụ đầy đủ đọc cuối cùng: câu có đủ các từ cố định; không có thì các câu khớp nhiều nhất (vd. câu hỏi + câu trả lời)
    const need = [...new Set(parts.filter(p => p.w && PYHZ[p.w]).map(p => p.w))];
    const scored = (cands || []).filter(x => x && x.py).map(x => { const t = toks(x.py).map(normTok); return { x, n: need.filter(w => t.includes(w)).length }; });
    const top = Math.max(0, ...scored.map(z => z.n));
    const full = top === need.length ? scored.filter(z => z.n === top).slice(0, 1).map(z => z.x) : top ? scored.filter(z => z.n === top).slice(0, 2).map(z => z.x) : [];
    let busy = false;
    const st = h("small.gp-fst");
    const play = async b => {
      if (busy) return; busy = true; b.disabled = true;
      try {
        for (const idx of steps) {
          chips.forEach((c, i) => c.classList && c.classList.toggle("on", idx.includes(i)));
          st.textContent = idx.map(i => parts[i].w).join(" ");
          await say(l, fx(idx.map(i => parts[i]))); await new Promise(r => setTimeout(r, 350));
        }
        chips.forEach(c => c.classList && c.classList.remove("on"));
        for (const x of full) { st.textContent = x.py; await say(l, x); await new Promise(r => setTimeout(r, 350)); }
      } catch (e) { } finally { busy = false; b.disabled = false; setTimeout(() => { st.textContent = ""; chips.forEach(c => c.classList && c.classList.remove("on")); }, 1200); }
    };
    return h("div.gp-f", chips, h("button.b1-btn.gp-ghep", { onclick: e => play(e.currentTarget) }, "🔊 Ghép từng phần"), st);
  }
  /** câu ví dụ: lấy trong kho câu (giữ khóa giọng đọc), hoặc câu riêng {hz, py, vi} */
  const X = (hz, extra) => { const b = it(hz); return Object.assign({}, b || { id: "gp_" + bareHz(hz), hz, py: "", vi: "" }, extra || {}); };
  const C = (hz, py, vi, extra) => Object.assign({ id: "gp_" + bareHz(hz), hz, py, vi }, extra || {});
  const G = [
    { pat: "ma", nav: "ma: hỏi “… không?”", t: "Hỏi “… không?” bằng ma",
      use: "Dùng khi muốn hỏi có hay không, như “Bạn bận không?”.",
      f: [[SL("Câu kể"), OP("+"), W("ma", "không? (hỏi)")]],
      p: ["Lấy một câu kể, thêm ma vào cuối là thành câu hỏi. Thứ tự các từ giữ nguyên.", "Trả lời: nhắc lại từ chính. Có thì nói từ đó, không thì thêm bù (không) phía trước."],
      steps: [[["Câu kể", C("你忙", "nǐ máng.", "Bạn bận.")], ["Thêm ma: thành câu hỏi", X("你忙吗")], ["Trả lời “không”", X("我不忙")]],
        [["Câu kể", C("你喜欢鱼", "nǐ xǐhuan yú.", "Bạn thích cá.")], ["Thêm ma: thành câu hỏi", X("你喜欢鱼吗")], ["Trả lời “không”", X("我不喜欢鱼")]]],
      ex: ["你懂吗", "你吃饭了吗", "你有钱吗", "你喜欢我吗"] },
    { pat: "bu", nav: "bù: không", t: "bù: không",
      use: "Dùng để nói “không” với việc bây giờ, thói quen, sở thích, cảm nghĩ.",
      f: [[W("bù", "không"), OP("+"), SL("động từ / tính từ")]],
      p: ["bù đứng ngay trước từ muốn phủ định: xǐhuan (thích) → bù xǐhuan (không thích).", "bù đọc thanh 4. Đứng trước một chữ cũng thanh 4 thì đọc thành bú."],
      steps: [[["Câu kể", C("我喜欢鱼", "wǒ xǐhuan yú.", "Tôi thích cá.")], ["Thêm bù trước xǐhuan", X("我不喜欢鱼")]]],
      ex: ["我不知道", "我不懂", "我不忙"] },
    { pat: "mei", nav: "méi, méiyǒu: chưa, không có", t: "méi và méiyǒu: chưa, không có",
      use: "Dùng để nói việc chưa làm hoặc đã không làm, và để nói “không có”.",
      f: [[W("méi", "chưa"), OP("+"), SL("việc (động từ)")], [W("méiyǒu", "không có"), OP("+"), SL("vật")]],
      p: ["Câu có méi thì bỏ le ở cuối: wǒ chīfàn le (tôi ăn cơm rồi) → wǒ méi chīfàn (tôi chưa ăn cơm).", "“Có” là yǒu. “Không có” luôn là méiyǒu, không bao giờ nói bù yǒu."],
      steps: [[["Câu kể", X("我吃饭了")], ["Chưa làm: dùng méi, bỏ le", X("我没吃饭")]], [["Câu kể", C("我有钱", "wǒ yǒu qián.", "Tôi có tiền.")], ["Không có: méiyǒu", X("我没有钱")]]],
      ex: ["你有狗吗", "我没有书"] },
    { pat: "bumei", nav: "bù hay méi?", t: "bù hay méi? Cách chọn", cmp: true,
      use: "Cả hai đều dịch là “không”. Tự hỏi một câu là chọn được." },
    { pat: "le", nav: "le: … rồi", t: "le cuối câu: … rồi",
      use: "Dùng để báo một việc đã xảy ra, giống chữ “rồi” trong tiếng Việt.",
      f: [[SL("Câu kể"), OP("+"), W("le", "rồi")], [SL("Câu kể"), OP("+"), W("le", "rồi"), OP("+"), W("ma", "không? (hỏi)")]],
      p: ["le đặt cuối câu, đọc nhẹ và ngắn.", "Thêm ma sau le là thành câu hỏi “… chưa?”. Trả lời “chưa” thì dùng méi và bỏ le."],
      steps: [[["Đã xảy ra", X("我吃饭了")], ["Hỏi “… chưa?”", X("你吃饭了吗")], ["Trả lời “chưa”", X("我没吃饭")]]],
      ex: ["我懂了", "我知道了", "你疯了"] },
    { pat: "tbd", nav: "tīng bu dǒng", t: "tīng bu dǒng: nghe không hiểu",
      use: "Dùng khi người ta nói mà mình nghe không ra.",
      f: [[W("tīng", "nghe"), OP("+"), W("bu", "không"), OP("+"), W("dǒng", "hiểu")]],
      p: ["bu ở giữa đọc nhẹ, nhanh.", "Khác với wǒ bù dǒng (tôi không hiểu), nói chung chung là không hiểu một việc."],
      ex: [["我听不懂", { note: "nghe không ra người ta nói gì" }], ["我不懂", { note: "không hiểu một việc, một ý" }], ["我懂了", { note: "đã hiểu sau khi được giải thích" }]] },
    { pat: "xh", nav: "xǐhuan: thích", t: "xǐhuan: thích",
      use: "Dùng để nói ai thích vật gì hoặc thích làm gì.",
      f: [[SL("Người"), OP("+"), W("xǐhuan", "thích"), OP("+"), SL("vật hoặc việc")]],
      p: ["Sau xǐhuan có thể là một vật: xǐhuan yú (thích cá), hoặc một việc: xǐhuan chī yú (thích ăn cá).", "Chữ huan đọc nhẹ: xǐhuan."],
      ex: ["我喜欢你", "我喜欢吃鱼", "妈妈喜欢衣服"] },
    { pat: "de", nav: "de: của", t: "de: của",
      use: "Dùng để nói đồ vật, người thân là của ai.",
      f: [[SL("Người sở hữu"), OP("+"), W("de", "của"), OP("+"), SL("vật / người")]],
      p: ["Thứ tự ngược với tiếng Việt: người sở hữu đứng trước. wǒ de māma = mẹ của tôi.", "Với người thân, khi nói thường bỏ de: wǒ māma (mẹ tôi)."],
      ex: ["我的妈妈", "我的爸爸", "我的哥哥"] },
    { pat: "tone", nav: "Hai thanh 3 liền nhau", t: "Hai thanh 3 liền nhau",
      use: "Khi nói, chữ thanh 3 đứng trước một chữ thanh 3 khác đọc thành thanh 2.",
      f: [[SL("thanh 3"), OP("+"), SL("thanh 3"), OP("→ đọc"), SL("thanh 2"), OP("+"), SL("thanh 3")]],
      p: ["Pinyin vẫn viết dấu gốc, chỉ khi nói mới đổi.", "Thanh nhẹ: chữ sau của từ lặp (māma, xièxie) và các chữ ma, le, de đọc ngắn, nhẹ."],
      ex: [["你好", { say: "ní hǎo" }], ["我喜欢你", { say: "wó xǐhuan nǐ" }], ["老师好", { note: "không đổi, vì shī là thanh 1" }]] }
  ];
  /* bù hay méi: hai thẻ so sánh + bài chọn nhanh */
  const BM = [
    { k: "bù", vi: "không", use: ["việc bây giờ, thói quen", "sở thích, cảm nghĩ: thích, biết, hiểu, bận"], f: [W("bù", "không"), OP("+"), SL("động từ / tính từ")], ex: ["我不喜欢鱼", "我不知道"] },
    { k: "méi", vi: "chưa, không có", use: ["việc chưa xảy ra hoặc đã không xảy ra", "“không có”: luôn là méiyǒu"], f: [W("méi", "chưa"), OP("+"), SL("việc")], ex: ["我没吃饭", "我没有钱"] }
  ];
  const BMQ = [["我不喜欢鱼", "bù", "thích là sở thích, nên dùng bù"], ["我没吃饭", "méi", "chưa ăn là việc chưa xảy ra, nên dùng méi"], ["我没有钱", "méi", "“không có” luôn là méiyǒu"],
    ["我不知道", "bù", "biết là việc bây giờ, nên dùng bù"], ["我不忙", "bù", "bận là trạng thái bây giờ, nên dùng bù"], ["我没有狗", "méi", "“không có” luôn là méiyǒu"]];
  function cmpBlock(l) {
    const cards = h("div.gp-cmp", BM.map(c => h("div.gp-side", h("div.gp-sideh", Z.tonePy(c.k), h("span", c.vi)), h("div.gp-lab", "Dùng cho"),
      h("ul.gp-uses", c.use.map(u => h("li", u))), h("div.gp-lab", "Công thức"), formula(c.f, l, c.ex.map(z => X(z))), h("div.gp-lab", "Ví dụ"), c.ex.map(z => exRow(l, X(z))))));
    const rule = h("div.gp-rule", h("b", "Tự hỏi: "), "việc này chưa xảy ra, hay mình đang nói “không có”? Đúng thì dùng ", Z.tonePy("méi"), ". Còn lại dùng ", Z.tonePy("bù"), ".");
    // bài chọn nhanh
    const qbox = h("div.gp-quiz"), qs = shuffle(BMQ.slice()); let n = 0, ok = 0;
    function drawQ() {
      qbox.innerHTML = "";
      if (n >= qs.length) { qbox.append(h("div.gp-qdone", "Đúng " + ok + "/" + qs.length + (ok === qs.length ? ". Giỏi quá!" : ". Làm lại để nhớ chắc hơn nhé."), h("button.b1-link", { onclick: () => { qs.sort(() => Math.random() - .5); n = 0; ok = 0; drawQ(); } }, "↺ Làm lại"))); return; }
      const [hz, ans, why] = qs[n], x = X(hz), tk = toks(x.py), pos = tk.findIndex(t => /^(bù|méi|méiyǒu)$/.test(normTok(t)));
      const blank = tk.map((t, j) => j === pos ? h("span.gp-blank", normTok(t) === "méiyǒu" ? "___yǒu" : "___") : h("span.gp-t", Z.tonePy(t), h("small", glossOf(l, t))));
      const res = h("div.gp-qres");
      const pick = (k, b) => {
        if (res.childNodes.length) return; const good = k === ans; if (good) ok++;
        b.classList.add(good ? "ok" : "no"); [...btns.children].forEach(e => { e.disabled = true; if (e.dataset.k === ans) e.classList.add("ok"); });
        res.append(h("div.b1-msg" + (good ? ".good" : ".bad"), (good ? "✓ Đúng. " : "Chưa đúng. ") + cap(why) + "."), exRow(l, x), h("button.b1-submit", { onclick: () => { n++; drawQ(); } }, n + 1 < qs.length ? "Câu tiếp ▶" : "Xem kết quả"));
        say(l, x);
      };
      const btns = h("div.gp-qbtns", ["bù", "méi"].map(k => h("button.b1-opt", { "data-k": k, onclick: e => pick(k, e.currentTarget) }, Z.tonePy(k))));
      qbox.append(h("div.gp-qn", "Câu " + (n + 1) + "/" + qs.length + ": chọn bù hay méi"), h("div.gp-toks.big", blank), h("div.gp-vi", x.vi), btns, res);
    }
    drawQ();
    return [cards, rule, h("div.gp-lab.top", "Thử nhanh"), qbox];
  }
  function nguphapView(box, l) {
    box.innerHTML = "";
    const nav = h("div.tr-gnav", G.map((g, k) => h("a", { href: "javascript:void 0", onclick: () => { const el = box.querySelector("#tr-g" + k); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); } }, g.nav)));
    box.append(h("section.b1-card", h("div.b1-step", h("span.b1-num", "📖"), h("div", h("h3", "Ngữ pháp đã học"),
      h("p.b1-sub", "Mỗi mẫu có công thức, giải thích ngắn, rồi ví dụ. Chữ nhỏ dưới mỗi từ là nghĩa tiếng Việt. Bấm 🔊 để nghe."))), nav));
    const all = [];
    G.forEach((g, k) => {
      const exs = (g.ex || []).map(e => Array.isArray(e) ? X(e[0], e[1]) : X(e)).filter(x => x.py);
      const stepsEl = (g.steps || []).map(ch => h("div.gp-steps", ch.map(([lab, x], j) => { all.push(x); return [j ? h("div.gp-arrow", "↓") : null, h("div.gp-step", h("div.gp-lab", lab), exRow(l, x))]; })));
      exs.forEach(x => all.push(x));
      box.append(h("section.b1-card.gp", { id: "tr-g" + k },
        h("h3", g.t), h("p.gp-use", g.use),
        g.cmp ? cmpBlock(l) : [
          h("div.gp-box", h("div.gp-lab", "Công thức"), g.f.map(f => formula(f, l, (g.steps || []).flat().map(z => z[1]).concat(exs)))),
          h("div.gp-why", g.p.map(t => h("p", t))),
          stepsEl.length ? [h("div.gp-lab.top", "Từng bước"), stepsEl] : null,
          exs.length ? [h("div.gp-lab.top", "Thêm ví dụ"), h("div.gp-exs", exs.map(x => exRow(l, x)))] : null],
        h("div.b1-acts", h("button.b1-btn.teach", { onclick: () => practise(g, "xep") }, "🧱 Dịch theo mẫu này"), h("button.b1-btn", { onclick: () => practise(g, "noi") }, "🗣 Nói theo mẫu này"))));
    });
    BM.forEach(c => c.ex.forEach(z => all.push(X(z))));
    function practise(g, mode) { window.scrollTo(0, 0); run(box, l, mode, g.pat, () => nguphapView(box, l), "📖 " + g.t); }
    // tải sẵn giọng đọc các ví dụ trên trang (giọng đã có thì tải file; chưa có thì Gemini đọc từng câu một)
    setTimeout(() => warmList(l, all, box), 1200);
  }
  async function warmList(l, list, anchor) {
    const seen = new Set(), xs = list.filter(x => x && x.hz && !seen.has(bareHz(x.hz)) && seen.add(bareHz(x.hz)));
    for (const x of xs) { if (!anchor.isConnected) return; const r = ready(l, x), w = r && r.w, f = w && (w.clip ? w.clip.f : w.ai); if (f && !Z.bufCache.has(f)) { try { await Z.fileBuf(f); } catch (e) { } } }
    for (const x of xs) {
      if (!anchor.isConnected) return; if (ready(l, x)) continue;
      const wo = Z.waitOn; Z.waitOn = () => { }; let p; try { p = makeVoice(l, x); } finally { Z.waitOn = wo; }
      try { await p; } catch (e) { return; }
    }
  }

  /* ================= ⭐ Từ điển ================= */
  const fold = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/[^a-z0-9ü\u4e00-\u9fff]/g, "");
  function tudienView(box, l) {
    box.innerHTML = "";
    const all = () => {
      const seen = new Set(), out = [];
      l.words.concat(l.sentences).filter(w => !w.key && w.hz && w.vi).forEach(w => { const k = bareHz(w.hz); if (seen.has(k)) return; seen.add(k); out.push({ x: w, d: w.day || 1, kind: bareHz(w.hz).length > 3 || /[!?.]/.test(w.py) ? "câu" : "từ" }); });
      BANK.forEach(x => { const k = bareHz(x.hz); if (seen.has(k)) return; seen.add(k); out.push({ x, d: 0, kind: "câu" }); });
      return out;
    };
    let filter = "saved", q = "";
    const inp = h("input.sp-in.tr-search", { type: "search", placeholder: "Tìm: pinyin (ni hao), nghĩa (cảm ơn)…", autocomplete: "off", autocapitalize: "off", spellcheck: false, oninput: () => { q = inp.value; draw(); } });
    const chips = h("div.tr-chips"), list = h("div.tr-list"), drill = h("div");
    const F = [["saved", "⭐ Đã lưu"], ["all", "Tất cả"], ["1", "Ngày 1"], ["2", "Ngày 2"], ["3", "Ngày 3"], ["0", "Câu ghép thêm"]];
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "⭐"), h("div", h("h3", "Từ điển"), h("p.b1-sub", "Mọi từ và câu đã học. Gặp từ khó ở bất cứ đâu, bấm ☆ để lưu, rồi vào đây ôn riêng. Danh sách lưu theo bài nên iPad, iPhone và Mac đều thấy."))),
      inp, chips, list), drill);
    function draw() {
      const sv = saved(l);
      chips.innerHTML = "";
      F.forEach(([k, t]) => chips.append(h("button.b1-chip" + (filter === k ? ".on" : ""), { onclick: () => { filter = k; draw(); } }, t + (k === "saved" ? " (" + sv.length + ")" : ""))));
      const fq = fold(q);
      let rows = filter === "saved" ? sv.map(s => ({ x: lessonItem(l, s) || byHz.get(s.k) || s, d: -1 })) : all().filter(r => filter === "all" || String(r.d) === filter);
      if (fq) rows = rows.filter(r => [r.x.py, r.x.vi, r.x.hz].some(v => fold(v).includes(fq)));
      list.innerHTML = "";
      if (!rows.length) list.append(h("div.tr-empty", filter === "saved" && !q ? "Chưa lưu từ nào. Bấm ☆ cạnh một từ hoặc câu (trong bài học, bài luyện, ngữ pháp hay ở đây) để lưu." : "Không tìm thấy. Thử gõ pinyin không dấu, ví dụ: xie xie."));
      if (rows.length) list.append(h("div.tr-thead", h("span", "STT"), h("span", "Hình"), h("span", "Pinyin"), h("span", "Nghĩa"), h("span", "Nghe"), h("span")));
      rows.slice(0, 200).forEach((r, i) => list.append(h("div.tr-row.tr-trow",
        h("span.b1-vn", i + 1),
        l.words.includes(r.x) && B.picCell ? B.picCell(l, r.x) : h("span.b1-vpic.none"),
        h("div.tr-rpy", Z.tonePy(r.x.py), r.x.clip ? h("em.tr-src", "giọng thầy") : null),
        h("span.tr-rvi", r.x.vi),
        h("button.b1-play", { onclick: () => say(l, r.x) }, "🔊"),
        starBtn(l, r.x))));
      drill.innerHTML = "";
      if (sv.length) {
        const items = sv.map(s => lessonItem(l, s) || byHz.get(s.k) || Object.assign({ id: "sv_" + s.k }, s));
        drill.append(h("section.b1-card",
          h("div.b1-step", h("span.b1-num", "🔁"), h("div", h("h3", "Ôn từ đã lưu (" + sv.length + ")"), h("p.b1-sub", "Nghe, bấm nói, Gemini chấm từng từ. Hoặc làm bài nhanh trộn nhiều dạng."))),
          h("div.b1-acts", h("button.b1-submit", { onclick: () => quick(items) }, "🎲 Luyện nhanh từ đã lưu")),
          B.practiceGroup("Đọc theo", "Bấm 🔊 nghe mẫu, rồi 🎙 thu âm và nộp chấm", items.slice(0, 30).map(w => B.practiceRow(l,
            { id: w.id, hz: w.hz, py: w.py, vi: w.vi, ref: () => refOf(l, w), play: () => say(l, w) },
            h("div.b1-item.word", h("div.b1-wtxt", Z.tonePy(w.py), h("span.b1-vi", w.vi))))))));
      }
    }
    function quick(items) {
      window.scrollTo(0, 0); box.innerHTML = "";
      const its = items.map(w => Object.assign({ id: w.id || "sv_" + bareHz(w.hz) }, w));
      B.quiz(box, l, its, "mix", () => tudienView(box, l), { kinds: its.length >= 4 ? ["hz2vi", "vi2hz", "listen", "type"] : ["hz2vi", "listen", "type"], title: ["⭐", "Từ đã lưu"], n: Math.min(10, Math.max(4, its.length)) });
    }
    draw();
  }


  /* ================= 👪 Theo chủ đề =================
     Từ của buổi học xếp theo chủ đề, thêm vài từ mới cùng chủ đề và vài mẫu câu giới thiệu.
     Chỉ pinyin + nghĩa (chưa học chữ Hán). Thêm chủ đề mới: thêm một mục vào TOPICS. */
  const TOPICS = [
    { k: "giadinh", ico: "👪", t: "Gia đình",
      use: "Nói về người thân và giới thiệu gia đình mình.",
      learned: [["妈妈", "māma", "mẹ"], ["爸爸", "bàba", "bố"], ["哥哥", "gēge", "anh trai"], ["爷爷", "yéye", "ông nội"], ["奶奶", "nǎinai", "bà nội"], ["老公", "lǎogōng", "chồng"]],
      added: [["姐姐", "jiějie", "chị gái"], ["弟弟", "dìdi", "em trai"], ["妹妹", "mèimei", "em gái"], ["老婆", "lǎopó", "vợ"], ["儿子", "érzi", "con trai"], ["女儿", "nǚ'ér", "con gái"], ["家", "jiā", "nhà, gia đình"]],
      pats: [
        { t: "Giới thiệu thành viên gia đình", f: [W("zhè", "đây"), W("shì", "là"), W("wǒ", "tôi"), OP("+"), SL("thành viên")],
          p: "Giới thiệu người thân thì nói wǒ māma (mẹ tôi), bỏ de cho tự nhiên.",
          ex: [C("这是我妈妈", "zhè shì wǒ māma.", "Đây là mẹ tôi."), C("这是我老婆", "zhè shì wǒ lǎopó.", "Đây là vợ tôi.")] },
        { t: "Hỏi người đó là ai", f: [W("tā", "anh ấy, cô ấy"), W("shì", "là"), W("shéi", "ai"), OP("?  →"), W("tā", "anh ấy, cô ấy"), W("shì", "là"), W("wǒ", "tôi"), OP("+"), SL("thành viên")],
          p: "Câu hỏi có shéi (ai) thì không thêm ma. Trả lời: thay shéi bằng wǒ + thành viên.",
          ex: [C("他是谁", "tā shì shéi?", "Anh ấy là ai?"), C("他是我哥哥", "tā shì wǒ gēge.", "Anh ấy là anh trai tôi.")] },
        { t: "Hỏi có anh chị em không", f: [W("nǐ", "bạn"), W("yǒu", "có"), OP("+"), SL("thành viên"), OP("+"), W("ma", "không? (hỏi)")],
          p: "Trả lời có: wǒ yǒu …  Không có: wǒ méiyǒu … (không bao giờ nói bù yǒu).",
          ex: [C("你有弟弟吗", "nǐ yǒu dìdi ma?", "Bạn có em trai không?", { say: "ní yǒu dìdi ma?" }), C("我有弟弟", "wǒ yǒu dìdi.", "Tôi có em trai.", { say: "wó yǒu dìdi." }), C("我没有姐姐", "wǒ méiyǒu jiějie.", "Tôi không có chị gái.")] },
        { t: "Kể người thân thích gì", f: [W("wǒ", "tôi"), OP("+"), SL("thành viên"), OP("+"), W("xǐhuan", "thích"), OP("+"), SL("vật hoặc việc")],
          p: "Ghép với từ đã học để kể người thân thích gì.",
          ex: [C("我妈妈喜欢花儿", "wǒ māma xǐhuan huār.", "Mẹ tôi thích hoa."), C("我妹妹喜欢猫", "wǒ mèimei xǐhuan māo.", "Em gái tôi thích mèo.")] }
      ] }
  ];
  /** từ + câu của một chủ đề (cho thu âm và cho tab Luyện tập) */
  const readList = tp => tp.learned.concat(tp.added).map(([hz, py, vi]) => ({ id: "cd_" + bareHz(hz), hz, py, vi }))
    .concat(...tp.pats.map(pt => pt.ex.map(x => Object.assign({}, x, { id: "cd_" + bareHz(x.hz) }))));
  /** từ mới + câu mẫu của các chủ đề, đưa vào tab Luyện tập (giọng Gemini đã lưu thì dùng lại) */
  function topicItems(l) {
    const seen = new Set(l.words.concat(l.sentences).map(w => bareHz(w.hz)));
    return [].concat(...TOPICS.map(readList)).filter(x => !seen.has(bareHz(x.hz)) && seen.add(bareHz(x.hz)))
      .map(x => Object.assign({}, x, { ai: (l.aiv || {})[bareHz(x.hz)] || null }));
  }
  /** từng chủ đề với đủ từ + câu (từ đã có trong bài thì dùng bản của bài, giữ giọng thầy) */
  const topicSets = l => TOPICS.map(tp => ({ ico: tp.ico, t: tp.t, items: readList(tp).map(x => lessonItem(l, x) || Object.assign({}, x, { ai: (l.aiv || {})[bareHz(x.hz)] || null })) }));
  function chudeView(box, l) {
    box.innerHTML = "";
    box.append(h("section.b1-card", h("div.b1-step", h("span.b1-num", "👪"), h("div", h("h3", "Theo chủ đề"),
      h("p.b1-sub", "Từ của bài xếp theo chủ đề, thêm vài từ mới và mẫu câu để giới thiệu, nói chuyện. Bấm vào từ để nghe, ☆ để lưu.")))));
    const all = [];
    TOPICS.forEach(tp => {
      const word = ([hz, py, vi], neu) => { const x = { id: "cd_" + bareHz(hz), hz, py, vi }; all.push(x);
        return h("div.cd-w" + (neu ? ".new" : ""), h("button.cd-wb", { onclick: () => say(l, x) }, Z.tonePy(py), h("small", vi)), neu ? h("em.cd-tag", "mới") : null, starBtn(l, x)); };
      const sents = [];
      const pats = tp.pats.map(pt => { pt.ex.forEach(x => { sents.push(x); all.push(x); });
        return h("div.cd-pat", h("div.cd-pt", pt.t), h("div.gp-box", formula(pt.f, l, pt.ex)), h("p.gp-use", pt.p), h("div.gp-exs", pt.ex.map(x => exRow(l, x)))); });
      const pool = sents.concat(BANK.filter(x => tp.learned.some(([hz]) => x.hz.includes(hz))));
      const practise = mode => { window.scrollTo(0, 0); run(box, l, mode, pool, () => chudeView(box, l), tp.ico + " " + tp.t); };
      box.append(h("section.b1-card.gp",
        h("h3", tp.ico + " " + tp.t), h("p.gp-use", tp.use),
        h("div.gp-lab", "Từ đã học"), h("div.cd-ws", tp.learned.map(w => word(w, false))),
        h("div.gp-lab.top", "Từ mới thêm"), h("div.cd-ws", tp.added.map(w => word(w, true))),
        h("div.gp-lab.top", "Mẫu câu"), pats,
        B.practiceGroup("🎙 Đọc theo: từ và câu của chủ đề", "Bấm 🔊 nghe mẫu, rồi 🎙 thu âm, nghe lại giọng mình và nộp cho Gemini chấm",
          readList(tp).map(x => B.practiceRow(l, { id: x.id, hz: x.hz, py: x.py, vi: x.vi, ref: () => refOf(l, x), play: () => say(l, x) },
            h("div.b1-item.word", h("div.b1-wtxt", Z.tonePy(x.py), h("span.b1-vi", x.vi)))))),
        h("div.b1-acts", h("button.b1-btn.teach", { onclick: () => practise("xep") }, "🧱 Xếp câu chủ đề này"), h("button.b1-btn", { onclick: () => practise("noi") }, "🗣 Nói câu chủ đề này"))));
    });
    setTimeout(() => warmList(l, all, box), 1200);
  }

  Object.assign(B, { dichView, nguphapView, tudienView, chudeView, topicItems, topicSets, starBtn, toggleSave, isSaved, TR_BANK: BANK, TR_QS: QS, trFits: fits, formulaCard });
})(window.LSE);
