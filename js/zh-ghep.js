/* Khu giáo viên › 🀄 Tự học tiếng Trung › Bài 1 · Ngữ âm: "Tổng hợp" (bảng ghép âm), bài "Nghe ghép âm tiết"
   và trang "Luyện tổng hợp" (chọn nhiều bài, nhiều dạng bài, trộn thành một lượt).
   Dữ liệu âm tiết: mọi âm tiết tiếng Phổ thông thật sự dùng, mỗi thanh kèm một chữ Hán thông dụng (cấp 1 GB2312)
   để Gemini đọc đúng thanh; "_" = không có chữ ở thanh đó, "?" = chỉ có chữ hiếm (Gemini đọc theo pinyin). */
(function (L) {
  "use strict";
  const { h, toast, shuffle } = L;
  const Z = L.zh, B = Z.B1;
  const RAW = "a:阿?__ ai:挨癌矮爱 an:安_俺案 ang:肮昂_盎 ao:凹熬?奥 ba:八拔把爸 bai:?白百败 ban:班_版办 bang:帮_榜蚌 bao:包薄保报 bei:悲_北被 ben:奔_本笨 beng:崩甭_蹦 bi:逼鼻比必 bian:边_扁便 biao:标_表? bie:鳖别瘪_ bin:宾__? bing:兵_饼并 bo:波伯?? bu:??补不 ca:擦_?_ cai:猜才采菜 can:参残惨? cang:苍藏__ cao:操槽草_ ce:___测 cen:_?__ ceng:?曾_蹭 cha:叉茶?差 chai:拆柴_? chan:搀?产颤 chang:昌常场唱 chao:超朝吵? che:车_扯彻 chen:?尘?趁 cheng:称成逞秤 chi:吃持尺赤 chong:冲虫宠? chou:抽仇丑臭 chu:出除楚处 chuai:揣__? chuan:穿传喘串 chuang:窗床闯创 chui:吹椎__ chun:春唇蠢_ chuo:?__绰 ci:?词此次 cong:聪从__ cou:___凑 cu:粗?_醋 cuan:蹿__窜 cui:摧_?翠 cun:村存?寸 cuo:撮??错 da:搭达打大 dai:呆_歹代 dan:单_胆但 dang:当_党荡 dao:刀_导到 de:_得__ deng:灯_等瞪 di:低敌底地 dian:颠_点电 diao:雕__调 die:跌叠__ ding:丁_鼎定 diu:丢___ dong:东_懂动 dou:都_抖斗 du:督读睹度 duan:端_短段 dui:堆__对 dun:敦_?遁 duo:多夺垛堕 e:?额_恶 ei:_?__ en:恩__? er:_而耳二 fa:发罚法珐 fan:翻繁反饭 fang:方房访放 fei:非肥匪费 fen:分焚粉份 feng:风逢讽凤 fo:_佛__ fou:__否_ fu:夫服府父 ga:嘎噶?? gai:该_改盖 gan:甘_感干 gang:钢_港? gao:高_稿告 ge:哥革?个 gei:__给_ gen:跟??? geng:耕_梗更 gong:公_拱共 gou:勾_狗垢 gu:孤_骨顾 gua:瓜_寡挂 guai:乖_拐怪 guan:关_管贯 guang:光_广逛 gui:归_鬼贵 gun:__滚棍 guo:锅国果过 ha:哈蛤__ hai:?还海害 han:酣寒喊汗 hang:夯航_? hao:?毫好号 he:喝和_鹤 hei:黑___ hen:_痕很恨 heng:亨横__ hong:轰红哄? hou:_侯吼后 hu:呼糊虎户 hua:花华_话 huai:_怀_坏 huan:欢环缓换 huang:荒黄晃_ hui:灰回毁会 hun:昏魂_混 huo:豁活火或 ji:机及己计 jia:家颊假价 jian:间_简见 jiang:将_讲降 jiao:交_角教 jie:接结解界 jin:金_尽进 jing:经_景净 jiong:?_?_ jiu:究_九就 ju:居局举据 juan:捐_卷倦 jue:撅觉__ jun:军__峻 ka:喀_卡_ kai:开_楷? kan:刊_坎看 kang:康扛_抗 kao:?_考靠 ke:科壳可克 ken:__肯? keng:吭___ kong:空_孔控 kou:抠_口扣 ku:枯_苦库 kua:夸_垮跨 kuai:__?快 kuan:宽_款_ kuang:匡狂?矿 kui:亏??溃 kun:坤_捆困 kuo:___括 la:拉?喇腊 lai:_来_赖 lan:_兰懒烂 lang:?狼朗浪 lao:捞劳老烙 le:肋__乐 lei:勒雷磊累 leng:_棱冷? li:哩离里力 lia:__俩_ lian:_连脸练 liang:_凉两量 liao:撩燎?料 lie:__?裂 lin:拎林凛吝 ling:_零领令 liu:溜流柳六 long:_龙拢_ lou:_楼篓漏 lu:?炉鲁路 luan:_?卵乱 lun:抡轮_论 luo:_罗裸落 lü:_驴履绿 lüe:___略 ma:妈麻马骂 mai:_埋买脉 man:?瞒满漫 mang:_盲?_ mao:猫毛卯冒 mei:_没美妹 men:_门_闷 meng:_蒙猛梦 mi:眯迷米密 mian:_棉免面 miao:?苗渺妙 mie:?__灭 min:_民敏_ ming:_明?命 miu:___谬 mo:摸磨抹莫 mou:?谋某_ mu:_?母目 na:_拿哪那 nai:__奶奈 nan:?难?_ nang:?囊?_ nao:?挠脑闹 ne:___? nei:__馁内 nen:___嫩 neng:_能__ ni:妮泥你逆 nian:拈年捻念 niang:_娘_酿 niao:__鸟尿 nie:捏__? nin:_您__ ning:_宁_? niu:?牛扭_ nong:_农_弄 nou:___? nu:_奴努怒 nuan:__暖_ nuo:_挪_诺 nü:__女? nüe:___虐 o:?哦__ ou:欧_偶? pa:啪琶_怕 pai:拍排_派 pan:攀盘_判 pang:?旁耪胖 pao:抛刨跑炮 pei:胚陪_配 pen:喷盆__ peng:烹蓬捧碰 pi:披皮匹辟 pian:篇?_片 piao:漂瓢?票 pie:撇_?_ pin:拼贫品聘 ping:?平__ po:泊婆颇破 pou:剖?__ pu:仆蒲朴铺 qi:期其起气 qia:掐__洽 qian:千前浅欠 qiang:枪强抢? qiao:敲桥巧俏 qie:__且切 qin:亲琴寝沁 qing:清情请庆 qiong:?穷__ qiu:秋求?_ qu:区渠取去 quan:圈全犬券 que:?瘸_却 qun:?群__ ran:_然染_ rang:_瓤壤让 rao:_饶扰绕 re:__惹热 ren:_人忍任 reng:扔仍__ ri:___日 rong:茸容冗_ rou:_柔_肉 ru:_如辱入 ruan:__软_ rui:_?蕊锐 run:___润 ruo:___若 sa:撒_洒萨 sai:塞__赛 san:三_伞散 sang:桑_嗓丧 sao:骚_扫? se:___色 sen:森___ seng:僧___ sha:杀啥傻厦 shai:筛__晒 shan:山_闪善 shang:商_赏上 shao:烧勺少绍 she:奢蛇舍社 shen:身什审甚 sheng:生绳省胜 shi:师时使是 shou:收_手受 shu:书熟属数 shua:刷_耍_ shuai:衰_甩帅 shuan:栓__? shuang:双_爽_ shui:_谁水税 shun:__吮顺 shuo:说__硕 si:司_死四 song:松_耸送 sou:搜_擞嗽 su:苏俗_宿 suan:酸__算 sui:虽随髓岁 sun:孙_损_ suo:缩_所_ ta:他_塔踏 tai:胎台_太 tan:贪谈坦叹 tang:汤糖倘烫 tao:滔桃讨套 te:___特 teng:_藤__ ti:剔提体替 tian:天填舔? tiao:挑条?跳 tie:帖_铁? ting:听庭艇_ tong:通同统痛 tou:偷头?透 tu:突图土兔 tuan:湍团?? tui:推颓腿退 tun:吞屯?_ tuo:拖陀妥拓 wa:挖娃瓦袜 wai:歪_?外 wan:弯完晚万 wang:汪王往望 wei:微维委为 wen:温文稳问 weng:翁_?瓮 wo:窝_我卧 wu:屋无五务 xi:西席喜系 xia:虾暇_下 xian:先贤险现 xiang:相详想向 xiao:消淆小笑 xie:些邪写泄 xin:心__信 xing:兴行醒性 xiong:胸雄__ xiu:休_朽秀 xu:虚徐许序 xuan:宣悬选眩 xue:削学雪血 xun:熏寻_训 ya:鸭牙哑亚 yan:烟言眼燕 yang:央羊仰样 yao:腰摇咬要 ye:掖爷也业 yi:一疑以意 yin:因银引印 ying:应营影硬 yong:庸?涌用 you:忧由有又 yu:?于与域 yuan:冤员远院 yue:约__月 yun:晕云允运 za:匝杂咋_ zai:灾_仔在 zan:?咱攒赞 zang:赃_?脏 zao:遭凿早造 ze:_则_? zei:_贼__ zen:__怎? zeng:增__赠 zha:扎闸眨炸 zhai:摘宅窄债 zhan:沾_展战 zhang:张_长丈 zhao:招_找照 zhe:遮折者这 zhen:真_枕振 zheng:争_整正 zhi:之直只制 zhong:中_种重 zhou:周轴肘骤 zhu:珠竹主住 zhua:抓___ zhuai:拽___ zhuan:专_转篆 zhuang:装__状 zhui:追__坠 zhun:谆_准_ zhuo:捉卓__ zi:资_紫自 zong:宗_总纵 zou:邹_走奏 zu:租足组_ zuan:钻_纂? zui:__嘴最 zun:尊_?_ zuo:_琢左作";
  const SYL = {};
  RAW.split(" ").forEach(e => { const k = e.indexOf(":"); SYL[e.slice(0, k)] = [...e.slice(k + 1)]; });

  /* ---------- tách âm tiết thành thanh mẫu + vận mẫu (theo cách viết chuẩn) ---------- */
  const INI = ["zh", "ch", "sh", "b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h", "j", "q", "x", "r", "z", "c", "s"];
  const ZERO = { yi: "i", ya: "ia", ye: "ie", yao: "iao", you: "iou", yan: "ian", yin: "in", yang: "iang", ying: "ing", yong: "iong", yu: "ü", yue: "üe", yuan: "üan", yun: "ün",
    wu: "u", wa: "ua", wo: "uo", wai: "uai", wei: "uei", wan: "uan", wen: "uen", wang: "uang", weng: "ueng" };
  function split(s) {
    if (ZERO[s]) return [s[0], ZERO[s]];
    for (const i of INI) if (s.startsWith(i) && s.length > i.length) {
      let f = s.slice(i.length);
      if ("jqx".includes(i)) f = { u: "ü", ue: "üe", uan: "üan", un: "ün" }[f] || f;
      f = { ui: "uei", iu: "iou", un: "uen" }[f] || f;
      return [i, f];
    }
    return ["-", s];
  }
  const CELL = {};
  Object.keys(SYL).forEach(s => { const [i, f] = split(s); CELL[i + "|" + f] = s; });
  const TM = { a: "āáǎà", o: "ōóǒò", e: "ēéěè", i: "īíǐì", u: "ūúǔù", "ü": "ǖǘǚǜ" };
  /** đặt dấu thanh đúng chỗ: a, e trước; ou dấu trên o; còn lại nguyên âm cuối */
  function markT(s, t) {
    if (!t) return s;
    for (const v of "ae") if (s.includes(v)) return s.replace(v, TM[v][t - 1]);
    if (s.includes("ou")) return s.replace("o", TM.o[t - 1]);
    for (let k = s.length - 1; k >= 0; k--) if (TM[s[k]]) return s.slice(0, k) + TM[s[k]][t - 1] + s.slice(k + 1);
    return s;
  }
  const charOf = (s, t) => { const c = (SYL[s] || [])[t - 1]; return c && c !== "_" && c !== "?" ? c : ""; };
  const hasTone = (s, t) => { const c = (SYL[s] || [])[t - 1]; return !!c && c !== "_"; };
  /** ghi chú cách viết khi chữ viết khác cách ghép thẳng */
  function spellNote(s, i, f) {
    if ("jqx".includes(i) && f[0] === "ü") return "Sau " + i + " chữ ü bỏ hai chấm: viết " + s + " nhưng vẫn đọc ü, môi tròn.";
    if ((i === "n" || i === "l") && f[0] === "ü") return "Sau n, l vẫn giữ hai chấm (" + s + ") để khỏi lẫn với " + s.replace("ü", "u") + ".";
    if (i !== "-" && i !== "y" && i !== "w" && { uei: 1, iou: 1, uen: 1 }[f]) return "Có thanh mẫu đứng trước thì " + f + " viết gọn thành " + { uei: "ui", iou: "iu", uen: "un" }[f] + ": " + s + ".";
    if (i === "y" || i === "w") return (B.FBY[f] && B.FBY[f].spell) || "";
    if ("zh ch sh r z c s".split(" ").includes(i) && f === "i") return "i sau " + i + " không đọc là “i” mà gần “ư”: " + s + " nghe như “" + { zh: "trư", ch: "chư", sh: "sư", r: "rư", z: "tư", c: "txư", s: "xư" }[i] + "”.";
    return "";
  }

  /* ---------- giọng đọc âm tiết: thầy > Gemini đã lưu > nhờ Gemini đọc (một lần rồi lưu vào bài) ---------- */
  const bare = p => p.normalize("NFD").replace(/[̀́̄̌]/g, "").normalize("NFC");
  const toneOf = p => { const d = p.normalize("NFD"); return /̄/.test(d) ? 1 : /́/.test(d) ? 2 : /̌/.test(d) ? 3 : /̀/.test(d) ? 4 : 0; };
  let TEACH = null;
  function teach() {
    if (TEACH) return TEACH;
    TEACH = {};
    B.SOUNDS.forEach(s => { TEACH[bare(s.py) + toneOf(s.py)] = l => B.soundClip(l, s); });
    B.FINALS.forEach(x => { if (x.clip) TEACH[bare(x.solo) + toneOf(x.solo)] = l => B.finalClip(l, x); });
    (B.TONE4 || []).forEach(t => { if (B.cut) TEACH["a" + t.n] = l => B.cut(l, t.clip); });
    return TEACH;
  }
  const making = new Map();
  let saveT = null;
  const saveSoon = l => { clearTimeout(saveT); saveT = setTimeout(() => Z.store.save(l).catch(e => console.warn("zh syl save", e)), 2500); };
  /** {buf, s, e, who} hoặc null */
  async function sylClip(l, s, t) {
    const key = s + t, tf = teach()[key];
    if (tf) { try { const c = await tf(l); if (c) return Object.assign({ who: "thầy" }, c); } catch (e) { console.warn(e); } }
    l.syl = l.syl || {};
    if (l.syl[key]) { try { const b = await Z.fileBuf(l.syl[key]); return { buf: b, s: 0, e: b.duration, who: "Gemini" }; } catch (e) { console.warn("zh syl", key, e); return null; } }   // lỗi mạng: không tạo lại (đỡ tốn lượt Gemini)
    if (L.api.isDemo() || !Z.makeAiVoice || !hasTone(s, t)) return null;
    if (!making.has(key)) making.set(key, (async () => {
      const o = { hz: charOf(s, t), py: markT(s, t) };
      await Z.makeAiVoice(o); l.syl[key] = o.ai; saveSoon(l);
    })().finally(() => making.delete(key)));
    await making.get(key);
    const b = await Z.fileBuf(l.syl[key]);
    return { buf: b, s: 0, e: b.duration, who: "Gemini" };
  }
  const known = (l, s, t) => !!(teach()[s + t] || (l.syl && l.syl[s + t]));
  async function playSyl(l, s, t) {
    try { const c = await sylClip(l, s, t); if (c) return await Z.playBuf(c.buf, c.s, c.e); }
    catch (e) { toast("Chưa tạo được giọng đọc " + markT(s, t) + ": " + e.message, 4000); return; }
    return Z.tts(charOf(s, t) || markT(s, t), 0.7);
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- Tổng hợp: bảng ghép âm ---------- */
  const GKEY = "lse_zh_ghep_grp";
  function ghepView(box, l) {
    const rowsDef = B.ROWS.map(r => ({ name: r.name, ii: r.ii })).concat([{ name: "Không có thanh mẫu", ii: ["-"] }]);
    const groups = B.FGROUPS;
    let grp = "0"; try { grp = localStorage.getItem(GKEY) || "0"; } catch (e) { }
    if (grp !== "all" && !groups[+grp]) grp = "0";
    let cur = null, curT = 1;
    const chips = h("div.zg-chips"), wrap = h("div.gh-wrap"), panel = h("div.gh-panel");
    function drawChips() {
      chips.innerHTML = "";
      chips.append(...groups.map((g, k) => h("button.zg-chip" + (String(k) === grp ? ".on" : ""), { onclick: () => pick(String(k)) }, g.name)),
        h("button.zg-chip" + (grp === "all" ? ".on" : ""), { onclick: () => pick("all") }, "Cả 36 vần"));
    }
    function pick(g) { grp = g; try { localStorage.setItem(GKEY, g); } catch (e) { } drawChips(); drawTable(); }
    function drawTable() {
      const cols = grp === "all" ? groups.flatMap(g => g.ff) : groups[+grp].ff;
      const tbl = h("table.gh-table" + (grp === "all" ? ".wide" : ""));
      tbl.append(h("thead", h("tr", h("th.gh-corner", h("small", "thanh mẫu ↓"), h("small", "vận mẫu →")),
        cols.map(f => h("th.gh-fh", { "data-f": f }, h("button", { title: "Nghe thầy đọc vần " + f, onclick: () => { hlHead("f", f); B.playFinal(l, B.FBY[f]); } }, h("i.gh-spk", "🔊"), f))))));
      const tb = h("tbody");
      rowsDef.forEach(r => r.ii.forEach((i, k) => {
        const tr = h("tr" + (k === 0 ? ".gstart" : ""));
        const lab = i === "-" ? "∅" : i;
        tr.append(h("th.gh-ih", { "data-i": i, title: r.name }, B.BY[i] ? h("button", { title: "Nghe thầy đọc " + i, onclick: () => { hlHead("i", i); B.playSound(l, B.BY[i]); } }, h("i.gh-spk", "🔊"), lab) : h("span.gh-none", lab), k === 0 ? h("small", r.name) : null));
        cols.forEach(f => {
          const s = CELL[i + "|" + f];
          if (!s) { tr.append(h("td.gh-x")); return; }
          const naive = (i === "-" ? "" : i) + f;
          tr.append(h("td", h("button.gh-c" + (s !== naive ? ".sp" : "") + (cur === s ? ".on" : ""), { "data-s": s, onclick: () => open(s, true) }, s)));
        });
        tb.append(tr);
      }));
      tbl.append(tb);
      wrap.innerHTML = ""; wrap.append(tbl);
      if (cur) mark();
    }
    /** tô sáng hàng / cột tiêu đề vừa bấm nghe */
    function hlHead(kind, v) {
      wrap.querySelectorAll(".gh-ih,.gh-fh").forEach(b => b.classList.remove("hear"));
      const el = wrap.querySelector(kind === "i" ? '.gh-ih[data-i="' + v + '"]' : '.gh-fh[data-f="' + v + '"]');
      if (el) { el.classList.add("hear"); setTimeout(() => el.classList.remove("hear"), 1400); }
    }
    function mark() {
      const [i, f] = split(cur);
      wrap.querySelectorAll(".gh-c").forEach(b => b.classList.toggle("on", b.dataset.s === cur));
      wrap.querySelectorAll(".gh-ih").forEach(b => b.classList.toggle("on", b.dataset.i === i));
      wrap.querySelectorAll(".gh-fh").forEach(b => b.classList.toggle("on", b.dataset.f === f));
    }
    async function playAll(s) {
      const ts = [1, 2, 3, 4].filter(t => hasTone(s, t));
      const need = ts.filter(t => !known(l, s, t)), ps = {};
      if (need.length && !L.api.isDemo()) {
        // nhờ Gemini đọc các thanh còn thiếu cùng lúc, thanh nào xong trước phát trước (không đợi đủ cả 4)
        status.textContent = "Đang nhờ Gemini đọc " + need.map(t => markT(s, t)).join(", ") + "… lần sau bấm là nghe ngay.";
        need.forEach(t => { ps[t] = sylClip(l, s, t).catch(e => { toast(e.message, 4000); }); });
        Promise.all(Object.values(ps)).then(() => { status.textContent = ""; if (cur === s) { drawPanel(); hl(); } });
      }
      for (const t of ts) { if (cur !== s) return; if (ps[t]) await ps[t]; if (cur !== s) return; curT = t; hl(); await playSyl(l, s, t); await wait(350); }
    }
    const status = h("div.gh-status");
    function hl() { panel.querySelectorAll(".gh-t").forEach(b => b.classList.toggle("on", +b.dataset.t === curT)); }
    function drawPanel() {
      const s = cur, [i, f] = split(s), note = spellNote(s, i, f);
      panel.innerHTML = "";
      const tones = [1, 2, 3, 4].map(t => {
        const ok = hasTone(s, t), ch = charOf(s, t), src = teach()[s + t] ? "giọng thầy" : l.syl && l.syl[s + t] ? "Gemini" : "";
        return h("button.gh-t.zt" + t + (ok ? "" : ".off") + (t === curT ? ".on" : ""), { "data-t": t, disabled: !ok, onclick: () => { curT = t; hl(); playSyl(l, s, t).then(() => { if (cur === s) drawPanel(); }); drawPractice(); } },
          h("b", markT(s, t)), ch ? h("span.zh-hz", ch) : h("span.gh-noch", ok ? "chữ hiếm" : "không dùng"), h("small", ok ? (src || "bấm để tạo") : "thanh " + t));
      });
      panel.append(
        h("div.gh-top",
          h("div.gh-big", h("b", s)),
          h("div.gh-formula",
            h("button.gh-part.f-i", { disabled: !B.BY[i], onclick: () => B.BY[i] && B.playSound(l, B.BY[i]) }, h("b", i === "-" ? "∅" : i), h("small", i === "-" ? "không có" : "thanh mẫu")),
            h("i", "+"),
            h("button.gh-part.f-f", { onclick: () => B.playFinal(l, B.FBY[f]) }, h("b", f), h("small", "vận mẫu")),
            h("i", "+"),
            h("span.gh-part.f-t", h("b", "ˉ ˊ ˇ ˋ"), h("small", "thanh điệu")))),
        note ? h("div.gh-note", "✏️ " + note) : null,
        h("div.gh-tones", tones),
        h("div.b1-acts", h("button.b1-btn.teach", { onclick: () => playAll(s) }, "▶ Nghe cả 4 thanh")), status, practiceBox);
      drawPractice();
    }
    const practiceBox = h("div.gh-prac");
    function drawPractice() {
      practiceBox.innerHTML = "";
      const s = cur, t = curT; if (!s || !hasTone(s, t)) return;
      const row = B.practiceRow(l, { id: "syl_" + s + t, hz: charOf(s, t), py: markT(s, t), vi: "âm tiết " + s + " thanh " + t, ref: () => sylClip(l, s, t), play: () => playSyl(l, s, t) },
        h("div.b1-item", h("b.b1-ini", markT(s, t)), charOf(s, t) ? h("span.zh-hz", charOf(s, t)) : null, h("span.b1-sub", "đọc theo rồi thu âm, Gemini chấm")));
      const tb = row.querySelector(".b1-btn.teach"); if (tb && !teach()[s + t]) tb.textContent = "🔊 Nghe mẫu";
      practiceBox.append(row);
    }
    function open(s, play) {
      cur = s; curT = [1, 2, 3, 4].find(t => hasTone(s, t)) || 1; mark(); drawPanel();
      if (play) { if (window.innerWidth < 760) panel.scrollIntoView({ behavior: "smooth", block: "nearest" }); playAll(s); }
    }
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "🧩"), h("div", h("h3", "Bảng ghép âm"), h("p.b1-sub", "Mỗi hàng là một thanh mẫu (Ngày 1), mỗi cột là một vận mẫu (Ngày 2). Bấm vào ô để nghe âm tiết ghép với 4 thanh (Ngày 3). Ô trống là tiếng Trung không có âm đó."))),
      h("div.gh-legend", h("span", h("i.gh-k"), " ô bình thường: ghép thẳng"), h("span", h("i.gh-k.sp"), " ô viền cam: viết khác khi ghép, bấm để xem cách viết"), h("span", "🔊 bấm thanh mẫu (cột trái) hoặc vận mẫu (hàng trên) để nghe thầy đọc riêng"), h("span", "∅ = không có thanh mẫu")),
      chips, wrap, panel,
      h("div.b1-hint", "💡 Âm thầy đã đọc trong bài (như bō, ā, yī) dùng giọng thầy. Các âm còn lại Gemini đọc kèm chữ Hán để đúng thanh, lần đầu cần vài giây, sau đó web lưu lại.")));
    drawChips(); drawTable(); open("ba", false);
  }

  /* ---------- bài "Nghe ghép âm tiết": nghe một tiếng, chọn thanh mẫu + vận mẫu + thanh ---------- */
  const ALLS = Object.keys(SYL);
  function sylQ(l) {
    const ready = ALLS.flatMap(s => [1, 2, 3, 4].filter(t => hasTone(s, t) && known(l, s, t)).map(t => [s, t]));
    let s, t;
    /* ưu tiên âm thầy đã đọc và âm có trong từ đã học: giọng đọc chắc chắn đúng thanh hơn chữ lạ */
    const heard = [...new Set((l.words || []).filter(w => !w.key && w.py).flatMap(w => Z.spacedPy(w.py).split(/[^a-zA-ZüÜ\u00c0-\u024f]+/)).filter(Boolean).map(x => { const p = Z.parseSyl(x); return p.base + "|" + p.tone; }))].map(k => k.split("|")).map(([b, n]) => [b, +n]).filter(([b, n]) => n && SYL[b] && hasTone(b, n) && charOf(b, n));
    const teacher = ready.filter(([a, b]) => teach()[a + b]);
    if (teacher.length && Math.random() < 0.35) [s, t] = shuffle(teacher)[0];
    else if (heard.length) [s, t] = shuffle(heard)[0];
    else { do { s = shuffle(ALLS)[0]; } while (!SYL[s].some(c => c !== "_" && c !== "?")); t = shuffle([1, 2, 3, 4].filter(n => charOf(s, n)))[0]; }
    const [i, f] = split(s);
    const iniAll = INI.concat(["y", "w", "-"]), finAll = B.FINALS.map(x => x.f);
    const near = (arr, a, extra) => { const d = shuffle(extra.filter(x => x !== a && !arr.includes(x))); return d; };
    const oi = [i].concat(near([], i, (B.BY[i] ? B.BY[i].mix : [])).slice(0, 2)); near(oi, i, iniAll).forEach(x => { if (oi.length < 4) oi.push(x); });
    const of = [f].concat(near([], f, (B.FBY[f] ? B.FBY[f].mix : [])).slice(0, 2)); near(of, f, finAll).forEach(x => { if (of.length < 4) of.push(x); });
    return { k: "syl", s, t, i, f, oi: shuffle(oi), of: shuffle(of) };
  }
  /** vẽ câu hỏi; done(ok) khi bấm Kiểm tra */
  function sylDraw(stage, q, l, foot, done) {
    const pick = { i: null, f: null, t: null };
    const play = () => playSyl(l, q.s, q.t);
    const chk = h("button.b1-submit", { disabled: true, onclick: check }, "Kiểm tra");
    const row = (key, lab, opts, show) => {
      const w = h("div.zg-pick-o", opts.map(o => h("button.b1-opt", { "data-v": o, onclick: e => { if (chk.dataset.done) return; pick[key] = o; [...w.children].forEach(b => b.classList.toggle("sel", b === e.currentTarget)); chk.disabled = !(pick.i && pick.f && pick.t); } }, show(o))));
      return h("div.zg-pick", h("span.b1-lab", lab), w);
    };
    const rI = row("i", "Thanh mẫu", q.oi, o => o === "-" ? "không có" : o), rF = row("f", "Vận mẫu", q.of, o => o), rT = row("t", "Thanh điệu", [1, 2, 3, 4], o => h("span.zt" + o, markT("a", o) + " · " + o));
    const loading = h("small", "Đang chuẩn bị âm…");
    stage.append(h("div.b1-qq", "Nghe rồi chọn đủ 3 phần của âm tiết"), h("div.b1-qbig", h("button.b1-play.big", { onclick: play }, "🔊"), loading), rI, rF, rT, h("div.b1-acts.center", chk), foot);
    sylClip(l, q.s, q.t).then(() => { loading.textContent = "Bấm để nghe lại"; }).catch(() => { loading.textContent = "Máy đọc tạm (chưa tạo được giọng Gemini)"; }).finally(() => { if (stage.isConnected) play(); });
    function check() {
      chk.dataset.done = 1; chk.disabled = true;
      const res = { i: pick.i === q.i, f: pick.f === q.f, t: +pick.t === q.t };
      [[rI, "i", q.i], [rF, "f", q.f], [rT, "t", q.t]].forEach(([r, k, want]) => r.querySelectorAll(".b1-opt").forEach(b => {
        if (b.dataset.v === String(want)) b.classList.add("ok"); else if (b.classList.contains("sel")) b.classList.add("no");
        b.disabled = true;
      }));
      const ok = res.i && res.f && res.t, wrong = [!res.i && "thanh mẫu", !res.f && "vận mẫu", !res.t && "thanh điệu"].filter(Boolean);
      const p = l.prog["sq_" + q.s] || (l.prog["sq_" + q.s] = { ok: 0, bad: 0 }); ok ? p.ok++ : p.bad++; Z.dirty(l);
      const note = spellNote(q.s, q.i, q.f);
      foot.append(h("div.b1-msg" + (ok ? ".good" : wrong.length === 1 ? ".mid" : ".bad"), ok ? "✓ Đúng cả 3 phần!" : "Chưa đúng phần " + wrong.join(", ") + "."),
        h("div.b1-reveal", h("b", markT(q.s, q.t)), h("span", (q.i === "-" ? "" : q.i + " + ") + q.f + " + thanh " + q.t), charOf(q.s, q.t) ? h("span.zh-hz", charOf(q.s, q.t)) : null, note ? h("small", "✏️ " + note) : null));
      play(); done(ok);
    }
  }
  /** tải trước giọng đọc cho các câu "syl" (lần lượt, không dồn Gemini) */
  async function prefetch(l, qs) { for (const q of qs) if (q && q.k === "syl") { try { await sylClip(l, q.s, q.t); } catch (e) { if (/hết lượt|429|quota/i.test(e.message)) return; } } }

  /* ---------- Luyện tổng hợp: chọn nhiều bài + nhiều dạng bài ---------- */
  const LOF = new WeakMap();
  const KINDS = [
    ["hz2vi", "🀄", "Trung → Việt", "words"], ["vi2hz", "🇻🇳", "Việt → Trung", "words"], ["listen", "🎧", "Nghe chọn từ", "words"],
    ["py", "🎵", "Chọn đúng thanh", "words"], ["type", "⌨️", "Gõ pinyin", "words"], ["typel", "✍️", "Nghe, gõ pinyin", "words"], ["match", "🧩", "Ghép cặp", "words"],
    ["speak", "🗣", "Nói, Gemini chấm", "words"], ["xep", "🧱", "Xếp câu", "words"], ["typec", "🧩", "Gõ câu theo cụm", "words"], ["dichvi", "🇻🇳", "Dịch Việt → Trung", "words"],
    ["ini", "👂", "Nghe đoán thanh mẫu", "b1"], ["fin", "🎵", "Nghe đoán vận mẫu", "b1"], ["syl", "🔤", "Nghe ghép âm tiết", "b1"], ["rule", "📏", "Quy tắc viết pinyin", "b1"], ["traloi", "💬", "Trả lời đúng, sai, đồng ý", "b1"],
    ["dien", "🕳️", "Điền từ vào câu", "b1"], ["nghecau", "🎬", "Nghe cả câu, chọn nghĩa", "b1"], ["dapcau", "🙋", "Nghe hỏi, chọn câu trả lời", "b1"], ["timsai", "🔍", "Tìm từ khác với câu nghe", "b1"], ["phudinh", "🚫", "Nói “không” cho đúng", "b1"]
  ];
  const MIXKEY = "lse_zh_mix_cfg";
  const isOld = x => / \(bản cũ\)\s*$/.test(x.title || "");
  Z.mixView = async function (body) {
    try { if (B.speedPill) B.speedPill(); } catch (e) { }
    body.classList.add("b1");
    body.append(h("div.b1-head", h("a.b1-back", { href: "#/teacher/zh" }, "← Các bài"),
      h("div.b1-head-in", h("div.grow", h("div.b1-kicker", "Ôn nhiều bài cùng lúc"), h("h2", "🔀 Luyện tổng hợp"), h("div.b1-sub", "Chọn các bài và dạng bài muốn ôn, web trộn tất cả thành một lượt.")))));
    const box = h("div", h("div.empty", h("span.spinner"), " Đang tải các bài…")); body.append(box);
    let list = [];
    try { list = (await Z.store.list()).filter(x => !isOld(x)); } catch (e) { box.innerHTML = ""; box.append(h("div.err", e.message)); return; }
    list.sort((a, b) => (b.meta && b.meta.starter ? 1 : 0) - (a.meta && a.meta.starter ? 1 : 0) || String(a.title).localeCompare(String(b.title), "vi", { numeric: true }));
    let cfg = {}; try { cfg = JSON.parse(localStorage.getItem(MIXKEY) || "{}") || {}; } catch (e) { }
    const sel = new Set((cfg.ids || list.map(x => x.id)).filter(id => list.some(x => x.id === id)));
    if (!sel.size) list.forEach(x => sel.add(x.id));
    const kinds = new Set((cfg.kinds || ["hz2vi", "vi2hz", "listen", "py", "syl"]).concat(cfg.v2 ? [] : ["dien", "nghecau", "dapcau", "timsai", "phudinh", "xep"]));   // các dạng câu mới: bật sẵn một lần
    let n = cfg.n || 20;
    /* ngày học của Bài 1 (lấy từ B.DAYS: thêm ngày mới là tự có) */
    const AD = (B.DAYS || [{ d: 1 }, { d: 2 }, { d: 3 }]).map(x => x.d), SDAY = { ini: 1, fin: 2, syl: 3, rule: 5, traloi: 6 };
    const days = new Set((cfg.days || AD).filter(d => AD.includes(d))); if (!days.size) AD.forEach(d => days.add(d));
    const kindOk = k => !SDAY[k] || days.has(SDAY[k]);
    function setup() {
      box.innerHTML = "";
      const hasB1 = () => list.some(x => sel.has(x.id) && x.meta && x.meta.starter);
      const start = h("button.b1-submit", { onclick: run }, "🔀 Bắt đầu");
      const refresh = () => {
        const kk = [...kinds].filter(k => KINDS.find(x => x[0] === k)[3] !== "b1" || hasB1() && kindOk(k));
        start.disabled = !sel.size || !kk.length;
        box.querySelectorAll("[data-b1]").forEach(e => { e.classList.toggle("dim", !hasB1() || !kindOk(e.dataset.b1)); });
        dayBox.style.display = hasB1() ? "" : "none";
      };
      const dayBox = h("div.mx-days", h("div.gp-lab.top", "Ngày học của Bài 1 · Ngữ âm"), h("div.zg-chips", AD.map(d => h("button.zg-chip" + (days.has(d) ? ".on" : ""), { onclick: e => { if (days.has(d)) { if (days.size > 1) days.delete(d); } else days.add(d); e.currentTarget.classList.toggle("on", days.has(d)); refresh(); } }, "Ngày " + d))));
      const tick = (on, label, sub, onch, attrs) => h("label.mx-tick" + (on ? ".on" : ""), attrs || {}, h("input", { type: "checkbox", checked: on, onchange: e => { e.target.parentNode.classList.toggle("on", e.target.checked); onch(e.target.checked); refresh(); } }), h("span", h("b", label), sub ? h("small", sub) : null));
      box.append(
        h("section.b1-card", h("div.b1-step", h("span.b1-num", "1"), h("div", h("h3", "Chọn bài"), h("p.b1-sub", "Bài 1 · Ngữ âm thêm được các dạng nghe âm (thanh mẫu, vận mẫu, ghép âm tiết)."))),
          h("div.mx-grid", list.map(x => tick(sel.has(x.id), (x.meta && x.meta.emoji ? x.meta.emoji + " " : "") + (x.title || "Bài chưa đặt tên"), ((x.meta && x.meta.words) || 0) + " từ", on => { on ? sel.add(x.id) : sel.delete(x.id); }))), dayBox),
        h("section.b1-card", h("div.b1-step", h("span.b1-num", "2"), h("div", h("h3", "Chọn dạng bài"), h("p.b1-sub", "Chọn càng nhiều dạng, lượt ôn càng đa dạng. Chỉ dùng phiên âm, không cần đọc chữ Hán."))),
          h("div.mx-grid", KINDS.map(([k, ico, t, need]) => tick(kinds.has(k), ico + " " + t, need === "b1" ? "cần Bài 1" + (SDAY[k] ? ", Ngày " + SDAY[k] : "") : "", on => { on ? kinds.add(k) : kinds.delete(k); }, need === "b1" ? { "data-b1": k } : null)))),
        h("section.b1-card", h("div.b1-step", h("span.b1-num", "3"), h("div", h("h3", "Số câu mỗi lượt"))),
          h("div.zg-chips", [10, 20, 30].map(v => h("button.zg-chip" + (v === n ? ".on" : ""), { onclick: e => { n = v; e.currentTarget.parentNode.querySelectorAll(".zg-chip").forEach(b => b.classList.toggle("on", b === e.currentTarget)); } }, v + " câu"))),
          h("div.b1-acts", start)));
      refresh();
    }
    async function run() {
      try { localStorage.setItem(MIXKEY, JSON.stringify({ v2: 1, ids: [...sel], kinds: [...kinds], n, days: [...days].sort() })); } catch (e) { }
      box.innerHTML = ""; box.append(h("div.empty", h("span.spinner"), " Đang mở các bài…"));
      const ls = [];
      for (const x of list.filter(x => sel.has(x.id))) { try { const l = await Z.loadLesson(x.id); if (l.meta && l.meta.starter && B.addDays && B.addDays(l)) Z.store.save(l).catch(() => { }); ls.push(l); } catch (e) { toast("Chưa mở được “" + x.title + "”: " + e.message, 4000); } }
      const b1 = ls.find(l => l.meta && l.meta.starter);
      if (b1 && B.prepAudio) B.prepAudio(b1);   // giọng thầy mọi ngày (Ngày 4 trở đi) cho câu hỏi có loa
      const items = [];
      const inDay = (l, w) => !(l.meta && l.meta.starter) || days.has(w.day || 1) || (w.also || []).some(d => days.has(d));
      ls.forEach(l => l.words.filter(w => !w.key && w.hz && w.vi && inDay(l, w)).concat(l.sentences.filter(s => s.hz && s.vi && inDay(l, s))).forEach(w => { LOF.set(w, l); items.push(w); }));
      /* chia đều câu hỏi: mỗi ngày của Bài 1 một nhóm, mỗi bài khác một nhóm, thêm nhóm "câu ghép nhiều ngày" */
      const groups = [];
      if (b1) [...days].sort((a, b) => a - b).forEach(d => groups.push(items.filter(w => LOF.get(w) === b1 && ((w.day || 1) === d || (w.also || []).includes(d)))));
      ls.filter(l => l !== b1).forEach(l => groups.push(items.filter(w => LOF.get(w) === l)));
      const mixed = b1 && days.size >= 2 ? crossDay(b1, days) : [];
      B.cauNow = null; B.ttDays = [...days];
      if (b1 && B.cauBank) mixed.push(...B.cauPick(B.cauBank(b1, days), 160));   // câu mới ghép từ vốn từ các ngày đã chọn
      mixed.forEach(x => { LOF.set(x, b1); items.push(x); });
      if (mixed.length) groups.push(mixed);
      const kk = [...kinds].filter(k => KINDS.find(x => x[0] === k)[3] !== "b1" || b1 && kindOk(k)).filter(k => KINDS.find(x => x[0] === k)[3] === "b1" || items.length >= 4);
      box.innerHTML = "";
      if (!kk.length || !ls.length) { box.append(h("div.err", "Các bài đã chọn chưa đủ từ cho dạng bài này. Thử chọn thêm bài hoặc dạng khác nhé."), h("button.b1-btn", { onclick: setup }, "← Chọn lại")); return; }
      B.quiz(box, b1 || ls[0], items, "mix", setup, { n, kinds: kk, groups: groups.filter(g => g.length).length > 1 ? groups : null, say: (w, lw) => w._bank && B.trSay ? B.trSay(lw, w) : B.sayItem(lw, w), title: ["🔀", "Luyện tổng hợp · " + ls.length + " bài" + (b1 && days.size < AD.length ? " · Ngày " + [...days].sort().join(", ") : "")] });
    }
    setup();
  };

  /** câu ghép từ nhiều ngày (kho câu của tab Nói & dịch): chỉ lấy câu mà mọi từ đều đã học trong các ngày đã chọn, và dùng từ của ít nhất 2 ngày */
  function crossDay(l, days, minDays) {
    minDays = minDays || 2;
    const bank = B.TR_BANK || [], byHz = new Map();
    l.words.filter(w => !w.key && w.hz).forEach(w => { const k = String(w.hz).replace(/[！!。.？?，,、\s]/g, ""); const ds = [w.day || 1].concat(w.also || []); byHz.set(k, (byHz.get(k) || []).concat(ds)); });
    const keys = [...byHz.keys()].sort((a, b) => b.length - a.length);
    const out = [];
    bank.forEach(x => {
      let t = String(x.hz).replace(/[！!。.？?，,、\s]/g, ""), used = new Set(), ok = true;
      while (t.length) {
        const k = keys.find(k => t.startsWith(k));
        if (!k) { if (/^[的吗了呢吧也]/.test(t)) { t = t.slice(1); continue; } ok = false; break; }
        const ds = byHz.get(k).filter(d => days.has(d)); if (!ds.length) { ok = false; break; }
        used.add(Math.min(...ds)); t = t.slice(k.length);
      }
      if (ok && used.size >= minDays) out.push(Object.assign({ _bank: 1, day: Math.max(...used), _days: [...used] }, x));
    });
    return out;
  }
  Object.assign(B, { SYL, CELL, crossDay, split, markT, charOf, hasTone, sylClip, playSyl, ghepView, sylQ, sylDraw, prefetch });
  Z.LOF = LOF;
})(window.LSE);
