/* ============================================================
   TRUNG TÂM TRÒ CHƠI: chọn bài (bộ từ của unit, hoặc tự dán) → chọn game → chơi.
   - data/games.json   : danh sách game (mỗi game là 1 file HTML trong apps/games/, đọc bộ từ qua ?set=)
   - data/wordsets/    : bộ từ theo unit (index.json + từng file + hình)
   Route: #/games            trang chính (có thể kèm ?cur=..&unit=.. để chọn sẵn bài)
          #/games/play/<game>/<bộ từ>   chơi
   ============================================================ */
window.LSE = window.LSE || {};
(function (L) {
  const { h, toast } = L;
  let GAMES = null, SETS = null;
  const SELKEY = "lse_hub_sel", PASTE = "lse_paste:";
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };

  async function loadData() {
    if (GAMES && SETS) return;
    const j = async u => { const r = await fetch(u + "?v=" + Date.now(), { cache: "no-store" }); if (!r.ok) throw new Error("Không tải được " + u); return r.json(); };
    const [g, s] = await Promise.all([j("data/games.json"), j("data/wordsets/index.json")]);
    GAMES = g.games || []; SETS = s.sets || [];
  }

  /* ---------- hình poster (tự vẽ, không dùng hình của nơi khác) ---------- */
  const POSTERS = {
    mole: '<svg viewBox="0 0 320 210"><defs><linearGradient id="pm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC9E0"/><stop offset="1" stop-color="#D9C8FF"/></linearGradient></defs><rect width="320" height="210" fill="url(#pm)"/><g fill="#fff" opacity=".7"><circle cx="30" cy="30" r="3"/><circle cx="290" cy="50" r="3"/><circle cx="260" cy="170" r="3"/><circle cx="50" cy="150" r="3"/></g><path d="M40 40l5 10 11 1-8 7 2 11-10-6-10 6 2-11-8-7 11-1z" fill="#FFE08A"/><path d="M270 30c6-10 18-4 12 6l-12 14-12-14c-6-10 6-16 12-6z" fill="#FF8FBD"/>'
      + [[70, 150], [160, 160], [250, 150]].map(([x, y]) => '<ellipse cx="' + x + '" cy="' + (y + 22) + '" rx="48" ry="14" fill="#8a63b4"/>').join('')
      + '<g><circle cx="150" cy="112" r="12" fill="#CDB9F5"/><circle cx="196" cy="112" r="12" fill="#CDB9F5"/><circle cx="150" cy="112" r="7" fill="#FFB3CF"/><circle cx="196" cy="112" r="7" fill="#FFB3CF"/><ellipse cx="173" cy="134" rx="30" ry="26" fill="#CDB9F5"/><ellipse cx="173" cy="146" rx="17" ry="12" fill="#F1E9FF"/><ellipse cx="162" cy="130" rx="3.6" ry="4.8" fill="#3a2848"/><ellipse cx="184" cy="130" rx="3.6" ry="4.8" fill="#3a2848"/><ellipse cx="173" cy="140" rx="3.5" ry="2.6" fill="#FF6F9F"/><rect x="170" y="145" width="3" height="5" rx="1" fill="#fff"/><rect x="173" y="145" width="3" height="5" rx="1" fill="#fff"/></g>'
      + '<g transform="translate(60 40) rotate(-28 40 50)"><rect x="36" y="38" width="9" height="52" rx="4.5" fill="#FF8FBD" stroke="#5b3b63" stroke-width="3"/><rect x="10" y="4" width="62" height="36" rx="12" fill="#CDBBF7" stroke="#5b3b63" stroke-width="3.2"/></g>'
      + [[70, 172], [160, 182], [250, 172]].map(([x, y]) => '<path d="M' + (x - 50) + ' ' + y + 'q50-30 100 0v12q-50 14-100 0z" fill="#FFB3D1" stroke="#5b3b63" stroke-width="3"/>').join('') + '</svg>',
    gold: '<svg viewBox="0 0 320 210"><defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9B5"/><stop offset="1" stop-color="#FFC48A"/></linearGradient></defs><rect width="320" height="210" fill="url(#pg)"/><path d="M0 150q60-30 120-8t120-10 80 12v66H0z" fill="#C98F63"/><path d="M0 170q80-24 160-4t160-8v52H0z" fill="#A9714B"/><g fill="#fff" opacity=".6"><circle cx="40" cy="40" r="3"/><circle cx="280" cy="36" r="3"/><circle cx="230" cy="80" r="3"/></g><g stroke="#5b3b63" stroke-width="3.5" stroke-linejoin="round"><path d="M70 150l14-30h46l14 30z" fill="#FFD23F"/><path d="M130 150l12-26h40l12 26z" fill="#FFE27A"/><path d="M185 150l12-24h34l12 24z" fill="#FFD23F"/></g><path d="M58 64l-28 52" stroke="#5b3b63" stroke-width="7" stroke-linecap="round"/><path d="M20 70q34-34 74-18" fill="none" stroke="#5b3b63" stroke-width="7" stroke-linecap="round"/><path d="M246 40l8 16 18 2-13 12 4 18-17-9-17 9 4-18-13-12 18-2z" fill="#FFF3A8" stroke="#5b3b63" stroke-width="3" stroke-linejoin="round"/></svg>',
    dice: '<svg viewBox="0 0 320 210"><defs><linearGradient id="pd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FDBFF"/><stop offset="1" stop-color="#4F9CEB"/></linearGradient></defs><rect width="320" height="210" fill="url(#pd)"/><g fill="#fff" opacity=".55" font-family="Baloo 2,Arial" font-weight="800" font-size="28"><text x="22" y="52">41</text><text x="250" y="48">73</text><text x="262" y="176">9</text><text x="24" y="176">66</text></g><g transform="rotate(-14 100 110)"><rect x="52" y="62" width="92" height="92" rx="20" fill="#fff" stroke="#27407d" stroke-width="4"/><g fill="#27407d"><circle cx="78" cy="88" r="8"/><circle cx="118" cy="88" r="8"/><circle cx="98" cy="108" r="8"/><circle cx="78" cy="128" r="8"/><circle cx="118" cy="128" r="8"/></g></g><g transform="rotate(16 220 100)"><rect x="180" y="52" width="76" height="76" rx="17" fill="#FFD34D" stroke="#27407d" stroke-width="4"/><g fill="#27407d"><circle cx="202" cy="74" r="7"/><circle cx="234" cy="106" r="7"/></g></g></svg>',
    ninja: '<svg viewBox="0 0 320 210"><defs><linearGradient id="pnb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7C5CFF"/><stop offset="1" stop-color="#2B2160"/></linearGradient><radialGradient id="pnw" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#FF8FA0"/><stop offset="1" stop-color="#E03A55"/></radialGradient></defs><rect width="320" height="210" fill="url(#pnb)"/><g fill="#fff" opacity=".6"><circle cx="40" cy="36" r="2.5"/><circle cx="280" cy="48" r="3"/><circle cx="250" cy="176" r="2.5"/><circle cx="56" cy="160" r="2"/></g><g transform="rotate(-18 110 110)"><path d="M62 110a48 48 0 0 1 96 0z" fill="#4CCB6E" stroke="#fff" stroke-width="4"/><path d="M70 110a40 40 0 0 1 80 0z" fill="url(#pnw)"/><g fill="#3a2848"><ellipse cx="94" cy="98" rx="2.6" ry="4.4"/><ellipse cx="110" cy="92" rx="2.6" ry="4.4"/><ellipse cx="126" cy="98" rx="2.6" ry="4.4"/></g></g><g transform="rotate(22 218 128)"><path d="M170 126a48 48 0 0 0 96 0z" fill="#4CCB6E" stroke="#fff" stroke-width="4"/><path d="M178 126a40 40 0 0 0 80 0z" fill="url(#pnw)"/><g fill="#3a2848"><ellipse cx="200" cy="140" rx="2.6" ry="4.4"/><ellipse cx="218" cy="148" rx="2.6" ry="4.4"/><ellipse cx="236" cy="140" rx="2.6" ry="4.4"/></g></g><path d="M24 176L296 36" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M40 186L300 52" stroke="#BFF3FF" stroke-width="3" stroke-linecap="round" opacity=".85"/><circle cx="262" cy="170" r="20" fill="#FFB02E" stroke="#fff" stroke-width="3"/><path d="M262 150q6-8 12-6" stroke="#4CCB6E" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M48 52l4 9 10 1-8 6 3 10-9-5-9 5 3-10-8-6 10-1z" fill="#FFE08A"/></svg>',
    arcade: '<svg viewBox="0 0 320 210"><defs><linearGradient id="pab" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE9B8"/><stop offset="1" stop-color="#FFC1D6"/></linearGradient></defs><rect width="320" height="210" fill="url(#pab)"/><g transform="translate(50 18) scale(1.05)"><defs><radialGradient id="pa1" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffb0a6"/><stop offset=".55" stop-color="#ff3b30"/><stop offset="1" stop-color="#a30f1c"/></radialGradient><radialGradient id="pa2" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff6a0"/><stop offset=".6" stop-color="#ffc800"/><stop offset="1" stop-color="#c78a00"/></radialGradient></defs><circle cx="66" cy="92" r="46" fill="url(#pa1)"/><path d="M66 48c0-12 8-18 18-18" stroke="#6b4423" stroke-width="6" stroke-linecap="round"/><ellipse cx="92" cy="36" rx="17" ry="7" fill="#46c95d" transform="rotate(-20 92 36)"/><ellipse cx="50" cy="88" rx="5" ry="7" fill="#2a1f4d"/><ellipse cx="82" cy="88" rx="5" ry="7" fill="#2a1f4d"/><circle cx="48.5" cy="85" r="2" fill="#fff"/><circle cx="80.5" cy="85" r="2" fill="#fff"/><ellipse cx="40" cy="102" rx="7" ry="4" fill="#ff9bb5" opacity=".7"/><ellipse cx="92" cy="102" rx="7" ry="4" fill="#ff9bb5" opacity=".7"/><path d="M58 102q8 8 16 0" stroke="#2a1f4d" stroke-width="3.5" stroke-linecap="round"/><circle cx="158" cy="108" r="34" fill="url(#pa2)"/><circle cx="148" cy="98" r="9" fill="#fff" opacity=".45"/><path d="M20 152L206 18" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M34 162L210 38" stroke="#bff3ff" stroke-width="3" stroke-linecap="round" opacity=".85"/><path d="M176 34l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#fff"/><path d="M30 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff" opacity=".85"/></g></svg>'
  };
  const ICON_BY = { pink: "🔨", yellow: "⛏️", sky: "🎲", lilac: "🛷", mint: "🌾", coral: "🪰", orange: "🦆", teal: "🎣", green: "🦖", brown: "🧱", rose: "🃏", gold: "💼", peach: "🧸", aqua: "🏞️", ocean: "⛵", violet: "🏃", lime: "🦘", plum: "🧟" };

  /* ---------- lựa chọn hiện tại ---------- */
  const urlQ = () => new URLSearchParams((location.hash.split("?")[1]) || "");
  function loadSel() { try { return JSON.parse(lsGet(SELKEY) || "null") || {}; } catch (e) { return {}; } }
  const setFor = (cur, unit) => SETS.find(s => s.cur === cur && (s.unit || "") === (unit || ""));
  function parsePaste(text) {
    const items = [], seen = new Set();
    String(text || "").split(/\r?\n/).forEach(raw => {
      const line = raw.trim(); if (!line || line[0] === "#") return;
      const parts = (line.includes("\t") ? line.split("\t") : line.includes("|") ? line.split("|") : line.split(/\s+[-–—=:]\s+/)).map(x => x.trim());
      const w = parts[0] || "", vi = parts.slice(1).join(" - ").trim();
      if (!w || !vi || !/[A-Za-z]/.test(w) || seen.has(w.toLowerCase())) return;
      seen.add(w.toLowerCase()); items.push({ w, vi });
    });
    return items;
  }

  /* ---------- trang chính ---------- */
  async function hubView() {
    L.ui.show(L.ui.spinner());
    await Promise.all([loadData(), L.loadManifest(), L.vocab ? L.vocab.load().catch(() => null) : null]);
    const m = L.state.manifest, curricula = (m.curricula || []);
    const q = urlQ(), saved = loadSel();
    const sel = { cur: q.get("cur") || saved.cur || "", unit: q.has("unit") ? q.get("unit") : (q.get("cur") ? "" : (saved.unit || "")) };
    if (sel.cur && sel.cur !== "custom" && sel.cur !== "vocab" && !curricula.some(c => c.id === sel.cur)) sel.cur = "";
    let cat = "all", term = "";

    const curSel = h("select.gh-sel", { "aria-label": "Giáo trình" });
    const unitSel = h("select.gh-sel", { "aria-label": "Unit" });
    const info = h("div.gh-info"), pasteBox = h("div.gh-paste.hidden"), hwBox = h("div.gh-hw.hidden");
    let hwPre = q.get("hw") || "", hwTok = 0;   /* ?hw=<id>: tự chọn sẵn bài tập khi mở từ note 🎮 */
    const ta = h("textarea", { rows: 6, placeholder: "Mỗi dòng một từ, ví dụ:\napple - quả táo\nbanana - quả chuối\nI am ... " , spellcheck: "false" });
    const grid = h("div.gh-grid");
    /* hai nguồn bài: bài theo giáo trình (bộ từ/ bài tập có sẵn) hoặc GAME VOCAB (kho từ vựng riêng: hình + định nghĩa) */
    const modeBtns = [["lop", "📘 Bài theo giáo trình"], ["vocab", "📚 GAME VOCAB · từ vựng có hình"]].map(([k, t]) => h("button.gh-chip", { type: "button", "data-m": k, onclick: () => {
      if (k === "vocab" && sel.cur !== "vocab") { sel.cur = "vocab"; sel.unit = ""; refresh(); }
      else if (k === "lop" && sel.cur === "vocab") { sel.cur = ""; sel.unit = ""; refresh(); }
    } }, t));
    const modeBar = h("div.gh-chips", { style: "margin-bottom:10px" }, modeBtns);

    curSel.append(h("option", { value: "" }, "— Chọn giáo trình —"));
    curricula.forEach(c => curSel.append(h("option", { value: c.id }, (c.group ? c.group + " › " : "") + c.name)));
    curSel.append(h("option", { value: "custom" }, "✍️ Tự dán từ vựng"));

    const curObj = () => curricula.find(c => c.id === sel.cur);
    /* GAME VOCAB: nguồn từ = các từ đã tick (gom nhiều unit) hoặc cả một unit */
    function fillVocabUnits() {
      unitSel.classList.remove("hidden");
      unitSel.append(h("option", { value: "" }, "— Chọn nguồn từ —"), h("option", { value: "picked" }, "🧺 Các từ đã tick (" + L.vocab.pickedCount() + " từ)"));
      L.vocab.catalog().forEach(b => {
        if (!b.units.length) return;
        const g = h("optgroup", { label: b.name });
        b.units.forEach(u => g.append(h("option", { value: b.id + "/" + u.id }, u.name + " (" + u.n + "/" + u.total + " từ dùng được)")));
        unitSel.append(g);
      });
      if (!Array.from(unitSel.options).some(o => o.value === sel.unit)) sel.unit = "";
      unitSel.value = sel.unit;
    }
    function showVocab() {
      const open = h("a", { href: "#/games/vocab", style: "font-weight:800" }, "📚 Mở kho GAME VOCAB (tick từ, random) ›");
      const strict = h("label.row", { style: "gap:8px;cursor:pointer;margin-top:8px" },
        h("input", { type: "checkbox", style: "width:20px;height:20px", checked: L.vocab.isStrict(), onchange: e => { L.vocab.setStrict(e.target.checked); refresh(); } }),
        h("span.small", "Chỉ dùng từ có hình"));
      if (!sel.unit) { info.append(h("div.gh-hint", "👆 Chọn “Các từ đã tick” hoặc một unit trong GAME VOCAB."), h("div", { style: "margin-top:8px" }, open)); return; }
      const d = L.vocab.itemsFor(sel.unit), n = d.items.length;
      const warn = d.skipped ? h("div.small", { style: "margin-top:6px;color:#8A6A10;font-weight:800" }, "⚠️ " + d.skipped + " từ chưa có hình nên chưa dùng được (cô bổ sung trong kho GAME VOCAB, hoặc tắt “Chỉ dùng từ có hình”).") : null;
      if (n < 3) { info.append(h("div.gh-hint", "Chưa đủ từ để chơi (cần ít nhất 3 từ " + (d.strict ? "có hình" : "trong danh sách") + ")."), warn, h("div", { style: "margin-top:8px" }, open), strict); return; }
      current = { id: "custom", title: d.title, cur: "", unit: "", n, custom: true, items: d.items };
      info.append(h("div.gh-ok", "📚 ", h("b", d.title), " · " + n + " từ" + (d.strict ? " (có hình)" : "")), warn, h("div", { style: "margin-top:8px" }, open), strict);
    }
    function fillUnits() {
      unitSel.innerHTML = "";
      if (sel.cur === "vocab") { fillVocabUnits(); return; }
      const c = curObj();
      if (!c || !(c.units || []).length) { unitSel.classList.add("hidden"); return; }
      unitSel.classList.remove("hidden");
      unitSel.append(h("option", { value: "" }, "— Chọn unit —"));
      c.units.forEach(u => { const s = setFor(c.id, u.id); unitSel.append(h("option", { value: u.id }, u.name + (s ? " · " + s.title.replace(/^Unit \d+ · /i, "") + " (" + s.n + (s.mcq ? " câu" : " từ") + ")" : (L.mcq && L.mcq.isGameCur(c.id) ? " (chọn bài tập trắc nghiệm hoặc dán từ vựng)" : " (chưa có bộ từ – dán từ vựng)")))); });
      if (!c.units.some(u => u.id === sel.unit)) sel.unit = "";
      unitSel.value = sel.unit;
    }
    function pasteKey() { return PASTE + (sel.cur || "custom") + ":" + (sel.unit || ""); }
    let current = null;                      // {id, title, cur, unit, n, pics, custom?, items?}
    function refresh() {
      lsSet(SELKEY, JSON.stringify(sel));
      curSel.value = sel.cur === "vocab" ? "" : sel.cur; fillUnits();
      curSel.classList.toggle("hidden", sel.cur === "vocab");
      modeBtns.forEach(b => b.classList.toggle("on", (b.dataset.m === "vocab") === (sel.cur === "vocab")));
      current = null; info.innerHTML = ""; pasteBox.classList.add("hidden"); hwBox.classList.add("hidden"); hwBox.innerHTML = ""; hwTok++;
      const c = curObj();
      if (sel.cur === "vocab") { showVocab(); }
      else if (sel.cur === "custom") { showPaste("Dán từ vựng của em/cô vào đây (mỗi dòng: từ - nghĩa)"); }
      else if (c) {
        const needUnit = (c.units || []).length > 0;
        if (needUnit && !sel.unit) info.append(h("div.gh-hint", "👆 Chọn unit để lấy từ vựng của unit đó."));
        else {
          const s = setFor(sel.cur, sel.unit);
          if (s && s.mcq) { loadGrammar(s, hwTok); }
          else if (s) { current = s; info.append(h("div.gh-ok", "📚 ", h("b", s.title), " · " + s.n + " từ" + (s.pics ? " · " + s.pics + " hình" : ""))); }
          else showPaste(L.mcq && L.mcq.isGameCur(sel.cur) ? "Chọn bài tập trắc nghiệm ở khung bên dưới để chơi bằng câu hỏi của bài, hoặc dán từ vựng vào đây (mỗi dòng: từ - nghĩa)." : "Unit này chưa có bộ từ sẵn. Dán từ vựng vào đây để chơi ngay (cô cũng có thể gửi mình ảnh/ file từ vựng để thêm vào).");
          if (L.mcq && L.mcq.isGameCur(sel.cur)) drawHw();
        }
      } else info.append(h("div.gh-hint", "👆 Chọn giáo trình và unit mà em muốn chơi nhé."));
      drawGames();
    }
    /* bài tập trắc nghiệm (Global 7, 8) làm nguồn câu hỏi cho game: tick một hoặc nhiều bài */
    async function drawHw() {
      const tok = ++hwTok, pre = hwPre; hwPre = "";
      hwBox.classList.remove("hidden"); hwBox.innerHTML = "";
      hwBox.append(h("h3", { style: "margin:10px 0 4px" }, "📝 Bài tập trắc nghiệm của " + (unitName() || "giáo trình này")), h("div.empty", h("span.spinner"), " Đang tìm bài tập chơi game được…"));
      let all = []; try { all = await L.loadHw(); } catch (e) { }
      const list = all.filter(x => x.curId === sel.cur && (!sel.unit || x.unitId === sel.unit));
      const counts = await Promise.all(list.map(x => L.mcq.gameCount(x)));
      if (tok !== hwTok) return;
      const rows = list.map((x, i) => ({ x, n: counts[i] })).filter(r => L.mcq.playable(r.n));
      hwBox.innerHTML = "";
      hwBox.append(h("h3", { style: "margin:10px 0 4px" }, "📝 Bài tập trắc nghiệm của " + (unitName() || "giáo trình này")));
      if (!rows.length) { hwBox.append(h("div.gh-hint", "Chưa có bài tập nào chơi game được ở đây (cần ít nhất " + L.mcq.MIN_Q + " câu trắc nghiệm một đáp án). Bạn vẫn có thể dán từ vựng ở khung trên.")); return; }
      const on = new Set(pre && rows.some(r => r.x.id === pre) ? [pre] : []), msg = h("div.small", { style: "margin-top:6px;font-weight:800" });
      hwBox.append(h("div.small.muted", "Tick một hoặc nhiều bài rồi bấm “Dùng các bài đã chọn”. Các game có nhãn 📝 sẽ hỏi đúng câu trắc nghiệm của bài (kèm đáp án nhiễu thật)."));
      rows.forEach(r => hwBox.append(h("label.row", { style: "gap:8px;cursor:pointer;margin:6px 0;align-items:center" },
        h("input", { type: "checkbox", style: "width:20px;height:20px", checked: on.has(r.x.id), onchange: e => { e.target.checked ? on.add(r.x.id) : on.delete(r.x.id); } }),
        h("span", h("b", r.x.title), h("span.small.muted", "  · " + r.n + " câu")))));
      async function use() {
        if (!on.size) { toast("Tick ít nhất một bài nhé!"); return; }
        msg.textContent = "Đang lấy câu hỏi…";
        try {
          const hws = []; for (const id of on) hws.push((await L.api.call("hwGet", { id })).hw);
          const picked = rows.filter(r => on.has(r.x.id)).map(r => r.x.title);
          const set = L.mcq.mcqSet(hws, picked.length === 1 ? picked[0] : (unitName() || "Bài tập") + " · " + picked.length + " bài");
          if (set.mcq.length < L.mcq.MIN_Q) { msg.textContent = "Các bài đã chọn chưa đủ câu trắc nghiệm để chơi."; return; }
          current = { id: "custom", title: set.title, cur: sel.cur, unit: sel.unit, n: set.mcq.length, custom: true, items: set.items, mcq: set.mcq };
          info.innerHTML = ""; info.append(h("div.gh-ok", "📝 ", h("b", set.title), " · " + set.mcq.length + " câu trắc nghiệm" + (set.items.length ? " · " + set.items.length + " từ vựng" : "")));
          pasteBox.classList.add("hidden");
          msg.textContent = "✅ Đã chọn " + set.mcq.length + " câu. Chọn game có nhãn 📝 bên dưới để chơi!";
          drawGames();
        } catch (e) { msg.textContent = "Không lấy được bài: " + (e.message || e); }
      }
      hwBox.append(h("div.row", { style: "margin-top:6px" }, h("button.btn.sky", { type: "button", onclick: use }, "Dùng các bài đã chọn")), msg);
      if (on.size) use();
    }
    /* bộ câu ngữ pháp (Flyers/Movers Grammar): đọc file, cho chọn từng unit, rồi dùng như bộ câu trắc nghiệm tự chọn */
    async function loadGrammar(s, tok) {
      info.append(h("div.gh-hint", h("span.spinner"), " Đang tải câu hỏi ngữ pháp…"));
      let d = null;
      try { const r = await fetch("data/wordsets/" + encodeURIComponent(s.id) + ".json?v=" + Date.now(), { cache: "no-store" }); if (!r.ok) throw 0; d = await r.json(); } catch (e) { }
      if (tok !== hwTok) return;
      info.innerHTML = "";
      const all = d && Array.isArray(d.mcq) ? d.mcq : [];
      if (!all.length) { info.append(h("div.gh-hint", "Chưa tải được câu hỏi ngữ pháp, thử tải lại trang nhé.")); drawGames(); return; }
      const groups = []; all.forEach(m => { if (m.g && !groups.includes(m.g)) groups.push(m.g); });
      const on = new Set(groups), msg = h("div.gh-ok"), chipBox = h("div.gh-chips", { style: "margin-top:8px" });
      const apply = () => {
        const pool = groups.length ? all.filter(m => on.has(m.g)) : all;
        current = pool.length >= L.mcq.MIN_Q ? { id: "custom", title: s.title, cur: s.cur, unit: s.unit, n: pool.length, custom: true, items: [], mcq: pool, grammar: true } : null;
        msg.innerHTML = ""; msg.append("📝 ", h("b", s.title), " · " + pool.length + " câu ngữ pháp" + (current ? "" : " (chọn thêm unit để đủ câu)"));
        chipBox.querySelectorAll(".gh-chip[data-g]").forEach(c => c.classList.toggle("on", on.has(c.dataset.g)));
        const ga = chipBox.querySelector(".gh-all"); if (ga) ga.classList.toggle("on", allOn());
        drawGames();
      };
      /* Chọn unit kiểu bộ lọc: đang chơi tất cả mà bấm 1 unit → chỉ chơi unit đó; bấm thêm unit khác → trộn; bấm “Tất cả” → quay lại 970 câu */
      const allOn = () => on.size === groups.length;
      const pick = g => {
        if (allOn()) { on.clear(); on.add(g); }
        else if (on.has(g)) { on.delete(g); if (!on.size) groups.forEach(x => on.add(x)); }
        else on.add(g);
        apply();
      };
      chipBox.append(h("button.gh-chip.gh-all", { type: "button", onclick: () => { groups.forEach(x => on.add(x)); apply(); } }, "Tất cả"));
      groups.forEach(g => chipBox.append(h("button.gh-chip.on", { type: "button", "data-g": g, onclick: () => pick(g) }, g + " (" + all.filter(m => m.g === g).length + ")")));
      info.append(msg);
      if (groups.length > 1) info.append(h("div.small.muted", { style: "margin-top:6px" }, "Bấm vào unit muốn luyện (bấm thêm unit khác để trộn). Hồng = đang chơi:"), chipBox);
      apply();
    }
    function showPaste(msg) {
      pasteBox.classList.remove("hidden"); ta.value = lsGet(pasteKey()) || "";
      info.append(h("div.gh-hint", "✍️ " + msg));
      onPaste();
    }
    function onPaste() {
      const items = parsePaste(ta.value); lsSet(pasteKey(), ta.value);
      pasteMsg.textContent = items.length ? "✅ Đọc được " + items.length + " từ" + (items.length < 3 ? " (cần ít nhất 3 từ)" : "") : "Chưa có dòng hợp lệ (cần: từ - nghĩa)";
      current = items.length >= 3 ? { id: "custom", title: (curObj() ? curObj().name + (unitName() ? " · " + unitName() : "") : "Từ vựng tự dán"), cur: sel.cur === "custom" ? "" : sel.cur, unit: sel.unit, n: items.length, custom: true, items } : null;
      drawGames();
    }
    const pasteMsg = h("div.small", { style: "margin-top:4px;font-weight:800" });
    ta.addEventListener("input", onPaste);
    pasteBox.append(ta, pasteMsg);
    const unitName = () => { const c = curObj(); const u = c && (c.units || []).find(x => x.id === sel.unit); return u ? u.name : ""; };
    curSel.addEventListener("change", () => { sel.cur = curSel.value; sel.unit = ""; refresh(); });
    unitSel.addEventListener("change", () => { sel.unit = unitSel.value; refresh(); });

    function play(g) {
      if (g.fixed) { L.go("/games/play/" + g.id + "/fixed"); return; }   /* game có sẵn bộ từ riêng: chơi luôn, không cần chọn bài */
      if (!current) { toast("Chọn bài (có ít nhất 3 từ) trước nhé!"); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      const hasQ = !!(current.mcq && current.mcq.length);
      const nItems = (current.items || []).length;
      if (hasQ && !g.mcq && nItems < 3) { toast("Game này chưa chơi được câu trắc nghiệm của bài. Chọn game có nhãn 📝 nhé!", 4500); return; }
      if (hasQ && g.mcq === "mix" && nItems < 4) { toast("Game này cần thêm ít nhất 4 từ vựng đi kèm câu trắc nghiệm. Hãy chọn thêm bài có từ vựng, hoặc chọn game khác nhé!", 5500); return; }
      if (current.custom) { try { const qs = hasQ ? (current.mcq.length > 80 ? L.shuffle(current.mcq).slice(0, 80) : current.mcq) : []; sessionStorage.setItem("lse_custom_set", JSON.stringify({ title: current.title, items: current.items || [], mcq: qs })); } catch (e) { toast("Máy này không cho lưu tạm bộ từ"); return; } }
      L.go("/games/play/" + g.id + "/" + current.id + "?cur=" + encodeURIComponent(current.cur || "") + "&unit=" + encodeURIComponent(current.unit || ""));
    }
    function drawGames() {
      grid.innerHTML = "";
      const t = term.trim().toLowerCase();
      const hasQ = !!(current && current.mcq && current.mcq.length), nIt = hasQ ? (current.items || []).length : 99, shortG = g => hasQ && (g.mcq === "mix" ? nIt < 4 : (!g.mcq && nIt < 3));
      let list = GAMES.filter(g => (cat === "all" || (g.cats || []).includes(cat)) && (!t || (g.title + " " + g.desc + " " + (g.tags || []).join(" ")).toLowerCase().includes(t)));
      if (sel.cur === "vocab") list = list.filter(g => !g.fixed && !g.curOnly && (g.cats || []).includes("vocab"));   /* GAME VOCAB chỉ nối với game từ vựng có hình; game đánh dấu curOnly (Đập Chuột, Đào Vàng, Xí Ngầu) chỉ nằm ở “Bài theo giáo trình” */
      if (hasQ) list = list.filter(g => g.mcq).concat(list.filter(g => !g.mcq));   /* game chơi được câu trắc nghiệm lên đầu */
      if (!list.length) { grid.append(h("div.empty", "Không tìm thấy game nào.")); return; }
      list.forEach(g => grid.append(h("div.gh-card.c-" + (g.color || "pink"),
        h("div.gh-poster", g.posterImg ? { }  : { html: POSTERS[g.poster] || "" }, g.posterImg ? h("img", { src: g.posterImg, alt: "", loading: "lazy" }) : null,
          h("span.gh-ico", g.icon || ICON_BY[g.color] || "🎮"), h("span.gh-kind", (g.cats || []).includes("duo") ? "👥 1–2 người" : "🎯 1 người")),
        h("div.gh-body", h("h3", g.title), h("p", g.desc),
          h("div.gh-tags", g.mcq ? h("span.pill.lilac", "📝 Câu trắc nghiệm") : null, (g.tags || []).map(x => h("span.pill", x))),
          h("button.btn.rose.gh-play" + ((current || g.fixed) && !shortG(g) ? "" : ".ghost"), { onclick: () => play(g) }, shortG(g) ? (g.mcq === "mix" ? "Cần thêm từ vựng" : "Chưa hỗ trợ câu trắc nghiệm") : (current || g.fixed ? "Chơi ▶" : "Chọn bài trước ☝️"))))));
    }

    const chips = [["all", "Tất cả"], ["vocab", "Từ vựng"], ["speed", "Tốc độ"], ["duo", "Đấu đôi"]].map(([k, t]) => h("button.gh-chip" + (k === "all" ? ".on" : ""), { onclick: e => { cat = k; chips.forEach(c => c.classList.remove("on")); e.currentTarget.classList.add("on"); drawGames(); } }, t));
    const search = h("input.gh-search", { type: "search", placeholder: "🔍 Tìm game…", oninput: e => { term = e.target.value; drawGames(); } });

    L.ui.show(
      h("div.crumbs", h("a", { href: "#/" }, "Trang chủ"), " › Trò chơi"),
      h("div.card.gh-hero", h("span.gh-sp.s1", "✦"), h("span.gh-sp.s2", "♥"), h("span.gh-sp.s3", "★"), h("span.gh-sp.s4", "✿"),
        h("h1", "🎮 Trung tâm trò chơi"),
        h("p", "Ôn từ vựng bằng game! Bài nào cũng chơi được: chọn bài, chọn game rồi chơi và kiếm xu nhé."),
        h("div.gh-steps", h("span", h("b", "1"), " Chọn bài"), h("span", h("b", "2"), " Chọn game"), h("span", h("b", "3"), " Chơi & kiếm xu"))),
      h("div.card.gh-pick", h("h2", "① Chọn bài để chơi"), modeBar, h("div.gh-row", curSel, unitSel), info, hwBox, pasteBox),
      h("div.gh-bar", h("h2", "② Chọn game"), h("div.gh-chips", chips), search),
      grid);
    refresh();
  }

  /* ---------- chơi ---------- */
  async function playGame(gid, sid) {
    L.ui.show(L.ui.spinner());
    await Promise.all([loadData(), L.loadManifest()]);
    const g = GAMES.find(x => x.id === gid);
    if (!g) { L.ui.show(h("div.card.empty", "Không tìm thấy game này.", h("div", h("a.btn", { href: "#/games" }, "Về Trung tâm trò chơi")))); return; }
    if (sid === "fixed" && g.fixed) { await L.playApp({ id: "game-" + gid, title: g.title, cur: "", unit: "", file: g.file, kind: "game", desc: "", hub: true, hubSet: "fixed", updated: g.v || "" }); return; }
    const q = urlQ();
    let title = "", cur = q.get("cur") || "", unit = q.get("unit") || "";
    if (sid === "custom") { try { title = (JSON.parse(sessionStorage.getItem("lse_custom_set") || "null") || {}).title || ""; } catch (e) { } if (!title) { L.go("/games"); toast("Hãy chọn lại bộ từ nhé"); return; } }
    else { const s = SETS.find(x => x.id === sid); if (!s) { L.ui.show(h("div.card.empty", "Không tìm thấy bộ từ này.", h("div", h("a.btn", { href: "#/games" }, "Về Trung tâm trò chơi")))); return; } title = s.title; cur = s.cur; unit = s.unit || ""; }
    const app = { id: "game-" + gid + "-" + (sid === "custom" ? (cur || "custom") + (unit ? "-" + unit : "") : sid), title: g.title + " · " + title, cur, unit, file: g.file + "?set=" + encodeURIComponent(sid), kind: "game", desc: "", hub: true, hubSet: sid, updated: g.v || "" };
    await L.playApp(app);
  }

  L.gamehub = {
    route: async p => { if (p[0] === "vocab") return L.vocab.route(p.slice(1)); if (p[0] === "play" && p[1] && p[2]) return playGame(p[1], decodeURIComponent(p[2])); return hubView(); },
    backHref: (cur, unit) => "#/games" + (cur ? "?cur=" + encodeURIComponent(cur) + "&unit=" + encodeURIComponent(unit || "") : "")
  };
})(window.LSE);
