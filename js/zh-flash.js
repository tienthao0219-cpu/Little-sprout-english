/* Khu giáo viên › 🀄 Tự học tiếng Trung › Bài 1: tab 📇 Flashcard (30/12)
   - Từ vựng theo từng ngày, hoặc trộn từ của nhiều ngày thành một xấp.
   - Hai chế độ: Trung → Việt (mặt trước là pinyin) và Việt → Trung. Chỉ hiện pinyin, không hiện chữ Hán.
   - Từ lấy thẳng từ bài (thêm ngày, thêm từ là tự có). Giọng đọc: giọng thầy trước, rồi giọng Gemini, rồi máy đọc.
   - "Nhớ rồi / Chưa nhớ" lưu cùng tiến độ của bài; cuối lượt ôn lại riêng các từ chưa nhớ. */
(function (L) {
  "use strict";
  const { h, toast, shuffle } = L;
  const Z = L.zh, B = Z.B1;
  const KEY = "lse_zh_flash_cfg";
  const bareHz = t => String(t || "").replace(/[！!。.？?，,、\s]/g, "");
  const daysOf = w => [w.day || 1].concat(w.also || []);
  const allDays = () => B.DAYS.map(x => x.d);

  /** từ vựng (không lấy câu) của các ngày đã chọn; từ học lại ở nhiều ngày chỉ lấy một thẻ, ưu tiên bản có giọng thầy */
  function deckOf(l, days) {
    const by = new Map();
    l.words.filter(w => !w.key && w.hz && w.py && w.vi && daysOf(w).some(d => days.has(d))).forEach(w => {
      const k = bareHz(w.hz), old = by.get(k);
      if (!old || (!old.clip && w.clip)) by.set(k, w);
    });
    return [...by.values()];
  }

  function loadCfg() {
    let c = {}; try { c = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { }
    const ad = allDays(); let last = 1; try { last = +localStorage.getItem("lse_zh_b1day") || 1; } catch (e) { }
    const mix = Array.isArray(c.mix) ? c.mix.filter(d => ad.includes(d)) : [];
    return { multi: !!c.multi, one: ad.includes(c.one) ? c.one : ad.includes(last) ? last : ad[0], mix: new Set(mix.length ? mix : ad), dir: c.dir === "vi" ? "vi" : "zh", auto: c.auto !== false };
  }

  B.flashView = function (box, l) {
    const cfg = loadCfg(), ad = allDays();
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ multi: cfg.multi, one: cfg.one, mix: [...cfg.mix].sort((a, b) => a - b), dir: cfg.dir, auto: cfg.auto })); } catch (e) { } };
    const curDays = () => cfg.multi ? cfg.mix : new Set([cfg.one]);
    const setBox = h("section.b1-card.fc-set"), stage = h("section.fc-stage");
    box.append(setBox, stage);

    let deck = [], res = new Map(), i = 0, flipped = false, seq = 0;

    /* ---------- giọng đọc ---------- */
    const fileOf = w => w.clip && w.clip.f || w.ai || null;
    /** tải xong giọng rồi mới phát; đã sang thẻ khác thì thôi, để không đọc nhầm từ của thẻ trước */
    async function say(w) {
      const my = ++seq, f = fileOf(w);
      if (f && !Z.bufCache.has(f)) {
        const ok = await Promise.race([Z.fileBuf(f).then(() => true, () => false), new Promise(r => setTimeout(() => r(false), 3000))]);
        if (my !== seq || !stage.isConnected) return;
        if (!ok) return Z.tts(w.hz || w.py, 0.8);
      }
      try { await B.sayItem(l, w); } catch (e) { toast("Chưa phát được: " + e.message, 3000); }
    }
    const hush = () => { seq++; Z.stopAudio(); };
    const preload = () => deck.slice(i, i + 3).forEach(w => { const f = fileOf(w); if (f && !Z.bufCache.has(f)) Z.fileBuf(f).catch(() => { }); });

    /* ---------- phần chọn ---------- */
    const seg = (items, cur, pick) => h("div.fc-seg", items.map(([k, t]) => h("button" + (k === cur ? ".on" : ""), { type: "button", "aria-pressed": String(k === cur), onclick: () => { if (k !== cur) pick(k); } }, t)));
    function drawSet() {
      const change = () => { save(); drawSet(); start(); }, on = curDays();
      const chip = d => h("button.zg-chip" + (on.has(d) ? ".on" : ""), { type: "button", "aria-pressed": String(on.has(d)), onclick: () => {
        if (!cfg.multi) cfg.one = d;
        else if (!cfg.mix.has(d)) cfg.mix.add(d);
        else if (cfg.mix.size > 1) cfg.mix.delete(d);
        else { toast("Cần chọn ít nhất 1 ngày nhé", 1800); return; }
        change();
      } }, "Ngày " + d, h("small", deckOf(l, new Set([d])).length + " từ"));
      setBox.innerHTML = "";
      setBox.append(
        h("div.fc-row",
          seg([[false, "📅 Từng ngày"], [true, "🔀 Trộn nhiều ngày"]], cfg.multi, k => { cfg.multi = k; change(); }),
          seg([["zh", "Trung → Việt"], ["vi", "Việt → Trung"]], cfg.dir, k => { cfg.dir = k; save(); drawSet(); hush(); flipped = false; draw(); })),
        h("div.fc-days", ad.map(chip), cfg.multi && cfg.mix.size < ad.length ? h("button.b1-link", { type: "button", onclick: () => { ad.forEach(d => cfg.mix.add(d)); change(); } }, "Chọn cả " + ad.length + " ngày") : null),
        h("label.fc-auto", h("input", { type: "checkbox", checked: cfg.auto, onchange: e => { cfg.auto = e.target.checked; save(); if (!cfg.auto) hush(); } }), " Tự đọc khi hiện tiếng Trung"));
    }

    /* ---------- lật thẻ ---------- */
    function start(only) { hush(); deck = shuffle((only || deckOf(l, curDays())).slice()); res = new Map(); i = 0; flipped = false; draw(); }
    const zhUp = () => (cfg.dir === "zh") !== flipped;
    function flip() {
      const c = stage.querySelector(".fc-card"); if (!c) return;
      flipped = !flipped; c.classList.toggle("flip", flipped);
      c.querySelector(".fc-front").setAttribute("aria-hidden", String(flipped)); c.querySelector(".fc-back").setAttribute("aria-hidden", String(!flipped));
      if (flipped && cfg.dir === "vi" && cfg.auto) say(deck[i]);
    }
    function move(k) {
      if (k < 0 || k > deck.length) return;
      hush(); i = k; flipped = false; draw();
      if (i < deck.length && zhUp() && cfg.auto) say(deck[i]);
    }
    function mark(ok) {
      const w = deck[i];
      if (res.get(w) !== ok) { Z.mark(l, w, ok); res.set(w, ok); }
      move(i + 1);
    }
    function face(w, zh, front) {
      const hint = h("small.fc-hint", front ? "Bấm vào thẻ để lật" : "Bấm để lật lại");
      if (!zh) {   // từ đọc giống hệt nhau (tā: anh ấy, cô ấy, nó): không hiện chữ Hán nên mặt sau ghi đủ các nghĩa
        const same = front ? [] : deckOf(l, new Set(allDays())).filter(x => x !== w && bareHz(x.hz) !== bareHz(w.hz) && x.py.normalize("NFC").toLowerCase() === w.py.normalize("NFC").toLowerCase());
        return [h("span.fc-lang", "Tiếng Việt"), h("div.fc-vi", w.vi), same.length ? h("small.fc-same", "Đọc giống vậy còn có: " + same.map(x => x.vi).join("; ")) : null, hint];
      }
      const sd = B.sandhi ? B.sandhi(w.py) : null;
      return [h("span.fc-lang", "Tiếng Trung"), h("div.fc-py", Z.tonePy(w.py)), sd ? h("small.zh-sandhi", "🔁 khi nói đọc: ", Z.tonePy(sd)) : null,
        h("button.b1-play", { type: "button", "aria-label": "Nghe", onclick: e => { e.stopPropagation(); say(w); } }, "🔊"), hint];
    }
    function draw() {
      stage.innerHTML = "";
      if (!deck.length) { stage.append(h("div.zh-empty", h("div.zh-bigpanda", "🐼"), h("p", "Ngày này chưa có từ vựng. Chọn ngày khác nhé."))); return; }
      if (i >= deck.length) return finish();
      const w = deck[i], zhFirst = cfg.dir === "zh", ds = daysOf(w).filter(d => curDays().has(d));
      const card = h("div.fc-card", { onclick: flip },
        h("div.fc-in", h("div.fc-face.fc-front", { "aria-hidden": "false" }, face(w, zhFirst, true)), h("div.fc-face.fc-back", { "aria-hidden": "true" }, face(w, !zhFirst, false))));
      stage.append(
        h("div.fc-top", h("b", (i + 1) + " / " + deck.length), h("span.fc-day", "Ngày " + (ds.length ? ds : daysOf(w)).join(", ")), h("span.grow"), B.starBtn ? B.starBtn(l, w) : null),
        h("div.zh-progress", h("i", { style: "width:" + Math.round(100 * i / deck.length) + "%" })),
        card,
        h("div.fc-btns",
          h("button.b1-btn.ghost", { type: "button", disabled: i === 0, onclick: () => move(i - 1), "aria-label": "Thẻ trước" }, "◀"),
          h("button.b1-btn.fc-no", { type: "button", onclick: () => mark(false) }, "Chưa nhớ"),
          h("button.b1-btn.fc-yes", { type: "button", onclick: () => mark(true) }, "Nhớ rồi"),
          h("button.b1-btn.ghost", { type: "button", onclick: () => move(i + 1), "aria-label": "Thẻ sau" }, "▶")));
      preload();
    }
    function finish() {
      const good = deck.filter(w => res.get(w) === true).length, bad = deck.filter(w => res.get(w) === false), skip = deck.length - good - bad.length;
      Z.flush();
      if (good === deck.length && L.confetti) L.confetti(70);
      stage.append(h("div.fc-done",
        h("h3", "Xong " + deck.length + " thẻ!"),
        h("p.b1-sub", "Nhớ " + good + " từ · chưa nhớ " + bad.length + " từ" + (skip ? " · bỏ qua " + skip + " từ" : "")),
        bad.length ? h("div.fc-list", bad.map(w => h("div.fc-li", h("button.b1-play.sm", { type: "button", "aria-label": "Nghe", onclick: () => say(w) }, "🔊"), h("b", Z.tonePy(w.py)), h("span", w.vi)))) : null,
        h("div.b1-acts.center",
          bad.length ? h("button.b1-submit", { type: "button", onclick: () => start(bad) }, "Ôn lại " + bad.length + " từ chưa nhớ") : null,
          h("button.b1-btn", { type: "button", onclick: () => start() }, "Học lại cả xấp"))));
    }
    /* bàn phím: cách = lật, ← → = thẻ trước, sau. Tự gỡ khi rời tab */
    function onKey(e) {
      if (!stage.isConnected) { document.removeEventListener("keydown", onKey); return; }
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest && e.target.closest("input,textarea,select,button,a") || i >= deck.length) return;
      if (e.key === " ") { e.preventDefault(); flip(); } else if (e.key === "ArrowLeft") move(i - 1); else if (e.key === "ArrowRight") move(i + 1);
    }
    document.addEventListener("keydown", onKey);
    if (B.prepAudio) B.prepAudio(l).catch(() => { });   // lấy đủ giọng thầy của mọi ngày (chạy ngầm)
    drawSet(); start();
  };
})(window.LSE);
