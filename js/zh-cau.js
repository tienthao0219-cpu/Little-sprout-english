/* 🧩 Câu mới từ vốn từ đã học
   Máy ghép câu theo khung (người + việc + món…), chỉ dùng từ trong LEX (từ đã học, kèm ngày học) nên câu nào cũng đọc được.
   - B.cauBank(l, days): mọi câu ghép được từ các ngày đã chọn; B.cauPick(bank, n): lấy n câu, chia đều các khung, câu lâu chưa gặp ra trước.
   - B.cauQA(l, days): cặp hỏi / đáp (Gấu Trúc, cô giáo Gemini và bài "Chọn câu trả lời" dùng chung).
   - B.cauQ / B.cauDraw: 5 dạng bài mới: dien, nghecau, dapcau, timsai, phudinh.
   Thêm ngày học mới: thêm từ vào LEX, thêm món/việc/người vào các danh sách bên dưới là câu tự có thêm. */
(function (L) {
  "use strict";
  const { h, shuffle } = L;
  const Z = L.zh, B = Z.B1;
  const bareHz = t => String(t || "").replace(/[！!。.？?，,、\s]/g, "");
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const norm = p => String(p || "").normalize("NFC").toLowerCase().replace(/[!?.,，。！？\s'’]/g, "");
  const rnd = a => a[Math.floor(Math.random() * a.length)];

  /* chữ Hán: [pinyin, ngày học, nhóm, nghĩa ngắn]. nhóm dùng để chọn từ gây nhiễu cùng loại */
  const LEX = {
    我: ["wǒ", 1, "ng", "tôi"], 你: ["nǐ", 1, "ng", "bạn"], 他: ["tā", 5, "ng", "anh ấy"], 她: ["tā", 5, "ng", "cô ấy"], 我们: ["wǒmen", 5, "ng", "chúng tôi"], 你们: ["nǐmen", 5, "ng", "các bạn"], 他们: ["tāmen", 5, "ng", "họ"],
    妈妈: ["māma", 2, "ng", "mẹ"], 爸爸: ["bàba", 2, "ng", "bố"], 哥哥: ["gēge", 1, "ng", "anh trai"], 爷爷: ["yéye", 3, "ng", "ông nội"], 奶奶: ["nǎinai", 3, "ng", "bà nội"], 老公: ["lǎogōng", 2, "ng", "chồng"], 老师: ["lǎoshī", 1, "ng", "thầy cô"], 老板: ["lǎobǎn", 6, "ng", "sếp"], 大家: ["dàjiā", 6, "ng", "mọi người"],
    火锅: ["huǒguō", 4, "mon", "lẩu"], 麻辣火锅: ["málà huǒguō", 7, "mon", "lẩu Mala"], 烤鸭: ["kǎoyā", 4, "mon", "vịt quay"], 烤鱼: ["kǎoyú", 4, "mon", "cá nướng"], 鱼: ["yú", 2, "mon", "cá"], 苹果: ["píngguǒ", 7, "mon", "táo"], 辣: ["là", 5, "tt", "cay"], 菜: ["cài", 4, "mon", "món ăn"], 咖啡: ["kāfēi", 4, "mon", "cà phê"],
    书: ["shū", 3, "do", "sách"], 衣服: ["yīfu", 3, "do", "quần áo"], 手机: ["shǒujī", 4, "do", "điện thoại"], 手表: ["shǒubiǎo", 7, "do", "đồng hồ"], 花儿: ["huār", 3, "do", "hoa"], 钱: ["qián", 2, "do", "tiền"], 狗: ["gǒu", 3, "do", "chó"], 猫: ["māo", 3, "do", "mèo"],
    中国: ["Zhōngguó", 6, "nuoc", "Trung Quốc"], 台湾: ["Táiwān", 6, "nuoc", "Đài Loan"], 美国: ["Měiguó", 6, "nuoc", "Mỹ"], 英国: ["Yīngguó", 6, "nuoc", "Anh"], 北京: ["Běijīng", 4, "nuoc", "Bắc Kinh"], 越南: ["Yuènán", 2, "nuoc", "Việt Nam"],
    中国人: ["Zhōngguórén", 6, "dan", "người Trung Quốc"], 越南人: ["Yuènánrén", 2, "dan", "người Việt Nam"], 中文: ["Zhōngwén", 6, "tieng", "tiếng Trung"], 韩语: ["Hányǔ", 7, "tieng", "tiếng Hàn"],
    吃: ["chī", 3, "dt", "ăn"], 喝: ["hē", 4, "dt", "uống"], 买: ["mǎi", 4, "dt", "mua"], 看: ["kàn", 4, "dt", "xem"], 看书: ["kànshū", 4, "dt", "đọc sách"], 吃饭: ["chīfàn", 1, "dt", "ăn cơm"], 学: ["xué", 6, "dt", "học"], 说: ["shuō", 6, "dt", "nói"], 去: ["qù", 6, "dt", "đi"], 玩: ["wán", 6, "dt", "chơi"], 问: ["wèn", 2, "dt", "hỏi"],
    喜欢: ["xǐhuan", 1, "y", "thích"], 想: ["xiǎng", 5, "y", "muốn, nhớ"], 觉得: ["juéde", 4, "y", "thấy"], 有: ["yǒu", 2, "y", "có"], 没有: ["méiyǒu", 2, "y", "không có"], 知道: ["zhīdào", 1, "y", "biết"], 可以: ["kěyǐ", 5, "y", "được, có thể"], 会: ["huì", 7, "np", "sẽ, biết"], 在: ["zài", 7, "np", "đang"], 是: ["shì", 6, "y", "là"], 叫: ["jiào", 7, "y", "tên là"], 懂: ["dǒng", 3, "y", "hiểu"],
    不: ["bù", 3, "pd", "không"], 没: ["méi", 3, "pd", "chưa"], 不太: ["bú tài", 6, "md", "không … lắm"], 很: ["hěn", 4, "md", "rất"], 有点儿: ["yǒudiǎnr", 6, "md", "hơi"], 非常: ["fēicháng", 6, "md", "cực kì"], 太: ["tài", 6, "md", "quá"], 也: ["yě", 6, "md", "cũng"],
    了: ["le", 1, "tro", "rồi"], 吗: ["ma", 3, "tro", "không?"], 的: ["de", 4, "tro", "của"], 对: ["duì", 6, "dap", "đúng"], 好: ["hǎo", 2, "dap", "được"], 好的: ["hǎo de", 5, "dap", "được"], 不是: ["bú shì", 6, "dap", "không phải"], 谢谢: ["xièxie", 2, "dap", "cảm ơn"],
    好吃: ["hǎochī", 4, "tt", "ngon"], 好喝: ["hǎohē", 4, "tt", "ngon (uống)"], 好看: ["hǎokàn", 4, "tt", "đẹp"], 漂亮: ["piàoliang", 4, "tt", "xinh, đẹp"], 帅: ["shuài", 3, "tt", "đẹp trai"], 忙: ["máng", 2, "tt", "bận"], 厉害: ["lìhai", 6, "tt", "giỏi"], 有名: ["yǒumíng", 7, "tt", "nổi tiếng"],
    这个: ["zhège", 7, "chi", "cái này"], 那个: ["nàge", 7, "chi", "cái kia"], 什么: ["shénme", 7, "chi", "gì"], 名字: ["míngzi", 7, "do", "tên"], 如果: ["rúguǒ", 7, "np", "nếu"], 一点点: ["yìdiǎndiǎn", 5, "md", "một chút"], 青草: ["Qīngcǎo", 3, "ten", "Thanh Thảo"], 生日: ["shēngrì", 7, "do", "sinh nhật"], 快乐: ["kuàilè", 7, "tt", "vui vẻ"]
  };
  const SYN = [["好看", "漂亮"], ["好的", "好", "可以", "对"], ["会", "可以"]];   // không đặt làm đáp án nhiễu của nhau
  const syn = (a, b) => SYN.some(s => s.includes(a) && s.includes(b));
  const BASE = new Set(["我", "你", "吗", "不", "没", "了", "的", "有", "没有", "喜欢"]);   // từ khung: ngày nào cũng dùng

  /** pinyin của từ thứ i trong câu: 不 đứng trước thanh 4 viết bú (như thầy ghi bú shì, bú tài) */
  function pyAt(t, i) {
    const nx = t[i + 1] && LEX[t[i + 1]];
    return t[i] === "不" && nx && /^[^āáǎéěíǐóǒúǔēīōūǖǘǚ]*?[àèìòùǜ]/.test(nx[0].split(" ")[0]) ? "bú" : LEX[t[i]][0];
  }
  /** ghép câu: toks là chuỗi các từ cách nhau bằng dấu cách, "," là dấu phẩy; end: . ? ! */
  function S(fr, pat, toks, end, vi) {
    const t = toks.split(" ").filter(Boolean).map(z => z === "," ? "," : z), days = [];
    let hz = "", py = "";
    t.forEach((z, i) => {
      if (z === ",") { hz += "，"; py += ","; return; }
      const e = LEX[z]; if (!e) throw new Error("zh-cau: thiếu từ " + z);
      hz += z; py += (py ? " " : "") + pyAt(t, i); days.push(e[1]);
    });
    const z = { ".": "。", "?": "？", "!": "！" }[end];
    return { id: "g_" + bareHz(hz), hz: hz + z, py: py + end, vi: cap(vi) + end, pat, fr, t: t.filter(x => x !== ","), day: Math.max(...days), _gen: 1, _bank: 1 };
  }

  /* ---------- nguyên liệu ---------- */
  const NG = [["我", "tôi"], ["他", "anh ấy"], ["她", "cô ấy"], ["我们", "chúng tôi"], ["他们", "họ"], ["妈妈", "mẹ"], ["爸爸", "bố"], ["哥哥", "anh trai"], ["爷爷", "ông nội"], ["奶奶", "bà nội"], ["老公", "chồng"], ["老师", "thầy (cô)"], ["老板", "sếp"]];
  const HOI = [["你", "bạn", "我", "tôi"], ["你们", "các bạn", "我们", "chúng tôi"], ["他", "anh ấy", "他", "anh ấy"], ["妈妈", "mẹ", "妈妈", "mẹ"], ["爸爸", "bố", "爸爸", "bố"], ["哥哥", "anh trai", "哥哥", "anh trai"], ["老师", "thầy (cô)", "老师", "thầy (cô)"], ["老公", "chồng", "老公", "chồng"]];
  // việc: [chữ, nghĩa, loại, làm xong rồi được (le), đang làm được (zai)]
  const VP = [["吃饭", "ăn cơm", "an", 1, 1], ["吃 火锅", "ăn lẩu", "an", 1, 1], ["吃 麻辣火锅", "ăn lẩu Mala", "an", 1, 1], ["吃 烤鸭", "ăn vịt quay", "an", 1, 1], ["吃 烤鱼", "ăn cá nướng", "an", 1, 1], ["吃 鱼", "ăn cá", "an", 1, 1], ["吃 苹果", "ăn táo", "an", 1, 1], ["吃 辣", "ăn cay", "cay", 0, 0], ["吃 中国 菜", "ăn món Trung Quốc", "an", 0, 1], ["吃 台湾 菜", "ăn món Đài Loan", "an", 0, 1], ["吃 越南 菜", "ăn món Việt Nam", "an", 0, 1],
    ["喝 咖啡", "uống cà phê", "uong", 1, 1], ["喝 越南 咖啡", "uống cà phê Việt Nam", "uong", 0, 1], ["看书", "đọc sách", "xem", 0, 1], ["看 手机", "xem điện thoại", "xem", 0, 1], ["看 中文 书", "đọc sách tiếng Trung", "xem", 0, 1],
    ["买 衣服", "mua quần áo", "mua", 1, 1], ["买 书", "mua sách", "mua", 1, 1], ["买 花儿", "mua hoa", "mua", 1, 1], ["买 手机", "mua điện thoại", "mua", 1, 0], ["买 手表", "mua đồng hồ", "mua", 1, 0], ["买 咖啡", "mua cà phê", "mua", 1, 1],
    ["学 中文", "học tiếng Trung", "hoc", 0, 1], ["学 韩语", "học tiếng Hàn", "hoc", 0, 1], ["说 中文", "nói tiếng Trung", "noi", 0, 1],
    ["去 中国 玩", "đi Trung Quốc chơi", "di", 0, 0], ["去 台湾 玩", "đi Đài Loan chơi", "di", 0, 0], ["去 美国 玩", "đi Mỹ chơi", "di", 0, 0], ["去 英国 玩", "đi Anh chơi", "di", 0, 0], ["去 北京 玩", "đi Bắc Kinh chơi", "di", 0, 0]];
  const VAT = [["狗", "chó"], ["猫", "mèo"], ["花儿", "hoa"], ["咖啡", "cà phê"], ["火锅", "lẩu"], ["中文", "tiếng Trung"], ["这个 手机", "cái điện thoại này"], ["那个 手表", "cái đồng hồ kia"], ["这个 老师", "thầy (cô) này"]];
  const CO = [["狗", "chó"], ["猫", "mèo"], ["书", "sách"], ["中文 书", "sách tiếng Trung"], ["手机", "điện thoại"], ["手表", "đồng hồ"], ["钱", "tiền"], ["苹果 手机", "điện thoại iPhone"]];
  const NGON = [["火锅", "lẩu"], ["麻辣火锅", "lẩu Mala"], ["烤鸭", "vịt quay"], ["北京 烤鸭", "vịt quay Bắc Kinh"], ["烤鱼", "cá nướng"], ["中国 菜", "món Trung Quốc"], ["越南 菜", "món Việt Nam"], ["台湾 菜", "món Đài Loan"], ["这个 菜", "món này"], ["那个 苹果", "quả táo kia"]];
  const DEP = [["手机", "điện thoại"], ["手表", "đồng hồ"], ["衣服", "quần áo"], ["花儿", "hoa"], ["狗", "chó"], ["猫", "mèo"]];
  const CUA = [["我", "tôi"], ["你", "bạn"], ["妈妈", "mẹ"], ["爸爸", "bố"], ["哥哥", "anh trai"], ["老师", "thầy (cô)"], ["她", "cô ấy"]];
  const DAN = [["越南人", "người Việt Nam"], ["中国人", "người Trung Quốc"], ["老师", "thầy (cô) giáo"], ["老板", "sếp"]];
  const isNm = z => /^(我|你|我们|你们|他|她|他们)$/.test(z);

  let ALL = null, QA = null;
  function build() {
    const a = [], qa = [];
    const add = (...x) => { const s = S(...x); a.push(s); return s; };
    /** hỏi đáp. grp: nhóm ý (đáp án nhiễu lấy nhóm khác); g: gợi ý cách trả lời; sc: cảnh để cô giáo dựng chuyện */
    const ask = (q, ans, grp, g, sc) => { qa.push({ q, ans, short: [], grp, g, sc: sc || "", fr: q.fr }); };
    const sceneOf = k => ({ an: "an", cay: "an", uong: "cafe", mua: "mua", di: "di", hoc: "hoc", noi: "hoc", xem: "hoc" })[k] || "";

    /* thích / không thích làm gì */
    VP.forEach(([v, vi, k]) => {
      if (v === "吃饭") return;
      const pat = k === "di" ? "quwan" : k === "hoc" || k === "noi" ? "zw" : k === "mua" || k === "xem" ? "mai" : "hao";
      NG.forEach(([s, sv]) => {
        add("xh+" + k, pat, `${s} 喜欢 ${v}`, ".", `${sv} thích ${vi}`); add("xh-" + k, "bu", `${s} 不 喜欢 ${v}`, ".", `${sv} không thích ${vi}`);
        add("xhhen" + k, pat === "hao" ? "hen" : pat, `${s} 很 喜欢 ${v}`, "!", `${sv} rất thích ${vi}`); add("butai" + k, "butai", `${s} 不太 喜欢 ${v}`, ".", `${sv} không thích ${vi} lắm`);
        if (k !== "cay") { add("xiang+" + k, "xiang", `${s} 想 ${v}`, ".", `${sv} muốn ${vi}`); add("xiang-" + k, "xiang", `${s} 不 想 ${v}`, ".", `${sv} không muốn ${vi}`); }
      });
      HOI.forEach(([q, qv, r, rv]) => {
        ask(add("xh?" + k, "ma", `${q} 喜欢 ${v} 吗`, "?", `${qv} thích ${vi} không`), [S("xh+" + k, pat, `${r} 喜欢 ${v}`, ".", `${rv} thích ${vi}`), S("xh-" + k, "bu", `${r} 不 喜欢 ${v}`, ".", `${rv} không thích ${vi}`), S("butai" + k, "butai", `${r} 不太 喜欢 ${v}`, ".", `${rv} không thích ${vi} lắm`)], "thich", "Thích: … xǐhuan. Không thích: thêm bù phía trước.", sceneOf(k));
        if (k !== "cay") ask(add("xiang?" + k, "xiang", `${q} 想 ${v} 吗`, "?", `${qv} muốn ${vi} không`), [S("xiang+" + k, "xiang", `${r} 想 ${v}`, ".", `${rv} muốn ${vi}`), S("xiang-" + k, "xiang", `${r} 不 想 ${v}`, ".", `${rv} không muốn ${vi}`)], "thich", "Muốn: … xiǎng …  Không muốn: … bù xiǎng …", sceneOf(k));
      });
    });
    /* chưa / rồi / đang / sẽ */
    VP.forEach(([v, vi, k, le, zai]) => {
      NG.forEach(([s, sv]) => {
        if (le) { add("le" + k, "le", `${s} ${v} 了`, ".", `${sv} ${vi} rồi`); add("mei" + k, "mei", `${s} 没 ${v}`, ".", `${sv} chưa ${vi}`); }
        if (zai) add("zai" + k, "bathi", `${s} 在 ${v}`, ".", `${sv} đang ${vi}`);
        if (k !== "noi" && k !== "cay") add("hui" + k, "bathi", `${s} 会 ${v}`, ".", `${sv} sẽ ${vi}`);
      });
      HOI.forEach(([q, qv, r, rv]) => {
        if (le) ask(add("le?" + k, "le", `${q} ${v} 了 吗`, "?", `${qv} ${vi} chưa`), [S("le" + k, "le", `${r} ${v} 了`, ".", `${rv} ${vi} rồi`), S("mei" + k, "mei", `${r} 没 ${v}`, ".", `${rv} chưa ${vi}`)], "lam", "Rồi: … le.  Chưa: … méi … (bỏ le).", sceneOf(k));
        if (zai) ask(add("zai?" + k, "bathi", `${q} 在 ${v} 吗`, "?", `${qv} đang ${vi} phải không`), [S("dzai" + k, "bathi", `对 , ${r} 在 ${v}`, ".", `đúng, ${rv} đang ${vi}`)], "lam", "Đúng thì nói duì, rồi nhắc lại: … zài …", sceneOf(k));
      });
    });
    /* có / không có */
    CO.forEach(([n, vi]) => {
      NG.forEach(([s, sv]) => { add("co", "mei", `${s} 有 ${n}`, ".", `${sv} có ${vi}`); add("khongco", "mei", `${s} 没有 ${n}`, ".", `${sv} không có ${vi}`); });
      HOI.forEach(([q, qv, r, rv]) => ask(add("co?", "mei", `${q} 有 ${n} 吗`, "?", `${qv} có ${vi} không`), [S("co", "mei", `${r} 有 ${n}`, ".", `${rv} có ${vi}`), S("khongco", "mei", `${r} 没有 ${n}`, ".", `${rv} không có ${vi}`)], "co", "Có: … yǒu …  Không có: … méiyǒu …", /狗|猫/.test(n) ? "nha" : "mua"));
    });
    /* thích vật, con vật, người */
    VAT.forEach(([n, vi]) => {
      NG.forEach(([s, sv]) => { add("vat+", "xh", `${s} 喜欢 ${n}`, ".", `${sv} thích ${vi}`); add("vat-", "bu", `${s} 不 喜欢 ${n}`, ".", `${sv} không thích ${vi}`); });
      HOI.forEach(([q, qv, r, rv]) => ask(add("vat?", "ma", `${q} 喜欢 ${n} 吗`, "?", `${qv} thích ${vi} không`), [S("vat+", "xh", `${r} 喜欢 ${n}`, ".", `${rv} thích ${vi}`), S("vat-", "bu", `${r} 不 喜欢 ${n}`, ".", `${rv} không thích ${vi}`)], "thich", "Thích: … xǐhuan …  Không: … bù xǐhuan …", /狗|猫/.test(n) ? "nha" : ""));
    });
    /* nối hai ý: cũng, còn */
    const pairs = [["狗", "chó", "猫", "mèo"], ["喝 咖啡", "uống cà phê", "吃 火锅", "ăn lẩu"], ["看书", "đọc sách", "买 衣服", "mua quần áo"], ["吃 烤鱼", "ăn cá nướng", "吃 烤鸭", "ăn vịt quay"], ["学 中文", "học tiếng Trung", "学 韩语", "học tiếng Hàn"], ["去 台湾 玩", "đi Đài Loan chơi", "去 美国 玩", "đi Mỹ chơi"]];
    pairs.forEach(([x, xv, y, yv]) => [[x, xv, y, yv], [y, yv, x, xv]].forEach(([p, pv, q, qv]) => {
      NG.forEach(([s, sv]) => add("haive", "bu", `${s} 喜欢 ${p} , 不 喜欢 ${q}`, ".", `${sv} thích ${pv}, không thích ${qv}`));
      NG.slice(5).forEach(([s, sv]) => { add("cung", "xh", `${s} 喜欢 ${p} , 我 也 喜欢`, ".", `${sv} thích ${pv}, tôi cũng thích`); add("con", "bu", `${s} 喜欢 ${p} , 我 不 喜欢`, ".", `${sv} thích ${pv}, tôi không thích`); });
    }));
    CO.slice(0, 6).forEach(([n, vi], i) => { const m = CO[(i + 1) % 6]; NG.slice(0, 9).forEach(([s, sv]) => add("coko", "mei", `${s} 有 ${n} , 没有 ${m[0]}`, ".", `${sv} có ${vi}, không có ${m[1]}`)); });
    /* khen, tả món */
    const adj = (n, vi, A, av, fr, pat) => { add(fr, pat, `${n} 很 ${A}`, ".", `${vi} rất ${av}`); add(fr + "-", "butai", `${n} 不太 ${A}`, ".", `${vi} không ${av} lắm`); add(fr + "f", "mucdo", `${n} 非常 ${A}`, "!", `${vi} cực kì ${av}`); add(fr + "t", "mucdo", `${n} 太 ${A} 了`, "!", `${vi} ${av} quá`); };
    NGON.forEach(([n, vi]) => {
      adj(n, vi, "好吃", "ngon", "ngon", "hao");
      NG.forEach(([s, sv]) => add("thayngon", "juede", `${s} 觉得 ${n} 很 好吃`, ".", `${sv} thấy ${vi} rất ngon`));
      ask(add("thayngon?", "juede", `你 觉得 ${n} 好吃 吗`, "?", `bạn thấy ${vi} ngon không`), [S("thayngon", "juede", `我 觉得 ${n} 很 好吃`, ".", `tôi thấy ${vi} rất ngon`), S("thayngon-", "juede", `我 觉得 ${n} 不太 好吃`, ".", `tôi thấy ${vi} không ngon lắm`)], "thay", "Nói ý mình: wǒ juéde … hěn … hoặc bú tài …", "an");
    });
    [["火锅", "lẩu"], ["麻辣火锅", "lẩu Mala"], ["这个 菜", "món này"], ["烤鱼", "cá nướng"]].forEach(([n, vi]) => {
      add("cay", "mucdo", `${n} 有点儿 辣`, ".", `${vi} hơi cay`); adj(n, vi, "辣", "cay", "caya", "hen");
      ask(add("cay?", "ma", `${n} 辣 吗`, "?", `${vi} có cay không`), [S("cay", "mucdo", `${n} 有点儿 辣`, ".", `${vi} hơi cay`), S("caya-", "butai", `${n} 不太 辣`, ".", `${vi} không cay lắm`)], "ta", "Dùng yǒudiǎnr (hơi), hěn (rất) hoặc bú tài (không … lắm).", "an");
      add("caymua", "mucdo", `${n} 有点儿 辣 , 我 不 想 吃`, ".", `${vi} hơi cay, tôi không muốn ăn`);
    });
    [["咖啡", "cà phê"], ["越南 咖啡", "cà phê Việt Nam"], ["这个 咖啡", "cà phê này"]].forEach(([n, vi]) => { adj(n, vi, "好喝", "ngon", "uongngon", "hao"); ask(add("uongngon?", "ma", `${n} 好喝 吗`, "?", `${vi} ngon không`), [S("uongngon", "hao", `${n} 很 好喝`, ".", `${vi} rất ngon`), S("uongngon-", "butai", `${n} 不太 好喝`, ".", `${vi} không ngon lắm`)], "ta", "Rất: hěn …  Không … lắm: bú tài …", "cafe"); });
    /* đồ của ai, cái này cái kia */
    DEP.forEach(([n, vi]) => {
      CUA.forEach(([o, ov]) => {
        add("cuadep", "pl", `${o} 的 ${n} 很 漂亮`, ".", `${vi} của ${ov} rất đẹp`);
        if (!/狗|猫/.test(n)) add("cuadep2", "pl", `${o} 的 ${n} 非常 好看`, "!", `${vi} của ${ov} cực kì đẹp`);
        NG.slice(0, 1).concat(NG.slice(5, 7)).forEach(([s, sv]) => { if (s !== o) add("thichcua", "de", `${s} 喜欢 ${o} 的 ${n}`, ".", `${sv} thích ${vi} của ${ov}`); });
      });
      ask(add("dep?", "juede", `你 觉得 我 的 ${n} 漂亮 吗`, "?", `bạn thấy ${vi} của tôi đẹp không`), [S("thaydep", "juede", `我 觉得 你 的 ${n} 很 漂亮`, ".", `tôi thấy ${vi} của bạn rất đẹp`), S("thaydep-", "juede", `我 觉得 你 的 ${n} 不太 漂亮`, ".", `tôi thấy ${vi} của bạn không đẹp lắm`)], "thay", "Đổi wǒ de thành nǐ de: wǒ juéde nǐ de …", "mua");
    });
    [["手机", "cái điện thoại"], ["手表", "cái đồng hồ"]].forEach(([n, vi]) => [["这个", "này"], ["那个", "kia"]].forEach(([d, dv]) => {
      adj(`${d} ${n}`, `${vi} ${dv}`, "好看", "đẹp", "naydep", "zhege");
      NG.forEach(([s, sv]) => { add("muanay", "zhege", `${s} 想 买 ${d} ${n}`, ".", `${sv} muốn mua ${vi} ${dv}`); });
      ask(add("naycuaban?", "zhege", `${d} ${n} 是 你 的 吗`, "?", `${vi} ${dv} là của bạn phải không`), [S("naycua", "dung", `对 , ${d} ${n} 是 我 的`, ".", `đúng, ${vi} ${dv} là của tôi`), S("naycua-", "dung", `不是 , ${d} ${n} 是 老师 的`, ".", `không phải, ${vi} ${dv} là của thầy (cô)`)], "la", "Đúng: duì, … shì wǒ de.  Sai: bú shì, … shì lǎoshī de.", "mua");
      ask(add("thichnay?", "zhege", `你 喜欢 ${d} ${n} 吗`, "?", `bạn thích ${vi} ${dv} không`), [S("thichnay", "zhege", `我 很 喜欢 ${d} ${n}`, ".", `tôi rất thích ${vi} ${dv}`), S("thichnay-", "butai", `我 不太 喜欢 ${d} ${n}`, ".", `tôi không thích ${vi} ${dv} lắm`)], "thich", "Rất thích: hěn xǐhuan.  Không thích lắm: bú tài xǐhuan.", "mua");
    }));
    [["我 的 手机", "điện thoại của tôi"], ["老师 的 书", "sách của thầy (cô)"], ["台湾 火锅", "lẩu Đài Loan"], ["越南 咖啡", "cà phê Việt Nam"], ["妈妈 的 手表", "đồng hồ của mẹ"], ["我 的 中文 书", "sách tiếng Trung của tôi"]].forEach(([n, vi]) => [["这个", "cái này"], ["那个", "cái kia"]].forEach(([d, dv]) => {
      ask(add("lagi?", "shenme", `${d} 是 什么`, "?", `${dv} là cái gì`), [add("lagi", "zhege", `${d} 是 ${n}`, ".", `${dv} là ${vi}`)], "la", "Thay shénme bằng tên món đồ: … shì …", "mua");
      ask(add("lapk?", "dung", `${d} 是 ${n.replace("我", "你")} 吗`, "?", `${dv} là ${vi.replace("tôi", "bạn")} phải không`), [S("lapk", "dung", `对 , ${d} 是 ${n}`, ".", `đúng, ${dv} là ${vi}`), S("lapk-", "dung", `不是 , ${d} 不 是 ${n}`, ".", `không phải, ${dv} không phải là ${vi}`)], "la", "Đúng: duì, … Sai: bú shì, …", "mua");
    }));
    /* là ai */
    [["我", "tôi"], ["他", "anh ấy"], ["她", "cô ấy"], ["他们", "họ"], ["我们", "chúng tôi"]].forEach(([s, sv]) => DAN.forEach(([d, dv]) => { add("la", "shi", `${s} 是 ${d}`, ".", `${sv} là ${dv}`); add("kola", "shi", `${s} 不 是 ${d}`, ".", `${sv} không phải ${/老/.test(d) ? "là " : ""}${dv}`); }));
    HOI.slice(0, 3).concat([["她", "cô ấy", "她", "cô ấy"], ["你 的 老师", "thầy (cô) của bạn", "我 的 老师", "thầy (cô) của tôi"], ["你 的 老板", "sếp của bạn", "我 的 老板", "sếp của tôi"]]).forEach(([q, qv, r, rv]) => DAN.forEach(([d, dv]) => { if (q.includes(d) || (q.includes("的") && !/人$/.test(d))) return; ask(add("la?", "shi", `${q} 是 ${d} 吗`, "?", `${qv} là ${dv} phải không`), [S("dla", "dung", `对 , ${r} 是 ${d}`, ".", `đúng, ${rv} là ${dv}`), S("dkola", "dung", `不是 , ${r} 不 是 ${d}`, ".", `không phải, ${rv} không phải ${/老/.test(d) ? "là " : ""}${dv}`)], "la", "Đúng: duì, … shì …  Sai: bú shì, … bú shì …", "quen"); }));
    add("lacua", "shi", "她 是 我 的 老师", ".", "cô ấy là cô giáo của tôi"); add("lacua", "shi", "他 是 我 的 老板", ".", "anh ấy là sếp của tôi"); add("lacua", "zhege", "那个 老师 是 中国人", ".", "thầy (cô) kia là người Trung Quốc"); add("lacua", "zhege", "这个 老师 是 越南人", ".", "thầy (cô) này là người Việt Nam");
    /* người thế nào */
    const TT = [["忙", "bận", null], ["厉害", "giỏi", null], ["帅", "đẹp trai", ["他", "爸爸", "哥哥", "爷爷", "老公", "老板"]], ["漂亮", "đẹp", ["她", "妈妈", "奶奶", "老师"]], ["有名", "nổi tiếng", ["他", "她", "老师", "老板", "他们"]]];
    TT.forEach(([A, av, only]) => {
      NG.filter(([s]) => only ? only.includes(s) : A !== "厉害" || s !== "我").forEach(([s, sv]) => {
        adj(s, sv, A, av, "nguoi" + A, A === "忙" ? "hen" : "ta"); if (A === "忙") { add("hoiban", "mucdo", `${s} 有点儿 忙`, ".", `${sv} hơi bận`); add("koban", "bu", `${s} 不 忙`, ".", `${sv} không bận`); }
        if (s !== "我") add("thaynguoi", "juede", `我 觉得 ${s} 很 ${A}`, ".", `tôi thấy ${sv} rất ${av}`);
      });
      if (A !== "忙") (only || ["他", "老师", "老板"]).filter(s => s !== "他们").forEach(s => { const sv = NG.find(x => x[0] === s)[1]; ask(add("nguoi?" + A, "juede", `你 觉得 ${s} ${A} 吗`, "?", `bạn thấy ${sv} ${av} không`), [S("thaynguoi", "juede", `我 觉得 ${s} 很 ${A}`, ".", `tôi thấy ${sv} rất ${av}`), S("thaynguoi-", "juede", `我 觉得 ${s} 不太 ${A}`, ".", `tôi thấy ${sv} không ${av} lắm`)], "thay", "Nói ý mình: wǒ juéde … hěn … hoặc bú tài …", "quen"); });
    });
    HOI.forEach(([q, qv, r, rv]) => ask(add("ban?", "ma", `${q} 忙 吗`, "?", `${qv} bận không`), [S("nguoi忙", "hen", `${r} 很 忙`, ".", `${rv} rất bận`), S("koban", "bu", `${r} 不 忙`, ".", `${rv} không bận`), S("hoiban", "mucdo", `${r} 有点儿 忙`, ".", `${rv} hơi bận`)], "ban", "hěn máng (rất bận), yǒudiǎnr máng (hơi bận), bù máng (không bận).", "quen"));
    /* nhớ ai */
    NG.forEach(([s, sv]) => { if (s === "我") return; add("nho", "xiang", `我 很 想 ${s}`, ".", `tôi rất nhớ ${sv}`); });
    ["妈妈", "爸爸", "哥哥", "爷爷", "奶奶", "老公"].forEach(s => { const sv = NG.find(x => x[0] === s)[1]; ask(add("nho?", "xiang", `你 想 ${s} 吗`, "?", `bạn có nhớ ${sv} không`), [S("nho", "xiang", `我 很 想 ${s}`, ".", `tôi rất nhớ ${sv}`)], "nho", "wǒ hěn xiǎng … (tôi rất nhớ …)", "nha"); add("hoinguoi", "xiang", `我 想 问 ${s}`, ".", `tôi muốn hỏi ${sv}`); });
    add("hoinguoi", "xiang", "我 想 问 老师", ".", "tôi muốn hỏi thầy (cô)"); add("hoinguoi", "bathi", "我 在 问 老师", ".", "tôi đang hỏi thầy (cô)");
    /* hỏi bằng shénme: trả lời bằng món thật */
    const list = (k, bad) => VP.filter(v => v[2] === k && v[0].includes(" ") && !(bad || []).includes(v[0]));
    [["吃", "ăn gì", "an", "an"], ["喝", "uống gì", "uong", "cafe"], ["买", "mua gì", "mua", "mua"], ["学", "học gì", "hoc", "hoc"]].forEach(([v, vi, k, sc]) => HOI.forEach(([q, qv, r, rv]) => {
      const op = shuffle(list(k)).slice(0, 3);
      ask(add("gi想", "shenme", `${q} 想 ${v} 什么`, "?", `${qv} muốn ${vi}`), op.map(o => S("xiang+" + k, "xiang", `${r} 想 ${o[0]}`, ".", `${rv} muốn ${o[1]}`)), "gi" + k, "Thay shénme bằng món bạn chọn: … xiǎng " + LEX[v][0] + " …", sc);
      ask(add("gi喜欢", "shenme", `${q} 喜欢 ${v} 什么`, "?", `${qv} thích ${vi}`), op.map(o => S("xh+" + k, "xh", `${r} 喜欢 ${o[0]}`, ".", `${rv} thích ${o[1]}`)), "gi" + k, "Thay shénme bằng món bạn thích: … xǐhuan " + LEX[v][0] + " …", sc);
      ask(add("gi在", "shenme", `${q} 在 ${v} 什么`, "?", `${qv} đang ${vi}`), op.filter(o => o[4]).map(o => S("zai" + k, "bathi", `${r} 在 ${o[0]}`, ".", `${rv} đang ${o[1]}`)), "gi" + k, "Đang làm gì: … zài " + LEX[v][0] + " …", sc);
    }));
    HOI.forEach(([q, qv, r, rv]) => ask(add("gi在", "shenmen", `${q} 在 看 什么 书`, "?", `${qv} đang đọc sách gì`), [S("zaixem", "bathi", `${r} 在 看 中文 书`, ".", `${rv} đang đọc sách tiếng Trung`)], "gixem", "… zài kàn Zhōngwén shū.", "hoc"));
    /* tên */
    [["你", "bạn"], ["他", "anh ấy"], ["她", "cô ấy"], ["你 的 老师", "thầy (cô) của bạn"], ["你 的 狗", "chó của bạn"], ["你 的 猫", "mèo của bạn"]].forEach(([s, sv]) => { const q = add("ten?", "shenmen", `${s} 叫 什么 名字`, "?", `${sv} tên là gì`); if (s === "你") ask(q, [S("ten", "shenmen", "我 叫 青草", ".", "tôi tên là Thanh Thảo"), S("ten", "shi", "我 是 青草", ".", "tôi là Thanh Thảo")], "ten", "wǒ jiào + tên của bạn", "quen"); });
    /* được không, biết làm không, rủ rê */
    VP.filter(v => /an|uong|mua|xem|di/.test(v[2])).forEach(([v, vi, k]) => { ask(add("duoc?", "keyi", `我 可以 ${v} 吗`, "?", `tôi ${vi} được không`), [S("duoc", "keyi", "可以", "!", "được"), S("duoc", "moi", "好的", "!", "được (đồng ý)")], "xin", "Đồng ý: kěyǐ! hoặc hǎo de!", sceneOf(k));
      add("ru", "moi", `我们 ${v} , 好 吗`, "?", `chúng ta ${vi} nhé, được không`); ask(S("ru", "moi", `我们 ${v} , 好 吗`, "?", `chúng ta ${vi} nhé, được không`), [S("ru+", "moi", `好的 , 我 也 想 ${v}`, "!", `được, tôi cũng muốn ${vi}`), S("ru-", "moi", `谢谢 , 我 不 想 ${v}`, ".", `cảm ơn, tôi không muốn ${vi}`)], "xin", "Đồng ý: hǎo de! Từ chối khéo: xièxie, wǒ bù xiǎng …", sceneOf(k)); });
    [["中文", "tiếng Trung"], ["韩语", "tiếng Hàn"]].forEach(([n, vi]) => {
      NG.forEach(([s, sv]) => { add("bietnoi", "zw", `${s} 会 说 ${n}`, ".", `${sv} biết nói ${vi}`); add("bietnoi-", "zw", `${s} 不 会 说 ${n}`, ".", `${sv} không biết nói ${vi}`); add("noiduoc", "keyi", `${s} 可以 说 一点点 ${n}`, ".", `${sv} nói được một chút ${vi}`); });
      HOI.forEach(([q, qv, r, rv]) => ask(add("bietnoi?", "zw", `${q} 会 说 ${n} 吗`, "?", `${qv} biết nói ${vi} không`), [S("noiduoc", "keyi", `${r} 可以 说 一点点 ${n}`, ".", `${rv} nói được một chút ${vi}`), S("bietnoi-", "zw", `${r} 不 会 说 ${n}`, ".", `${rv} không biết nói ${vi}`)], "noi", "Một chút: kěyǐ shuō yìdiǎndiǎn …  Không biết: bú huì shuō …", "hoc"));
    });
    [["你", "bạn", "我", "tôi"], ["他", "anh ấy", "他", "anh ấy"]].forEach(([q, qv, r, rv]) => ask(add("ancay?", "keyi", `${q} 可以 吃 辣 吗`, "?", `${qv} ăn cay được không`), [S("ancay", "keyi", `${r} 可以 吃 辣`, ".", `${rv} ăn cay được`), S("ancay-", "keyi", `${r} 不 吃 辣`, ".", `${rv} không ăn cay`)], "cay", "Được: kěyǐ chī là.  Không: bù chī là.", "an"));
    /* nếu … thì sẽ … */
    const MUA = VP.filter(v => v[2] === "mua" && v[0] !== "买 咖啡" || v[2] === "di");
    MUA.forEach(([v, vi, k]) => NG.filter(([s]) => /^(我|他|我们|哥哥|妈妈)$/.test(s)).forEach(([s, sv]) => add("neutien", "ruguo", `如果 ${s} 有 钱 , ${s} 会 ${v}`, ".", `nếu ${sv} có tiền, ${sv} sẽ ${vi}`)));
    [["吃 火锅", "ăn lẩu"], ["喝 咖啡", "uống cà phê"], ["去 北京 玩", "đi Bắc Kinh chơi"], ["买 衣服", "mua quần áo"]].forEach(([v, vi]) => add("neuranh", "ruguo", `如果 你 不 忙 , 我们 ${v}`, "!", `nếu bạn không bận, chúng ta ${vi}`));
    [["中国", "Trung Quốc"], ["台湾", "Đài Loan"], ["北京", "Bắc Kinh"], ["美国", "Mỹ"]].forEach(([p, pv]) => {
      const op = p === "中国" ? [["吃 火锅", "ăn lẩu"], ["说 中文", "nói tiếng Trung"], ["买 中文 书", "mua sách tiếng Trung"]] : p === "台湾" ? [["吃 台湾 菜", "ăn món Đài Loan"], ["买 衣服", "mua quần áo"]] : p === "北京" ? [["吃 烤鸭", "ăn vịt quay"], ["吃 中国 菜", "ăn món Trung Quốc"]] : [["买 苹果 手机", "mua điện thoại iPhone"], ["买 衣服", "mua quần áo"]];
      op.forEach(([v, vi]) => { add("neudi", "ruguo", `如果 我 去 ${p} 玩 , 我 会 ${v}`, ".", `nếu tôi đi ${pv} chơi, tôi sẽ ${vi}`); });
      ask(add("neudi?", "ruguo", `如果 你 去 ${p} 玩 , 你 会 ${op[0][0].split(" ")[0] === "买" ? "买" : "吃"} 什么`, "?", `nếu bạn đi ${pv} chơi, bạn sẽ ${op[0][0].split(" ")[0] === "买" ? "mua" : "ăn"} gì`), op.filter(o => o[0].split(" ")[0] === op[0][0].split(" ")[0]).map(([v, vi]) => S("se", "bathi", `我 会 ${v}`, ".", `tôi sẽ ${vi}`)), "neu", "wǒ huì + việc bạn sẽ làm", "di");
    });
    ask(add("neutien?", "ruguo", "如果 你 有 钱 , 你 会 买 什么", "?", "nếu bạn có tiền, bạn sẽ mua gì"), [["手机", "điện thoại"], ["手表", "đồng hồ"], ["衣服", "quần áo"]].map(([n, vi]) => S("se", "bathi", `我 会 买 ${n}`, ".", `tôi sẽ mua ${vi}`)), "neu", "wǒ huì mǎi + món bạn muốn", "mua");
    /* biết, hiểu */
    [["我", "tôi", 0], ["他", "anh ấy", 0], ["妈妈", "mẹ", 0]].forEach(([s, sv]) => { add("biet", "bu", `${s} 不 知道`, ".", `${sv} không biết`); add("biet", "le", `${s} 知道 了`, "!", `${sv} biết rồi`); add("hieu", "bu", `${s} 不 懂 中文`, ".", `${sv} không hiểu tiếng Trung`); });
    ask(add("biet?", "ma", "你 知道 那个 老师 吗", "?", "bạn biết thầy (cô) kia không"), [S("biet+", "ma", "我 知道 , 她 很 有名", "!", "tôi biết, cô ấy rất nổi tiếng"), S("biet", "bu", "我 不 知道", ".", "tôi không biết")], "biet", "wǒ zhīdào … hoặc wǒ bù zhīdào", "quen");
    ask(add("hieu?", "ma", "你 懂 中文 吗", "?", "bạn hiểu tiếng Trung không"), [S("hieu+", "ma", "我 懂 一点点", ".", "tôi hiểu một chút"), S("hieu", "bu", "我 不 懂 中文", ".", "tôi không hiểu tiếng Trung")], "biet", "wǒ dǒng yìdiǎndiǎn (hiểu một chút)", "hoc");
    ["老师", "妈妈", "爸爸", "老板", "大家", "哥哥"].forEach(s => add("chuc", "chuc", `${s} , 生日 快乐`, "!", `${s === "大家" ? "mọi người" : NG.find(x => x[0] === s)[1]} ơi, sinh nhật vui vẻ`));

    /* câu trả lời cũng là câu luyện */
    qa.forEach(q => a.push(...q.ans));
    const old = new Set((B.TR_BANK || []).map(x => bareHz(x.hz))), seen = new Set();
    ALL = a.filter(x => { const k = bareHz(x.hz); if (old.has(k) || seen.has(k)) return false; seen.add(k); return true; });
    const sq = new Set(); QA = qa.filter(q => { if (!q.ans.length || sq.has(q.id = q.q.hz)) { const o = qa.find(z => z !== q && z.q.hz === q.q.hz); if (o && q.ans.length) q.ans.forEach(x => { if (o.ans.length < 4 && !o.ans.some(y => y.hz === x.hz)) o.ans.push(x); }); return false; } sq.add(q.q.hz); return true; });
  }
  const all = () => { if (!ALL) build(); return ALL; };
  const allQA = () => { if (!QA) build(); return QA; };

  /* ---------- lọc theo ngày ---------- */
  const dset = days => days instanceof Set ? days : new Set(days && days.length ? days : B.DAYS.map(x => x.d));
  const inOnly = (t, ds) => t.every(z => BASE.has(z) && LEX[z][1] <= Math.max(...ds) || ds.has(LEX[z][1]));
  const upto = (t, mx) => t.every(z => LEX[z][1] <= mx);
  const touches = (t, ds) => t.some(z => ds.has(LEX[z][1]) && !BASE.has(z));
  /** câu ghép cho các ngày đã chọn. Đủ câu thì chỉ dùng từ của đúng các ngày đó; ít quá thì cho thêm từ ngày trước, nhưng câu nào cũng có từ của ngày đang chọn */
  function byDays(list, days, get, min) {
    const ds = dset(days), mx = Math.max(...ds), a = list.filter(x => touches(get(x), ds) && inOnly(get(x), ds));
    return a.length >= min ? a : list.filter(x => touches(get(x), ds) && upto(get(x), mx));
  }
  const cauBank = (l, days) => byDays(all(), days, x => x.t, 150);
  const cauQA = (l, days) => byDays(allQA(), days, x => x.q.t.concat(x.ans[0].t), 40);

  /* ---------- nhớ câu vừa gặp để lượt sau ra câu khác ---------- */
  const RKEY = "lse_zh_cau_seen";
  let rec = null;
  const recent = () => { if (!rec) { try { rec = JSON.parse(localStorage.getItem(RKEY) || "[]"); } catch (e) { } if (!Array.isArray(rec)) rec = []; } return rec; };
  const wasSeen = x => recent().includes(bareHz(x.hz));
  function sawIt(x) { const k = bareHz(x && x.hz), r = recent(); if (!k) return; const i = r.indexOf(k); if (i >= 0) r.splice(i, 1); r.push(k); if (r.length > 160) r.splice(0, r.length - 160); try { localStorage.setItem(RKEY, JSON.stringify(r)); } catch (e) { } }
  /** lấy n câu: xoay vòng các khung câu, mỗi khung một câu chưa gặp gần đây */
  function cauPick(bank, n, frOf) {
    const by = new Map(); bank.forEach(x => { const f = (frOf || (y => y.fr))(x); if (!by.has(f)) by.set(f, []); by.get(f).push(x); });
    const seen = new Set(recent()), key = x => bareHz((x.q || x).hz), out = [], gs = shuffle([...by.values()].map(g => shuffle(g.slice()).sort((a, b) => seen.has(key(a)) - seen.has(key(b)))));
    for (let k = 0; out.length < n && gs.some(g => g.length > k); k++) for (const g of gs) { if (g.length > k && out.length < n) out.push(g[k]); }
    return out;
  }

  /* ---------- 5 dạng bài ---------- */
  const CAU_KINDS = ["dien", "nghecau", "dapcau", "timsai", "phudinh"];
  const srcBank = l => B.cauNow && B.cauNow.length >= 8 ? B.cauNow : cauBank(l, B.ttDays);
  const one = bank => cauPick(bank, 1)[0];
  const py1 = z => LEX[z][0];
  /** từ khác cùng nhóm, đã học, đọc khác, không đồng nghĩa */
  function rivals(z, mx, avoid) {
    const c = LEX[z][2], ok = y => y !== z && LEX[y][1] <= mx && norm(py1(y)) !== norm(py1(z)) && !syn(y, z) && !(avoid || []).includes(y);
    return shuffle(Object.keys(LEX).filter(y => LEX[y][2] === c && ok(y)));
  }
  const maxDay = () => Math.max(...dset(B.ttDays));
  function cauQ(kind, l) {
    const bank = srcBank(l), mx = maxDay();
    if (kind === "dapcau") {
      let qa = cauQA(l, B.ttDays); if (B.cauNow) { const ks = new Set(B.cauNow.map(x => x.hz)); const f = qa.filter(q => ks.has(q.q.hz)); if (f.length > 5) qa = f; }
      const q = cauPick(qa, 1, x => x.fr)[0]; if (!q) return null;
      const ok = rnd(q.ans), bad = [], pool = shuffle(allQA().filter(z => z.grp !== q.grp && !(q.grp.startsWith("gi") && /thich|lam/.test(z.grp)) && !(z.grp.startsWith("gi") && /thich|lam/.test(q.grp)) && !(/thich|xin|cay/.test(z.grp) && /thich|xin|cay/.test(q.grp)) && upto(z.ans[0].t, mx)));
      /* đáp án nhiễu cùng người nói với đáp án đúng, để phải nghe ra động từ chứ không chỉ nhìn chủ ngữ */
      const who = a => a.t.find(x => !/^(对|不是|谢谢|好的)$/.test(x)), me = who(ok);
      pool.sort((a, b) => (who(b.ans[0]) === me) - (who(a.ans[0]) === me));
      for (const z of pool) { const a = rnd(z.ans); if (!upto(a.t, mx) || bad.some(b => b.grp === z.grp)) continue; bad.push({ a, grp: z.grp }); if (bad.length === 2) break; }
      if (bad.length < 2) return null;
      return { k: kind, w: q.q, q, ok, opts: shuffle([ok, bad[0].a, bad[1].a]) };
    }
    if (kind === "phudinh") {
      const src = bank.filter(x => x.t.length <= 7 && !x.hz.includes("，") && /[^？]$/.test(x.hz) && (x.t.includes("不") || x.t.includes("没") || x.t.includes("没有")));
      const w = one(src); if (!w) return null;
      const t = w.t, i = t.findIndex(z => /^(不|没|没有)$/.test(z)), join = a => a.map((z, k) => pyAt(a, k)).join(" ") + ".";
      const bad = [], sw = z => { const b = t.slice(); b[i] = z; return b; };
      let tip;
      if (t[i] === "不") { bad.push(sw("没"), t.slice(0, i).concat(t[i + 1], "不", t.slice(i + 2))); tip = "bù dùng cho sở thích, ý muốn, tính chất (thích, muốn, là, bận). bù đứng ngay trước từ mình phủ định. méi chỉ dùng cho việc chưa làm và yǒu."; }
      else if (t[i] === "没有") { const u = t.slice(0, i).concat("不", "有", t.slice(i + 1)); bad.push(u, t.slice(0, i).concat("有", "不", t.slice(i + 1))); tip = "yǒu (có) chỉ phủ định bằng méi: méiyǒu. Không bao giờ nói bù yǒu."; }
      else { bad.push(t.concat("了"), sw("不")); tip = "Việc chưa làm: méi + động từ, và bỏ le ở cuối. Dùng bù thì thành “không”, không phải “chưa”."; }
      return { k: kind, w, tip, opts: shuffle([{ py: w.py, ok: true }].concat(bad.map(b => ({ py: join(b), ok: false })))) };
    }
    const w = one(kind === "timsai" || kind === "dien" ? bank.filter(x => x.t.length >= 3 && x.t.length <= 9) : bank); if (!w) return null;
    if (kind === "nghecau") {
      const ov = x => x.t.filter(z => w.t.includes(z)).length / Math.max(x.t.length, w.t.length);
      const q = /？$/.test(w.hz), near = shuffle(bank.concat(all().filter(x => x.fr === w.fr && upto(x.t, mx)))).filter(x => norm(x.py) !== norm(w.py) && x.vi !== w.vi && /？$/.test(x.hz) === q).map(x => [ov(x), x]).sort((a, b) => b[0] - a[0]).slice(0, 14).map(x => x[1]);
      const d = []; shuffle(near).forEach(x => { if (d.length < 3 && !d.some(y => y.vi === x.vi)) d.push(x); });
      return d.length < 2 ? null : { k: kind, w, opts: shuffle([w].concat(d)) };
    }
    /* điền từ / tìm từ khác: đổi một từ có ít nhất 1 từ cùng nhóm */
    const can = shuffle(w.t.map((z, i) => ({ z, i, r: rivals(z, mx, w.t) })).filter(x => x.r.length >= (kind === "dien" ? 2 : 1) && LEX[x.z][2] !== "tro" && LEX[x.z][2] !== "dap"));
    if (!can.length) return null;
    const c = can[0];
    if (kind === "timsai") return { k: kind, w, i: c.i, wrong: c.r[0] };
    return { k: kind, w, i: c.i, opts: shuffle([c.z].concat(c.r.slice(0, 3))) };
  }

  /** các mảnh câu theo từ, giữ dấu câu: [{z, py, tail}] */
  function pieces(w) {
    const out = []; let r = w.py;
    w.t.forEach(z => { const p = z === "不" && !r.trim().startsWith("bù") ? "bú" : py1(z); r = r.replace(/^\s+/, "").slice(p.length); const m = r.match(/^[,.!?]+/); out.push({ z, py: p, tail: m ? m[0] : "" }); if (m) r = r.slice(m[0].length); });
    return out;
  }
  const say = (l, x) => B.trSay ? B.trSay(l, x, null, { noMake: !!x._gen }) : Z.tts(x.hz, 0.8);
  function cauDraw(stage, q, l, foot, done) {
    const w = q.w, listen = q.k !== "dien" && q.k !== "phudinh";
    sawIt(w);
    const sd = () => { const s = B.sandhi ? B.sandhi(w.py) : null; return s ? h("small.zh-sandhi", "🔁 khi nói đọc: ", Z.tonePy(s)) : null; };
    const reveal = () => h("div.b1-reveal", h("div.tr-revrow", Z.tonePy(w.py), h("button.b1-play", { "aria-label": "Nghe", onclick: () => say(l, w) }, "🔊"), B.starBtn ? B.starBtn(l, w) : null), sd(), h("span", w.vi));
    const msg = (ok, t) => h("div.b1-msg" + (ok ? ".good" : ".bad"), h("span", ok ? "✓ Đúng rồi! " : "Chưa đúng. ", t || ""));
    const big = small => h("div.b1-qbig", h("button.b1-play.big", { "aria-label": "Nghe câu", onclick: () => say(l, w) }, "🔊"), h("small", small || "Bấm để nghe lại"));
    const pickOne = (opts, show, isOk, after, cls) => { let p = false; const wrap = h("div.b1-opts" + (cls || ""), opts.map(o => h("button.b1-opt", { onclick: e => { if (p) return; p = true; const ok = isOk(o); e.currentTarget.classList.add(ok ? "ok" : "no"); [...wrap.children].forEach((b, k) => { if (isOk(opts[k])) b.classList.add("ok"); b.disabled = true; }); after(ok, o); done(ok); } }, show(o)))); return wrap; };
    if (q.k === "nghecau") {
      stage.append(h("div.b1-qq", "Nghe cả câu, câu này nghĩa là gì?"), big(), pickOne(q.opts, o => o.vi, o => o === w, () => foot.append(reveal())), foot);
    } else if (q.k === "dapcau") {
      const peek = h("div.tr-hidden", h("button.b1-link", { onclick: () => peek.replaceChildren(h("div.tr-peek", Z.tonePy(w.py), h("small", w.vi))) }, "👀 Không nghe ra? Xem câu hỏi"));
      stage.append(h("div.b1-qq", "Nghe câu hỏi, chọn câu trả lời hợp nhất"), big(), peek, pickOne(q.opts, o => h("span.tl-py", Z.tonePy(o.py)), o => o === q.ok, ok => {
        const others = q.q.ans.filter(a => a !== q.ok);
        foot.append(msg(ok, q.q.g), h("div.b1-reveal", h("div.tr-revrow", h("b", "Hỏi: "), Z.tonePy(w.py)), h("span", w.vi), h("div.tr-revrow", h("b", "Đáp: "), Z.tonePy(q.ok.py), h("button.b1-play", { "aria-label": "Nghe", onclick: () => say(l, q.ok) }, "🔊")), h("span", q.ok.vi), others.length ? h("small", "Cũng nói được: " + others.map(a => a.py + " (" + a.vi.replace(/[.!]$/, "").toLowerCase() + ")").join("; ")) : null)); say(l, q.ok);
      }, ".tl"), foot);
    } else if (q.k === "phudinh") {
      stage.append(h("div.b1-qq", "Câu nào nói đúng ý này?"), h("div.b1-qbig", h("div.b1-qvi", w.vi)), pickOne(q.opts, o => h("span.tl-py", Z.tonePy(o.py)), o => o.ok, ok => { foot.append(msg(ok, q.tip), reveal()); say(l, w); }, ".tl"), foot);
    } else if (q.k === "dien") {
      const ps = pieces(w), gap = h("span.ca-gap", "?");
      stage.append(h("div.b1-qq", "Chọn từ điền vào chỗ trống"), h("div.b1-qbig", h("div.b1-qvi", w.vi)),
        h("div.ca-line", ps.map((p, i) => i === q.i ? [gap, p.tail] : h("span", Z.tonePy(p.py), p.tail))),
        pickOne(q.opts, o => o === w.t[q.i] ? Z.tonePy(ps[q.i].py) : Z.tonePy(py1(o)), o => o === w.t[q.i], (ok, o) => { gap.replaceChildren(Z.tonePy(ps[q.i].py)); gap.classList.add("on"); foot.append(msg(ok, ok ? "" : py1(o) + " là “" + LEX[o][3] + "”."), reveal()); say(l, w); }, ".py"), foot);
    } else {
      const ps = pieces(w); let p = false;
      const line = h("div.ca-line.tap", ps.map((x, i) => h("button.ca-w", { onclick: e => {
        if (p) return; p = true; const ok = i === q.i; e.currentTarget.classList.add(ok ? "ok" : "no"); line.children[q.i].classList.add("ok"); [...line.children].forEach(b => b.disabled = true);
        foot.append(msg(ok, ["Trong câu nghe được là ", h("b", ps[q.i].py), " (" + LEX[x.z && w.t[q.i]][3] + "), không phải ", h("b", py1(q.wrong)), " (" + LEX[q.wrong][3] + ")."]), reveal()); say(l, w); done(ok);
      } }, Z.tonePy(i === q.i ? py1(q.wrong) : x.py), x.tail)));
      stage.append(h("div.b1-qq", "Nghe câu, bấm vào từ viết KHÁC với câu bạn nghe"), big(), line, foot);
    }
    if (listen) setTimeout(() => { if (stage.isConnected) say(l, w); }, 300);
  }
  Object.assign(B, { cauBank, cauQA, cauPick, cauQ, cauDraw, cauSaw: sawIt, cauSeen: wasSeen, CAU_KINDS, CAU_LEX: LEX });
})(window.LSE);
