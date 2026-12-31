/* Khu giáo viên › 🀄 Tự học tiếng Trung › Bài 1, phần Ngày 2 (vận mẫu), Ngày 3 (thanh điệu) và bài "Đọc xáo trộn".
   Bài 1 học trong 3 ngày nhưng là một bài liền mạch: một âm tiết = thanh mẫu (Ngày 1) + vận mẫu (Ngày 2) + thanh điệu (Ngày 3).
   Giọng thầy: file trong thư mục Drive "DAY 2" và "Day 3", web chép về một lần rồi cắt theo mốc giây đã đo sẵn
   (thứ tự đọc khớp bảng vận mẫu thầy gửi, kiểm tra bằng phân tích formant và cao độ). */
(function (L) {
  "use strict";
  const { h, toast, shuffle, uid } = L;
  const Z = L.zh, B = Z.B1;

  /* ---------- file giọng thầy theo ngày ---------- */
  const FA = "1K9RQ9EFS_83FUT9.aac", FB = "1K9RQ9KV2_83FUT9.aac", FT = "1K9RQ9RSI_83FUT9.aac";
  const FE = "van-mau-e.m4a";   // vần e đọc riêng: file cô gửi ngày 15/12, cất trong thư mục DAY 2
  const DRIVE = {
    2: { folder: "1wdjLvnRUOR9tn6NEVTj8zs7SfEMA0wEA", files: [FA, FB, FE] },
    3: { folder: "1I5P6caRnM03j10HSQn_wtZXAOFA7rJcI", files: [FT, "1KA0VE9F5_83FUT9.aac", "1KA0VETL4_83FUT9.aac", "1KA0VFK8Q_83FUT9.aac", "1KA0VGM4A_83FUT9.aac", "1KA0VK0PD_83FUT9.aac", "1KA0VKFBD_83FUT9.aac", "1KA0VLBML_83FUT9.aac"] },
    4: { folder: "1HsXQ6hgnU9K0Yjxoe6Qeibn86MP8--QG", files: ["3D6F", "3VSV", "4B86", "4Q99", "58SU", "5L51"].map(n => "1KADR" + n + "_83FUT9.aac") },
    5: { folder: "1WzjU7DOR0rMfP0cFxcl5HqHAVbcmYNFe", files: ["AUU", "G1P"].map(n => "1KAJ08" + n + "_83FUT9.aac") }
  };
  /* giọng thầy Ngày 3 cho từng từ, câu (cả từ của Ngày 1, Ngày 2): [file, chữ Hán, giây đầu, giây cuối].
     Mốc giây đo bằng máy nhận giọng tiếng Trung, mỗi đoạn cắt ra đã nghe lại đúng chữ. */
  const D3 = n => "1KA0V" + n + "_83FUT9.aac";
  const CL3 = [
    [D3("E9F5"), "哥哥", 0.72, 1.43], [D3("E9F5"), "哥", 2.19, 2.86], [D3("E9F5"), "你好", 3.29, 3.94], [D3("E9F5"), "喜欢", 5.40, 6.53], [D3("E9F5"), "我喜欢你", 7.43, 9.13],
    [D3("E9F5"), "谢谢", 9.67, 10.50], [D3("E9F5"), "没有", 11.64, 12.63], [D3("E9F5"), "我", 13.36, 13.85], [D3("E9F5"), "越南", 14.43, 15.37], [D3("E9F5"), "人", 16.52, 17.33], [D3("E9F5"), "越南人", 17.77, 18.88],
    [D3("ETL4"), "钱", 2.15, 3.00], [D3("ETL4"), "宝贝", 7.75, 8.45], [D3("ETL4"), "好", 9.07, 9.67], [D3("ETL4"), "知道", 12.53, 13.17], [D3("ETL4"), "我知道了", 14.07, 15.17],
    [D3("ETL4"), "吃饭", 16.14, 16.98], [D3("ETL4"), "我吃饭了", 17.79, 19.00], [D3("ETL4"), "老师", 19.77, 20.93],
    [D3("FK8Q"), "你喜欢衣服吗", 1.00, 3.25], [D3("FK8Q"), "庄青草", 4.38, 6.75], [D3("FK8Q"), "青草", 18.47, 19.76], [D3("FK8Q"), "我喜欢衣服", 20.49, 22.72], [D3("FK8Q"), "不", 23.86, 24.36],
    [D3("FK8Q"), "我不喜欢衣服", 25.25, 27.17], [D3("FK8Q"), "你懂吗", 28.45, 29.45], [D3("FK8Q"), "我懂了", 30.20, 31.18], [D3("FK8Q"), "我听不懂", 31.80, 32.84],
    [D3("GM4A"), "我不喜欢吃鱼", 0.32, 2.60], [D3("GM4A"), "喂", 4.12, 4.85], [D3("GM4A"), "鱼", 5.30, 6.13], [D3("GM4A"), "没", 6.37, 7.21],
    [D3("KFBD"), "妈妈", 0.90, 1.85], [D3("KFBD"), "爷爷", 2.52, 3.59], [D3("KFBD"), "奶奶", 4.12, 5.07], [D3("KFBD"), "爸爸", 5.70, 6.39],
    [D3("LBML"), "衣服", 0.52, 1.63], [D3("LBML"), "书", 3.46, 4.57], [D3("LBML"), "狗", 5.01, 5.55], [D3("LBML"), "花儿", 6.10, 7.03], [D3("LBML"), "猫", 7.41, 8.22]
  ];
  /* giọng thầy Ngày 4 (22/12): mỗi đoạn là một từ hoặc câu, theo đúng thứ tự trong bài ghi của cô.
     Mốc giây cắt theo khoảng lặng, đối chiếu số âm tiết và đường cao độ (thanh điệu) của từng đoạn. */
  const D4 = n => "1KADR" + n + "_83FUT9.aac";
  const CL4 = [
    [D4("3D6F"), "买", 0.36, 0.82], [D4("3D6F"), "买衣服", 1.42, 2.36], [D4("3D6F"), "我喜欢买衣服", 2.84, 4.84], [D4("3D6F"), "看", 5.66, 6.08], [D4("3D6F"), "看书", 6.82, 7.78],
    [D4("3D6F"), "我不喜欢看书", 8.34, 10.20], [D4("3D6F"), "我很喜欢猫", 10.84, 12.38], [D4("3D6F"), "很", 13.40, 13.82], [D4("3D6F"), "帅", 14.58, 15.16], [D4("3D6F"), "你很帅", 15.62, 16.42],
    [D4("3VSV"), "觉得", 0.38, 1.22], [D4("3VSV"), "喝", 1.88, 2.58], [D4("3VSV"), "好吃", 3.10, 4.12], [D4("3VSV"), "好喝", 4.62, 5.66], [D4("3VSV"), "好看", 6.18, 6.90], [D4("3VSV"), "鱼很好吃", 7.82, 9.64],
    [D4("4B86"), "火锅", 0.62, 1.70], [D4("4B86"), "火", 2.36, 2.76], [D4("4B86"), "你喜欢吃火锅吗", 3.50, 5.90], [D4("4B86"), "我觉得火锅很好吃", 6.84, 10.18],
    [D4("4Q99"), "你觉得我的手机漂亮吗", 0.58, 4.26], [D4("4Q99"), "漂亮", 5.00, 5.58], [D4("4Q99"), "很好吃", 7.70, 8.92], [D4("4Q99"), "我觉得你的手机很漂亮", 9.76, 13.32],
    [D4("58SU"), "北京烤鸭", 0.50, 2.36], [D4("58SU"), "烤鸭", 2.96, 4.04], [D4("58SU"), "烤", 4.52, 5.02], [D4("58SU"), "鸭", 5.62, 6.38], [D4("58SU"), "烤鱼", 6.76, 7.88], [D4("58SU"), "烤鱼很好吃", 8.54, 10.78],
    [D4("5L51"), "咖啡", 0.58, 1.62], [D4("5L51"), "手机", 3.32, 4.54], [D4("5L51"), "菜", 6.56, 7.06]
  ];
  /* giọng thầy Ngày 5 (24/12): xưng hô. Mỗi file ba tiếng, cắt theo khoảng lặng và đối chiếu thanh điệu, phổ nguyên âm:
     AUU = wǒ · nǐ · tā, G1P = wǒmen · nǐmen · tāmen. wǒ, nǐ đã có giọng thầy Ngày 3 nên giữ nguyên; ba chữ tā dùng chung một đoạn. */
  const D5 = n => "1KAJ08" + n + "_83FUT9.aac";
  const CL5 = [
    [D5("AUU"), "他", 2.64, 3.37], [D5("AUU"), "她", 2.64, 3.37], [D5("AUU"), "它", 2.64, 3.37],
    [D5("G1P"), "我们", 0.62, 1.24], [D5("G1P"), "你们", 1.66, 2.28], [D5("G1P"), "他们", 2.60, 3.16]
  ];
  /* thầy đánh vần từng âm tiết của 庄青草 (khẩu hình rồi thanh điệu), và đọc a1 a2 a3 a4 liền nhau */
  const SPELL3 = { zhuang1: { n: D3("FK8Q"), s: 7.52, e: 10.00 }, qing1: { n: D3("FK8Q"), s: 10.44, e: 13.35 }, cao3: { n: D3("FK8Q"), s: 13.62, e: 16.36 } };
  const A1234 = { n: D3("K0PD"), s: 0.97, e: 4.50 };
  const bareHz = t => String(t || "").replace(/[！!。.？?，,、\s]/g, "");
  const fileOf = (l, n) => (l.files || []).find(f => f.name === n && f.kind !== "doc");
  const hasDay = (l, d) => DRIVE[d].files.every(n => fileOf(l, n));
  /** gắn giọng thầy Ngày 3 vào từ, câu chưa có giọng thầy (không đè lên đoạn thầy đã gắn trước đó). Trả về true nếu có thay đổi */
  function link3(l) {
    let changed = false;
    const by = new Map();
    CL3.concat(CL4, CL5).forEach(([n, hz, s, e]) => { const f = fileOf(l, n); if (f) by.set(hz, { f: f.id, s, e, t3: 1 }); });
    if (!by.size) return false;
    [].concat(l.words || [], l.sentences || []).forEach(w => {
      if (w.key || (w.clip && !w.clip.t3)) return;
      const c = by.get(bareHz(w.hz)); if (!c) return;
      if (w.clip && w.clip.f === c.f && w.clip.s === c.s && w.clip.e === c.e) return;
      w.clip = Object.assign({}, c); changed = true;
    });
    return changed;
  }
  const importing = new Map();
  /** chép file giọng thầy của ngày d từ Drive về bài (chỉ một lần) */
  async function ensureDay(l, d, note) {
    if (!DRIVE[d] || hasDay(l, d) || L.api.isDemo()) return false;   // Ngày 4: chưa có thư mục giọng thầy
    if (!importing.has(d)) importing.set(d, (async () => {
      const r = await L.api.call("zhImportDrive", { folder: DRIVE[d].folder });
      const have = new Set(l.files.map(f => f.name + "|" + f.size));
      (r.files || []).forEach(f => {
        if (have.has(f.name + "|" + f.size)) return;
        have.add(f.name + "|" + f.size);   // thư mục Drive có thể có 2 bản giống hệt nhau
        const audio = /^(audio|video)\//.test(f.mime) || /\.(m4a|mp3|aac|wav|ogg|amr|opus)$/i.test(f.name);
        l.files.push({ id: f.id, name: f.name, mime: f.mime, size: f.size, kind: audio ? "audio" : "doc" });
      });
      link3(l);
      await Z.store.save(l);
      if (!hasDay(l, d)) throw new Error("Thư mục Drive của Ngày " + d + " chưa có đủ file giọng thầy.");
      return true;
    })().finally(() => importing.delete(d)));
    if (note) { note.innerHTML = ""; note.append(h("div.b1-note", h("span.spinner"), " Đang lấy giọng thầy Ngày " + d + " từ Google Drive…")); }
    try { const ok = await importing.get(d); if (note) note.innerHTML = ""; return ok; }
    catch (e) {
      if (note) { note.innerHTML = ""; note.append(h("div.b1-note.warn", "Chưa lấy được giọng thầy Ngày " + d + ": " + e.message + " ", h("button.b1-link", { onclick: () => ensureDay(l, d, note).then(ok => ok && Z.go("l/" + encodeURIComponent(l.id) + "/hoc" + d)) }, "Thử lại"))); }
      return false;
    }
  }
  /** tải sẵn và giải mã giọng thầy + giọng Gemini đã lưu khi mở bài, để bấm là phát ngay (chạy ngầm, từng file một) */
  const warming = new WeakMap();
  function warm(l) {
    if (warming.get(l)) return warming.get(l);
    const idle = () => new Promise(r => (window.requestIdleCallback ? window.requestIdleCallback(() => r(), { timeout: 400 }) : setTimeout(r, 40)));
    const p = (async () => {
      const seen = new Set();
      // trước hết: các file giọng thầy mà bảng từ vựng dùng (bấm 🔊 là phát ngay)
      const clipFiles = [...new Set(l.words.concat(l.sentences).map(w => w.clip && w.clip.f).filter(Boolean))];
      for (const id of clipFiles) { if (Z.bufCache.has(id)) continue; await idle(); try { await Z.fileBuf(id); } catch (e) { } }
      // rồi giọng Gemini đã lưu (từ vựng, câu, câu ngữ pháp) để bấm là nghe liền
      const aiIds = [...new Set(l.words.map(w => w.ai).concat(l.sentences.map(s => s.ai), Object.values(l.aiv || {})).filter(Boolean))];
      for (const id of aiIds.slice(0, 150)) { if (Z.bufCache.has(id)) continue; await idle(); try { await Z.fileBuf(id); } catch (e) { } }
      for (const s of B.SOUNDS) { if (seen.has(s.clip)) continue; seen.add(s.clip); await idle(); try { await B.soundClip(l, s); } catch (e) { } }
      for (const n of [].concat(...Object.values(DRIVE).map(x => x.files))) { const f = fileOf(l, n); if (!f) continue; await idle(); try { await Z.fileBuf(f.id); } catch (e) { } }
      const ids = l.words.map(w => w.ai).concat(l.sentences.map(s => s.ai), Object.values(l.syl || {})).filter(Boolean);
      for (const id of ids.slice(0, 120)) { if (Z.bufCache.has(id)) continue; await idle(); try { await Z.fileBuf(id); } catch (e) { } }
    })().finally(() => warming.delete(l));
    warming.set(l, p);
    return p;
  }
  /** mở bài từ chỗ khác (Luyện tổng hợp, Cô giáo): lấy đủ giọng thầy của mọi ngày, gắn vào từ, câu rồi tải sẵn (chạy ngầm) */
  const preparing = new WeakMap();
  function prepAudio(l) {
    if (!(l.meta && l.meta.starter)) return Promise.resolve(false);
    if (preparing.has(l)) return preparing.get(l);
    const p = (async () => {
      let changed = link3(l);
      try { if (B.ensureTeacher) await B.ensureTeacher(l); } catch (e) { }
      for (const d of Object.keys(DRIVE).map(Number)) { try { if (await ensureDay(l, d)) changed = true; } catch (e) { } }
      if (link3(l)) changed = true;
      if (changed) await Z.store.save(l).catch(() => { });
      warm(l);
      return changed;
    })();
    preparing.set(l, p);
    return p;
  }
  async function cut(l, c) {
    const f = fileOf(l, c.n); if (!f) return null;
    const buf = await Z.fileBuf(f.id), r = Z.clipRange({ s: c.s, e: c.e }, buf.duration);
    return { buf, s: r.s, e: r.e };
  }

  /* ---------- Ngày 2: vận mẫu ---------- */
  /* F(vần, cách viết khi đứng một mình (thầy đọc thanh 1), [file, giây đầu, giây cuối], giống tiếng Việt, đặt miệng, dễ nhầm, ghi chú viết) */
  const F = (f, solo, clip, like, tip, mix, spell) => ({ f, solo, clip: clip ? { n: clip[0], s: clip[1], e: clip[2] } : null, like, tip, mix: mix || [], spell: spell || "" });
  const FINALS = [
    F("a", "ā", [FA, 5.70, 6.44], "giống “a” tiếng Việt", "Miệng mở to, lưỡi nằm thấp và thả lỏng.", ["e"]),
    F("o", "ō", [FA, 9.81, 10.55], "gần “ô”, môi tròn hơn", "Môi tròn, hơi chu ra, giữ nguyên khẩu hình.", ["uo", "ou"]),
    F("e", "ē", [FE, 0.42, 0.96], "gần “ưa” trượt nhẹ sang “ơ”", "Miệng mở vừa, môi không tròn, lưỡi lùi về sau.", ["o", "er"]),
    F("i", "yī", [FA, 0.67, 1.37], "giống “i” tiếng Việt", "Môi dẹt, kéo nhẹ sang hai bên như đang cười.", ["ü"], "Đứng một mình viết yi."),
    F("u", "wū", [FA, 1.97, 2.63], "giống “u” tiếng Việt", "Môi tròn, chu ra phía trước.", ["ü", "o"], "Đứng một mình viết wu."),
    F("ü", "yū", [FA, 3.21, 4.02], "gần “uy” nhưng giữ môi tròn suốt", "Đặt lưỡi như khi đọc i, rồi tròn môi như u. Không trượt từ u sang i.", ["u", "i"], "Đứng một mình viết yu. Sau j, q, x, y bỏ hai chấm: ju, qu, xu, yu."),
    F("ai", "āi", [FA, 15.01, 15.94], "giống “ai” tiếng Việt", "Mở miệng như a rồi khép dần về i.", ["ei"]),
    F("ei", "ēi", [FA, 17.96, 18.86], "giống “ây”", "Bắt đầu từ ê nhẹ rồi lướt sang i.", ["ai", "uei"]),
    F("ao", "āo", [FA, 20.52, 21.40], "giống “ao”, kéo dài", "Mở miệng to như a rồi tròn môi dần về o.", ["ou"]),
    F("ou", "ōu", [FB, 0.71, 1.46], "giống “âu”", "Môi tròn vừa rồi thu nhỏ lại, chu nhẹ ra trước.", ["ao", "o"]),
    F("uei", "wēi", [FA, 19.18, 20.13], "giống “uây”", "u lướt nhanh rồi sang ei.", ["ei"], "Đứng một mình viết wei. Có phụ âm đầu thì viết gọn ui: guì, duì."),
    F("ie", "yē", [FA, 12.33, 13.25], "giống “iê” (yê)", "Môi dẹt, i lướt nhanh sang ê.", ["üe", "ia"], "Đứng một mình viết ye. Ví dụ xie trong xièxie."),
    F("ia", "yā", [FA, 6.83, 7.75], "đọc liền “i-a” thành một tiếng, gần “da” nhẹ", "i lướt rất nhanh rồi mở to sang a.", ["ie", "ua"], "Đứng một mình viết ya."),
    F("iao", "yāo", [FA, 21.72, 22.58], "đọc liền “i-ao”, gần “yeo”", "i lướt nhanh rồi sang ao.", ["iou", "ao"], "Đứng một mình viết yao."),
    F("iou", "yōu", [FB, 1.78, 2.71], "gần “yêu”", "i lướt nhanh rồi sang ou.", ["iao", "ou"], "Đứng một mình viết you (như yǒu trong méiyǒu). Có phụ âm đầu thì viết gọn iu: liù, jiǔ."),
    F("ua", "wā", [FA, 8.14, 8.98], "giống “oa”", "Môi tròn ở u rồi mở to sang a.", ["uo", "ia"], "Đứng một mình viết wa."),
    F("uo", "wō", [FA, 10.98, 11.80], "giống “uô” (như trong “muốn”)", "Môi tròn từ u sang o, không mở to.", ["o", "ua"], "Đứng một mình viết wo, như wǒ (tôi)."),
    F("uai", "wāi", [FA, 16.37, 17.42], "giống “oai”", "u lướt nhanh rồi sang ai.", ["ai", "ua"], "Đứng một mình viết wai."),
    F("üe", "yuē", [FA, 13.65, 14.57], "gần “uyê” với môi tròn", "Bắt đầu bằng ü (môi tròn) rồi sang ê.", ["ie"], "Đứng một mình viết yue, như Yuènán. Sau j, q, x viết ue: jué, xué."),
    F("er", "ēr", [FA, 4.45, 5.11], "gần “ơ” rồi cong lưỡi lên", "Đọc ơ, đồng thời cuộn đầu lưỡi lên phía vòm miệng.", ["e"], "er luôn đứng một mình, không ghép với phụ âm đầu."),
    F("an", "ān", [FB, 3.09, 3.96], "giống “an”", "Kết thúc: đầu lưỡi chạm lợi trên, hơi ra mũi.", ["ang"]),
    F("en", "ēn", [FB, 8.49, 9.37], "giống “ân”", "Kết thúc bằng n, đầu lưỡi chạm lợi trên.", ["eng"]),
    F("in", "yīn", [FB, 9.87, 10.79], "giống “in”", "Môi dẹt như i, kết thúc bằng n.", ["ing"], "Đứng một mình viết yin."),
    F("ün", "yūn", [FB, 12.52, 13.28], "gần “uyn” với môi tròn", "Môi tròn như ü, kết thúc bằng n.", ["in", "uen"], "Đứng một mình viết yun. Sau j, q, x viết un: jūn, qún."),
    F("ian", "yān", [FB, 4.31, 5.26], "đọc gần “iên”, không đọc “i-an”", "Miệng dẹt, kéo sang hai bên, kết thúc bằng n.", ["iang", "ie"], "Đứng một mình viết yan. q + ian = qian (钱 qián)."),
    F("üan", "yuān", [FB, 6.98, 7.99], "gần “uyên” với môi tròn", "Môi chu tròn ra trước như ü rồi sang an.", ["uan", "ian"], "Đứng một mình viết yuan. Sau j, q, x viết uan: quán, xuǎn."),
    F("uan", "wān", [FB, 5.63, 6.57], "giống “oan”", "u lướt nhanh rồi sang an.", ["uang", "üan"], "Đứng một mình viết wan."),
    F("uen", "wēn", [FB, 11.21, 12.11], "giống “uân”", "u lướt nhanh rồi sang en.", ["ueng", "en"], "Đứng một mình viết wen, như wèn (hỏi). Có phụ âm đầu thì viết gọn un: lùn, chūn."),
    F("ang", "āng", [FB, 13.95, 14.65], "giống “ang”", "Mở to như a, kết thúc: cuống lưỡi nâng chặn phía sau, miệng vẫn mở.", ["an"]),
    F("eng", "ēng", [FB, 17.92, 18.75], "giống “âng”", "Kết thúc bằng ng, cuống lưỡi nâng lên.", ["en", "ong"]),
    F("ing", "yīng", [FB, 19.17, 20.04], "gần “inh” nhưng kết thúc bằng ng", "Môi dẹt như i, cuối âm lưỡi lùi về sau thành ng.", ["in"], "Đứng một mình viết ying."),
    F("ong", "ōng", [FB, 21.90, 22.77], "gần “ung”", "Môi tròn nhỏ, không khép miệng lại ở cuối, kết thúc bằng ng.", ["eng", "iong"], "ong luôn có phụ âm đầu: gōng, lǎogōng."),
    F("iang", "yāng", [FB, 15.07, 16.12], "đọc liền “i-ang”, gần “yang”", "i lướt nhanh rồi sang ang.", ["ian", "uang"], "Đứng một mình viết yang."),
    F("iong", "yōng", [FB, 23.26, 24.11], "đọc liền “i-ung”", "i lướt nhanh rồi sang ong, môi tròn.", ["ong"], "Đứng một mình viết yong."),
    F("uang", "wāng", [FB, 16.53, 17.43], "giống “oang”", "u lướt nhanh rồi sang ang.", ["uan", "iang"], "Đứng một mình viết wang."),
    F("ueng", "wēng", [FB, 20.49, 21.56], "gần “uâng”", "u lướt nhanh rồi sang eng.", ["uen", "eng"], "Chỉ đứng một mình, viết weng.")
  ];
  const FBY = Object.fromEntries(FINALS.map(x => [x.f, x]));
  const FGROUPS = [
    { name: "Vận mẫu đơn", how: "Một nguyên âm, giữ nguyên khẩu hình từ đầu đến cuối.", ff: ["a", "o", "e", "i", "u", "ü"] },
    { name: "Vận mẫu kép", how: "Hai nguyên âm đọc liền thành một tiếng, âm đầu rõ hơn.", ff: ["ai", "ei", "ao", "ou", "uei"] },
    { name: "Bắt đầu bằng i", how: "i lướt thật nhanh rồi sang âm sau.", ff: ["ie", "ia", "iao", "iou"] },
    { name: "Bắt đầu bằng u, ü và er", how: "u hoặc ü lướt nhanh rồi sang âm sau; er cuộn lưỡi.", ff: ["ua", "uo", "uai", "üe", "er"] },
    { name: "Âm mũi trước -n", how: "Cuối âm, đầu lưỡi nhẹ nhàng chạm lợi trên.", ff: ["an", "en", "in", "ün"] },
    { name: "-n có i, ü, u đứng trước", how: "i, ü, u lướt nhanh rồi vào vần -n.", ff: ["ian", "üan", "uan", "uen"] },
    { name: "Âm mũi sau -ng", how: "Cuối âm, cuống lưỡi nâng lên phía sau, miệng vẫn mở.", ff: ["ang", "eng", "ing", "ong"] },
    { name: "-ng có i, u đứng trước", how: "i, u lướt nhanh rồi vào vần -ng.", ff: ["iang", "iong", "uang", "ueng"] }
  ];
  async function finalClip(l, x) { return x.clip ? cut(l, x.clip) : null; }
  async function playFinal(l, x) {
    try {
      const c = await finalClip(l, x);
      if (c) return await Z.playBuf(c.buf, c.s, c.e);
      if (x.f === "e") return await B.playSound(l, B.BY.g);   // chưa lấy được file vần e: tạm dùng gē của Ngày 1
      toast("Chưa có giọng thầy cho vần " + x.f + ". Mở Ngày 2 khi có mạng để web lấy file từ Drive nhé.", 4000);
    } catch (e) { toast("Chưa phát được giọng thầy: " + e.message, 4000); }
  }
  const finT = x => ({ id: "fin_" + x.f, hz: "", py: x.solo, vi: "vận mẫu " + x.f + " đọc riêng (thầy đọc thanh 1)" });

  /* ---------- Ngày 3: thanh điệu ---------- */
  const TONE4 = [
    { n: 1, dur: "khoảng 1 giây", m: "ā", name: "Thanh 1", lv: "5 → 5", clip: { n: FT, s: 0.62, e: 1.45 }, pts: [[0, 5], [1, 5]], how: "Cao và đều, giữ nguyên cao độ đến khi hết âm.", ex: [["哥", "gē"], ["听", "tīng"], ["吃", "chī"]], vn: "Như thanh ngang tiếng Việt nhưng cao hơn hẳn giọng nói thường.", tip: "Bắt đầu ở mức cao nhất của giọng và giữ nguyên đến hết, không để rơi xuống." },
    { n: 2, dur: "khoảng 1,2 giây", m: "á", name: "Thanh 2", lv: "3 → 5", clip: { n: FT, s: 1.83, e: 2.75 }, pts: [[0, 3], [1, 5]], how: "Lên giọng: đi từ giữa lên cao.", ex: [["喂", "wéi"], ["鱼", "yú"], ["没", "méi"], ["人", "rén"]], vn: "Gần dấu sắc, nhưng kéo dài và lên đều hơn, như khi hỏi lại “hả?”.", tip: "Đừng bắt đầu quá cao, phải có chỗ để giọng đi lên." },
    { n: 3, dur: "khoảng 1,5 giây, dài nhất", m: "ǎ", name: "Thanh 3", lv: "2 → 1 → 4", clip: { n: FT, s: 3.18, e: 4.20 }, pts: [[0, 2], [.45, 1], [1, 4]], how: "Lý thuyết: kéo dài, xuống thấp rồi lên lại. Dài nhất trong 4 thanh.", real: "Thường chỉ xuống giọng rồi dừng, không lên lại (nửa thanh 3). Chỉ đọc đủ xuống rồi lên khi đọc riêng một chữ.", ex: [["好", "hǎo"], ["你", "nǐ"], ["我", "wǒ"], ["懂", "dǒng"]], vn: "Gần dấu hỏi, nhưng xuống thấp hơn và dừng ở đáy một chút rồi mới lên.", tip: "Người Việt hay lên quá sớm. Hạ giọng xuống thật thấp trước đã." },
    { n: 4, dur: "khoảng 0,5 giây, ngắn nhất", m: "à", name: "Thanh 4", lv: "5 → 1", clip: { n: FT, s: 4.97, e: 5.50 }, pts: [[0, 5], [1, 1]], how: "Ngắn và dốc, rơi mạnh từ cao xuống thấp. Ngắn nhất trong 4 thanh.", ex: [["帅", "shuài"], ["不", "bù"], ["问", "wèn"]], vn: "Như khi ra lệnh dứt khoát. Không phải dấu nặng: giọng rơi một mạch, không bị tắc lại.", tip: "Bắt đầu thật cao rồi thả rơi xuống." }
  ];
  async function playTone(l, t) {
    try { const c = await cut(l, t.clip); if (c) return await Z.playBuf(c.buf, c.s, c.e); toast("Chưa có giọng thầy cho thanh điệu. Mở Ngày 3 khi có mạng để web lấy file từ Drive nhé.", 4000); }
    catch (e) { toast("Chưa phát được giọng thầy: " + e.message, 4000); }
  }
  const tonT = t => ({ id: "ton_" + t.n, hz: "", py: t.m, vi: "âm a đọc " + t.name.toLowerCase() });
  /** biểu đồ cao độ 5 mức (thầy vẽ trên slide): bấm vào đường nào thì nghe thanh đó */
  function pitchChart(l, onPick) {
    const W = 360, H = 200, x0 = 46, x1 = W - 14, y = v => 178 - (v - 1) * 40;
    const ns = "http://www.w3.org/2000/svg", el = (t, a) => { const e = document.createElementNS(ns, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, class: "b1-pitch", role: "img", "aria-label": "Biểu đồ cao độ 4 thanh" });
    [5, 4, 3, 2, 1].forEach(v => {
      svg.append(el("line", { x1: x0, x2: x1, y1: y(v), y2: y(v), class: "b1-pitch-grid" }));
      const t = el("text", { x: 14, y: y(v) + 5, class: "b1-pitch-lv" }); t.textContent = v; svg.append(t);
    });
    const span = (x1 - x0 - 24) / 4;
    TONE4.forEach((t, k) => {
      const a = x0 + 12 + k * span, w = span - 18;
      const d = t.pts.map(([px, pv], i) => (i ? "L" : "M") + (a + px * w).toFixed(1) + " " + y(pv)).join(" ");
      const g = el("g", { class: "b1-pitch-t zt" + t.n, "data-n": t.n, tabindex: 0, role: "button" });
      g.append(el("path", { d, class: "b1-pitch-hit" }), el("path", { d, class: "b1-pitch-line" }));
      const lab = el("text", { x: a + w / 2, y: 198, class: "b1-pitch-lab", "text-anchor": "middle" }); lab.textContent = t.m; g.append(lab);
      g.addEventListener("click", () => { pick(t.n); onPick(t); });
      svg.append(g);
    });
    const pick = n => svg.querySelectorAll(".b1-pitch-t").forEach(g => g.classList.toggle("on", +g.dataset.n === n));
    svg._pick = pick;
    return svg;
  }


  /* ---------- Đánh vần (cách thầy dạy ngày 17/12): 1. khẩu hình: thanh mẫu + vận mẫu  2. thanh điệu: hao1 hao2 hao3 → hǎo ---------- */
  const TONEMARK = { "\u0304": 1, "\u0301": 2, "\u030C": 3, "\u0300": 4 };
  /** tách chuỗi pinyin (có dấu hoặc số 1-4) thành các âm tiết [{s: không dấu, t: 0-4, raw}] */
  function sylls(py) {
    const out = [];
    String(py || "").toLowerCase().normalize("NFD").replace(/u\u0308|u:|v/g, "ü").split(/[^a-zü\u0300-\u0304\u030C0-5]+/).forEach(tok => {
      if (!tok) return;
      const d = tok.normalize("NFD");
      const chars = [];   // [{c, t}] mỗi chữ cái kèm dấu thanh (nếu có)
      for (const ch of d) {
        if (TONEMARK[ch] && chars.length) chars[chars.length - 1].t = TONEMARK[ch];
        else if (/[0-5]/.test(ch) && chars.length) chars[chars.length - 1].num = +ch % 5;
        else if (/[a-zü]/.test(ch)) chars.push({ c: ch.normalize("NFC") });
        else if (ch === "\u0308" && chars.length) chars[chars.length - 1].c = "ü";
      }
      const go = i => {
        if (i >= chars.length) return [];
        if (i > 0 && i === chars.length - 1 && chars[i].c === "r") return [{ s: "r", t: 0, raw: "r", er: true }];   // 儿化: huār
        for (let n = Math.min(6, chars.length - i); n >= 1; n--) {
          const part = chars.slice(i, i + n), str = part.map(x => x.c).join("");
          if (!(B.SYL && B.SYL[str.replace(/^([jqxy])ü/, "$1u")] || B.SYL && B.SYL[str] || str === "me")) continue;   // me (shénme) chỉ có thanh nhẹ nên không nằm trong bảng ghép âm
          const rest = go(i + n);
          if (rest) {
            const key = B.SYL[str] ? str : str.replace(/^([jqxy])ü/, "$1u");
            const t = part.reduce((a, x) => x.t || x.num || a, 0);
            return [{ s: key, t, raw: B.markT(key, t) }].concat(rest);
          }
        }
        return null;
      };
      const r = go(0);
      if (r) out.push(...r); else out.push({ s: chars.map(x => x.c).join(""), t: 0, raw: tok, bad: true });
    });
    return out;
  }
  const pause = ms => new Promise(r => setTimeout(r, ms));
  /** khung đánh vần cho một từ/câu pinyin. word: từ trong bài (nếu có) để nghe cả từ bằng giọng thầy/Gemini */
  function spellBox(l, py, word) {
    const box = h("div.sp-box");
    const list = sylls(py).filter(x => !x.bad);
    if (!list.length || !B.split) { box.append(h("div.b1-sub", "Chưa tách được “" + py + "” thành âm tiết. Thử gõ lại pinyin, ví dụ hao3 hoặc hǎo.")); return box; }
    let run = 0;
    const stop = () => { run++; Z.stopAudio(); box.querySelectorAll(".now").forEach(e => e.classList.remove("now")); };
    const lit = el => { box.querySelectorAll(".now").forEach(e => e.classList.remove("now")); if (el) el.classList.add("now"); };
    const sylEls = list.map(x => {
      if (x.er) { const el = h("div.sp-syl", h("div.sp-row", h("span.sp-lab", "Âm r cuối"), h("span.sp-nhe", "儿化: đọc xong âm trước thì cuộn đầu lưỡi lên, như âm er. Không đọc thành một tiếng riêng."))); el._x = x; return el; }
      const [i, f] = B.split(x.s);
      const zero = i === "y" || i === "w" || i === "-";
      const iniB = h("button.sp-part.f-i", { disabled: zero || !B.BY[i], onclick: () => { stop(); B.playSound(l, B.BY[i]); } }, h("b", zero ? (i === "-" ? "∅" : i) : i), h("small", zero ? (i === "-" ? "không có" : "chỉ để viết") : "thanh mẫu"));
      const finB = h("button.sp-part.f-f", { disabled: !B.FBY[f], onclick: () => { stop(); B.playFinal(l, B.FBY[f]); } }, h("b", f), h("small", "vận mẫu"));
      const ladder = [1, 2, 3, 4].map(k => h("button.sp-t.zt" + k + (k === x.t ? ".target" : "") + (k > x.t && x.t ? ".after" : ""), { disabled: !B.hasTone(x.s, k), onclick: () => { stop(); B.playSyl(l, x.s, k); } }, B.markT(x.s, k), h("small", k)));
      const el = h("div.sp-syl",
        h("div.sp-row", h("span.sp-lab", "1. Khẩu hình"), iniB, h("i", "+"), finB, h("i", "="), h("span.sp-bare", x.s)),
        x.t ? h("div.sp-row", h("span.sp-lab", "2. Thanh điệu"), h("div.sp-lad", ladder), h("i", "→"), h("b.sp-res.zt" + x.t, x.raw))
            : h("div.sp-row", h("span.sp-lab", "2. Thanh điệu"), h("span.sp-nhe", "Thanh nhẹ: đọc " + x.s + " thật ngắn và nhẹ, không cần đếm thanh.")));
      el._x = x; el._ini = zero ? null : iniB; el._fin = finB; el._lad = ladder;
      return el;
    });
    async function spellAll() {
      const me = ++run;
      for (const el of sylEls) {
        const x = el._x; if (x.er) continue;
        if (el._ini && !el._ini.disabled) { lit(el._ini); await B.playSound(l, B.BY[B.split(x.s)[0]]); if (me !== run) return; await pause(250); }
        if (!el._fin.disabled) { lit(el._fin); await B.playFinal(l, B.FBY[B.split(x.s)[1]]); if (me !== run) return; await pause(250); }
        for (let k = 1; k <= x.t; k++) { if (!B.hasTone(x.s, k)) continue; lit(el._lad[k - 1]); await B.playSyl(l, x.s, k); if (me !== run) return; await pause(300); }
      }
      lit(null);
      if (me === run) await sayAll(me);
    }
    async function sayAll(me) {
      me = me || ++run;
      if (word) return B.sayItem(l, word);
      for (const x of list) { if (me !== run) return; if (x.t && !x.er) await B.playSyl(l, x.s, x.t); await pause(120); }
    }
    const tsp = list.filter(x => !x.er).map(x => SPELL3[x.s + x.t]).filter(c => c && fileOf(l, c.n));
    async function teachSpell() {
      const me = ++run; Z.stopAudio(); lit(null);
      for (const c of tsp) { try { const k = await cut(l, c); if (!k) break; await Z.playBuf(k.buf, k.s, k.e); } catch (e) { toast("Chưa phát được giọng thầy: " + e.message, 4000); return; } if (me !== run) return; await pause(250); }
    }
    box.append(h("div.sp-head", h("b.sp-word", list.map(x => x.raw).join(" ")), h("button.b1-btn.teach", { onclick: spellAll }, "▶ Đánh vần cho mình nghe"),
      tsp.length ? h("button.b1-btn.teach", { onclick: teachSpell }, "🎧 Nghe thầy đánh vần") : null,
      h("button.b1-btn.ghost", { onclick: () => { stop(); sayAll(); } }, "🔊 Đọc cả từ")), sylEls);
    box._stop = stop;
    return box;
  }

  /* ---------- từ vựng thêm vào bài theo ngày ---------- */
  const W2 = [
    { hz: "妈妈", py: "māma", vi: "mẹ", note: "Chữ sau đọc thanh nhẹ" },
    { hz: "爸爸", py: "bàba", vi: "bố", note: "Chữ sau đọc thanh nhẹ" },
    { hz: "鱼", py: "yú", vi: "con cá", note: "ü đứng một mình viết yu. Chữ tượng hình: vẽ con cá" },
    { hz: "宝贝", py: "bǎobèi", vi: "cục cưng, bảo bối", note: "Vần ao và ei" },
    { hz: "好", py: "hǎo", vi: "tốt, được, OK", note: "" },
    { hz: "喂", py: "wéi", vi: "alô (khi nghe điện thoại)", note: "uei đứng một mình viết wei. Nghe máy thường nói thanh 2" },
    { hz: "谢谢", py: "xièxie", vi: "cảm ơn", note: "x + ie = xie. Chữ sau đọc thanh nhẹ" },
    { hz: "没有", py: "méiyǒu", vi: "không có", note: "iou đứng một mình viết you" },
    { hz: "我", py: "wǒ", vi: "tôi", note: "uo đứng một mình viết wo" },
    { hz: "越南", py: "Yuènán", vi: "Việt Nam", note: "üe đứng một mình viết yue" },
    { hz: "人", py: "rén", vi: "người", note: "r cong lưỡi" },
    { hz: "越南人", py: "Yuènánrén", vi: "người Việt Nam", note: "" },
    { hz: "钱", py: "qián", vi: "tiền", note: "q + ian = qian, đọc gần “chiên” bật hơi" },
    { hz: "问", py: "wèn", vi: "hỏi", note: "uen đứng một mình viết wen" },
    { hz: "忙", py: "máng", vi: "bận", note: "Vần ang, kết thúc bằng ng" },
    { hz: "了", py: "le", vi: "rồi (cuối câu: việc đã xảy ra)", note: "Thanh nhẹ" },
    { hz: "老公", py: "lǎogōng", vi: "chồng", note: "ong: môi tròn nhỏ, không khép miệng" }
  ];
  const S2 = [{ hz: "你疯了！", py: "nǐ fēng le!", vi: "Bạn điên rồi! (nói đùa)" }];
  const W3 = [
    { hz: "爷爷", py: "yéye", vi: "ông nội", note: "Chữ sau đọc thanh nhẹ" },
    { hz: "奶奶", py: "nǎinai", vi: "bà nội", note: "Chữ sau đọc thanh nhẹ" }
  ];
  const S3 = [{ hz: "我的妈妈", py: "wǒ de māma", vi: "mẹ của tôi" }];
  /* buổi học Ngày 3 (17/12): ví dụ thanh điệu, đánh vần, 吗 / 不 / 没 */
  const W3B = [
    { hz: "你", py: "nǐ", vi: "bạn (ngôi thứ hai)", note: "Ví dụ thanh 3" },
    { hz: "帅", py: "shuài", vi: "đẹp trai (tính từ)", note: "Ví dụ thanh 4. sh + uai" },
    { hz: "吃", py: "chī", vi: "ăn", note: "ch cong lưỡi, bật hơi" },
    { hz: "衣服", py: "yīfu", vi: "quần áo", note: "Chữ sau đọc thanh nhẹ" },
    { hz: "吗", py: "ma", vi: "không? (cuối câu hỏi có/không)", note: "Thanh nhẹ" },
    { hz: "不", py: "bù", vi: "không (phủ định hiện tại, tương lai, sở thích)", note: "Đứng trước thanh 4 thì đọc bú" },
    { hz: "没", py: "méi", vi: "không, chưa (việc đã qua)", note: "没有 méiyǒu: không có" },
    { hz: "懂", py: "dǒng", vi: "hiểu", note: "Vần ong" },
    { hz: "听", py: "tīng", vi: "nghe", note: "Vần ing" },
    { hz: "书", py: "shū", vi: "sách", note: "sh + u" },
    { hz: "狗", py: "gǒu", vi: "con chó", note: "g + ou" },
    { hz: "猫", py: "māo", vi: "con mèo", note: "m + ao" },
    { hz: "花儿", py: "huār", vi: "bông hoa", note: "r cuối: cuộn lưỡi (儿化)" },
    { hz: "青草", py: "qīngcǎo", vi: "cỏ xanh", note: "q + ing = qing, c + ao = cao" },
    { hz: "庄青草", py: "Zhuāng Qīngcǎo", vi: "Trang Thanh Thảo (tên riêng)", note: "zh + uang = zhuang" }
  ];
  const S3B = [
    { hz: "你喜欢衣服吗？", py: "nǐ xǐhuan yīfu ma?", vi: "Bạn thích quần áo không?" },
    { hz: "我喜欢衣服！", py: "wǒ xǐhuan yīfu!", vi: "Tôi thích quần áo!" },
    { hz: "我不喜欢衣服！", py: "wǒ bù xǐhuan yīfu!", vi: "Tôi không thích quần áo!" },
    { hz: "我不喜欢吃鱼。", py: "wǒ bù xǐhuan chī yú.", vi: "Tôi không thích ăn cá." },
    { hz: "你懂吗？", py: "nǐ dǒng ma?", vi: "Bạn hiểu không?" },
    { hz: "我懂了！", py: "wǒ dǒng le!", vi: "Tôi hiểu rồi!" },
    { hz: "我听不懂。", py: "wǒ tīng bu dǒng.", vi: "Tôi nghe không hiểu." }
  ];
  /* buổi học Ngày 4 (22/12): mua, xem, rất, cảm thấy, ngon, đẹp; đồ ăn uống trong slide của thầy */
  const W4 = [
    { hz: "买", py: "mǎi", vi: "mua", note: "Thanh 3" },
    { hz: "看", py: "kàn", vi: "xem, nhìn, đọc", note: "Dùng mắt để xem: xem phim, đọc sách" },
    { hz: "看书", py: "kànshū", vi: "đọc sách", note: "sh + u = shū" },
    { hz: "很", py: "hěn", vi: "rất", note: "Khen, tả thường phải có hěn trước tính từ" },
    { hz: "觉得", py: "juéde", vi: "cảm thấy, thấy rằng", note: "j + üe viết jue, bỏ hai chấm. 得 đọc thanh nhẹ" },
    { hz: "喝", py: "hē", vi: "uống", note: "" },
    { hz: "好吃", py: "hǎochī", vi: "ngon (đồ ăn)", note: "好 tốt + 吃 ăn" },
    { hz: "好喝", py: "hǎohē", vi: "ngon (đồ uống)", note: "好 tốt + 喝 uống" },
    { hz: "好看", py: "hǎokàn", vi: "đẹp, ưa nhìn (đồ vật)", note: "Thầy dặn: không dùng cho người, cảnh" },
    { hz: "漂亮", py: "piàoliang", vi: "đẹp (đồ vật, cô gái, cảnh)", note: "p + iao, l + iang. 亮 đọc thanh nhẹ" },
    { hz: "火", py: "huǒ", vi: "lửa", note: "" },
    { hz: "火锅", py: "huǒguō", vi: "lẩu", note: "huǒ (lửa) + guō (nồi)" },
    { hz: "手机", py: "shǒujī", vi: "điện thoại di động", note: "shǒu (tay) + jī (máy)" },
    { hz: "咖啡", py: "kāfēi", vi: "cà phê", note: "Trong slide của thầy" },
    { hz: "菜", py: "cài", vi: "món ăn, rau", note: "Trong slide của thầy" },
    { hz: "烤", py: "kǎo", vi: "nướng, quay", note: "" },
    { hz: "鸭", py: "yā", vi: "con vịt", note: "" },
    { hz: "烤鸭", py: "kǎoyā", vi: "vịt quay", note: "" },
    { hz: "北京", py: "Běijīng", vi: "Bắc Kinh", note: "" },
    { hz: "北京烤鸭", py: "Běijīng kǎoyā", vi: "vịt quay Bắc Kinh", note: "" },
    { hz: "烤鱼", py: "kǎoyú", vi: "cá nướng", note: "" }
  ];
  const S4 = [
    { hz: "买衣服", py: "mǎi yīfu", vi: "mua quần áo" },
    { hz: "我喜欢买衣服！", py: "wǒ xǐhuan mǎi yīfu!", vi: "Tôi thích mua quần áo!" },
    { hz: "我不喜欢看书！", py: "wǒ bù xǐhuan kànshū!", vi: "Tôi không thích đọc sách!" },
    { hz: "我很喜欢猫！", py: "wǒ hěn xǐhuan māo!", vi: "Tôi rất thích mèo!" },
    { hz: "你很帅！", py: "nǐ hěn shuài!", vi: "Bạn rất đẹp trai!" },
    { hz: "鱼很好吃。", py: "yú hěn hǎochī.", vi: "Cá rất ngon." },
    { hz: "很好吃。", py: "hěn hǎochī.", vi: "Rất ngon." },
    { hz: "你喜欢吃火锅吗？", py: "nǐ xǐhuan chī huǒguō ma?", vi: "Bạn thích ăn lẩu không?" },
    { hz: "我觉得火锅很好吃！", py: "wǒ juéde huǒguō hěn hǎochī!", vi: "Tôi thấy lẩu rất ngon!" },
    { hz: "你觉得我的手机漂亮吗？", py: "nǐ juéde wǒ de shǒujī piàoliang ma?", vi: "Bạn thấy điện thoại của tôi đẹp không?" },
    { hz: "我觉得你的手机很漂亮！", py: "wǒ juéde nǐ de shǒujī hěn piàoliang!", vi: "Tôi thấy điện thoại của bạn rất đẹp!" },
    { hz: "烤鱼很好吃！", py: "kǎoyú hěn hǎochī!", vi: "Cá nướng rất ngon!" }
  ];
  /* buổi học Ngày 5 (24/12): quy tắc viết phiên âm #1-#7, xưng hô (wǒ nǐ tā, -men), kěyǐ, xiǎng, hỏi … le ma, mời và trả lời */
  const W5 = [
    { hz: "他", py: "tā", vi: "anh ấy (người nam)", note: "Ba chữ tā khác nhau nhưng đọc giống nhau" },
    { hz: "她", py: "tā", vi: "cô ấy (người nữ)", note: "Đọc giống tā (anh ấy)" },
    { hz: "它", py: "tā", vi: "nó (con vật, đồ vật)", note: "Đọc giống tā (anh ấy)" },
    { hz: "我们", py: "wǒmen", vi: "chúng tôi, chúng ta", note: "men đọc nhẹ" },
    { hz: "你们", py: "nǐmen", vi: "các bạn", note: "men đọc nhẹ" },
    { hz: "他们", py: "tāmen", vi: "họ, bọn họ", note: "men đọc nhẹ" },
    { hz: "可以", py: "kěyǐ", vi: "được, có thể, OK", note: "Hai thanh 3 liền nhau: đọc ké yǐ" },
    { hz: "辣", py: "là", vi: "cay", note: "" },
    { hz: "吃辣", py: "chī là", vi: "ăn cay", note: "" },
    { hz: "一点点", py: "yìdiǎndiǎn", vi: "một chút chút", note: "yī đứng trước diǎn (thanh 3) đọc thành yì" },
    { hz: "想", py: "xiǎng", vi: "nhớ; muốn; nghĩ", note: "Một từ ba nghĩa, xem mẫu câu ở phần ngữ pháp" },
    { hz: "好的", py: "hǎo de", vi: "được, OK (đồng ý)", note: "de đọc nhẹ" },
    { hz: "吃鱼", py: "chī yú", vi: "ăn cá", note: "Cụm thầy cho gõ" },
    { hz: "喝咖啡", py: "hē kāfēi", vi: "uống cà phê", note: "kāfēi, không phải kāifēng" }
  ];
  const S5 = [
    { hz: "我喜欢吃鱼。", py: "wǒ xǐhuan chī yú.", vi: "Tôi thích ăn cá.", ck: "wǒ xǐhuan|chī yú" },
    { hz: "我喜欢喝咖啡。", py: "wǒ xǐhuan hē kāfēi.", vi: "Tôi thích uống cà phê.", ck: "wǒ xǐhuan|hē kāfēi" },
    { hz: "你可以吃辣吗？", py: "nǐ kěyǐ chī là ma?", vi: "Bạn ăn cay được không?", ck: "nǐ kěyǐ|chī là ma" },
    { hz: "我可以吃辣！", py: "wǒ kěyǐ chī là!", vi: "Tôi ăn cay được!", ck: "wǒ kěyǐ|chī là" },
    { hz: "一点点！", py: "yìdiǎndiǎn!", vi: "Một chút chút!" },
    { hz: "我想你。", py: "wǒ xiǎng nǐ.", vi: "Tôi nhớ bạn.", ck: "wǒ xiǎng|nǐ" },
    { hz: "我想喝咖啡。", py: "wǒ xiǎng hē kāfēi.", vi: "Tôi muốn uống cà phê.", ck: "wǒ xiǎng|hē kāfēi" },
    { hz: "我想想。", py: "wǒ xiǎngxiang.", vi: "Để tôi nghĩ đã." },
    { hz: "你吃饭了吗？", py: "nǐ chīfàn le ma?", vi: "Bạn ăn cơm chưa?", ck: "nǐ chīfàn|le ma" },
    { hz: "他吃饭了吗？", py: "tā chīfàn le ma?", vi: "Anh ấy ăn cơm chưa?", ck: "tā chīfàn|le ma" },
    { hz: "你们喝咖啡吗？", py: "nǐmen hē kāfēi ma?", vi: "Các bạn uống cà phê không?", ck: "nǐmen|hē kāfēi ma" },
    { hz: "好的！", py: "hǎo de!", vi: "Được! (đồng ý)" },
    { hz: "可以！", py: "kěyǐ!", vi: "Được! (đồng ý)" },
    { hz: "我不喝，谢谢！", py: "wǒ bù hē, xièxie!", vi: "Tôi không uống, cảm ơn!", ck: "wǒ bù hē|xièxie" },
    { hz: "她很漂亮！", py: "tā hěn piàoliang!", vi: "Cô ấy rất đẹp!", ck: "tā|hěn piàoliang" },
    { hz: "我们喜欢吃火锅。", py: "wǒmen xǐhuan chī huǒguō.", vi: "Chúng tôi thích ăn lẩu.", ck: "wǒmen xǐhuan|chī huǒguō" }
  ];
  /* buổi học Ngày 6 (29/12): là ai, người nước nào (shì), trả lời đúng / sai (shì, duì / bú shì, bú duì), bú tài, qù … wán, chào, nói và học tiếng Trung.
     Chưa có giọng thầy Ngày 6: từ nào đã có giọng thầy ở ngày trước (lǎoshī, Qīngcǎo, zhīdào, Yuènánrén…) thì dùng lại, còn lại dùng giọng đọc chuẩn. */
  const W6 = [
    { hz: "是", py: "shì", vi: "là; đúng, phải", note: "sh + i: i câm (câu thần chú 3), đọc gần “sư”" },
    { hz: "中国", py: "Zhōngguó", vi: "Trung Quốc", note: "Tên nước viết hoa chữ đầu" },
    { hz: "中国人", py: "Zhōngguórén", vi: "người Trung Quốc", note: "Tên nước + rén = người nước đó, viết liền" },
    { hz: "台湾", py: "Táiwān", vi: "Đài Loan", note: "" },
    { hz: "美国", py: "Měiguó", vi: "nước Mỹ", note: "" },
    { hz: "英国", py: "Yīngguó", vi: "nước Anh", note: "" },
    { hz: "说", py: "shuō", vi: "nói", note: "sh + uo = shuo" },
    { hz: "去", py: "qù", vi: "đi (tới đâu đó)", note: "q + ü viết qu, vẫn đọc ü (câu thần chú 2)" },
    { hz: "玩", py: "wán", vi: "chơi", note: "uan đứng một mình viết wan (câu thần chú 1)" },
    { hz: "学", py: "xué", vi: "học", note: "x + üe viết xue, vẫn đọc ü (câu thần chú 2)" },
    { hz: "中文", py: "Zhōngwén", vi: "tiếng Trung", note: "Nói chuyện hằng ngày người ta hay dùng từ này" },
    { hz: "汉语", py: "Hànyǔ", vi: "tiếng Hán (tiếng Trung)", note: "Nghĩa như Zhōngwén, hay gặp trong sách, trường học" },
    { hz: "不太", py: "bú tài", vi: "không … lắm", note: "bù đứng trước tài (thanh 4) đọc thành bú" },
    { hz: "老板", py: "lǎobǎn", vi: "sếp, ông chủ", note: "Hai thanh 3: đọc láobǎn" },
    { hz: "大家", py: "dàjiā", vi: "mọi người", note: "dà (lớn) + jiā (nhà)" },
    { hz: "厉害", py: "lìhai", vi: "giỏi, đỉnh (lợi hại)", note: "hai đọc nhẹ" },
    { hz: "对", py: "duì", vi: "đúng", note: "Trả lời khi thông tin đúng" },
    { hz: "不对", py: "bú duì", vi: "không đúng", note: "bù trước duì (thanh 4) đọc bú" },
    { hz: "不是", py: "bú shì", vi: "không phải", note: "bù trước shì (thanh 4) đọc bú" }
  ];
  /* từ đã học ở ngày trước, Ngày 6 dùng lại: hiện ở bảng “Ôn lại” của Ngày 6 và có trong Luyện tập Ngày 6 */
  const REV6 = ["老师", "青草", "你好", "知道", "越南人", "一点点"];
  const S6 = [
    { hz: "我是青草。", py: "wǒ shì Qīngcǎo.", vi: "Tôi là Thanh Thảo.", ck: "wǒ shì|Qīngcǎo" },
    { hz: "他是中国人。", py: "tā shì Zhōngguórén.", vi: "Anh ấy là người Trung Quốc.", ck: "tā shì|Zhōngguórén" },
    { hz: "我不太喜欢去台湾。", py: "wǒ bú tài xǐhuan qù Táiwān.", vi: "Tôi không thích đi Đài Loan lắm.", ck: "wǒ|bú tài xǐhuan|qù Táiwān" },
    { hz: "老师好！", py: "lǎoshī hǎo!", vi: "Chào thầy (cô)!" },
    { hz: "老板好！", py: "lǎobǎn hǎo!", vi: "Chào sếp!" },
    { hz: "大家好！", py: "dàjiā hǎo!", vi: "Chào mọi người!" },
    { hz: "我知道她！", py: "wǒ zhīdào tā!", vi: "Tôi biết cô ấy!", ck: "wǒ zhīdào|tā" },
    { hz: "我觉得她很厉害！", py: "wǒ juéde tā hěn lìhai!", vi: "Tôi thấy cô ấy rất giỏi!", ck: "wǒ juéde|tā hěn lìhai" },
    { hz: "她是越南人吗？", py: "tā shì Yuènánrén ma?", vi: "Cô ấy là người Việt Nam phải không?", ck: "tā shì|Yuènánrén ma" },
    { hz: "对！她是越南人！", py: "duì! tā shì Yuènánrén!", vi: "Đúng! Cô ấy là người Việt Nam!", ck: "duì|tā shì Yuènánrén" },
    { hz: "是！她是越南人！", py: "shì! tā shì Yuènánrén!", vi: "Phải! Cô ấy là người Việt Nam!", ck: "shì|tā shì Yuènánrén" },
    { hz: "不是，她是中国人。", py: "bú shì, tā shì Zhōngguórén.", vi: "Không phải, cô ấy là người Trung Quốc.", ck: "bú shì|tā shì Zhōngguórén" },
    { hz: "她可以说一点点中文。", py: "tā kěyǐ shuō yìdiǎndiǎn Zhōngwén.", vi: "Cô ấy nói được một chút tiếng Trung.", ck: "tā kěyǐ shuō|yìdiǎndiǎn Zhōngwén" },
    { hz: "我很喜欢学中文！", py: "wǒ hěn xǐhuan xué Zhōngwén!", vi: "Tôi rất thích học tiếng Trung!", ck: "wǒ hěn xǐhuan|xué Zhōngwén" },
    { hz: "你喜欢去美国玩吗？", py: "nǐ xǐhuan qù Měiguó wán ma?", vi: "Bạn thích đi Mỹ chơi không?", ck: "nǐ xǐhuan|qù Měiguó wán ma" },
    { hz: "我喜欢去英国玩！", py: "wǒ xǐhuan qù Yīngguó wán!", vi: "Tôi thích đi Anh chơi!", ck: "wǒ xǐhuan|qù Yīngguó wán" }
  ];
  /* buổi học Ngày 7 (31/12): này / kia (zhège, nàge), cái gì (shénme), hỏi tên, ba thì (le, zài, huì), nếu (rúguǒ), lời chúc.
     Chưa có giọng thầy Ngày 7: từ cũ dùng lại giọng thầy ngày trước, còn lại dùng giọng đọc chuẩn. */
  const W7 = [
    { hz: "麻辣", py: "málà", vi: "tê cay (mala)", note: "má (tê) + là (cay)" },
    { hz: "麻辣火锅", py: "málà huǒguō", vi: "lẩu Mala", note: "" },
    { hz: "早", py: "zǎo", vi: "sớm; chào buổi sáng (nói gọn)", note: "z đọc đầu lưỡi sát răng, không cong lưỡi" },
    { hz: "早安", py: "zǎo'ān", vi: "chào buổi sáng", note: "Dấu ’ để tách hai tiếng zǎo và ān" },
    { hz: "这", py: "zhè", vi: "này, đây", note: "Chỉ vật ở gần" },
    { hz: "那", py: "nà", vi: "kia, đó", note: "Chỉ vật ở xa" },
    { hz: "这个", py: "zhège", vi: "cái này", note: "zhè + ge (cái, lượng từ), ge đọc nhẹ" },
    { hz: "那个", py: "nàge", vi: "cái kia, cái đó", note: "nà + ge, ge đọc nhẹ" },
    { hz: "什么", py: "shénme", vi: "cái gì, gì", note: "me đọc nhẹ" },
    { hz: "韩语", py: "Hányǔ", vi: "tiếng Hàn", note: "Hán thanh 2. Đừng nhầm với Hànyǔ (thanh 4) là tiếng Hán" },
    { hz: "如果", py: "rúguǒ", vi: "nếu, nếu như", note: "Đứng đầu câu" },
    { hz: "会", py: "huì", vi: "sẽ; biết (làm gì)", note: "h + uei viết gọn thành hui" },
    { hz: "手表", py: "shǒubiǎo", vi: "đồng hồ đeo tay", note: "Hai thanh 3: đọc shóubiǎo" },
    { hz: "叫", py: "jiào", vi: "tên là, gọi là", note: "" },
    { hz: "名字", py: "míngzi", vi: "tên", note: "zi đọc nhẹ" },
    { hz: "有名", py: "yǒumíng", vi: "nổi tiếng", note: "yǒu (có) + míng (tên): có tên tuổi" },
    { hz: "苹果", py: "píngguǒ", vi: "quả táo; hãng Apple", note: "" },
    { hz: "苹果手机", py: "píngguǒ shǒujī", vi: "điện thoại iPhone", note: "" },
    { hz: "在", py: "zài", vi: "đang (làm gì)", note: "zài + động từ: việc đang xảy ra" },
    { hz: "生日", py: "shēngrì", vi: "sinh nhật", note: "r + i: i câm (câu thần chú 3)" },
    { hz: "新年", py: "xīnnián", vi: "năm mới", note: "" },
    { hz: "快乐", py: "kuàilè", vi: "vui vẻ", note: "" }
  ];
  const REV7 = ["台湾", "火锅", "辣", "不太", "中国人", "钱", "买", "看", "书", "手机", "漂亮", "了"];
  const S7 = [
    { hz: "他喜欢吃台湾火锅。", py: "tā xǐhuan chī Táiwān huǒguō.", vi: "Anh ấy thích ăn lẩu Đài Loan.", ck: "tā xǐhuan|chī Táiwān huǒguō" },
    { hz: "麻辣火锅很辣！", py: "málà huǒguō hěn là!", vi: "Lẩu Mala rất cay!", ck: "málà huǒguō|hěn là" },
    { hz: "不太辣。", py: "bú tài là.", vi: "Không cay lắm." },
    { hz: "他不喜欢这个。", py: "tā bù xǐhuan zhège.", vi: "Anh ấy không thích cái này.", ck: "tā bù xǐhuan|zhège" },
    { hz: "我喜欢那个！", py: "wǒ xǐhuan nàge!", vi: "Tôi thích cái đó!", ck: "wǒ xǐhuan|nàge" },
    { hz: "这个是什么？", py: "zhège shì shénme?", vi: "Cái này là cái gì?", ck: "zhège shì|shénme" },
    { hz: "你说什么？", py: "nǐ shuō shénme?", vi: "Bạn nói gì?" },
    { hz: "你吃什么？", py: "nǐ chī shénme?", vi: "Bạn ăn gì?" },
    { hz: "那个老师很漂亮！", py: "nàge lǎoshī hěn piàoliang!", vi: "Cô giáo đó rất đẹp!", ck: "nàge lǎoshī|hěn piàoliang" },
    { hz: "如果我有钱，我会买这个手表。", py: "rúguǒ wǒ yǒu qián, wǒ huì mǎi zhège shǒubiǎo.", vi: "Nếu tôi có tiền, tôi sẽ mua cái đồng hồ này.", ck: "rúguǒ wǒ yǒu qián|wǒ huì mǎi|zhège shǒubiǎo" },
    { hz: "你叫什么名字？", py: "nǐ jiào shénme míngzi?", vi: "Bạn tên là gì?", ck: "nǐ jiào|shénme míngzi" },
    { hz: "你喜欢什么手机？", py: "nǐ xǐhuan shénme shǒujī?", vi: "Bạn thích điện thoại gì?", ck: "nǐ xǐhuan|shénme shǒujī" },
    { hz: "我喜欢苹果手机。", py: "wǒ xǐhuan píngguǒ shǒujī.", vi: "Tôi thích điện thoại iPhone.", ck: "wǒ xǐhuan|píngguǒ shǒujī" },
    { hz: "你在看什么书？", py: "nǐ zài kàn shénme shū?", vi: "Bạn đang đọc sách gì?", ck: "nǐ zài kàn|shénme shū" },
    { hz: "我在吃饭！", py: "wǒ zài chīfàn!", vi: "Tôi đang ăn cơm!", ck: "wǒ zài|chīfàn" },
    { hz: "我会吃饭！", py: "wǒ huì chīfàn!", vi: "Tôi sẽ ăn cơm!", ck: "wǒ huì|chīfàn" },
    { hz: "生日快乐！", py: "shēngrì kuàilè!", vi: "Sinh nhật vui vẻ!" },
    { hz: "新年快乐！", py: "xīnnián kuàilè!", vi: "Năm mới vui vẻ!" }
  ];
  /* 💬 Trả lời: đúng, sai hay đồng ý? Câu hỏi thông tin trả lời shì / duì (đúng) hoặc bú shì / bú duì (sai);
     lời mời, đề nghị trả lời hǎo de / kěyǐ (Ngày 5). ctx: tình huống cho biết sự thật; ok: câu trả lời đúng; no: 2 câu sai; why: giải thích */
  const A_ = (hz, py, vi) => ({ id: "ta_" + hz.replace(/[！!。.？?，,、\s]/g, ""), hz, py, vi });
  const TRALOI = [
    { ctx: "🇻🇳 Thảo là người Việt Nam.", q: A_("她是越南人吗？", "tā shì Yuènánrén ma?", "Cô ấy là người Việt Nam phải không?"),
      ok: A_("对！她是越南人！", "duì! tā shì Yuènánrén!", "Đúng! Cô ấy là người Việt Nam!"), no: [A_("好的！", "hǎo de!", "Được! (đồng ý)"), A_("不是，她是中国人。", "bú shì, tā shì Zhōngguórén.", "Không phải, cô ấy là người Trung Quốc.")], why: "Thông tin đúng: trả lời duì hoặc shì." },
    { ctx: "🇨🇳 Thầy là người Trung Quốc.", q: A_("他是越南人吗？", "tā shì Yuènánrén ma?", "Anh ấy là người Việt Nam phải không?"),
      ok: A_("不是，他是中国人。", "bú shì, tā shì Zhōngguórén.", "Không phải, anh ấy là người Trung Quốc."), no: [A_("是！他是越南人！", "shì! tā shì Yuènánrén!", "Phải! Anh ấy là người Việt Nam!"), A_("可以！", "kěyǐ!", "Được! (đồng ý)")], why: "Thông tin sai: trả lời bú shì (hoặc bú duì) rồi nói thông tin đúng." },
    { ctx: "🇨🇳 Thầy là người Trung Quốc.", q: A_("他是中国人吗？", "tā shì Zhōngguórén ma?", "Anh ấy là người Trung Quốc phải không?"),
      ok: A_("是！他是中国人！", "shì! tā shì Zhōngguórén!", "Phải! Anh ấy là người Trung Quốc!"), no: [A_("不对！", "bú duì!", "Không đúng!"), A_("好的！", "hǎo de!", "Được! (đồng ý)")], why: "Thông tin đúng: trả lời shì hoặc duì." },
    { ctx: "☕ Bạn bè mời cả nhóm uống cà phê. Bạn muốn đi.", q: A_("你们喝咖啡吗？", "nǐmen hē kāfēi ma?", "Các bạn uống cà phê không?"),
      ok: A_("好的！", "hǎo de!", "Được! (đồng ý)"), no: [A_("对！", "duì!", "Đúng!"), A_("是！", "shì!", "Phải!")], why: "Đây là lời mời, không phải hỏi thông tin: đồng ý thì nói hǎo de hoặc kěyǐ." },
    { ctx: "🌶️ Bạn ăn cay được. Bạn bè hỏi.", q: A_("你可以吃辣吗？", "nǐ kěyǐ chī là ma?", "Bạn ăn cay được không?"),
      ok: A_("可以！", "kěyǐ!", "Được! (đồng ý)"), no: [A_("对！", "duì!", "Đúng!"), A_("不是，她是中国人。", "bú shì, tā shì Zhōngguórén.", "Không phải, cô ấy là người Trung Quốc.")], why: "Hỏi bằng kěyǐ (được không) thì trả lời kěyǐ." },
    { ctx: "🙋 Bạn tên là Thanh Thảo.", q: A_("你是青草吗？", "nǐ shì Qīngcǎo ma?", "Bạn là Thanh Thảo phải không?"),
      ok: A_("是！我是青草！", "shì! wǒ shì Qīngcǎo!", "Phải! Tôi là Thanh Thảo!"), no: [A_("好的！", "hǎo de!", "Được! (đồng ý)"), A_("不是，我是越南人。", "bú shì, wǒ shì Yuènánrén.", "Không phải, tôi là người Việt Nam.")], why: "Thông tin đúng: shì (hoặc duì) rồi nhắc lại: wǒ shì Qīngcǎo." },
    { ctx: "🇻🇳 Bạn là người Việt Nam.", q: A_("你是中国人吗？", "nǐ shì Zhōngguórén ma?", "Bạn là người Trung Quốc phải không?"),
      ok: A_("不是，我是越南人。", "bú shì, wǒ shì Yuènánrén.", "Không phải, tôi là người Việt Nam."), no: [A_("对！", "duì!", "Đúng!"), A_("可以！", "kěyǐ!", "Được! (đồng ý)")], why: "Thông tin sai: bú shì rồi nói mình là người nước nào." },
    { ctx: "👔 Cô ấy là sếp, không phải giáo viên.", q: A_("她是老师吗？", "tā shì lǎoshī ma?", "Cô ấy là cô giáo phải không?"),
      ok: A_("不是，她是老板。", "bú shì, tā shì lǎobǎn.", "Không phải, cô ấy là sếp."), no: [A_("是！她是老师！", "shì! tā shì lǎoshī!", "Phải! Cô ấy là cô giáo!"), A_("好的！", "hǎo de!", "Được! (đồng ý)")], why: "Thông tin sai: bú shì, rồi nói đúng: tā shì lǎobǎn." },
    { ctx: "☕ Bạn muốn uống cà phê. Bạn bè hỏi.", q: A_("你想喝咖啡吗？", "nǐ xiǎng hē kāfēi ma?", "Bạn muốn uống cà phê không?"),
      ok: A_("好的！", "hǎo de!", "Được! (đồng ý)"), no: [A_("对！", "duì!", "Đúng!"), A_("不对！", "bú duì!", "Không đúng!")], why: "Lời mời, đề nghị: hǎo de hoặc kěyǐ. duì, bú duì chỉ dùng để nói thông tin đúng hay sai." },
    { ctx: "🗣️ Cô ấy nói được một chút tiếng Trung.", q: A_("她可以说中文吗？", "tā kěyǐ shuō Zhōngwén ma?", "Cô ấy nói được tiếng Trung không?"),
      ok: A_("她可以说一点点中文。", "tā kěyǐ shuō yìdiǎndiǎn Zhōngwén.", "Cô ấy nói được một chút tiếng Trung."), no: [A_("对！", "duì!", "Đúng!"), A_("不是，她是中国人。", "bú shì, tā shì Zhōngguórén.", "Không phải, cô ấy là người Trung Quốc.")], why: "Hỏi kěyǐ (được không) thì trả lời bằng kěyǐ: tā kěyǐ shuō yìdiǎndiǎn Zhōngwén." }
  ];
  /** một câu 💬 Trả lời: chọn tình huống, xáo 3 câu trả lời */
  function traloiQ() { const it = shuffle(TRALOI.slice())[0]; return { k: "traloi", it, ans: it.ok.hz, opts: shuffle([it.ok].concat(it.no)) }; }
  /* 7 quy tắc viết phiên âm (slide của thầy, Ngày 5). m: thuộc câu thần chú số mấy. ex: [ghép từ, viết đúng]; q: [đề, đáp án, 3 cách viết sai] */
  const RULES = [
    { n: 1, m: 1, t: "i, in, ing đứng một mình: thêm y", p: "Vần i, in, ing không có phụ âm đầu thì viết thêm y phía trước.",
      ex: [["i", "yi"], ["in", "yin"], ["ing", "ying"]],
      q: [["i", "yi", "i", "yii", "wi"], ["in", "yin", "in", "yen", "yiin"], ["ing", "ying", "ing", "yng", "wing"]] },
    { n: 2, m: 1, t: "ia, ie, iao, iou, iong, ian, iang: đổi i thành y", p: "Không có phụ âm đầu thì chữ i ở đầu đổi thành y. Pinyin không có âm tiết nào bắt đầu bằng i.",
      ex: [["ia", "ya"], ["ie", "ye"], ["iao", "yao"], ["iou", "you"], ["iong", "yong"], ["ian", "yan"], ["iang", "yang"]],
      q: [["ia", "ya", "ia", "yia", "wa"], ["ie", "ye", "ie", "yie", "yi"], ["iao", "yao", "iao", "yiao", "yau"], ["iou", "you", "iou", "yiou", "yiu"],
        ["iong", "yong", "iong", "yiong", "wong"], ["ian", "yan", "ian", "yian", "yen"], ["iang", "yang", "iang", "yiang", "wang"]] },
    { n: 3, m: 1, t: "ü, üe, üan, ün đứng một mình: bỏ hai chấm, thêm y", p: "ü bỏ hai chấm và thêm y phía trước. Đọc vẫn là ü.",
      ex: [["ü", "yu"], ["üe", "yue"], ["üan", "yuan"], ["ün", "yun"]],
      q: [["ü", "yu", "ü", "yü", "wu"], ["üe", "yue", "üe", "yüe", "ye"], ["üan", "yuan", "üan", "yüan", "wan"], ["ün", "yun", "ün", "yün", "yin"]] },
    { n: 4, m: 2, t: "Sau j, q, x: ü bỏ hai chấm", p: "Ghép với j, q, x thì bỏ hai chấm trên u, nhưng vẫn đọc là ü (môi tròn).",
      ex: [["j + ü", "ju"], ["q + üe", "que"], ["x + üan", "xuan"], ["j + ün", "jun"]],
      q: [["j + ü", "ju", "jü", "jiu", "zhu"], ["q + ü", "qu", "qü", "qiu", "chu"], ["x + ü", "xu", "xü", "xiu", "shu"], ["j + üe", "jue", "jüe", "jie", "zhue"],
        ["q + üe", "que", "qüe", "qie", "chue"], ["x + üe", "xue", "xüe", "xie", "shue"], ["j + üan", "juan", "jüan", "jian", "zhuan"], ["q + üan", "quan", "qüan", "qian", "chuan"],
        ["x + üan", "xuan", "xüan", "xian", "shuan"], ["j + ün", "jun", "jün", "jin", "zhun"], ["q + ün", "qun", "qün", "qin", "chun"], ["x + ün", "xun", "xün", "xin", "shun"]] },
    { n: 5, m: 2, t: "Sau n, l: giữ hai chấm", p: "Ghép với n và l thì giữ nguyên hai chấm, vì nu, lu (vần u) là âm khác: nǔ là cố gắng, nǚ là nữ.",
      ex: [["n + ü", "nü"], ["l + ü", "lü"], ["l + üe", "lüe"]],
      q: [["n + ü", "nü", "nu", "nyu", "niu"], ["l + ü", "lü", "lu", "lyu", "liu"], ["n + üe", "nüe", "nue", "nie", "nyue"], ["l + üe", "lüe", "lue", "lie", "lyue"]] },
    { n: 6, m: 1, t: "ua, uo, uai, uan, uang, uei, uen, ueng: đổi u thành w", p: "Không có phụ âm đầu thì u ở đầu đổi thành w. Riêng u đứng một mình thì thêm w: wu.",
      ex: [["ua", "wa"], ["uo", "wo"], ["uai", "wai"], ["uan", "wan"], ["uang", "wang"], ["uei", "wei"], ["uen", "wen"], ["ueng", "weng"], ["u", "wu"]],
      q: [["ua", "wa", "ua", "wua", "ya"], ["uo", "wo", "uo", "wuo", "yo"], ["uai", "wai", "uai", "wuai", "yai"], ["uan", "wan", "uan", "wuan", "yuan"],
        ["uang", "wang", "uang", "wuang", "yang"], ["uei", "wei", "uei", "wuei", "wui"], ["uen", "wen", "uen", "wuen", "wun"], ["ueng", "weng", "ueng", "wueng", "wong"], ["u", "wu", "u", "w", "yu"]] },
    { n: 7, m: 3, t: "zhi, chi, shi, ri, zi, ci, si: i câm", p: "Sau zh, ch, sh, r, z, c, s thì i chỉ để viết, không đọc thành i như trong bi, xi. Giữ nguyên miệng của phụ âm và kéo dài.",
      ex: [["zh + i", "zhi"], ["ch + i", "chi"], ["sh + i", "shi"], ["r + i", "ri"], ["z + i", "zi"], ["c + i", "ci"], ["s + i", "si"]],
      q: [["zh + i", "zhi", "zh", "zhe", "ji"], ["ch + i", "chi", "ch", "che", "qi"], ["sh + i", "shi", "sh", "she", "xi"], ["r + i", "ri", "r", "re", "li"],
        ["z + i", "zi", "z", "ze", "ji"], ["c + i", "ci", "c", "ce", "qi"], ["s + i", "si", "s", "se", "xi"]] }
  ];
  /* 3 câu thần chú gom 7 quy tắc (cách nhớ đề xuất cho bạn) */
  const MANTRAS = [
    { n: 1, t: "Không ai đứng đầu trơ trọi", rules: [1, 2, 3, 6],
      p: "Pinyin không bắt đầu bằng i, u, ü. i đứng một mình thì thêm y (yi, yin, ying), có vần theo sau thì đổi i thành y (ya, ye, yao). u y như vậy với w (wu, wa, wo). ü thì luôn thành yu (yu, yue, yuan).",
      ex: ["yi", "ya", "wu", "wo", "yu", "yuan"] },
    { n: 2, t: "j q x ghét dấu chấm", rules: [4, 5],
      p: "j, q, x chỉ đi với ü, không bao giờ đi với u, nên bỏ chấm cũng không nhầm (ju, qu, xu). Còn n, l phải giữ chấm vì nu và nü là hai âm khác nhau (nǔ là cố gắng, nǚ là nữ).",
      ex: ["ju", "que", "xuan", "nü", "lü"] },
    { n: 3, t: "i là cái ghế trống", rules: [7],
      p: "zh ch sh r z c s không đứng một mình được, nên kê thêm chữ i cho có chỗ ngồi. Đọc chỉ kéo dài phụ âm, không đọc thành i.",
      ex: ["zhi", "chi", "shi", "ri", "zi", "ci", "si"] }
  ];
  const mantraOf = r => MANTRAS.find(m => m.rules.includes(r.n));
  /** tất cả đề quy tắc: {r, show, ans, wrong[]} */
  const RITEMS = [].concat(...RULES.map(r => r.q.map(x => ({ r, show: x[0], ans: x[1], wrong: x.slice(2) }))));
  /** 4 dạng: ghep (ghép rồi gõ), loi (bắt lỗi: chọn cách sửa + câu thần chú), ds (đúng hay sai nhanh), nghe (nghe rồi gõ) */
  const RSUBS = ["ghep", "loi", "ds", "nghe"];
  function ruleQ(sub) {
    sub = sub || shuffle(RSUBS.slice())[0];
    const it = shuffle(RITEMS.slice())[0];
    const q = { k: "rule", sub, it, r: it.r, ans: it.ans };
    if (sub === "loi") { q.bad = it.wrong[0]; q.opts = shuffle([it.ans].concat(it.wrong.slice(1))); }   // wrong[0]: lỗi hay gặp nhất (ghép thẳng, quên y / w, giữ hoặc bỏ nhầm chấm)
    if (sub === "ds") { q.right = Math.random() < 0.5; q.shown = q.right ? it.ans : shuffle(it.wrong.slice(0, 2))[0]; }
    return q;
  }
  /** chuẩn hoá cách gõ: bỏ dấu thanh và số, v hoặc u: thành ü, bỏ khoảng trắng */
  const normR = s => String(s || "").toLowerCase().replace(/u:/g, "ü").replace(/v/g, "ü").normalize("NFD").replace(/[\u0300\u0301\u0304\u030c]/g, "").normalize("NFC").replace(/[0-5\s]/g, "");
  /** nghe một âm tiết (chọn thanh có chữ trong bảng ghép âm): giọng thầy > giọng Gemini > máy đọc */
  const sylTone = s => [1, 2, 3, 4].find(t => B.charOf && B.charOf(s, t)) || 1;
  const sayRuleSyl = (l, s) => B.playSyl ? B.playSyl(l, s, sylTone(s)) : Z.tts(s);
  const mantraBox = (m, open) => h("div.rl-mhint" + (open ? ".open" : ""), h("b", "Câu thần chú " + m.n + ": " + m.t), h("span", m.p));
  /** vẽ một câu quy tắc trong bài luyện; done(ok) khi xong */
  function ruleDraw(stage, q, l, foot, done) {
    const r = q.r, m = mantraOf(r), play = () => sayRuleSyl(l, q.ans);
    const fin = ok => {
      foot.append(h("div.b1-msg" + (ok ? ".good" : ".bad"), ok ? "✓ Đúng rồi!" : "Chưa đúng. Viết đúng là: " + q.ans),
        h("div.b1-reveal", h("div.tr-revrow", h("b", q.ans), h("button.b1-play", { onclick: play }, "🔊")), h("span", "Quy tắc #" + r.n + ": " + r.t)),
        ok ? null : mantraBox(m, true));
      play(); done(ok);
    };
    const typeBox = (ph, onCheck) => {
      const inp = h("input.b1-type", { placeholder: ph, autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: false });
      let used = false;
      const go = () => { if (used) return; const v = normR(inp.value); if (!v) { inp.focus(); return; } used = true; inp.disabled = true; chk.disabled = true; keys.remove(); onCheck(v); };
      const chk = h("button.b1-submit", { onclick: go }, "Kiểm tra");
      const keys = h("div.b1-tonekeys", h("button.b1-tk", { type: "button", onclick: () => { inp.value += "ü"; inp.focus(); } }, "ü", h("small", "gõ v cũng được")), h("button.b1-tk", { type: "button", onclick: () => { inp.value = inp.value.slice(0, -1); inp.focus(); } }, "⌫"));
      inp.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
      setTimeout(() => inp.focus(), 50);
      return [h("div.b1-typerow", inp, chk), keys, h("div.b1-sub", "Không cần dấu thanh. Gõ v thay cho ü cũng được.")];
    };
    const optBtns = (opts, show, isOk, onPick) => {
      let picked = false;
      const wrap = h("div.b1-opts.rule", opts.map(o => h("button.b1-opt", { onclick: e => {
        if (picked) return; picked = true; const ok = isOk(o); e.currentTarget.classList.add(ok ? "ok" : "no");
        [...wrap.children].forEach((b, k) => { if (isOk(opts[k])) b.classList.add("ok"); b.disabled = true; }); onPick(ok);
      } }, show(o))));
      return wrap;
    };
    const tag = t => h("div.rl-sub", t);
    if (q.sub === "ghep") {
      stage.append(tag("1 · Ghép âm"), h("div.b1-qq", "Ghép lại thì viết pinyin thế nào?"),
        h("div.b1-qbig", h("div.rl-q", q.it.show), h("small", /\+/.test(q.it.show) ? "phụ âm đầu + vần" : "vần đứng một mình, không có phụ âm đầu")),
        ...typeBox("ví dụ: yan", v => fin(v === normR(q.ans))), foot);
    } else if (q.sub === "loi") {
      let step1 = null;
      const mWrap = h("div");
      stage.append(tag("2 · Bắt lỗi"), h("div.b1-qq", "Cách viết này sai. Sửa lại thế nào?"),
        h("div.b1-qbig", h("div.rl-q.bad", q.bad), h("small", "ghép từ: " + q.it.show)),
        optBtns(q.opts, o => o, o => o === q.ans, ok => {
          step1 = ok;
          mWrap.append(h("div.b1-qq.sm", "Lỗi này thuộc câu thần chú số mấy?"),
            optBtns(MANTRAS, x => x.n + ". " + x.t, x => x === m, ok2 => fin(step1 && ok2)));
        }), mWrap, foot);
    } else if (q.sub === "ds") {
      stage.append(tag("3 · Đúng hay sai nhanh"), h("div.b1-qq", "Viết như vầy đúng không?"),
        h("div.b1-qbig", h("small", "ghép từ: " + q.it.show), h("div.rl-q", q.shown)),
        optBtns([true, false], v => v ? "✓ Đúng" : "✗ Sai", v => v === q.right, ok => fin(ok)), foot);
    } else {
      stage.append(tag("4 · Nghe rồi viết"), h("div.b1-qq", "Nghe rồi gõ pinyin"),
        h("div.b1-qbig", h("button.b1-play.big", { onclick: play }, "🔊"), h("small", "Bấm để nghe lại. Không cần dấu thanh")),
        ...typeBox("gõ âm bạn nghe", v => fin(v === normR(q.ans))), foot);
      setTimeout(play, 300);
    }
  }
  /** vẽ một câu 💬 Trả lời: nghe câu hỏi trong tình huống, chọn câu trả lời đúng; done(ok) khi xong */
  const TL_RULE = [
    { k: "Thông tin ĐÚNG", w: ["shì", "duì"], d: "Phải! / Đúng!" },
    { k: "Thông tin SAI", w: ["bú shì", "bú duì"], d: "Không phải / Không đúng" },
    { k: "Lời MỜI, đề nghị", w: ["hǎo de", "kěyǐ"], d: "Được! (đồng ý)" }
  ];
  function traloiDraw(stage, q, l, foot, done) {
    const it = q.it, say = x => (B.trSay ? B.trSay(l, x) : Z.tts(x.hz, 0.8));
    let picked = false;
    const wrap = h("div.b1-opts.tl", q.opts.map(o => h("button.b1-opt.tl-opt", { onclick: e => {
      if (picked) return; picked = true; const ok = o === it.ok;
      e.currentTarget.classList.add(ok ? "ok" : "no");
      [...wrap.children].forEach((b, k) => { if (q.opts[k] === it.ok) b.classList.add("ok"); b.disabled = true; });
      foot.append(h("div.b1-msg" + (ok ? ".good" : ".bad"), ok ? "✓ Đúng rồi! " : "Chưa đúng. ", it.why),
        h("div.b1-reveal", h("div.tr-revrow", Z.tonePy(it.ok.py), h("button.b1-play", { onclick: () => say(it.ok) }, "🔊")), h("span", it.ok.vi)));
      say(it.ok); done(ok);
    } }, h("span.tl-py", Z.tonePy(o.py)), h("small", o.vi))));
    stage.append(h("div.b1-qq", "Nghe câu hỏi rồi chọn câu trả lời đúng"),
      h("div.tl-ctx", it.ctx),
      h("div.b1-qbig", h("button.b1-play.big", { onclick: () => say(it.q) }, "🔊"), h("div.tl-q", Z.tonePy(it.q.py)), h("small", it.q.vi)),
      wrap, foot);
    setTimeout(() => say(it.q), 300);
  }
  /** thẻ so sánh 3 cách trả lời (trang Học Ngày 6) */
  function traloiCard(l, onStart) {
    const say = x => (B.trSay ? B.trSay(l, x) : Z.tts(x.hz, 0.8));
    const ex = [
      [A_("她是越南人吗？", "tā shì Yuènánrén ma?", "Cô ấy là người Việt Nam phải không?"), A_("对！她是越南人！", "duì! tā shì Yuènánrén!", "Đúng! Cô ấy là người Việt Nam!")],
      [A_("她是越南人吗？", "tā shì Yuènánrén ma?", "Cô ấy là người Việt Nam phải không?"), A_("不是，她是中国人。", "bú shì, tā shì Zhōngguórén.", "Không phải, cô ấy là người Trung Quốc.")],
      [A_("你们喝咖啡吗？", "nǐmen hē kāfēi ma?", "Các bạn uống cà phê không?"), A_("好的！", "hǎo de!", "Được! (đồng ý)")]
    ];
    return h("div.tl-cmp", TL_RULE.map((r, i) => h("div.tl-side",
      h("div.tl-k", r.k), h("div.tl-w", r.w.map(w => h("span", Z.tonePy(w)))), h("small", r.d),
      h("div.tl-ex", ex[i].map((x, j) => h("button.tl-exrow", { onclick: () => say(x) }, h("em", j ? "Đáp" : "Hỏi"), h("span", Z.tonePy(x.py), h("small", x.vi)), h("b", "🔊")))))));
  }
  /** từ cũ được ngày d dùng lại: đánh dấu also để có trong bảng ôn và bài Luyện tập của ngày d */
  function markRev(words, list, d) { list.forEach(hz => { const w = words.find(x => !x.key && x.hz === hz); if (w && (w.day || 1) !== d) { w.also = (w.also || []).filter(x => x !== d).concat(d); } }); }
  /** bài đã lưu từ trước: thêm từ của Ngày 2, Ngày 3 (một lần, không trùng) */
  function addDays(l) {
    let changed = false;
    const add = (list, arr, d, pre) => list.forEach(x => { if (!arr.some(y => y.hz === x.hz)) { arr.push(Object.assign({ id: uid(pre), pos: "", note: "", clip: null, day: d }, x)); changed = true; } });
    if (!l.meta.d2) { add(W2, l.words, 2, "w"); add(S2, l.sentences, 2, "s"); l.meta.d2 = 1; changed = true; }
    if (!l.meta.d3) { add(W3, l.words, 3, "w"); add(S3, l.sentences, 3, "s"); l.meta.d3 = 1; changed = true; }
    if (!l.meta.d3b) { add(W3B, l.words, 3, "w"); add(S3B, l.sentences, 3, "s"); l.meta.d3b = 1; changed = true; }
    if (!l.meta.d4) { add(W4, l.words, 4, "w"); add(S4, l.sentences, 4, "s"); l.meta.d4 = 1; changed = true; }
    if (!l.meta.d5) { add(W5, l.words, 5, "w"); add(S5, l.sentences, 5, "s"); l.meta.d5 = 1; changed = true; }
    if (!l.meta.d6) { add(W6, l.words, 6, "w"); add(S6, l.sentences, 6, "s"); markRev(l.words, REV6, 6); l.meta.d6 = 1; changed = true; }
    if (!l.meta.d7) { add(W7, l.words, 7, "w"); add(S7, l.sentences, 7, "s"); markRev(l.words, REV7, 7); l.meta.d7 = 1; changed = true; }
    if (l.title === "Bài 1 · Phiên âm và phát âm") { l.title = "Bài 1 · Ngữ âm"; changed = true; }   // tên mới (15/12)
    return changed;
  }
  if (Z.STARTER && Z.STARTER.meta.d2 && !Z.STARTER.meta.d3b) {
    Z.STARTER.words = Z.STARTER.words.concat(W3B.map(w => Object.assign({ day: 3 }, w)));
    Z.STARTER.sentences = Z.STARTER.sentences.concat(S3B.map(s => Object.assign({ day: 3 }, s)));
    Z.STARTER.meta.d3b = 1;
  }
  if (Z.STARTER && !Z.STARTER.meta.d2) {   // bài tạo mới cũng có đủ 3 ngày
    Z.STARTER.words = Z.STARTER.words.concat(W2.map(w => Object.assign({ day: 2 }, w)), W3.map(w => Object.assign({ day: 3 }, w)));
    Z.STARTER.sentences = Z.STARTER.sentences.concat(S2.map(s => Object.assign({ day: 2 }, s)), S3.map(s => Object.assign({ day: 3 }, s)));
    Z.STARTER.words = Z.STARTER.words.concat(W3B.map(w => Object.assign({ day: 3 }, w)));
    Z.STARTER.sentences = Z.STARTER.sentences.concat(S3B.map(s => Object.assign({ day: 3 }, s)));
    Object.assign(Z.STARTER.meta, { d2: 1, d3: 1, d3b: 1 });
  }
  if (Z.STARTER && !Z.STARTER.meta.d4) {
    Z.STARTER.words = Z.STARTER.words.concat(W4.map(w => Object.assign({ day: 4 }, w)));
    Z.STARTER.sentences = Z.STARTER.sentences.concat(S4.map(s => Object.assign({ day: 4 }, s)));
    Z.STARTER.meta.d4 = 1;
  }
  if (Z.STARTER && !Z.STARTER.meta.d5) {
    Z.STARTER.words = Z.STARTER.words.concat(W5.map(w => Object.assign({ day: 5 }, w)));
    Z.STARTER.sentences = Z.STARTER.sentences.concat(S5.map(s => Object.assign({ day: 5 }, s)));
    Z.STARTER.meta.d5 = 1;
  }
  if (Z.STARTER && !Z.STARTER.meta.d6) {
    Z.STARTER.words = Z.STARTER.words.concat(W6.map(w => Object.assign({ day: 6 }, w)));
    Z.STARTER.sentences = Z.STARTER.sentences.concat(S6.map(s => Object.assign({ day: 6 }, s)));
    markRev(Z.STARTER.words, REV6, 6);
    Z.STARTER.meta.d6 = 1;
  }
  if (Z.STARTER && !Z.STARTER.meta.d7) {
    Z.STARTER.words = Z.STARTER.words.concat(W7.map(w => Object.assign({ day: 7 }, w)));
    Z.STARTER.sentences = Z.STARTER.sentences.concat(S7.map(s => Object.assign({ day: 7 }, s)));
    markRev(Z.STARTER.words, REV7, 7);
    Z.STARTER.meta.d7 = 1;
  }
  const dayOf = w => w.day || 1;

  /* ---------- khung chung ---------- */
  const lessonHref = (l, k) => "#/teacher/zh/l/" + encodeURIComponent(l.id) + "/" + k;
  function wordsBlock(l, d, title, sub, hint) {
    const ws = l.words.filter(w => !w.key && dayOf(w) === d), ss = l.sentences.filter(s => dayOf(s) === d);
    const row = w => B.practiceRow(l, { id: w.id, hz: w.hz, py: w.py, vi: w.vi, ref: () => B.refOf(l, w), play: () => B.sayItem(l, w) },
      h("div.b1-item.word", Z.toneHz(w.hz, w.py, w.hz.length > 4 ? "sent" : ""), h("div.b1-wtxt", Z.tonePy(w.py), h("span.b1-vi", w.vi), w.note ? h("span.b1-wnote", w.note) : null), B.hasTeacher(l, w) ? null : h("em.b1-src", { title: "Thầy chưa ghi âm từ này", "data-src": w.id }, w.ai ? "giọng Gemini" : "giọng máy")));
    return h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "3"), h("div", h("h3", title), h("p.b1-sub", sub))),
      ws.length ? B.vocabGroup(l, "Từ vựng", "Thầy mở rộng thêm ở Ngày " + d, ws) : null,
      ss.length ? B.practiceGroup("Câu", "", ss.map(row)) : null,
      hint ? h("div.b1-hint", hint) : null);
  }
  function dayFoot(l, d) {
    return h("div.b1-foot",
      d > 1 ? h("a.b1-btn.ghost", { href: lessonHref(l, "hoc" + (d - 1)) }, "← Ôn Ngày " + (d - 1)) : null,
      d < DAYS.length ? h("a.b1-btn.ghost", { href: lessonHref(l, "hoc" + (d + 1)) }, "Sang Ngày " + (d + 1) + " →") : null,
      h("a.b1-btn", { href: lessonHref(l, "luyen" + d) }, "🎯 Luyện tập Ngày " + d),
      h("a.b1-btn.ghost", { href: lessonHref(l, "luyen") }, "🔀 Trộn nhiều ngày"),
      h("a.b1-link", { href: "#/teacher/zh/edit/" + encodeURIComponent(l.id) }, "⚙️ Sửa bài"));
  }

  /* ===== Ngày 2 ===== */
  function learnDay2(box, l) {
    const panel = h("div.b1-detail"), grid = h("div.b1-chart.fin");
    FGROUPS.forEach(g => grid.append(h("div.b1-chart-row",
      h("div.b1-chart-lab", h("b", g.name), h("span", g.how)),
      h("div.b1-chart-cells", g.ff.map(f => { const x = FBY[f]; return h("button.b1-cell", { "data-f": f, onclick: () => open(f) }, h("b", x.f), h("small", x.solo)); })))));
    function open(f) {
      const x = FBY[f]; grid.querySelectorAll(".b1-cell").forEach(c => c.classList.toggle("on", c.dataset.f === f));
      playFinal(l, x);
      panel.innerHTML = "";
      panel.append(h("div.b1-detail-in",
        h("div.b1-detail-big", h("b", x.f), h("small", x.solo)),
        h("div.grow",
          h("div.b1-detail-row", h("span.b1-lab", "Đặt miệng"), h("span", x.tip)),
          h("div.b1-detail-row", h("span.b1-lab", "Giống tiếng Việt"), h("span", x.like)),
          x.spell ? h("div.b1-detail-row", h("span.b1-lab", "Cách viết"), h("span", x.spell)) : null,
          x.mix.length ? h("div.b1-detail-row", h("span.b1-lab", "Dễ nhầm với"), h("span.b1-mix", x.mix.map(m => h("button.b1-chip", { onclick: () => playFinal(l, FBY[m]) }, "🔊 " + m)))) : null,
          !x.clip ? h("div.b1-detail-row", h("span.b1-lab", "Giọng thầy"), h("span", "Thầy không đọc riêng e ở Ngày 2. Nút nghe phát gē của Ngày 1 để cô nghe âm e.")) : null,
          h("div.b1-detail-acts", h("button.b1-btn.teach", { onclick: () => playFinal(l, x) }, "🔊 Nghe thầy đọc"), h("button.b1-btn", { onclick: () => { const el = box.querySelector('[data-fin="' + f + '"]'); if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1200); } } }, "🎙 Luyện vần này")))));
    }
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "1"), h("div", h("h3", "Bảng vận mẫu"), h("p.b1-sub", "Vận mẫu là phần vần đứng sau thanh mẫu. Bấm từng ô để nghe thầy đọc. Chữ nhỏ dưới mỗi ô là cách viết khi vần đứng một mình (thầy đọc với thanh 1)."))),
      grid, panel,
      h("div.b1-hint", "💡 Cặp hay nhầm nhất là -n và -ng: an/ang, en/eng, in/ing, ian/iang. Đọc -n thì đầu lưỡi chạm lợi trên, đọc -ng thì cuống lưỡi nâng lên phía sau và miệng vẫn mở.")));
    open("a"); Z.stopAudio();

    /* quy tắc viết y, w, ü: nối với từ vựng của ngày */
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "2"), h("div", h("h3", "Vần đứng một mình viết thế nào?"), h("p.b1-sub", "Khi không có thanh mẫu đứng trước, i, u, ü đổi cách viết. Đọc vẫn y như cũ."))),
      h("div.b1-rules",
        rule("i ở đầu → y", "ie → ye, ian → yan, iou → you", [["没有", "méiyǒu"]]),
        rule("i đứng riêng → yi", "i → yi, in → yin, ing → ying", []),
        rule("u ở đầu → w", "uo → wo, uei → wei, uen → wen", [["我", "wǒ"], ["喂", "wéi"], ["问", "wèn"]]),
        rule("ü ở đầu → yu", "ü → yu, üe → yue, ün → yun", [["鱼", "yú"], ["越南", "Yuènán"]]),
        rule("Sau j, q, x bỏ hai chấm", "jü → ju, qüan → quan, xüe → xue", []),
        rule("Viết gọn khi có phụ âm", "iou → iu, uei → ui, uen → un", []))));
    function rule(t, ex, ws) {
      return h("div.b1-rule", h("b", t), h("span", ex), ws.length ? h("span.b1-rule-w", ws.map(([hz, py]) => { const w = l.words.find(x => x.hz === hz); return h("button.b1-chip", { onclick: () => w && B.sayItem(l, w) }, "🔊 " + py); })) : null);
    }

    /* luyện từng vần */
    const groups = FGROUPS.map(g => {
      const rows = g.ff.map(f => {
        const x = FBY[f], t = finT(x);
        const row = B.practiceRow(l, Object.assign(t, { ref: () => finalClip(l, x), play: () => playFinal(l, x) }),
          h("div.b1-item", h("b.b1-ini", x.f), h("span.b1-py", x.solo), h("span.b1-vi", x.like)));
        row.dataset.fin = f; return row;
      });
      return B.practiceGroup(g.name, g.how, rows, h("button.b1-btn.ghost", { onclick: async () => { for (const f of g.ff) { await playFinal(l, FBY[f]); await new Promise(r => setTimeout(r, 250)); } } }, "▶ Nghe cả nhóm"));
    });
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "3"), h("div", h("h3", "Luyện từng vần theo giọng thầy"), h("p.b1-sub", "Nghe thầy, bấm 🎙 Thu âm, đọc theo rồi bấm ■ Dừng. Gemini so với giọng thầy và nhận xét riêng phần vần."))),
      h("div.b1-groups", groups)));

    const wb = wordsBlock(l, 2, "Từ mở rộng Ngày 2", "Các từ thầy mở rộng, mỗi từ đều có vần vừa học.", "💡 了 le đặt cuối câu cho biết việc đã xảy ra rồi: 你疯了！ nǐ fēng le! Từ nào thầy chưa ghi âm thì có nhãn nhỏ bên cạnh, web nhờ Gemini đọc.");
    wb.querySelector(".b1-num").textContent = "4";
    box.append(wb, dayFoot(l, 2));
  }

  /* ===== Ngày 3 ===== */
  function learnDay3(box, l) {
    const detail = h("div.b1-tdetail");
    const chart = pitchChart(l, t => showTone(t));
    function showTone(t) {
      chart._pick(t.n); playTone(l, t);
      detail.innerHTML = "";
      detail.append(h("div.b1-tcard.zt" + t.n, h("div.b1-tbig", h("b", t.m), h("small", t.name)),
        h("div.grow",
          h("div.b1-detail-row", h("span.b1-lab", "Cao độ"), h("span", t.lv + ". " + t.how)),
          h("div.b1-detail-row", h("span.b1-lab", "Độ dài"), h("span", t.dur)),
          h("div.b1-detail-row", h("span.b1-lab", "So với tiếng Việt"), h("span", t.vn)),
          t.real ? h("div.b1-detail-row.real", h("span.b1-lab", "Khi nói thật"), h("span", t.real)) : null,
          h("div.b1-detail-row", h("span.b1-lab", "Mẹo"), h("span", t.tip)),
          t.ex ? h("div.b1-detail-row", h("span.b1-lab", "Ví dụ"), h("span.b1-rule-w", t.ex.map(([hz, py]) => { const w = l.words.find(x => x.hz === hz); return h("button.b1-chip.zt" + t.n, { disabled: !w, onclick: () => w && B.sayItem(l, w) }, "🔊 " + py + (w ? " · " + w.vi.split(/[,(]/)[0].trim() : "")); }))) : null,
          h("div.b1-detail-acts", h("button.b1-btn.teach", { onclick: () => playTone(l, t) }, "🔊 Nghe thầy đọc"), h("button.b1-btn.ghost", { onclick: async () => { for (const x of TONE4) { await playTone(l, x); await new Promise(r => setTimeout(r, 300)); } } }, "▶ Nghe cả 4 thanh")))));
    }
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "1"), h("div", h("h3", "Bốn thanh điệu"), h("p.b1-sub", "Giọng chia làm 5 mức, 1 là thấp nhất, 5 là cao nhất. Bấm vào từng đường để nghe thầy đọc. Thanh điệu khác nhau ở hai điểm: cao độ và độ dài."))),
      h("div.b1-tones3", chart, h("div.b1-tlist", TONE4.map(t => h("button.b1-tbtn.zt" + t.n, { onclick: () => showTone(t) }, h("b", t.m), h("span", t.name), h("small", t.lv))))),
      detail,
      h("div.b1-hint", "💡 Thầy nhấn 2 điểm: cao độ và độ dài. Thanh 1 khoảng 1 giây, thanh 2 khoảng 1,2 giây, thanh 3 dài nhất khoảng 1,5 giây, thanh 4 ngắn nhất chỉ khoảng 0,5 giây.")));
    showTone(TONE4[0]); Z.stopAudio();

    const rows = TONE4.map(t => B.practiceRow(l, Object.assign(tonT(t), { ref: () => cut(l, t.clip), play: () => playTone(l, t) }),
      h("div.b1-item", h("b.b1-ini.zt" + t.n, t.m), h("span.b1-py", t.name), h("span.b1-vi", t.lv))));
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "2"), h("div", h("h3", "Luyện 4 thanh theo giọng thầy"), h("p.b1-sub", "Đọc âm a với từng thanh. Gemini nghe đường đi của giọng cô và so với thầy."))),
      fileOf(l, A1234.n) ? h("div.b1-detail-acts", h("button.b1-btn.teach", { onclick: async () => { try { const k = await cut(l, A1234); if (k) await Z.playBuf(k.buf, k.s, k.e); } catch (e) { toast("Chưa phát được giọng thầy: " + e.message, 4000); } } }, "🎧 Nghe thầy đọc liền a1 a2 a3 a4")) : null,
      B.practiceGroup("Bốn thanh trên âm a", "Thanh 1 cao đều, thanh 2 đi lên, thanh 3 xuống rồi lên, thanh 4 rơi xuống", rows)));

    /* đánh vần */
    const spHold = h("div.sp-hold"), spIn = h("input.sp-in", { type: "text", placeholder: "Gõ pinyin, ví dụ: hao3 hoặc qīngcǎo", autocapitalize: "off", autocomplete: "off", spellcheck: false, onkeydown: e => { if (e.key === "Enter") showSp(spIn.value); } });
    const SPX = [["好", "hǎo"], ["越", "yuè"], ["青草", "qīngcǎo"], ["庄", "zhuāng"], ["喜欢", "xǐhuan"], ["懂", "dǒng"], ["帅", "shuài"], ["鱼", "yú"], ["花儿", "huār"], ["狗", "gǒu"]];
    function showSp(py, w) { if (spHold._box) spHold._box._stop(); spHold.innerHTML = ""; if (!String(py).trim()) return; spHold._box = spellBox(l, py, w); spHold.append(spHold._box); const go = spHold._box.querySelector(".b1-btn.teach"); if (go) go.click(); }
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "3"), h("div", h("h3", "Đánh vần"), h("p.b1-sub", "Gặp từ khó, không biết đọc, hoặc đọc chưa đúng thanh thì đánh vần theo 2 bước của thầy."))),
      h("div.sp-how", h("div", h("b", "1. Khẩu hình"), h("span", "Ghép thanh mẫu với vận mẫu: h + ao = hao")), h("div", h("b", "2. Thanh điệu"), h("span", "Đếm thanh từ 1 lên đến thanh cần đọc: hao1, hao2, hao3 → hǎo"))),
      h("div.sp-pick", SPX.map(([hz, py]) => h("button.b1-chip", { onclick: () => { spIn.value = py; showSp(py, l.words.find(x => x.hz === hz && x.py === py)); } }, py)), h("div.sp-type", spIn, h("button.b1-btn", { onclick: () => showSp(spIn.value) }, "Đánh vần"))),
      spHold,
      h("div.b1-hint", "💡 Thầy dạy cả: a1 a2 a3 a4, yue1 yue2 yue3 yue4. Đọc đủ 4 thanh của một âm tiết là cách luyện thanh nhanh nhất.")));

    /* thanh nhẹ: ví dụ trong slide của thầy */
    const nhe = ["妈妈", "爷爷", "奶奶", "爸爸"].map(hz => l.words.find(w => w.hz === hz)).filter(Boolean);
    const nrow = w => B.practiceRow(l, { id: w.id, hz: w.hz, py: w.py, vi: w.vi, ref: () => B.refOf(l, w), play: () => B.sayItem(l, w) },
      h("div.b1-item.word", Z.toneHz(w.hz, w.py, w.hz.length > 4 ? "sent" : ""), h("div.b1-wtxt", Z.tonePy(w.py), h("span.b1-vi", w.vi)), B.hasTeacher(l, w) ? null : h("em.b1-src", { "data-src": w.id }, w.ai ? "giọng Gemini" : "giọng máy")));
    const s3 = l.sentences.filter(s => dayOf(s) === 3 && S3.some(x => x.hz === s.hz));
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "4"), h("div", h("h3", "Thanh nhẹ"), h("p.b1-sub", "Thanh nhẹ không có dấu, đọc ngắn và nhẹ, cao hay thấp tùy chữ đứng trước. Hay gặp ở chữ thứ hai của từ lặp: māma, bàba."))),
      B.vocabGroup(l, "Từ có thanh nhẹ", "Chữ sau đọc nhẹ và ngắn", nhe),
      s3.length ? B.practiceGroup("Cụm từ", "的 de đọc thanh nhẹ", s3.map(nrow)) : null,
      h("div.b1-hint", "💡 Hai thanh 3 đứng liền nhau thì chữ đầu đọc thành thanh 2: 你好 nǐ hǎo đọc là ní hǎo. Còn thanh 3 đứng trước thanh khác thì thường chỉ đọc nửa đầu (xuống thấp, không lên): lǎogōng, nǎinai.")));

    /* từ, câu và ngữ pháp của buổi Ngày 3 */
    const newW = l.words.filter(w => !w.key && dayOf(w) === 3 && W3B.some(x => x.hz === w.hz)), newS = l.sentences.filter(s => dayOf(s) === 3 && S3B.some(x => x.hz === s.hz));
    const wrow = w => B.practiceRow(l, { id: w.id, hz: w.hz, py: w.py, vi: w.vi, ref: () => B.refOf(l, w), play: () => B.sayItem(l, w) },
      h("div.b1-item.word", Z.toneHz(w.hz, w.py, w.hz.length > 4 ? "sent" : ""), h("div.b1-wtxt", Z.tonePy(w.py), h("span.b1-vi", w.vi), w.note ? h("span.b1-wnote", w.note) : null), B.hasTeacher(l, w) ? null : h("em.b1-src", { title: "Thầy chưa ghi âm từ này", "data-src": w.id }, w.ai ? "giọng Gemini" : "giọng máy")));
    const g = (t, ex, d) => h("div.b1-rule", h("b", t), h("span", d), h("span.b1-rule-w", ex.map(([hz, py]) => { const w = l.sentences.concat(l.words).find(x => x.hz === hz); return h("button.b1-chip", { onclick: () => w && B.sayItem(l, w) }, "🔊 " + py); })));
    if (newW.length || newS.length) box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "5"), h("div", h("h3", "Từ mới và câu"), h("p.b1-sub", "Từ và câu của buổi Ngày 3. Bấm 🔊 nghe giọng thầy, 🎙 thu âm cho Gemini chấm."))),
      newW.length ? B.vocabGroup(l, "Từ mới", "Thu âm từng từ cho Gemini chấm", newW) : null,
      newS.length ? B.practiceGroup("Câu", "Đọc cả câu, nhớ đổi thanh 3 + thanh 3", newS.map(wrow)) : null,
      h("div.b1-hint", "💡 我 wǒ đứng trước 喜欢 xǐhuan hay 懂 dǒng (cũng thanh 3) thì đọc thành wó: wó xǐhuan, wó dǒng.")));
    const g3 = B.grammarFor ? B.grammarFor(l, ["ma", "bu", "mei", "bumei", "le", "tbd"], "d3") : null;
    if (g3) box.append(h("section.b1-card.ga-wrap", h("div.b1-step", h("span.b1-num", "6"), h("div", h("h3", "Ngữ pháp"), h("p.b1-sub", "Ba chữ nhỏ mà dùng rất nhiều: ma để hỏi, bù và méi để nói “không”, le để nói “rồi”."))), g3));
    box.append(dayFoot(l, 3));
  }

  /* ===== Ngày 4 ===== */
  function learnDay4(box, l) {
    const ws = l.words.filter(w => !w.key && dayOf(w) === 4), ss = l.sentences.filter(s => dayOf(s) === 4);
    const srow = w => B.practiceRow(l, { id: w.id, hz: w.hz, py: w.py, vi: w.vi, ref: () => B.refOf(l, w), play: () => B.sayItem(l, w) },
      h("div.b1-item.word", h("div.b1-wtxt", Z.tonePy(w.py), h("span.b1-vi", w.vi)), B.hasTeacher(l, w) ? null : h("em.b1-src", { title: "Thầy chưa ghi âm câu này", "data-src": w.id }, w.ai ? "giọng Gemini" : "giọng máy")));
    const noTeacher = !ws.concat(ss).some(w => B.hasTeacher(l, w));
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "1"), h("div", h("h3", "Từ vựng Ngày 4"), h("p.b1-sub", "Mua, xem, uống, rất, cảm thấy, ngon, đẹp và các món ăn trong slide của thầy." + (noTeacher ? " Giọng thầy Ngày 4 sẽ gắn sau, giờ máy đọc tạm." : "")))),
      ws.length ? B.vocabGroup(l, "Từ vựng", "Bấm 🔊 nghe, 🎙 thu âm cho Gemini chấm", ws) : null));
    const gram = B.gramSections ? B.gramSections(l, 4) : [];
    if (gram.length) box.append(h("section.b1-card", h("div.b1-step", h("span.b1-num", "2"), h("div", h("h3", "Ngữ pháp Ngày 4"), h("p.b1-sub", "Mỗi mẫu có công thức, giải thích ngắn, rồi ví dụ. Chữ nhỏ dưới mỗi từ là nghĩa tiếng Việt.")))), ...gram);
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", gram.length ? "3" : "2"), h("div", h("h3", "Câu mẫu của thầy"), h("p.b1-sub", "Đọc theo từng câu. Thầy ngắt hơi sau juéde và sau chủ ngữ dài: wǒ juéde / nǐ de shǒujī / hěn piàoliang."))),
      ss.length ? B.practiceGroup("Câu", "Câu hỏi có ma: ma đọc nhẹ, nhấn vào từ muốn hỏi, cuối câu hơi lên giọng", ss.map(srow)) : null,
      h("div.b1-hint", "💡 Hai thanh 3 liền nhau thì chữ đầu đọc thanh 2: nǐ hěn shuài đọc ní hěn shuài, hěn hǎochī đọc hén hǎochī.")));
    box.append(dayFoot(l, 4));
  }

  /* ===== Ngày 5 ===== */
  function learnDay5(box, l) {
    const ws = l.words.filter(w => !w.key && dayOf(w) === 5), ss = l.sentences.filter(s => dayOf(s) === 5);
    const srow = w => B.practiceRow(l, { id: w.id, hz: w.hz, py: w.py, vi: w.vi, ref: () => B.refOf(l, w), play: () => B.sayItem(l, w) },
      h("div.b1-item.word", h("div.b1-wtxt", Z.tonePy(w.py), h("span.b1-vi", w.vi)), B.hasTeacher(l, w) ? null : h("em.b1-src", { title: "Thầy chưa ghi âm câu này", "data-src": w.id }, w.ai ? "giọng Gemini" : "giọng máy")));
    const noTeacher = !ws.concat(ss).some(w => B.hasTeacher(l, w));
    /* 1. quy tắc viết phiên âm */
    const rcard = r => h("div.rl-card",
      h("div.rl-h", h("span.rl-n", "#" + r.n), h("b", r.t)), h("p.rl-p", r.p, h("em.rl-m", " · câu thần chú " + r.m)),
      h("div.rl-exs", r.ex.map(([a, b]) => h("button.rl-ex", { onclick: () => sayRuleSyl(l, b) }, h("span.rl-a", a), h("i", "→"), h("b", b), h("span.rl-ico", "🔊")))));
    const mcard = m => h("div.rl-mcard",
      h("div.rl-mh", h("span.rl-mn", m.n), h("div", h("b", "“" + m.t + "”"), h("small", "gom quy tắc " + m.rules.map(n => "#" + n).join(", ")))),
      h("p.rl-p", m.p),
      h("div.rl-exs", m.ex.map(s => h("button.rl-ex", { onclick: () => sayRuleSyl(l, s) }, h("b", s), h("span.rl-ico", "🔊")))));
    const startRules = () => { Z.stopAudio(); box.innerHTML = ""; window.scrollTo(0, 0); B.quiz(box, l, [], "rule", () => { box.innerHTML = ""; learnDay5(box, l); if (B.tabify) B.tabify(box, 5); }, { n: 5, title: ["📏", "Luyện quy tắc viết pinyin"] }); };
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "1"), h("div", h("h3", "Quy tắc viết phiên âm: nhớ bằng 3 câu thần chú"), h("p.b1-sub", "7 quy tắc của thầy thật ra chỉ là 3 ý. Nhớ 3 câu này là đủ, bấm ví dụ để nghe."))),
      h("div.rl-mgrid", MANTRAS.map(mcard)),
      h("div.b1-acts", h("button.b1-submit", { onclick: startRules }, "📏 Luyện quy tắc (5 câu)"), h("span.b1-sub", "4 dạng trộn: ghép âm, bắt lỗi, đúng hay sai, nghe rồi viết. Sai câu nào thì hiện câu thần chú và quay lại sau.")),
      h("details.cd-more", h("summary", "Xem đủ 7 quy tắc của thầy"), h("div.rl-grid", RULES.map(rcard)))));
    /* 2. từ vựng */
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "2"), h("div", h("h3", "Từ vựng Ngày 5"), h("p.b1-sub", "Xưng hô (tôi, bạn, anh ấy, cô ấy và số nhiều -men), được, cay, một chút, nhớ / muốn / nghĩ." + (noTeacher ? " Giọng thầy Ngày 5 sẽ gắn khi có file, giờ dùng giọng đọc chuẩn." : "")))),
      ws.length ? B.vocabGroup(l, "Từ vựng", "Bấm 🔊 nghe, 🎙 thu âm cho Gemini chấm", ws) : null,
      h("div.b1-hint", "💡 tā có ba chữ khác nhau (anh ấy, cô ấy, nó) nhưng đọc y hệt nhau. Khi nói chuyện, nghe ngữ cảnh là biết đang nói ai.")));
    const gram = B.gramSections ? B.gramSections(l, 5) : [];
    if (gram.length) box.append(h("section.b1-card", h("div.b1-step", h("span.b1-num", "3"), h("div", h("h3", "Ngữ pháp Ngày 5"), h("p.b1-sub", "Mỗi mẫu có công thức, giải thích ngắn, rồi ví dụ. Chữ nhỏ dưới mỗi từ là nghĩa tiếng Việt.")))), ...gram);
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", gram.length ? "4" : "3"), h("div", h("h3", "Câu mẫu của thầy"), h("p.b1-sub", "Đọc theo cụm như thầy dạy: wǒ xǐhuan / chī yú. Thầy đánh dấu nǐ kěyǐ đọc 3-2-3 (nǐ ké yǐ)."))),
      ss.length ? B.practiceGroup("Câu", "Mời: nǐmen hē kāfēi ma? Đồng ý: hǎo de / kěyǐ. Từ chối lịch sự: wǒ bù hē, xièxie", ss.map(srow)) : null,
      h("div.b1-hint", "💡 Bài tập thầy giao: gõ pinyin theo cụm. Vào 🎯 Luyện tập Ngày 5, chọn “Gõ câu theo cụm”.")));
    box.append(dayFoot(l, 5));
  }

  /* ===== Ngày 6 ===== */
  /** từ của Ngày 6: từ mới (day 6) + từ cũ dùng lại (also có 6) */
  const inDay6 = w => dayOf(w) === 6 || (w.also || []).includes(6);
  function learnDay6(box, l) {
    const ws = l.words.filter(w => !w.key && dayOf(w) === 6), rev = REV6.map(hz => l.words.find(w => !w.key && w.hz === hz)).filter(Boolean), ss = l.sentences.filter(s => dayOf(s) === 6);
    const srow = w => B.practiceRow(l, { id: w.id, hz: w.hz, py: w.py, vi: w.vi, ref: () => B.refOf(l, w), play: () => B.sayItem(l, w) },
      h("div.b1-item.word", h("div.b1-wtxt", Z.tonePy(w.py), h("span.b1-vi", w.vi)), B.hasTeacher(l, w) ? null : h("em.b1-src", { title: "Thầy chưa ghi âm câu này", "data-src": w.id }, w.ai ? "giọng Gemini" : "giọng máy")));
    const noTeacher = !ws.concat(ss).some(w => B.hasTeacher(l, w));
    /* 1. từ vựng */
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "1"), h("div", h("h3", "Từ vựng Ngày 6"), h("p.b1-sub", "Là (shì), tên các nước, đi, chơi, nói, học, tiếng Trung, đúng và không đúng." + (noTeacher ? " Thầy chưa gửi giọng Ngày 6, giờ dùng giọng đọc chuẩn. Có file là mình gắn giọng thầy vào." : "")))),
      ws.length ? B.vocabGroup(l, "Từ mới", "Bấm 🔊 nghe, 🎙 thu âm cho Gemini chấm", ws) : null,
      rev.length ? B.vocabGroup(l, "Ôn lại từ đã học", "Các từ này Ngày 6 dùng lại, có giọng thầy từ các ngày trước", rev) : null,
      h("div.b1-hint", "💡 lǎoshī, shì, shuō: sau sh chữ i không đọc là “i” mà đọc gần “ư” (câu thần chú 3: i là cái ghế trống). qù, xué: sau q, x thì u là ü, môi tròn (câu thần chú 2).")));
    /* 2. ngữ pháp */
    const gram = B.gramSections ? B.gramSections(l, 6) : [];
    let n = 2;
    if (gram.length) box.append(h("section.b1-card", h("div.b1-step", h("span.b1-num", String(n++)), h("div", h("h3", "Ngữ pháp Ngày 6"), h("p.b1-sub", "Mỗi mẫu có công thức, giải thích ngắn, rồi ví dụ. Chữ nhỏ dưới mỗi từ là nghĩa tiếng Việt.")))), ...gram);
    /* 3. trả lời đúng, sai hay đồng ý */
    const startTl = () => { Z.stopAudio(); box.innerHTML = ""; window.scrollTo(0, 0); B.quiz(box, l, [], "traloi", () => { box.innerHTML = ""; learnDay6(box, l); if (B.tabify) B.tabify(box, 6); }, { n: 6, title: ["💬", "Trả lời: đúng, sai hay đồng ý?"] }); };
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", String(n++)), h("div", h("h3", "Trả lời: đúng, sai hay đồng ý?"), h("p.b1-sub", "Tiếng Việt đều nói “được, đúng, phải”, nhưng tiếng Trung chia ba trường hợp. Bấm từng câu để nghe."))),
      traloiCard(l),
      h("div.b1-acts", h("button.b1-submit", { onclick: startTl }, "💬 Luyện trả lời (6 câu)"), h("span.b1-sub", "Nghe câu hỏi trong một tình huống, chọn câu trả lời đúng. Có lẫn câu mời của Ngày 5 để Thảo phân biệt."))));
    /* 4. câu mẫu */
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", String(n++)), h("div", h("h3", "Câu mẫu của thầy"), h("p.b1-sub", "Đọc theo cụm: wǒ / bú tài xǐhuan / qù Táiwān. Câu chào: … hǎo! (nǐ hǎo, lǎoshī hǎo, dàjiā hǎo)."))),
      ss.length ? B.practiceGroup("Câu", "Bấm 🔊 nghe, 🎙 thu âm cho Gemini chấm", ss.map(srow)) : null,
      h("div.b1-hint", "💡 lǎobǎn hǎo có ba thanh 3 liền nhau: đọc láobán hǎo (2-2-3), như thầy đánh dấu. bú shì, bú duì, bú tài: bù đứng trước thanh 4 đều đọc thành bú.")));
    box.append(dayFoot(l, 6));
  }

  /* ===== Ngày 7 ===== */
  function learnDay7(box, l) {
    const ws = l.words.filter(w => !w.key && dayOf(w) === 7), rev = REV7.map(hz => l.words.find(w => !w.key && w.hz === hz)).filter(Boolean), ss = l.sentences.filter(s => dayOf(s) === 7);
    const srow = w => B.practiceRow(l, { id: w.id, hz: w.hz, py: w.py, vi: w.vi, ref: () => B.refOf(l, w), play: () => B.sayItem(l, w) },
      h("div.b1-item.word", h("div.b1-wtxt", Z.tonePy(w.py), h("span.b1-vi", w.vi)), B.hasTeacher(l, w) ? null : h("em.b1-src", { title: "Thầy chưa ghi âm câu này", "data-src": w.id }, w.ai ? "giọng Gemini" : "giọng máy")));
    const noTeacher = !ws.concat(ss).some(w => B.hasTeacher(l, w));
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "1"), h("div", h("h3", "Từ vựng Ngày 7"), h("p.b1-sub", "Cái này, cái kia, cái gì, tên, nếu, sẽ, đang và lời chúc." + (noTeacher ? " Thầy chưa gửi giọng Ngày 7, giờ dùng giọng đọc chuẩn. Có file là mình gắn giọng thầy vào." : "")))),
      ws.length ? B.vocabGroup(l, "Từ mới", "Bấm 🔊 nghe, 🎙 thu âm cho Gemini chấm", ws) : null,
      rev.length ? B.vocabGroup(l, "Ôn lại từ đã học", "Các từ này Ngày 7 dùng lại", rev) : null,
      h("div.b1-hint", "💡 Hányǔ (thanh 2) là tiếng Hàn, Hànyǔ (thanh 4) là tiếng Hán. Sai thanh là thành tiếng khác, nên nghe kỹ hai từ này.")));
    const gram = B.gramSections ? B.gramSections(l, 7) : [];
    let n = 2;
    if (gram.length) box.append(h("section.b1-card", h("div.b1-step", h("span.b1-num", String(n++)), h("div", h("h3", "Ngữ pháp Ngày 7"), h("p.b1-sub", "Mỗi mẫu có công thức, giải thích ngắn, rồi ví dụ.")))), ...gram);
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", String(n++)), h("div", h("h3", "Câu mẫu của thầy"), h("p.b1-sub", "Đọc theo cụm: rúguǒ wǒ yǒu qián / wǒ huì mǎi / zhège shǒubiǎo."))),
      ss.length ? B.practiceGroup("Câu", "Bấm 🔊 nghe, 🎙 thu âm cho Gemini chấm", ss.map(srow)) : null,
      h("div.b1-hint", "💡 Câu có shénme đã là câu hỏi, không thêm ma ở cuối.")));
    box.append(dayFoot(l, 7));
  }

  /* ===== Luyện tập: Đọc xáo trộn ===== */
  const PASS = 75, LASTKEY = "lse_zh_drill_last";
  const POOLS = [["ini", "Thanh mẫu", "Ngày 1"], ["fin", "Vận mẫu", "Ngày 2"], ["ton", "Thanh điệu", "Ngày 3"], ["word", "Từ vựng", "các ngày"]];
  /** phần âm theo ngày: thanh mẫu học Ngày 1, vận mẫu Ngày 2, thanh điệu Ngày 3; từ vựng thì theo ngày của từng từ */
  const POOLDAY = { ini: 1, fin: 2, ton: 3 };
  const poolsFor = days => POOLS.filter(([k]) => !POOLDAY[k] || !days || days.includes(POOLDAY[k]));
  function drillPool(l, kinds, days) {
    const out = [], inDay = w => !days || days.includes(w.day || 1) || (w.also || []).some(d => days.includes(d));
    if (kinds.includes("ini")) B.SOUNDS.forEach(s => out.push({ k: "ini", id: "snd_" + s.i, big: s.i, small: "thanh mẫu", tip: "Thầy đọc là " + s.py, t: { hz: s.hz, py: s.py, vi: "thanh mẫu " + s.i }, ref: () => B.soundClip(l, s), play: () => B.playSound(l, s) }));
    if (kinds.includes("fin")) FINALS.forEach(x => out.push({ k: "fin", id: "fin_" + x.f, big: x.f, small: "vận mẫu", tip: "Đứng một mình đọc là " + x.solo, t: finT(x), ref: () => finalClip(l, x), play: () => playFinal(l, x) }));
    if (kinds.includes("ton")) TONE4.forEach(t => out.push({ k: "ton", id: "ton_" + t.n, big: t.m, small: t.name.toLowerCase(), t: tonT(t), ref: () => cut(l, t.clip), play: () => playTone(l, t) }));
    if (kinds.includes("word")) l.words.filter(w => !w.key && w.py && inDay(w)).concat(l.sentences.filter(s => s.py && inDay(s))).forEach(w => out.push({ k: "word", id: w.id, word: w, big: w.py, small: w.vi, t: { hz: w.hz, py: w.py, vi: w.vi }, ref: () => B.refOf(l, w), play: () => B.sayItem(l, w) }));
    return out;
  }
  /** chọn lượt mới: ưu tiên âm chưa luyện hoặc còn điểm thấp, xáo trộn, không trùng thứ tự lượt trước */
  function pickRound(l, pool, n) {
    let last = []; try { last = JSON.parse(localStorage.getItem(LASTKEY) || "[]"); } catch (e) { }
    const pr = id => { const p = l.prog[id]; return p && p.pl != null ? (p.pl < PASS ? .6 : 0) : .35; };
    let best = null;
    for (let k = 0; k < 30; k++) {
      const pickN = pool.map(x => [x, Math.random() + pr(x.id)]).sort((a, b) => b[1] - a[1]).slice(0, n).map(a => a[0]);
      const r = shuffle(pickN.slice()), ids = r.map(x => x.id);
      const same = ids.length === last.length && ids.every((id, i) => id === last[i]);
      if (!same && (ids[0] !== last[0] || pool.length < 3)) { best = r; break; }
      best = r;
    }
    try { localStorage.setItem(LASTKEY, JSON.stringify(best.map(x => x.id))); } catch (e) { }
    return best;
  }
  function drillSetup(box, l, back, opt) {
    opt = opt || {};
    const days = opt.days || null, one = days && days.length === 1 ? days[0] : 0, pools = poolsFor(days);
    const KEY = one ? "lse_zh_drill_cfg_d" + one : "lse_zh_drill_cfg";
    let kinds = pools.map(p => p[0]), n = 10, mode = "rand", sel = new Set();
    try { const c = JSON.parse(localStorage.getItem(KEY) || "null"); if (c) { kinds = c.kinds || kinds; n = c.n || n; mode = c.mode === "pick" ? "pick" : "rand"; sel = new Set(c.sel || []); } } catch (e) { }
    kinds = kinds.filter(k => pools.some(p => p[0] === k)); if (!kinds.length) kinds = pools.map(p => p[0]);
    const wordSub = !days ? "các ngày" : "Ngày " + days.join(", ");
    const card = h("section.b1-card.b1-drillcard");
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ kinds, n, mode, sel: [...sel] })); } catch (e) { } };
    const scoreOf = id => { const p = l.prog[id]; return p && p.pl != null ? p.pl : null; };
    function draw() {
      card.innerHTML = "";
      const pool = drillPool(l, kinds, days), picked = pool.filter(x => sel.has(x.id));
      const rows = [
        h("div.b1-step", h("span.b1-num", "🎙"), h("div", h("h3", "Đọc xáo trộn"), h("p.b1-sub", "Cô tự đọc và thu âm từng phiên âm, Gemini chấm điểm. Cần thì bấm 🔊 Nghe mẫu trước khi thu. Âm nào chưa đạt sẽ quay lại sau vài âm khác, cho đến khi đọc đạt."))),
        h("div.b1-drill-opt", h("span.b1-lab", "Luyện phần"), h("div.b1-chips", pools.map(([k, t, d]) => h("button.b1-pick" + (kinds.includes(k) ? ".on" : ""), { onclick: () => { kinds = kinds.includes(k) ? kinds.filter(x => x !== k) : kinds.concat(k); if (!kinds.length) kinds = [k]; save(); draw(); } }, h("b", t), h("small", k === "word" ? wordSub : d))))),
        h("div.b1-drill-opt", h("span.b1-lab", "Cách chọn âm"), h("div.b1-chips",
          h("button.b1-pick" + (mode === "rand" ? ".on" : ""), { onclick: () => { mode = "rand"; save(); draw(); } }, h("b", "🔀 Ngẫu nhiên"), h("small", "web chọn giúp, ưu tiên âm còn yếu")),
          h("button.b1-pick" + (mode === "pick" ? ".on" : ""), { onclick: () => { mode = "pick"; save(); draw(); } }, h("b", "✅ Tự chọn âm"), h("small", "tick đúng những âm muốn luyện"))))
      ];
      if (mode === "rand") {
        rows.push(h("div.b1-drill-opt", h("span.b1-lab", "Số âm mỗi lượt"), h("div.b1-chips", [5, 10, 15, 20].map(k => h("button.b1-pick.sm" + (n === k ? ".on" : ""), { onclick: () => { n = k; save(); draw(); } }, h("b", String(k)))))));
      } else {
        const tick = (x, el) => { sel.has(x.id) ? sel.delete(x.id) : sel.add(x.id); el.classList.toggle("on", sel.has(x.id)); save(); count(); };
        const quick = h("div.b1-sel-quick",
          h("button.b1-link", { onclick: () => { pool.forEach(x => sel.add(x.id)); save(); draw(); } }, "Chọn hết"),
          h("button.b1-link", { onclick: () => { pool.forEach(x => sel.delete(x.id)); save(); draw(); } }, "Bỏ chọn hết"),
          h("button.b1-link", { onclick: () => { pool.forEach(x => { const sc = scoreOf(x.id); if (sc == null || sc < PASS) sel.add(x.id); else sel.delete(x.id); }); save(); draw(); } }, "Chỉ chọn âm chưa đạt"));
        const groups = pools.filter(([k]) => kinds.includes(k)).map(([k, t]) => {
          const items = pool.filter(x => x.k === k); if (!items.length) return null;
          return h("div.b1-sel-grp", h("div.b1-sel-h", t),
            h("div.b1-sel-grid", items.map(x => {
              const sc = scoreOf(x.id);
              const el = h("button.b1-sel" + (sel.has(x.id) ? ".on" : ""), { title: x.small, onclick: () => tick(x, el) },
                h("i.b1-sel-box"), h("b", x.word ? Z.tonePy(x.big) : x.big),
                sc != null ? h("span.b1-sel-sc." + B.scoreTone(sc), String(sc)) : null);
              return el;
            })));
        });
        rows.push(h("div.b1-selbox", quick, groups));
      }
      const startB = h("button.b1-submit", { onclick: () => { save(); box.innerHTML = ""; drill(box, l, kinds, n, back, mode === "pick" ? new Set(picked.map(x => x.id)) : null, days); } });
      const info = h("span.b1-sub");
      function count() {
        const c = pool.filter(x => sel.has(x.id)).length;
        if (mode === "pick") { startB.disabled = !c; startB.textContent = c ? "🎙 Bắt đầu với " + c + " âm đã chọn" : "Tick ít nhất 1 âm để bắt đầu"; info.textContent = "Các âm đã chọn sẽ được xáo thứ tự."; picked.length = 0; pool.filter(x => sel.has(x.id)).forEach(x => picked.push(x)); }
        else { startB.disabled = !pool.length; startB.textContent = "🔀 Bắt đầu lượt mới"; info.textContent = pool.length + " âm trong phần đã chọn"; }
      }
      count();
      rows.push(h("div.b1-acts", startB, info));
      card.append(...rows);
    }
    draw();
    return card;
  }
  function drill(box, l, kinds, n, back, only, days) {
    const pool = drillPool(l, kinds, days);
    const round = only && only.size ? shuffle(pool.filter(x => only.has(x.id))) : pickRound(l, pool, Math.min(n, pool.length));
    const queue = round.slice(), log = new Map(); round.forEach(x => log.set(x.id, { x, tries: [], skipped: false }));
    const passed = new Set(), seen = [], pulled = new Set();   // seen: các âm đã hiện, để bấm ◀ quay lại
    const stage = h("div.b1-drill"), top = h("div.b1-qtop",
      h("button.b1-link", { onclick: back }, "← Các dạng bài"), h("b", "🎙 Đọc xáo trộn"),
      h("button.b1-btn.ghost.sm", { onclick: () => { Z.stopAudio(); if (Z.recording()) Z.recStop(); box.innerHTML = ""; drill(box, l, kinds, n, back, only, days); } }, "🔀 Xáo lại"));
    box.append(top, h("section.b1-card", stage));
    /** chèn lại âm chưa đạt: cách 2 đến 4 âm, không bao giờ ngay sau */
    function requeue(it) {
      if (queue.length < 2) {   // gần hết lượt: thêm âm đã đạt để ôn, giữ khoảng cách
        const fill = shuffle(round.filter(x => passed.has(x.id) && x !== it && !queue.includes(x))).slice(0, 2 - queue.length);
        fill.forEach(x => queue.push(Object.assign(Object.create(x), { review: true })));
      }
      const gap = Math.min(queue.length, 2 + Math.floor(Math.random() * 3));
      queue.splice(Math.max(1, gap), 0, it);
    }
    /** "Chưa nhớ": đẩy xa hơn, cách ít nhất 6 âm; lượt ngắn thì xuống cuối hàng */
    function requeueFar(it) {
      if (queue.length < 3) {
        const fill = shuffle(round.filter(x => passed.has(x.id) && x !== it && !queue.includes(x))).slice(0, 3 - queue.length);
        fill.forEach(x => queue.push(Object.assign(Object.create(x), { review: true })));
      }
      const pos = queue.length <= 6 ? queue.length : 6 + Math.floor(Math.random() * Math.min(4, queue.length - 5));
      queue.splice(pos, 0, it);
    }
    function draw(back) {
      stage.innerHTML = "";
      const total = round.length, ok = passed.size;
      if (!back && !queue.length) return done();
      const it = back || queue.shift(), lg = log.get(it.id), again = lg && lg.tries.length;
      if (!back) seen.push(it);
      let handled = false;   // đã chấm hoặc đã bấm "Không chờ" thì âm này đã được xếp lại (nếu cần)
      stage.append(h("div.b1-qbar", h("i", { style: "width:" + Math.round(100 * ok / total) + "%" })),
        h("div.b1-qcount", "Đã đạt " + ok + "/" + total + (queue.length ? " · còn " + (queue.length + 1) + " lượt đọc" : "")));
      const res = h("div.b1-res"), recB = h("button.b1-btn.rec.big", { onclick: toggle }, "🎙 Thu âm");
      const acts = h("div.b1-acts.center", h("button.b1-btn.teach.big", { onclick: () => { Z.stopAudio(); it.play(); } }, "🔊 Nghe mẫu"), recB);
      const card = h("div.b1-dcard",
        again ? h("div.b1-dagain", "Đọc lại lần " + (again + 1)) : it.review ? h("div.b1-dagain.rev", "Ôn lại") : null,
        h("div.b1-dbig", it.word ? Z.tonePy(it.big) : h("span", it.big)),
        h("div.b1-dsmall", it.small));
      stage.append(card, acts, res);
      let mine = null, url = null, refP = null;
      // chuẩn bị giọng mẫu ngay sau khi thu xong (không làm lúc micro đang bật: iPad có thể treo); lỗi thì lần sau làm lại
      const refReady = () => refP || (refP = Promise.resolve().then(() => Promise.race([it.ref(), new Promise(r => setTimeout(() => r(null), 15000))])).then(async c => c ? Z.trimSilence(await Z.toMono16k(c.buf, c.s, c.e)) : null).catch(() => { refP = null; return null; }));
      async function toggle() {
        if (Z.recording()) { if (stage._stop) stage._stop(); return; }
        try {
          await Z.recStart(it.t.py.length > 12 ? 10 : 5, () => stage._stop && stage._stop());
          recB.classList.add("on"); recB.textContent = "■ Dừng"; res.innerHTML = "";
          res.append(h("div.b1-msg.recing", h("span.b1-dot"), "Đang thu… đọc xong bấm ■ Dừng"));
          stage._stop = async () => {
            stage._stop = null; const blob = await Z.recStop(); recB.classList.remove("on"); recB.textContent = "🎙 Thu lại"; res.innerHTML = ""; if (!blob) return;
            try {
              const buf = await Z.decodeBlob(blob), x = Z.trimSilence(await Z.toMono16k(buf)), pk = Z.peak(x);
              if (pk < 0.006 || x.length < 16000 * 0.15) { res.append(h("div.b1-msg.bad", "Chưa nghe thấy tiếng. Cô nói to và gần micro hơn rồi bấm 🎙 Thu lại nhé.")); return; }
              if (pk < 0.3) { const g = Math.min(8, 0.6 / pk); for (let i = 0; i < x.length; i++) x[i] *= g; }
              if (url) try { URL.revokeObjectURL(url); } catch (e) { }
              mine = x; url = null; try { url = URL.createObjectURL(blob); } catch (e) { } refReady();
              res.append(h("div.b1-take", h("span.b1-take-ok", pk < 0.03 ? "Đã thu, nhưng tiếng hơi nhỏ" : "✓ Đã thu xong"),
                h("button.b1-btn.me", { onclick: playMine }, "▶ Nghe lại giọng mình"),
                h("button.b1-btn.send", { onclick: grade }, "📤 Nộp chấm")));
            } catch (e) { res.append(h("div.b1-msg.bad", e.message)); }
          };
        } catch (e) { res.innerHTML = ""; res.append(h("div.b1-msg.bad.mic", "🎙 " + e.message)); }
      }
      async function playMine() {
        if (!mine) return; Z.stopAudio();
        if (url) { try { const a = new Audio(url); a.setAttribute("playsinline", ""); await a.play(); return; } catch (e) { } }
        try { await B.playF32(mine); } catch (e) { toast("Chưa phát lại được bản thu: " + e.message); }
      }
      let left = false;   // cô bấm "Không chờ" thì điểm về sau vẫn lưu nhưng không vẽ lại thẻ
      function showModel(extra) {
        acts.innerHTML = "";
        if (it.tip && !card.querySelector(".b1-dtip")) card.append(h("div.b1-dtip", it.tip));
        acts.append(h("button.b1-btn.teach", { onclick: () => it.play() }, "🔊 Nghe mẫu"), h("button.b1-btn.me", { onclick: playMine }, "▶ Giọng mình"),
          h("button.b1-submit", { onclick: () => { Z.stopAudio(); draw(); } }, queue.length ? "Âm tiếp →" : "Xem kết quả"));
        if (extra) res.append(extra);
      }
      function noWait() {
        left = true; handled = true; if (lg) lg.skipped = true; requeue(it);
        res.innerHTML = ""; showModel(h("div.b1-msg", "Không chờ chấm: cô nghe mẫu rồi tự so. Âm này sẽ quay lại sau, điểm về sau vẫn được lưu."));
      }
      async function grade() {
        if (!mine) return;
        left = false; recB.disabled = true; res.innerHTML = "";
        const t0 = performance.now(), sec = h("span", "0"), phase = h("span", "Đang chuẩn bị giọng mẫu");
        const tick = setInterval(() => { sec.textContent = Math.round((performance.now() - t0) / 1000); }, 500);
        res.append(h("div.b1-msg", h("span.spinner"), " ", phase, "… ", sec, " giây"),
          h("div.b1-acts", h("button.b1-link", { onclick: noWait }, "⏭ Không chờ, nghe mẫu luôn")));
        let tPrep = 0, tAi = 0;
        try {
          const ref = await refReady();
          const body = { target: it.t, audio: { mimeType: "audio/wav", data: Z.wavB64(mine, 16000) }, ref: ref ? { mimeType: "audio/wav", data: Z.wavB64(ref, 16000) } : null };
          tPrep = performance.now() - t0; phase.textContent = "Gemini đang nghe";
          const r = await Z.ai("pron", body);
          tAi = performance.now() - t0 - tPrep;
          const s = Math.max(0, Math.min(100, Math.round(+r.score || 0)));
          const pr = l.prog[it.id] || (l.prog[it.id] = { b: 0, d: 0, ok: 0, bad: 0 }); pr.pl = s; pr.ps = Math.max(pr.ps || 0, s); Z.dirty(l);
          if (left) return;
          handled = true;
          if (lg) lg.tries.push(s);
          const good = s >= PASS;
          if (good) passed.add(it.id); else requeue(it);
          res.innerHTML = "";
          showModel();
          res.append(h("div.b1-dscore." + B.scoreTone(s), h("b", s), h("span", good ? "Đạt rồi!" : "Chưa đạt, âm này sẽ quay lại sau vài âm khác.")), B.feedback(r, s, l, it.t && it.t.py),
            h("div.b1-dtime", "⏱ chuẩn bị " + (tPrep / 1000).toFixed(1) + " giây · Gemini trả lời " + (tAi / 1000).toFixed(1) + " giây"));
          if (good && s >= 90 && L.confetti) L.confetti(30);
        } catch (e) {
          if (left) return;
          const at = Math.round((performance.now() - t0) / 1000);
          res.innerHTML = ""; res.append(h("div.b1-msg.bad", e.message + " (sau " + at + " giây, lúc " + phase.textContent.toLowerCase() + ")"), h("div.b1-acts", h("button.b1-btn.send", { onclick: grade }, "📤 Nộp lại"), h("button.b1-link", { onclick: noWait }, "⏭ Nghe mẫu luôn")));
        } finally { clearInterval(tick); recB.disabled = false; }
      }
      function leave() { left = true; stage._stop = null; Z.stopAudio(); if (Z.recording()) Z.recStop(); }
      function nextOne() {
        if (!handled && !passed.has(it.id)) { if (pulled.delete(it)) requeue(it); else if (lg && !lg.tries.length) lg.skipped = true; }   // âm chưa đạt mà mình lùi lại xem thì vẫn xếp lại vào hàng
        leave(); draw();
      }
      function notYet() {   // "Chưa nhớ": cho âm này quay lại sau vài âm khác, không cần thu
        leave(); passed.delete(it.id); pulled.delete(it);
        if (lg) lg.later = (lg.later || 0) + 1;
        const at = queue.indexOf(it); if (at >= 0) queue.splice(at, 1);   // đã nằm trong hàng (vừa chấm chưa đạt) thì dời ra xa
        requeueFar(it);
        draw();
      }
      function prevOne() {
        if (seen.length < 2) return;
        leave(); seen.pop();
        if (!handled && !passed.has(it.id) && !queue.includes(it)) queue.unshift(it);   // âm đang xem chưa làm: giữ lại để bấm ▶ quay về
        const p = seen[seen.length - 1], i = queue.indexOf(p);
        if (i >= 0) { queue.splice(i, 1); pulled.add(p); }
        draw(p);
      }
      stage.append(h("div.b1-dnav",
        h("button.b1-btn.ghost", { onclick: prevOne, disabled: seen.length < 2 }, "◀ Âm trước"),
        h("button.b1-btn.later", { onclick: notYet }, "🔁 Chưa nhớ"),
        h("button.b1-btn.ghost", { onclick: nextOne }, queue.length ? "Âm sau ▶" : "Xem kết quả ▶")));
    }
    function done() {
      Z.flush();
      const rows = round.map(x => log.get(x.id));
      const first = rows.filter(r => r.tries.length && r.tries[0] >= PASS).length;
      if (first === rows.length && L.confetti) L.confetti(70);
      stage.append(h("div.b1-done",
        h("div.b1-done-n", passed.size + "/" + rows.length), h("p", "âm đã đạt · " + first + " âm đạt ngay lần đầu"),
        h("div.b1-dsum", rows.map(r => h("div.b1-dsum-row" + (r.skipped && !passed.has(r.x.id) ? ".skip" : ""),
          h("button.b1-play.sm", { onclick: () => r.x.play() }, "🔊"), h("b", r.x.big), h("span.b1-sub", r.x.small + (r.x.tip ? " · đọc " + r.x.tip.split(" ").pop() : "")),
          h("span.b1-dtries", r.tries.length ? r.tries.map(s => h("i.b1-score." + B.scoreTone(s), String(s))) : r.later ? null : h("i.b1-sub", "bỏ qua"), r.later ? h("i.b1-dlater", "🔁 chưa nhớ" + (r.later > 1 ? " ×" + r.later : "")) : null)))),
        h("div.b1-acts.center", h("button.b1-submit", { onclick: () => { box.innerHTML = ""; drill(box, l, kinds, n, back, only, days); } }, "🔀 Lượt mới, thứ tự khác"), h("button.b1-btn", { onclick: back }, "Chọn dạng khác"))));
    }
    draw();
  }

  /* ---------- tiến độ theo ngày (cho thanh chọn ngày) ---------- */
  function dayProgress(l, d) {
    const ids = d === 1 ? B.SOUNDS.map(s => "snd_" + s.i) : d === 2 ? FINALS.map(x => "fin_" + x.f) : d === 3 ? TONE4.map(t => "ton_" + t.n)
      : l.words.filter(w => !w.key && dayOf(w) === d).concat(l.sentences.filter(x => dayOf(x) === d)).map(w => w.id);
    return { got: ids.filter(id => (l.prog[id] || {}).ps >= PASS).length, all: ids.length };
  }
  const DAYS = [
    { d: 1, name: "Thanh mẫu", what: "phụ âm đầu", demo: "b p m f…" },
    { d: 2, name: "Vận mẫu", what: "phần vần", demo: "a o e ai…" },
    { d: 3, name: "Thanh điệu", what: "dấu thanh", demo: "ā á ǎ à" },
    { d: 4, name: "Rất ngon, rất đẹp", what: "từ và câu", demo: "hěn hǎochī" },
    { d: 5, name: "Quy tắc viết, xưng hô", what: "quy tắc pinyin, đại từ", demo: "wǒmen, kěyǐ" },
    { d: 6, name: "Là ai, đúng hay sai", what: "shì, duì, qù … wán", demo: "wǒ shì…" },
    { d: 7, name: "Cái này, cái gì", what: "zhège, shénme, zài, huì", demo: "zhège shì…" }
  ];

  Object.assign(B, { prepAudio, link3, sylls, spellBox, warm, FINALS, FBY, FGROUPS, cut, TONE4, DAYS, playFinal, finalClip, playTone, learnDay2, learnDay3, learnDay4, learnDay5, learnDay6, learnDay7, RULES, TRALOI, traloiQ, traloiDraw, inDay6, MANTRAS, ruleQ, ruleDraw, sayRuleSyl, ensureDay, addDays, dayOf, dayProgress, drillSetup, dayFoot, wordsBlock });
})(window.LSE);
