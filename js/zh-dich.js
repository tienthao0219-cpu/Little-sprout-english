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
    /* Ngày 4: hěn, juéde, hǎochī / hǎohē / hǎokàn, piàoliang, mǎi, kàn */
    a.push(
      S("wǒ xǐhuan mǎi yīfu!", "我喜欢买衣服！", "Tôi thích mua quần áo!", "mai"), S("wǒ bù xǐhuan kànshū!", "我不喜欢看书！", "Tôi không thích đọc sách!", "mai"), S("nǐ xǐhuan kànshū ma?", "你喜欢看书吗？", "Bạn thích đọc sách không?", "mai"),
      S("nǐ xǐhuan mǎi yīfu ma?", "你喜欢买衣服吗？", "Bạn thích mua quần áo không?", "mai"), S("wǒ xǐhuan kànshū.", "我喜欢看书。", "Tôi thích đọc sách.", "mai"), S("wǒ bù xǐhuan mǎi yīfu.", "我不喜欢买衣服。", "Tôi không thích mua quần áo.", "mai"),
      S("wǒ hěn xǐhuan māo!", "我很喜欢猫！", "Tôi rất thích mèo!", "hen"), S("nǐ hěn shuài!", "你很帅！", "Bạn rất đẹp trai!", "hen"), S("yú hěn hǎochī.", "鱼很好吃。", "Cá rất ngon.", "hen"), S("hěn hǎochī.", "很好吃。", "Rất ngon.", "hen"),
      S("kǎoyú hěn hǎochī!", "烤鱼很好吃！", "Cá nướng rất ngon!", "hen"), S("kāfēi hěn hǎohē!", "咖啡很好喝！", "Cà phê rất ngon!", "hao"), S("Běijīng kǎoyā hěn hǎochī!", "北京烤鸭很好吃！", "Vịt quay Bắc Kinh rất ngon!", "hao"),
      S("nǐ xǐhuan chī huǒguō ma?", "你喜欢吃火锅吗？", "Bạn thích ăn lẩu không?", "hao"), S("wǒ xǐhuan chī huǒguō.", "我喜欢吃火锅。", "Tôi thích ăn lẩu.", "hao"), S("wǒ bù xǐhuan chī huǒguō.", "我不喜欢吃火锅。", "Tôi không thích ăn lẩu.", "hao"),
      S("nǐ xǐhuan hē kāfēi ma?", "你喜欢喝咖啡吗？", "Bạn thích uống cà phê không?", "hao"), S("wǒ xǐhuan hē kāfēi.", "我喜欢喝咖啡。", "Tôi thích uống cà phê.", "hao"), S("wǒ bù xǐhuan hē kāfēi.", "我不喜欢喝咖啡。", "Tôi không thích uống cà phê.", "hao"),
      S("wǒ juéde huǒguō hěn hǎochī!", "我觉得火锅很好吃！", "Tôi thấy lẩu rất ngon!", "juede"), S("nǐ juéde huǒguō hǎochī ma?", "你觉得火锅好吃吗？", "Bạn thấy lẩu ngon không?", "juede"),
      S("nǐ juéde wǒ de shǒujī piàoliang ma?", "你觉得我的手机漂亮吗？", "Bạn thấy điện thoại của tôi đẹp không?", "juede"), S("wǒ juéde nǐ de shǒujī hěn piàoliang!", "我觉得你的手机很漂亮！", "Tôi thấy điện thoại của bạn rất đẹp!", "juede"),
      S("nǐ de shǒujī hěn piàoliang!", "你的手机很漂亮！", "Điện thoại của bạn rất đẹp!", "pl"), S("yīfu hěn hǎokàn.", "衣服很好看。", "Quần áo rất đẹp.", "pl"), S("nǐ juéde kǎoyā hǎochī ma?", "你觉得烤鸭好吃吗？", "Bạn thấy vịt quay ngon không?", "juede"), S("wǒ juéde kǎoyā hěn hǎochī.", "我觉得烤鸭很好吃。", "Tôi thấy vịt quay rất ngon.", "juede"));
    /* Ngày 5: xưng hô, kěyǐ, xiǎng, … le ma, mời và trả lời */
    a.push(
      S("tā chīfàn le ma?", "他吃饭了吗？", "Anh ấy ăn cơm chưa?", "ta"), S("tā chīfàn le.", "他吃饭了。", "Anh ấy ăn cơm rồi.", "ta"), S("tā méi chīfàn.", "她没吃饭。", "Cô ấy chưa ăn cơm.", "ta"),
      S("tā hěn piàoliang!", "她很漂亮！", "Cô ấy rất đẹp!", "ta"), S("tā hěn shuài!", "他很帅！", "Anh ấy rất đẹp trai!", "ta"), S("tā xǐhuan hē kāfēi.", "他喜欢喝咖啡。", "Anh ấy thích uống cà phê.", "ta"),
      S("wǒmen xǐhuan chī huǒguō.", "我们喜欢吃火锅。", "Chúng tôi thích ăn lẩu.", "ta"), S("nǐmen hē kāfēi ma?", "你们喝咖啡吗？", "Các bạn uống cà phê không?", "moi"), S("tāmen xǐhuan chī yú.", "他们喜欢吃鱼。", "Họ thích ăn cá.", "ta"),
      S("nǐmen chīfàn le ma?", "你们吃饭了吗？", "Các bạn ăn cơm chưa?", "ta"), S("wǒmen chīfàn le!", "我们吃饭了！", "Chúng tôi ăn cơm rồi!", "ta"),
      S("nǐ kěyǐ chī là ma?", "你可以吃辣吗？", "Bạn ăn cay được không?", "keyi"), S("wǒ kěyǐ chī là!", "我可以吃辣！", "Tôi ăn cay được!", "keyi"), S("yìdiǎndiǎn!", "一点点！", "Một chút chút!", "keyi"),
      S("wǒ bù chī là.", "我不吃辣。", "Tôi không ăn cay.", "keyi"), S("tā kěyǐ chī là ma?", "他可以吃辣吗？", "Anh ấy ăn cay được không?", "keyi"),
      S("wǒ xiǎng nǐ.", "我想你。", "Tôi nhớ bạn.", "xiang"), S("wǒ xiǎng māma.", "我想妈妈。", "Tôi nhớ mẹ.", "xiang"), S("wǒ xiǎng hē kāfēi.", "我想喝咖啡。", "Tôi muốn uống cà phê.", "xiang"),
      S("wǒ xiǎng chī huǒguō.", "我想吃火锅。", "Tôi muốn ăn lẩu.", "xiang"), S("nǐ xiǎng hē kāfēi ma?", "你想喝咖啡吗？", "Bạn muốn uống cà phê không?", "xiang"), S("wǒ xiǎngxiang.", "我想想。", "Để tôi nghĩ đã.", "xiang"),
      S("hǎo de!", "好的！", "Được! (đồng ý)", "moi"), S("kěyǐ!", "可以！", "Được! (đồng ý)", "moi"), S("wǒ bù hē, xièxie!", "我不喝，谢谢！", "Tôi không uống, cảm ơn!", "moi"),
      S("wǒ xǐhuan hē kāfēi.", "我喜欢喝咖啡。", "Tôi thích uống cà phê.", "hao"));
    /* Ngày 6: shì, trả lời đúng / sai, bú tài, qù … wán, chào, shuō / xué Zhōngwén */
    a.push(
      S("wǒ shì Qīngcǎo.", "我是青草。", "Tôi là Thanh Thảo.", "shi"), S("wǒ shì Yuènánrén.", "我是越南人。", "Tôi là người Việt Nam.", "shi"), S("tā shì Zhōngguórén.", "他是中国人。", "Anh ấy là người Trung Quốc.", "shi"),
      S("tā shì lǎoshī.", "她是老师。", "Cô ấy là cô giáo.", "shi"), S("tā shì lǎobǎn.", "他是老板。", "Anh ấy là sếp.", "shi"), S("nǐ shì Zhōngguórén ma?", "你是中国人吗？", "Bạn là người Trung Quốc phải không?", "shi"),
      S("wǒ bú shì Zhōngguórén.", "我不是中国人。", "Tôi không phải người Trung Quốc.", "shi"), S("tā shì Yuènánrén ma?", "她是越南人吗？", "Cô ấy là người Việt Nam phải không?", "dung"),
      S("duì! tā shì Yuènánrén!", "对！她是越南人！", "Đúng! Cô ấy là người Việt Nam!", "dung"), S("shì! tā shì Yuènánrén!", "是！她是越南人！", "Phải! Cô ấy là người Việt Nam!", "dung"),
      S("bú shì, tā shì Zhōngguórén.", "不是，她是中国人。", "Không phải, cô ấy là người Trung Quốc.", "dung"), S("bú duì, wǒ shì Yuènánrén.", "不对，我是越南人。", "Không đúng, tôi là người Việt Nam.", "dung"), S("duì, wǒ shì Yuènánrén.", "对，我是越南人。", "Đúng, tôi là người Việt Nam.", "dung"),
      S("wǒ bú tài xǐhuan qù Táiwān.", "我不太喜欢去台湾。", "Tôi không thích đi Đài Loan lắm.", "butai"), S("wǒ bú tài xǐhuan hē kāfēi.", "我不太喜欢喝咖啡。", "Tôi không thích uống cà phê lắm.", "butai"),
      S("wǒ bú tài xǐhuan chī là.", "我不太喜欢吃辣。", "Tôi không thích ăn cay lắm.", "butai"), S("huǒguō bú tài hǎochī.", "火锅不太好吃。", "Lẩu không ngon lắm.", "butai"),
      S("nǐ xǐhuan qù Měiguó wán ma?", "你喜欢去美国玩吗？", "Bạn thích đi Mỹ chơi không?", "quwan"), S("wǒ xǐhuan qù Yīngguó wán!", "我喜欢去英国玩！", "Tôi thích đi Anh chơi!", "quwan"),
      S("wǒ xiǎng qù Zhōngguó wán.", "我想去中国玩。", "Tôi muốn đi Trung Quốc chơi.", "quwan"), S("wǒ xiǎng qù Táiwān wán.", "我想去台湾玩。", "Tôi muốn đi Đài Loan chơi.", "quwan"), S("wǒmen qù Běijīng wán.", "我们去北京玩。", "Chúng tôi đi Bắc Kinh chơi.", "quwan"),
      S("lǎoshī hǎo!", "老师好！", "Chào thầy (cô)!", "chao"), S("lǎobǎn hǎo!", "老板好！", "Chào sếp!", "chao"), S("dàjiā hǎo!", "大家好！", "Chào mọi người!", "chao"),
      S("tā kěyǐ shuō yìdiǎndiǎn Zhōngwén.", "她可以说一点点中文。", "Cô ấy nói được một chút tiếng Trung.", "zw"), S("wǒ hěn xǐhuan xué Zhōngwén!", "我很喜欢学中文！", "Tôi rất thích học tiếng Trung!", "zw"),
      S("nǐ kěyǐ shuō Zhōngwén ma?", "你可以说中文吗？", "Bạn nói được tiếng Trung không?", "zw"), S("wǒ kěyǐ shuō yìdiǎndiǎn Zhōngwén.", "我可以说一点点中文。", "Tôi nói được một chút tiếng Trung.", "zw"),
      S("wǒ zhīdào tā!", "我知道她！", "Tôi biết cô ấy!", "zw"), S("wǒ juéde tā hěn lìhai!", "我觉得她很厉害！", "Tôi thấy cô ấy rất giỏi!", "juede"),
      S("huǒguō yǒudiǎnr là.", "火锅有点儿辣。", "Lẩu hơi cay.", "mucdo"), S("wǒ yǒudiǎnr máng.", "我有点儿忙。", "Tôi hơi bận.", "mucdo"), S("wǒ yě yǒudiǎnr xǐhuan.", "我也有点儿喜欢。", "Tôi cũng hơi thích.", "mucdo"),
      S("kǎoyā tǐng hǎochī de.", "烤鸭挺好吃的。", "Vịt quay khá ngon.", "mucdo"), S("huǒguō fēicháng hǎochī!", "火锅非常好吃！", "Lẩu cực kì ngon!", "mucdo"), S("tài hǎochī le!", "太好吃了！", "Ngon quá!", "mucdo"),
      S("kāfēi hái kěyǐ.", "咖啡还可以。", "Cà phê cũng được.", "mucdo"), S("wǒ yìdiǎnr yě bù xǐhuan chī là.", "我一点儿也不喜欢吃辣。", "Tôi không thích ăn cay chút nào.", "mucdo"),
      S("tā fēicháng lìhai!", "她非常厉害！", "Cô ấy cực kì giỏi!", "mucdo"), S("wǒ tài xǐhuan Zhōngwén le!", "我太喜欢中文了！", "Tôi thích tiếng Trung quá!", "mucdo"), S("wǒ yě hěn xǐhuan xué Zhōngwén.", "我也很喜欢学中文。", "Tôi cũng rất thích học tiếng Trung.", "mucdo"));
    /* Ngày 7: zhège / nàge, shénme, tên, zài / huì, rúguǒ, lời chúc */
    a.push(
      S("tā xǐhuan zhège.", "他喜欢这个。", "Anh ấy thích cái này.", "zhege"),
      S("tā bù xǐhuan zhège.", "他不喜欢这个。", "Anh ấy không thích cái này.", "zhege"),
      S("wǒ xǐhuan nàge!", "我喜欢那个！", "Tôi thích cái đó!", "zhege"),
      S("zhège shǒujī hěn hǎokàn.", "这个手机很好看。", "Cái điện thoại này rất đẹp.", "zhege"),
      S("wǒ xǐhuan zhège shǒujī.", "我喜欢这个手机。", "Tôi thích cái điện thoại này.", "zhege"),
      S("nàge lǎoshī hěn piàoliang!", "那个老师很漂亮！", "Cô giáo đó rất đẹp!", "zhege"),
      S("nàge rén shì wǒ de lǎoshī.", "那个人是我的老师。", "Người đó là thầy (cô) của tôi.", "zhege"),
      S("zhège rén hěn yǒumíng.", "这个人很有名。", "Người này rất nổi tiếng.", "zhege"),
      S("zhège shì shénme?", "这个是什么？", "Cái này là cái gì?", "shenme"),
      S("nàge shì shénme?", "那个是什么？", "Cái kia là cái gì?", "shenme"),
      S("nǐ shuō shénme?", "你说什么？", "Bạn nói gì?", "shenme"),
      S("nǐ chī shénme?", "你吃什么？", "Bạn ăn gì?", "shenme"),
      S("nǐ hē shénme?", "你喝什么？", "Bạn uống gì?", "shenme"),
      S("nǐ mǎi shénme?", "你买什么？", "Bạn mua gì?", "shenme"),
      S("nǐ jiào shénme míngzi?", "你叫什么名字？", "Bạn tên là gì?", "shenmen"),
      S("wǒ jiào Qīngcǎo.", "我叫青草。", "Tôi tên là Thanh Thảo.", "shenmen"),
      S("nǐ xǐhuan shénme shǒujī?", "你喜欢什么手机？", "Bạn thích điện thoại gì?", "shenmen"),
      S("wǒ xǐhuan píngguǒ shǒujī.", "我喜欢苹果手机。", "Tôi thích điện thoại iPhone.", "shenmen"),
      S("nǐ zài kàn shénme shū?", "你在看什么书？", "Bạn đang đọc sách gì?", "shenmen"),
      S("wǒ zài chīfàn!", "我在吃饭！", "Tôi đang ăn cơm!", "bathi"),
      S("wǒ huì chīfàn!", "我会吃饭！", "Tôi sẽ ăn cơm!", "bathi"),
      S("wǒ zài kànshū.", "我在看书。", "Tôi đang đọc sách.", "bathi"),
      S("wǒ zài xué Hányǔ.", "我在学韩语。", "Tôi đang học tiếng Hàn.", "bathi"),
      S("wǒ zài xué Zhōngwén.", "我在学中文。", "Tôi đang học tiếng Trung.", "bathi"),
      S("wǒ huì qù Zhōngguó wán.", "我会去中国玩。", "Tôi sẽ đi Trung Quốc chơi.", "bathi"),
      S("rúguǒ wǒ yǒu qián, wǒ huì mǎi zhège shǒubiǎo.", "如果我有钱，我会买这个手表。", "Nếu tôi có tiền, tôi sẽ mua cái đồng hồ này.", "ruguo"),
      S("rúguǒ wǒ yǒu qián, wǒ huì qù Táiwān wán.", "如果我有钱，我会去台湾玩。", "Nếu tôi có tiền, tôi sẽ đi Đài Loan chơi.", "ruguo"),
      S("rúguǒ nǐ xǐhuan, wǒ huì mǎi.", "如果你喜欢，我会买。", "Nếu bạn thích, tôi sẽ mua.", "ruguo"),
      S("shēngrì kuàilè!", "生日快乐！", "Sinh nhật vui vẻ!", "chuc"),
      S("xīnnián kuàilè!", "新年快乐！", "Năm mới vui vẻ!", "chuc"),
      S("lǎoshī, xīnnián kuàilè!", "老师，新年快乐！", "Thầy (cô) ơi, năm mới vui vẻ!", "chuc"),
      S("zǎo'ān!", "早安！", "Chào buổi sáng!", "chuc"),
      S("tā xǐhuan chī Táiwān huǒguō.", "他喜欢吃台湾火锅。", "Anh ấy thích ăn lẩu Đài Loan.", "xh"),
      S("málà huǒguō hěn là!", "麻辣火锅很辣！", "Lẩu Mala rất cay!", "hao"),
      S("bú tài là.", "不太辣。", "Không cay lắm.", "butai"));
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
    a.push(Q("你喜欢买衣服吗", ["我喜欢买衣服", "我不喜欢买衣服"], ["xǐhuan", "bù xǐhuan"]), Q("你喜欢看书吗", ["我喜欢看书", "我不喜欢看书"], ["xǐhuan", "bù xǐhuan"]),
      Q("你喜欢吃火锅吗", ["我喜欢吃火锅", "我不喜欢吃火锅"], ["xǐhuan", "bù xǐhuan"]), Q("你喜欢喝咖啡吗", ["我喜欢喝咖啡", "我不喜欢喝咖啡"], ["xǐhuan", "bù xǐhuan"]),
      Q("你觉得火锅好吃吗", ["我觉得火锅很好吃", "很好吃"], ["hěn hǎochī", "hǎochī"]), Q("你觉得我的手机漂亮吗", ["我觉得你的手机很漂亮", "你的手机很漂亮"], ["hěn piàoliang", "piàoliang"]),
      Q("你觉得烤鸭好吃吗", ["我觉得烤鸭很好吃", "很好吃"], ["hěn hǎochī", "hǎochī"]));
    a.push(Q("你可以吃辣吗", ["我可以吃辣", "一点点", "我不吃辣"], ["kěyǐ", "yìdiǎndiǎn", "bù chī là", "wǒ kěyǐ"]),
      Q("你们喝咖啡吗", ["好的", "可以", "我不喝谢谢"], ["hǎo de", "kěyǐ", "bù hē", "wǒ bù hē"]),
      Q("你想喝咖啡吗", ["我想喝咖啡", "我不喝谢谢", "好的"], ["xiǎng", "hǎo de", "bù hē", "kěyǐ"]),
      Q("他吃饭了吗", ["他吃饭了", "她没吃饭"], ["chī le", "méi chī", "tā chīfàn le", "tā méi chīfàn"]),
      Q("你们吃饭了吗", ["我们吃饭了", "我没吃饭"], ["chī le", "méi chī", "wǒmen chīfàn le"]));
    a.push(Q("你是中国人吗", ["我不是中国人", "我是越南人", "不对，我是越南人"], ["bú shì", "bú duì", "wǒ shì Yuènánrén"]),
      Q("你是越南人吗", ["我是越南人", "对，我是越南人"], ["shì", "duì", "wǒ shì Yuènánrén"]),
      Q("你可以说中文吗", ["我可以说一点点中文"], ["kěyǐ", "yìdiǎndiǎn", "yìdiǎndiǎn Zhōngwén"]),
      Q("你喜欢去美国玩吗", ["我喜欢去英国玩", "我不太喜欢去台湾", "我想去中国玩"], ["xǐhuan", "bú tài xǐhuan", "bù xǐhuan"]),
      Q("她是越南人吗", ["对！她是越南人！", "是！她是越南人！", "不是，她是中国人。"], ["duì", "shì", "bú shì"]));
    a.push(Q("你叫什么名字", ["我叫青草", "我是青草"], ["Qīngcǎo"]),
      Q("你吃什么", ["我想吃火锅", "我在吃饭"], ["huǒguō", "málà huǒguō", "kǎoyā", "wǒ chī huǒguō"]),
      Q("你喜欢什么手机", ["我喜欢苹果手机", "我喜欢这个手机"], ["píngguǒ", "píngguǒ shǒujī", "zhège"]));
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
  function say(l, x, st, opt) {
    const set = t => { if (st) st.textContent = t; };
    const r = ready(l, x);
    if (r) {
      set((r.w.clip || (r.own && B.hasTeacher(l, r.w)) ? KIND.teacher : KIND.ai) + " · bấm để nghe lại");
      return (r.own ? B.sayItem(l, r.w) : Z.sayWord(r.w)).catch(e => toast("Chưa phát được: " + e.message, 3500));
    }
    const p = Z.tts(x.hz, 0.8);
    if ((opt && opt.noMake) || x._gen) { set("🤖 Máy đọc · bấm để nghe lại"); return p; }
    set("🤖 Máy đọc tạm · đang nhờ Gemini đọc câu này…");
    makeVoice(l, x).then(() => set("🔈 Đã có giọng Gemini · bấm 🔊 để nghe"))
      .catch(e => set(/hết lượt|429|quota/i.test(e && e.message || "") ? "🤖 Máy đọc · Gemini hết lượt đọc hôm nay" : "🤖 Máy đọc · bấm 🔊 để nghe lại"));
    return p;
  }
  /* Gấu Trúc hỏi: đọc chậm hơn bình thường cho dễ nghe (cô chọn tốc độ, web nhớ) */
  const SPEEDS = [["🐢 Chậm", 0.75], ["Vừa", 0.85], ["Thường", 1]], SPKEY = "lse_zh_panda_rate";
  const pandaRate = () => { try { const v = +localStorage.getItem(SPKEY); return SPEEDS.some(x => x[1] === v) ? v : 0.85; } catch (e) { return 0.85; } };
  async function sayP(l, x, st) {
    // chưa có giọng thầy / Gemini thì chờ Gemini đọc xong (vài giây) rồi mới phát, để không lẫn giọng máy khác hẳn
    if (!ready(l, x) && !L.api.isDemo() && !x._gen) {
      if (st) st.textContent = "⏳ Đang chuẩn bị giọng đọc…";
      try { await Promise.race([makeVoice(l, x), new Promise((_, rj) => setTimeout(() => rj(new Error("lâu")), 12000))]); } catch (e) { }
    }
    Z.rate = pandaRate();
    try { return await say(l, x, st); } finally { Z.rate = Z.baseRate ? Z.baseRate() : 1; }
  }
  function speedPick(replay) {
    const wrap = h("div.tr-speed");
    const draw = () => { wrap.innerHTML = ""; const cur = pandaRate(); SPEEDS.forEach(([t, v]) => wrap.append(h("button.b1-chip" + (v === cur ? ".on" : ""), { onclick: () => { try { localStorage.setItem(SPKEY, v); } catch (e) { } draw(); replay(); } }, t))); };
    draw(); return wrap;
  }
  /** tạo sẵn giọng cho câu sắp tới (chạy ngầm, từng câu một) */
  async function prefetch(l, list) {
    for (const x of list.slice(0, 2)) {
      try {
        if (!ready(l, x)) { if (x._gen) continue; await makeVoice(l, x); }   // câu máy ghép: rất nhiều, để máy đọc, không tốn lượt Gemini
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
      h("a.cg-banner", { href: "#/teacher/zh/cogiao" }, h("span.cg-ava", "👩‍🏫"), h("div.grow", h("b", "Cô giáo Gemini"), h("small", "Chọn bài, cô hỏi thăm bạn bằng một câu chuyện ngắn để luyện phản xạ")), h("span", "→")),
      h("div.b1-modes", MODES.map(([k, ico, t, d]) => h("button.b1-mode" + (k === "phanxa" ? ".hot" : ""), { onclick: () => run(box, l, k, null, () => dichView(box, l)) }, h("span.b1-mode-ico", ico), h("b", t), h("small", d))))));
  }
  /** chạy một lượt. pat: chỉ lấy câu của một mẫu (từ tab Ngữ pháp) */
  function run(box, l, mode, pat, back, title) {
    box.innerHTML = "";
    const pool = Array.isArray(pat) ? pat : pat ? BANK.filter(x => x.pat === pat || (pat === "mei" && /méi/.test(x.py)) || (pat === "bu" && /\bbù\b/.test(x.py)) || (pat === "bumei" && /\bbù\b|méi/.test(x.py))) : BANK;
    /* thêm câu ghép mới từ vốn từ đã học, mỗi lượt một nhóm khác */
    const learned = () => [...new Set(l.words.filter(w => !w.key).map(w => w.day || 1))];
    const genNow = () => !pat && B.cauBank ? B.cauPick(B.cauBank(l, learned()), 60) : [];
    const askNow = n => !pat && B.cauQA ? shuffle(QS.slice()).slice(0, Math.floor(n / 3)).concat(B.cauPick(B.cauQA(l, learned()).filter(q => /[你我这那]/.test(q.q.hz) || Math.random() < .15), n - Math.floor(n / 3), x => x.fr)) : shuffle(QS.slice()).slice(0, n);
    const weight = x => { if (x._gen) return Math.random() * 2.5 - (B.cauSeen(x) ? 0 : 1); const p = l.prog && l.prog[x.id]; return (p ? p.b : -1) + Math.random() * 2.5; };   // câu chưa làm / hay sai ra trước
    const pickItems = n => pool.concat(genNow()).map(x => [weight(x), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
    const kinds = ["phanxa", "xep", "noi", "nghe"];
    const qsOf = () => {
      const list = [];
      if (mode === "phanxa") askNow(10).forEach(q => list.push({ k: "phanxa", q }));
      else pickItems(10).forEach((x, i) => list.push({ k: mode === "tron" ? (i % 4 === 0 ? "phanxa" : kinds[i % 4]) : mode, x }));
      const aq = askNow(4); list.forEach(q => { if (q.k === "phanxa" && !q.q) q.q = (!pat && aq.pop()) || shuffle(QS.filter(z => !pat || z.ans.some(a => a.pat === pat)).concat([]))[0] || shuffle(QS)[0]; });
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
      if (B.cauSaw) B.cauSaw(q.k === "phanxa" ? q.q.q : q.x);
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
        stage.append(h("div.tr-friend", h("span.tr-ava", "🐼"), h("div.grow", h("b", "Gấu Trúc hỏi bạn"), h("small", "Nghe rồi bấm 🎙 trả lời bằng tiếng Trung, nói tự nhiên như nói chuyện.")), speedPick(() => sayP(l, qx, st))),
          h("div.b1-qbig", h("button.b1-play.big", { onclick: () => sayP(l, qx, st) }, "🔊"), st), hidden, cur, foot);
        sayP(l, qx, st);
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
        const near = (x._gen ? B.cauBank(l, learned()).filter(y => y.fr === x.fr) : BANK).filter(y => y !== x && y.vi !== x.vi && normTok(y.py) !== normTok(x.py) && (y.pat === x.pat || sim(y.py, x.py) >= 0.5));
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
    "mǎi": "mua", "kàn": "xem, đọc", "kànshū": "đọc sách", "hěn": "rất", "juéde": "cảm thấy", "hē": "uống", "hǎochī": "ngon", "hǎohē": "ngon (uống)", "hǎokàn": "đẹp",
    "piàoliang": "đẹp", "huǒguō": "lẩu", "shǒujī": "điện thoại", "kāfēi": "cà phê", "kǎoyú": "cá nướng", "kǎoyā": "vịt quay", "běijīng": "Bắc Kinh", "shuài": "đẹp trai",
    "zhè": "đây", "shì": "là", "tā": "anh ấy, cô ấy, nó", "wǒmen": "chúng tôi", "nǐmen": "các bạn", "tāmen": "họ", "kěyǐ": "được, có thể", "duì": "đúng", "qù": "đi", "wán": "chơi", "xué": "học", "shuō": "nói", "zhōngwén": "tiếng Trung", "hànyǔ": "tiếng Hán", "lǎobǎn": "sếp", "dàjiā": "mọi người", "lìhai": "giỏi", "zhīdào": "biết", "tài": "lắm, quá", "yǒudiǎnr": "hơi", "yìdiǎnr": "một chút", "yě": "cũng", "tǐng": "khá", "fēicháng": "vô cùng", "hái": "còn, cũng", "mǎmǎhūhū": "tàm tạm", "lìhai!": "giỏi", "zhōngguó": "Trung Quốc", "měiguó": "Mỹ", "yīngguó": "Anh", "táiwān": "Đài Loan", "yuènánrén": "người Việt Nam", "qīngcǎo": "Thanh Thảo", "là": "cay", "yìdiǎndiǎn": "một chút chút", "xiǎng": "nhớ, muốn, nghĩ", "xiǎngxiang": "nghĩ một chút", "chī là": "ăn cay", "shéi": "ai", "zhège": "cái này", "nàge": "cái đó", "nà": "kia, đó", "ge": "cái", "shénme": "gì", "jiào": "tên là", "míngzi": "tên", "zài": "đang", "huì": "sẽ", "rúguǒ": "nếu", "hányǔ": "tiếng Hàn", "shǒubiǎo": "đồng hồ", "píngguǒ": "Apple, táo", "yǒumíng": "nổi tiếng", "málà": "tê cay", "zǎo": "sớm", "zǎo'ān": "chào buổi sáng", "shēngrì": "sinh nhật", "xīnnián": "năm mới", "kuàilè": "vui vẻ", "rén": "người", "jiějie": "chị gái", "dìdi": "em trai", "mèimei": "em gái", "lǎopó": "vợ", "érzi": "con trai", "nǚ'ér": "con gái", "jiā": "nhà, gia đình",
    "hē": "uống", "shuǐ": "nước", "chá": "trà", "bú": "không", "kèqi": "khách sáo", "zàijiàn": "tạm biệt", "duìbuqǐ": "xin lỗi", "zhōngguórén": "người Trung Quốc",
    "niǎo": "chim", "tùzi": "thỏ", "xióngmāo": "gấu trúc", "shǒujī": "điện thoại", "bǐ": "bút", "bēizi": "cốc" };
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
    "méi": "没", "méiyǒu": "没有", "le": "了", "tīng": "听", "dǒng": "懂", "de": "的",
    "bú": "不", "kèqi": "客气", "xièxie": "谢谢", "hǎo": "好", "zàijiàn": "再见", "chīfàn": "吃饭", "chī": "吃", "hē": "喝",
    "duì": "对", "bú shì": "不是", "bú duì": "不对", "bú tài": "不太", "qù": "去", "wán": "玩", "xué": "学", "shuō": "说", "Zhōngwén": "中文", "Hànyǔ": "汉语",
    "lǎoshī": "老师", "lǎobǎn": "老板", "dàjiā": "大家", "kěyǐ": "可以", "hǎo de": "好的", "nǐ hǎo": "你好", "lǎoshī hǎo": "老师好", "dàjiā hǎo": "大家好",
    "nà": "那", "ge": "个", "zhège": "这个", "nàge": "那个", "shénme": "什么", "jiào": "叫", "míngzi": "名字", "zài": "在", "huì": "会", "rúguǒ": "如果", "shēngrì": "生日", "xīnnián": "新年", "kuàilè": "快乐" };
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
    { pat: "hen", day: 4, nav: "hěn + tính từ", t: "hěn: rất (khen, tả)",
      use: "Dùng khi khen hoặc tả người, vật: đẹp trai, ngon, đẹp…",
      f: [[SL("Người / vật"), OP("+"), W("hěn", "rất"), OP("+"), SL("tính từ")]],
      p: ["Thầy dặn: tiếng Trung luôn nói mức độ trước tính từ, chưa biết dùng từ nào thì tạm dùng hěn (rất). Không thêm shì (là) trước tính từ.", "hěn cũng đứng trước xǐhuan (thích) để nói “rất thích”: wǒ hěn xǐhuan māo.", "hěn là thanh 3: đứng trước một thanh 3 khác (hǎochī) thì đọc hén."],
      steps: [[["Tính từ: ngon", C("好吃", "hǎochī", "ngon (đồ ăn)")], ["Thêm hěn: rất ngon", C("很好吃", "hěn hǎochī.", "Rất ngon.")], ["Thêm vật được khen", C("鱼很好吃", "yú hěn hǎochī.", "Cá rất ngon.")]]],
      ex: [["你很帅", "nǐ hěn shuài!", "Bạn rất đẹp trai!", { say: "ní hěn shuài" }], ["烤鱼很好吃", "kǎoyú hěn hǎochī!", "Cá nướng rất ngon!"], ["我很喜欢猫", "wǒ hěn xǐhuan māo!", "Tôi rất thích mèo!"]] },
    { pat: "juede", day: 4, nav: "juéde: tôi thấy", t: "juéde: cảm thấy, thấy rằng",
      use: "Dùng khi nói cảm nhận, nhận xét của mình, hoặc hỏi ý người khác.",
      f: [[SL("Người"), OP("+"), W("juéde", "cảm thấy"), OP("+"), SL("nhận xét (… hěn …)")], [W("nǐ", "bạn"), W("juéde", "cảm thấy"), OP("+"), SL("nhận xét"), OP("+"), W("ma", "không? (hỏi)")]],
      p: ["Nói juéde xong thì ngắt hơi một chút rồi nói phần nhận xét: wǒ juéde / huǒguō hěn hǎochī.", "Hỏi ý người khác: nǐ juéde … ma? Trong câu hỏi không cần hěn."],
      steps: [[["Nhận xét", C("火锅很好吃", "huǒguō hěn hǎochī.", "Lẩu rất ngon.")], ["Thêm wǒ juéde", C("我觉得火锅很好吃", "wǒ juéde huǒguō hěn hǎochī!", "Tôi thấy lẩu rất ngon!")]],
        [["Hỏi ý bạn", C("你觉得我的手机漂亮吗", "nǐ juéde wǒ de shǒujī piàoliang ma?", "Bạn thấy điện thoại của tôi đẹp không?")], ["Trả lời", C("我觉得你的手机很漂亮", "wǒ juéde nǐ de shǒujī hěn piàoliang!", "Tôi thấy điện thoại của bạn rất đẹp!")]]],
      ex: [] },
    { pat: "hao", day: 4, nav: "hǎochī, hǎohē, hǎokàn", t: "hǎo + động từ: ngon, đẹp",
      use: "Ghép hǎo (tốt) với một động từ để khen: ăn thấy ngon, uống thấy ngon, nhìn thấy đẹp.",
      f: [[W("hǎo", "tốt"), OP("+"), W("chī", "ăn"), OP("="), W("hǎochī", "ngon (đồ ăn)")], [W("hǎo", "tốt"), OP("+"), W("hē", "uống"), OP("="), W("hǎohē", "ngon (đồ uống)")], [W("hǎo", "tốt"), OP("+"), W("kàn", "xem, nhìn"), OP("="), W("hǎokàn", "đẹp, ưa nhìn")]],
      p: ["Đồ ăn ngon là hǎochī, đồ uống ngon là hǎohē, không dùng lẫn.", "Khi khen thì thêm hěn phía trước: hěn hǎochī, hěn hǎohē."],
      ex: [["咖啡很好喝", "kāfēi hěn hǎohē!", "Cà phê rất ngon!"], ["北京烤鸭很好吃", "Běijīng kǎoyā hěn hǎochī!", "Vịt quay Bắc Kinh rất ngon!"], ["你喜欢吃火锅吗", "nǐ xǐhuan chī huǒguō ma?", "Bạn thích ăn lẩu không?"]] },
    { pat: "pl", day: 4, nav: "piàoliang hay hǎokàn?", t: "piàoliang hay hǎokàn?",
      use: "Cả hai đều dịch là “đẹp”. Thầy phân biệt như sau.",
      f: [[W("piàoliang", "đẹp"), OP(":"), SL("đồ vật, cô gái, cảnh đẹp")], [W("hǎokàn", "ưa nhìn"), OP(":"), SL("đồ vật nhìn đẹp (thầy dặn không dùng cho người, cảnh)")]],
      p: ["Khen cô gái hay cảnh đẹp thì dùng piàoliang. Khen con trai thì dùng shuài (đẹp trai).", "Khen đồ vật thì dùng được cả hai: shǒujī hěn piàoliang, shǒujī hěn hǎokàn."],
      ex: [["你的手机很漂亮", "nǐ de shǒujī hěn piàoliang!", "Điện thoại của bạn rất đẹp!"], ["衣服很好看", "yīfu hěn hǎokàn.", "Quần áo rất đẹp."], ["你很帅", "nǐ hěn shuài!", "Bạn rất đẹp trai!", { say: "ní hěn shuài" }]] },
    { pat: "mai", day: 4, nav: "mǎi, kàn: thích làm gì", t: "Thích làm gì: xǐhuan + việc",
      use: "Dùng để kể sở thích: thích mua quần áo, không thích đọc sách.",
      f: [[W("wǒ", "tôi"), OP("+"), W("xǐhuan", "thích"), OP("+"), SL("việc: mǎi yīfu, kànshū, chī huǒguō…")]],
      p: ["Sau xǐhuan đặt cả một việc: mǎi yīfu (mua quần áo), kànshū (đọc sách), hē kāfēi (uống cà phê).", "Không thích thì thêm bù trước xǐhuan. Rất thích thì thêm hěn."],
      ex: [["我喜欢买衣服", "wǒ xǐhuan mǎi yīfu!", "Tôi thích mua quần áo!"], ["我不喜欢看书", "wǒ bù xǐhuan kànshū!", "Tôi không thích đọc sách!"], ["我很喜欢喝咖啡", "wǒ hěn xǐhuan hē kāfēi.", "Tôi rất thích uống cà phê."]] },
    { pat: "ngudieu", day: 4, nav: "Ngữ điệu câu hỏi", t: "Đọc câu hỏi có ma",
      use: "Cách thầy đọc câu hỏi có/không cho tự nhiên.",
      f: [[SL("Câu kể (nhấn vào từ muốn hỏi)"), OP("+"), W("ma", "thanh nhẹ, hơi lên giọng")]],
      p: ["ma đọc thanh nhẹ: ngắn, nhẹ, cuối câu hơi lên giọng.", "Muốn hỏi điều gì thì nhấn vào từ đó: nǐ dǒng ma? nhấn vào dǒng (hiểu)."],
      ex: [["你懂吗"], ["你喜欢吃火锅吗", "nǐ xǐhuan chī huǒguō ma?", "Bạn thích ăn lẩu không?"]] },
    { pat: "ta", day: 5, nav: "wǒ, nǐ, tā và -men", t: "Xưng hô: wǒ, nǐ, tā và số nhiều -men",
      use: "Dùng để nói tôi, bạn, anh ấy, cô ấy, nó, và chúng tôi, các bạn, họ.",
      f: [[W("wǒ", "tôi"), OP("+ men →"), W("wǒmen", "chúng tôi")], [W("nǐ", "bạn"), OP("+ men →"), W("nǐmen", "các bạn")], [W("tā", "anh ấy, cô ấy, nó"), OP("+ men →"), W("tāmen", "họ")]],
      p: ["tā có ba chữ khác nhau (anh ấy, cô ấy, con vật hay đồ vật) nhưng đọc y hệt nhau. Nói chuyện thì nghe ngữ cảnh là biết.", "Thêm men để chỉ nhiều người. men đọc nhẹ, ngắn.", "Đổi người trong câu là nói được về người khác: nǐ chīfàn le ma? → tā chīfàn le ma?"],
      steps: [[["Hỏi bạn", C("你吃饭了吗", "nǐ chīfàn le ma?", "Bạn ăn cơm chưa?")], ["Đổi thành anh ấy", C("他吃饭了吗", "tā chīfàn le ma?", "Anh ấy ăn cơm chưa?")], ["Hỏi nhiều người", C("你们吃饭了吗", "nǐmen chīfàn le ma?", "Các bạn ăn cơm chưa?")]]],
      ex: [["她很漂亮", "tā hěn piàoliang!", "Cô ấy rất đẹp!"], ["我们喜欢吃火锅", "wǒmen xǐhuan chī huǒguō.", "Chúng tôi thích ăn lẩu."], ["他们喜欢吃鱼", "tāmen xǐhuan chī yú.", "Họ thích ăn cá."]] },
    { pat: "xhv", day: 5, nav: "xǐhuan + làm gì (theo cụm)", t: "xǐhuan + động từ + món: nói theo cụm",
      use: "Kể mình thích ăn, uống gì. Thầy cho nói và gõ theo hai cụm.",
      f: [[W("wǒ xǐhuan", "tôi thích"), OP("/"), W("chī", "ăn"), OP("/"), W("hē", "uống"), OP("+"), SL("món")]],
      p: ["Cụm 1: wǒ xǐhuan (tôi thích). Cụm 2: việc + món, như chī yú (ăn cá), hē kāfēi (uống cà phê). Nói cụm 1, ngắt nhẹ, rồi nói cụm 2.", "Cà phê là kāfēi (kā + fēi, hai thanh 1)."],
      ex: [["我喜欢吃鱼", "wǒ xǐhuan chī yú.", "Tôi thích ăn cá."], ["我喜欢喝咖啡", "wǒ xǐhuan hē kāfēi.", "Tôi thích uống cà phê."], ["我不喜欢喝咖啡", "wǒ bù xǐhuan hē kāfēi.", "Tôi không thích uống cà phê."]] },
    { pat: "keyi", day: 5, nav: "kěyǐ: được, có thể", t: "kěyǐ: được, có thể, OK",
      use: "Hỏi ai đó có làm được việc gì không, hoặc đồng ý.",
      f: [[SL("Người"), OP("+"), W("kěyǐ", "được, có thể"), OP("+"), SL("việc"), OP("+"), W("ma", "không? (hỏi)")], [W("kěyǐ", "được!"), OP("/"), W("yìdiǎndiǎn", "một chút chút")]],
      p: ["Trả lời được: wǒ kěyǐ chī là! hoặc gọn hơn kěyǐ!  Được chút chút: yìdiǎndiǎn!", "kě và yǐ đều thanh 3 nên đọc ké yǐ. Thầy đánh dấu nǐ kěyǐ đọc 3-2-3.", "Không ăn được cay thì nói wǒ bù chī là (tôi không ăn cay)."],
      steps: [[["Hỏi", C("你可以吃辣吗", "nǐ kěyǐ chī là ma?", "Bạn ăn cay được không?")], ["Được", C("我可以吃辣", "wǒ kěyǐ chī là!", "Tôi ăn cay được!")], ["Chút chút thôi", C("一点点", "yìdiǎndiǎn!", "Một chút chút!")]]],
      ex: [["我不吃辣", "wǒ bù chī là.", "Tôi không ăn cay."], ["可以", "kěyǐ!", "Được!"]] },
    { pat: "xiang", day: 5, nav: "xiǎng: nhớ, muốn, nghĩ", t: "xiǎng: một từ ba nghĩa",
      use: "xiǎng có ba nghĩa. Nhìn từ đứng sau để biết nghĩa nào.",
      f: [[W("xiǎng", "nhớ"), OP("+"), SL("người: nǐ, māma")], [W("xiǎng", "muốn"), OP("+"), SL("việc: hē kāfēi, chī huǒguō")], [W("xiǎngxiang", "nghĩ một chút")]],
      p: ["Sau xiǎng là một người: nghĩa là nhớ. wǒ xiǎng nǐ = tôi nhớ bạn.", "Sau xiǎng là một việc: nghĩa là muốn. wǒ xiǎng hē kāfēi = tôi muốn uống cà phê.", "Nghĩa nghĩ: wǒ xiǎngxiang (để tôi nghĩ đã), chữ xiang sau đọc nhẹ."],
      ex: [["我想你", "wǒ xiǎng nǐ.", "Tôi nhớ bạn."], ["我想喝咖啡", "wǒ xiǎng hē kāfēi.", "Tôi muốn uống cà phê."], ["你想喝咖啡吗", "nǐ xiǎng hē kāfēi ma?", "Bạn muốn uống cà phê không?"], ["我想想", "wǒ xiǎngxiang.", "Để tôi nghĩ đã."]] },
    { pat: "moi", day: 5, nav: "Mời và trả lời", t: "Mời và trả lời: đồng ý, từ chối",
      use: "Khi được mời ăn, uống: đồng ý hoặc từ chối cho lịch sự.",
      f: [[W("nǐmen", "các bạn"), W("hē", "uống"), W("kāfēi", "cà phê"), W("ma", "không? (hỏi)")], [OP("Đồng ý:"), W("hǎo de", "được"), OP("/"), W("kěyǐ", "được")], [OP("Từ chối:"), W("wǒ bù hē", "tôi không uống"), OP(","), W("xièxie", "cảm ơn")]],
      p: ["Đồng ý: hǎo de! (de đọc nhẹ) hoặc kěyǐ!", "Từ chối lịch sự: nói mình không uống rồi cảm ơn: wǒ bù hē, xièxie!"],
      ex: [["你们喝咖啡吗", "nǐmen hē kāfēi ma?", "Các bạn uống cà phê không?"], ["好的", "hǎo de!", "Được!"], ["我不喝谢谢", "wǒ bù hē, xièxie!", "Tôi không uống, cảm ơn!"]] },
    { pat: "shi", day: 6, nav: "shì: là", t: "shì: là (ai, người nước nào)",
      use: "Nói mình là ai, người nước nào, làm nghề gì.",
      f: [[SL("Người"), OP("+"), W("shì", "là"), OP("+"), SL("tên / người nước … / nghề")], [SL("Người"), OP("+"), W("bú shì", "không phải"), OP("+"), SL("…")], [SL("Người"), OP("+"), W("shì", "là"), OP("+"), SL("…"), OP("+"), W("ma", "phải không? (hỏi)")]],
      p: ["shì nối người với tên, nước, nghề: wǒ shì Qīngcǎo (tôi là Thanh Thảo).", "Phủ định dùng bù, và bù đứng trước shì (thanh 4) đọc thành bú: wǒ bú shì Zhōngguórén.", "Người nước nào: tên nước + rén (người), viết liền: Yuènánrén, Zhōngguórén."],
      steps: [[["Nói tên", C("我是青草", "wǒ shì Qīngcǎo.", "Tôi là Thanh Thảo.")], ["Nói người nước nào", C("我是越南人", "wǒ shì Yuènánrén.", "Tôi là người Việt Nam.")], ["Nói về người khác", C("他是中国人", "tā shì Zhōngguórén.", "Anh ấy là người Trung Quốc.")]]],
      ex: [["我不是中国人", "wǒ bú shì Zhōngguórén.", "Tôi không phải người Trung Quốc."], ["她是老师", "tā shì lǎoshī.", "Cô ấy là cô giáo."], ["你是中国人吗", "nǐ shì Zhōngguórén ma?", "Bạn là người Trung Quốc phải không?"]] },
    { pat: "dung", day: 6, nav: "Trả lời đúng hay sai", t: "Trả lời đúng hay sai: shì, duì / bú shì, bú duì",
      use: "Khi ai hỏi một thông tin (… ma?), trả lời thông tin đó đúng hay sai.",
      f: [[OP("Đúng:"), W("shì", "phải"), OP("/"), W("duì", "đúng"), OP("+"), SL("nhắc lại câu")], [OP("Sai:"), W("bú shì", "không phải"), OP("/"), W("bú duì", "không đúng"), OP("+"), SL("nói thông tin đúng")]],
      p: ["Thông tin đúng: shì! hoặc duì! rồi nhắc lại cho rõ: duì! tā shì Yuènánrén!", "Thông tin sai: bú shì hoặc bú duì, rồi nói cái đúng: bú shì, tā shì Zhōngguórén.", "Lời mời, đề nghị (nǐmen hē kāfēi ma?) thì không dùng shì, duì mà dùng hǎo de hoặc kěyǐ như Ngày 5."],
      steps: [[["Hỏi", C("她是越南人吗", "tā shì Yuènánrén ma?", "Cô ấy là người Việt Nam phải không?")], ["Đúng", C("对她是越南人", "duì! tā shì Yuènánrén!", "Đúng! Cô ấy là người Việt Nam!")], ["Sai", C("不是她是中国人", "bú shì, tā shì Zhōngguórén.", "Không phải, cô ấy là người Trung Quốc.")]]],
      ex: [["是她是越南人", "shì! tā shì Yuènánrén!", "Phải! Cô ấy là người Việt Nam!"], ["不对我是越南人", "bú duì, wǒ shì Yuènánrén.", "Không đúng, tôi là người Việt Nam."], ["好的", "hǎo de!", "Được! (đồng ý lời mời)"]] },
    { pat: "butai", day: 6, nav: "bú tài: không … lắm", t: "bú tài: không … lắm",
      use: "Nói nhẹ nhàng là mình không thích lắm, không ngon lắm. Nghe lịch sự hơn bù.",
      f: [[SL("Người"), OP("+"), W("bú tài", "không … lắm"), OP("+"), SL("xǐhuan / tính từ")]],
      p: ["bú tài đặt ngay trước từ muốn nói giảm: wǒ bú tài xǐhuan … (tôi không thích … lắm).", "bù đứng trước tài (thanh 4) nên đọc bú.", "Thầy ngắt cụm: wǒ / bú tài xǐhuan / qù Táiwān."],
      steps: [[["Không thích", C("我不喜欢喝咖啡", "wǒ bù xǐhuan hē kāfēi.", "Tôi không thích uống cà phê.")], ["Nói nhẹ hơn", C("我不太喜欢喝咖啡", "wǒ bú tài xǐhuan hē kāfēi.", "Tôi không thích uống cà phê lắm.")]]],
      ex: [["我不太喜欢去台湾", "wǒ bú tài xǐhuan qù Táiwān.", "Tôi không thích đi Đài Loan lắm."], ["我不太喜欢吃辣", "wǒ bú tài xǐhuan chī là.", "Tôi không thích ăn cay lắm."], ["火锅不太好吃", "huǒguō bú tài hǎochī.", "Lẩu không ngon lắm."]] },
    { pat: "quwan", day: 6, nav: "qù … wán: đi … chơi", t: "qù + nơi + wán: đi … chơi",
      use: "Nói đi đâu chơi, hỏi bạn thích đi đâu chơi.",
      f: [[W("qù", "đi"), OP("+"), SL("nơi: Měiguó, Yīngguó…"), OP("+"), W("wán", "chơi")], [W("nǐ", "bạn"), W("xǐhuan", "thích"), W("qù", "đi"), SL("nơi"), W("wán", "chơi"), W("ma", "không? (hỏi)")]],
      p: ["Nơi chốn đứng giữa qù và wán, giống tiếng Việt “đi Mỹ chơi”.", "Thêm xǐhuan (thích), xiǎng (muốn) phía trước: wǒ xiǎng qù Zhōngguó wán (tôi muốn đi Trung Quốc chơi)."],
      steps: [[["Hỏi", C("你喜欢去美国玩吗", "nǐ xǐhuan qù Měiguó wán ma?", "Bạn thích đi Mỹ chơi không?")], ["Trả lời", C("我喜欢去英国玩", "wǒ xǐhuan qù Yīngguó wán!", "Tôi thích đi Anh chơi!")]]],
      ex: [["我想去中国玩", "wǒ xiǎng qù Zhōngguó wán.", "Tôi muốn đi Trung Quốc chơi."], ["我想去台湾玩", "wǒ xiǎng qù Táiwān wán.", "Tôi muốn đi Đài Loan chơi."], ["我们去北京玩", "wǒmen qù Běijīng wán.", "Chúng tôi đi Bắc Kinh chơi."]] },
    { pat: "chao", day: 6, nav: "Chào: … hǎo!", t: "Chào ai đó: … hǎo!",
      use: "Chào thầy cô, sếp, mọi người: gọi người đó rồi thêm hǎo.",
      f: [[SL("Người"), OP("+"), W("hǎo", "khỏe, tốt (lời chào)")]],
      p: ["nǐ hǎo (chào bạn), lǎoshī hǎo (chào thầy cô), lǎobǎn hǎo (chào sếp), dàjiā hǎo (chào mọi người).", "lǎobǎn hǎo có ba thanh 3 liền nhau: đọc láobán hǎo (2-2-3). nǐ hǎo đọc ní hǎo."],
      ex: [["老师好", "lǎoshī hǎo!", "Chào thầy (cô)!"], ["老板好", "lǎobǎn hǎo!", "Chào sếp!"], ["大家好", "dàjiā hǎo!", "Chào mọi người!"]] },
    { pat: "zw", day: 6, nav: "shuō, xué Zhōngwén", t: "Nói, học tiếng Trung: shuō / xué Zhōngwén",
      use: "Nói mình học, nói được tiếng Trung tới đâu.",
      f: [[W("shuō", "nói"), OP("/"), W("xué", "học"), OP("+"), W("Zhōngwén", "tiếng Trung")], [SL("Người"), OP("+"), W("kěyǐ", "được, có thể"), W("shuō", "nói"), SL("yìdiǎndiǎn …")]],
      p: ["Zhōngwén và Hànyǔ đều là tiếng Trung. Nói chuyện hằng ngày người ta hay dùng Zhōngwén.", "Nói được một chút: kěyǐ shuō yìdiǎndiǎn Zhōngwén. yìdiǎndiǎn đứng trước Zhōngwén."],
      ex: [["她可以说一点点中文", "tā kěyǐ shuō yìdiǎndiǎn Zhōngwén.", "Cô ấy nói được một chút tiếng Trung."], ["我很喜欢学中文", "wǒ hěn xǐhuan xué Zhōngwén!", "Tôi rất thích học tiếng Trung!"], ["你可以说中文吗", "nǐ kěyǐ shuō Zhōngwén ma?", "Bạn nói được tiếng Trung không?"]] },
    { pat: "mucdo", day: 6, md: true, nav: "Mở rộng: mức độ (hơi, khá, rất, quá)", t: "Mở rộng: nói mức độ khi khen, chê (hơi, khá, rất, quá…)",
      use: "Thầy chưa dạy phần này, mình thêm để Thảo nói cảm nhận tự nhiên hơn: không … lắm, hơi, cũng được, khá, rất, quá." },
    { pat: "zhege", day: 7, nav: "zhège, nàge: này, kia", t: "zhège / nàge: cái này, cái kia",
      use: "Chỉ một vật hay một người: cái này, cái điện thoại này, cô giáo đó.",
      f: [[W("zhège", "cái này"), OP("/"), W("nàge", "cái kia, cái đó")], [W("zhè", "này"), OP("/"), W("nà", "kia"), OP("+"), W("ge", "cái (lượng từ)"), OP("+"), SL("vật / người")]],
      p: ["Ngược với tiếng Việt: “này, kia” đứng trước. Cái điện thoại này là zhège shǒujī.", "Giữa zhè / nà và danh từ cần có lượng từ. ge là lượng từ chung, đọc nhẹ.", "Nói về người cũng được: zhège rén (người này), nàge lǎoshī (cô giáo đó)."],
      steps: [[["Cái này", C("我喜欢这个", "wǒ xǐhuan zhège.", "Tôi thích cái này.")], ["Thêm tên đồ vật", C("我喜欢这个手机", "wǒ xǐhuan zhège shǒujī.", "Tôi thích cái điện thoại này.")]]],
      ex: [["他不喜欢这个", "tā bù xǐhuan zhège.", "Anh ấy không thích cái này."], ["我喜欢那个", "wǒ xǐhuan nàge!", "Tôi thích cái đó!"], ["那个老师很漂亮", "nàge lǎoshī hěn piàoliang!", "Cô giáo đó rất đẹp!"]] },
    { pat: "shenme", day: 7, nav: "shénme: cái gì?", t: "Động từ + shénme: … cái gì?",
      use: "Hỏi cái này là gì, bạn ăn gì, bạn nói gì.",
      f: [[SL("Người"), OP("+"), SL("động từ"), OP("+"), W("shénme", "gì")], [W("zhège", "cái này"), W("shì", "là"), W("shénme", "cái gì")]],
      p: ["Trật tự giống hệt tiếng Việt: nǐ chī shénme? (bạn ăn gì?).", "Có shénme là đã thành câu hỏi, không thêm ma ở cuối."],
      ex: [["这个是什么", "zhège shì shénme?", "Cái này là cái gì?"], ["你说什么", "nǐ shuō shénme?", "Bạn nói gì?"], ["你吃什么", "nǐ chī shénme?", "Bạn ăn gì?"]] },
    { pat: "shenmen", day: 7, nav: "shénme + danh từ, hỏi tên", t: "shénme + danh từ: tên gì, điện thoại gì, sách gì",
      use: "Hỏi thông tin chi tiết của một thứ, ví dụ hỏi tên.",
      f: [[SL("Người"), OP("+"), SL("động từ"), OP("+"), W("shénme", "gì"), OP("+"), SL("danh từ")], [OP("Hỏi tên:"), W("nǐ", "bạn"), W("jiào", "tên là"), W("shénme", "gì"), W("míngzi", "tên")], [OP("Trả lời:"), W("wǒ", "tôi"), W("jiào", "tên là"), OP("+"), SL("tên")]],
      p: ["Ngược với tiếng Việt: shénme đứng trước danh từ. “Tên gì” là shénme míngzi, “sách gì” là shénme shū.", "Trả lời thì thay cả cụm shénme … bằng câu trả lời: wǒ xǐhuan píngguǒ shǒujī."],
      steps: [[["Hỏi", C("你叫什么名字", "nǐ jiào shénme míngzi?", "Bạn tên là gì?")], ["Trả lời", C("我叫青草", "wǒ jiào Qīngcǎo.", "Tôi tên là Thanh Thảo.")]]],
      ex: [["你喜欢什么手机", "nǐ xǐhuan shénme shǒujī?", "Bạn thích điện thoại gì?"], ["我喜欢苹果手机", "wǒ xǐhuan píngguǒ shǒujī.", "Tôi thích điện thoại iPhone."], ["你在看什么书", "nǐ zài kàn shénme shū?", "Bạn đang đọc sách gì?"]] },
    { pat: "bathi", day: 7, nav: "Đã, đang, sẽ: le, zài, huì", t: "Đã, đang, sẽ: le, zài, huì",
      use: "Nói việc đã làm, đang làm hay sẽ làm.",
      f: [[OP("Đã:"), SL("người + động từ"), OP("+"), W("le", "rồi")], [OP("Đang:"), SL("người"), OP("+"), W("zài", "đang"), OP("+"), SL("động từ")], [OP("Sẽ:"), SL("người"), OP("+"), W("huì", "sẽ"), OP("+"), SL("động từ")]],
      p: ["Động từ không đổi. Chỉ thêm le ở cuối câu, hoặc zài, huì trước động từ.", "huì còn có nghĩa “biết làm” (do đã học). Nghe cả câu để biết là “sẽ” hay “biết”."],
      steps: [[["Đã", C("我吃饭了", "wǒ chīfàn le!", "Tôi ăn cơm rồi!")], ["Đang", C("我在吃饭", "wǒ zài chīfàn!", "Tôi đang ăn cơm!")], ["Sẽ", C("我会吃饭", "wǒ huì chīfàn!", "Tôi sẽ ăn cơm!")]]],
      ex: [["我在学韩语", "wǒ zài xué Hányǔ.", "Tôi đang học tiếng Hàn."], ["我会去中国玩", "wǒ huì qù Zhōngguó wán.", "Tôi sẽ đi Trung Quốc chơi."]] },
    { pat: "ruguo", day: 7, nav: "rúguǒ: nếu", t: "rúguǒ …, … huì …: nếu … thì sẽ …",
      use: "Nói điều kiện và việc mình sẽ làm.",
      f: [[W("rúguǒ", "nếu"), OP("+"), SL("điều kiện"), OP(","), SL("người"), OP("+"), W("huì", "sẽ"), OP("+"), SL("việc sẽ làm")]],
      p: ["Trật tự giống tiếng Việt: vế “nếu” đứng trước, vế “sẽ” đứng sau."],
      steps: [[["Điều kiện", C("如果我有钱", "rúguǒ wǒ yǒu qián", "nếu tôi có tiền")], ["Cả câu", C("如果我有钱，我会买这个手表", "rúguǒ wǒ yǒu qián, wǒ huì mǎi zhège shǒubiǎo.", "Nếu tôi có tiền, tôi sẽ mua cái đồng hồ này.")]]],
      ex: [["如果我有钱，我会去台湾玩", "rúguǒ wǒ yǒu qián, wǒ huì qù Táiwān wán.", "Nếu tôi có tiền, tôi sẽ đi Đài Loan chơi."], ["如果你喜欢，我会买", "rúguǒ nǐ xǐhuan, wǒ huì mǎi.", "Nếu bạn thích, tôi sẽ mua."]] },
    { pat: "chuc", day: 7, nav: "Chúc: … kuàilè!", t: "Lời chúc: … kuàilè!",
      use: "Chúc sinh nhật, chúc năm mới, chào buổi sáng.",
      f: [[SL("dịp"), OP("+"), W("kuàilè", "vui vẻ")]],
      p: ["Dịp đứng trước, kuàilè đứng sau: shēngrì kuàilè, xīnnián kuàilè.", "Chào buổi sáng: zǎo'ān, thân mật thì chỉ nói zǎo."],
      ex: [["生日快乐", "shēngrì kuàilè!", "Sinh nhật vui vẻ!"], ["新年快乐", "xīnnián kuàilè!", "Năm mới vui vẻ!"], ["早安", "zǎo'ān!", "Chào buổi sáng!"]] },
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
    const HZK = { "bù": "不", "méi": "没" };
    const cards = h("div.gp-cmp", BM.map(c => h("div.gp-side", h("div.gp-sideh", Z.tonePy(c.k), h("span", c.vi), HZK[c.k] ? h("button.b1-play.gp-hsay", { "aria-label": "Nghe", onclick: () => say(l, { id: "gp_" + HZK[c.k], hz: HZK[c.k], py: c.k, vi: c.vi }) }, "🔊") : null), h("div.gp-lab", "Dùng cho"),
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
  /* ---------- Mức độ cảm xúc (mở rộng Ngày 6): thang từ ít đến nhiều, yǒudiǎnr hay yìdiǎnr, bài chọn nhanh ---------- */
  const MD_V = [   // [pinyin mẫu, chữ Hán mẫu, nghĩa mẫu]; ~ = chỗ đặt từ
    ["yìdiǎnr yě bù ~", "一点儿也不~", "không ~ chút nào"], ["bù ~", "不~", "không ~"], ["bú tài ~", "不太~", "không ~ lắm"], ["yǒudiǎnr ~", "有点儿~", "hơi ~"],
    ["tǐng ~ de", "挺~的", "khá ~"], ["hěn ~", "很~", "rất ~"], ["fēicháng ~", "非常~", "vô cùng ~"], ["tài ~ le", "太~了", "~ quá!"]];
  const MD_A = [
    ["bù ~", "不~", "không ~"], ["bú tài ~", "不太~", "không ~ lắm"], ["mǎmǎhūhū", "马马虎虎", "tàm tạm (cũng cũng)"], ["hái kěyǐ", "还可以", "cũng được"],
    ["tǐng ~ de", "挺~的", "khá ~"], ["hěn ~", "很~", "rất ~"], ["fēicháng ~", "非常~", "cực kì ~"], ["tài ~ le", "太~了", "~ quá!"]];
  const mdFill = (t, py, hz, vi) => ({ py: t[0].replace("~", py), hz: t[1].replace("~", hz), vi: t[2].replace("~", vi) });
  const MD_NOTE = { "yìdiǎnr yě bù": "yìdiǎnr yě bù + …: không … chút nào", "yǒudiǎnr": "yǒu và diǎn đều thanh 3: đọc yóudiǎnr", "tǐng": "tǐng … de: khá …, hay dùng khi nói chuyện", "mǎmǎhūhū": "cũng cũng, tàm tạm (hơi chê nhẹ)", "hái kěyǐ": "cũng được, tạm ổn (hơi khen nhẹ)", "tài": "tài … le: … quá! (cảm thán)" };
  function mucdoBlock(l) {
    const sayX = x => say(l, Object.assign({ id: "md_" + bareHz(x.hz) }, x));
    const scale = (list, py, hz, vi) => h("div.md-scale", list.map((t, i) => { const x = mdFill(t, py, hz, vi); const key = Object.keys(MD_NOTE).find(k => t[0].startsWith(k));
      return h("button.md-step", { style: "--md:" + i / (list.length - 1), onclick: () => sayX(x) }, h("span.md-n", i + 1), h("span.md-py", Z.tonePy(x.py)), h("span.md-vi", x.vi), key ? h("small", MD_NOTE[key]) : null, h("b.md-ico", "🔊")); }));
    const tabs = h("div.md-tabs"), host = h("div");
    const views = [["❤️ thích (động từ)", () => scale(MD_V, "xǐhuan", "喜欢", "thích")], ["😋 ngon (tính từ)", () => scale(MD_A, "hǎochī", "好吃", "ngon")]];
    const show = k => { tabs.querySelectorAll("button").forEach((b, j) => b.classList.toggle("on", j === k)); host.innerHTML = ""; host.append(views[k][1]()); };
    views.forEach(([t], k) => tabs.append(h("button.zg-chip", { onclick: () => show(k) }, t)));
    show(0);
    /* yǒudiǎnr hay yìdiǎnr */
    const ex = (hz, py, vi) => exRow(l, C(hz, py, vi));
    const cmp = h("div.gp-cmp",
      h("div.gp-side", h("div.gp-sideh", Z.tonePy("yǒudiǎnr"), h("span", "hơi …"), h("button.b1-play.gp-hsay", { "aria-label": "Nghe", onclick: () => sayX({ hz: "有点儿", py: "yǒudiǎnr", vi: "hơi" }) }, "🔊")), h("div.gp-lab", "Đứng TRƯỚC tính từ, động từ cảm xúc"),
        h("ul.gp-uses", h("li", "Thường nói điều mình hơi không thích, hơi khó chịu"), h("li", "Đọc yóudiǎnr (hai thanh 3)")),
        ex("火锅有点儿辣", "huǒguō yǒudiǎnr là.", "Lẩu hơi cay."), ex("我有点儿忙", "wǒ yǒudiǎnr máng.", "Tôi hơi bận."), ex("我也有点儿喜欢", "wǒ yě yǒudiǎnr xǐhuan.", "Tôi cũng hơi thích.")),
      h("div.gp-side", h("div.gp-sideh", Z.tonePy("yìdiǎnr"), h("span", "một chút"), h("button.b1-play.gp-hsay", { "aria-label": "Nghe", onclick: () => sayX({ hz: "一点儿", py: "yìdiǎnr", vi: "một chút" }) }, "🔊")), h("div.gp-lab", "Đứng SAU động từ, chỉ số lượng"),
        h("ul.gp-uses", h("li", "yìdiǎndiǎn: một chút chút (Ngày 5), nhỏ hơn nữa"), h("li", "yìdiǎnr yě bù …: không … chút nào")),
        ex("我可以吃一点点", "wǒ kěyǐ chī yìdiǎndiǎn.", "Tôi ăn được một chút chút."), ex("她可以说一点点中文", "tā kěyǐ shuō yìdiǎndiǎn Zhōngwén.", "Cô ấy nói được một chút tiếng Trung."), ex("我一点儿也不喜欢吃辣", "wǒ yìdiǎnr yě bù xǐhuan chī là.", "Tôi không thích ăn cay chút nào.")));
    /* chọn nhanh: câu tiếng Việt -> chọn câu đúng mức độ */
    const qbox = h("div.gp-quiz"); let n = 0, ok = 0; const N = 6;
    const mkQ = () => { const verb = Math.random() < .55, list = verb ? MD_V : MD_A, i = Math.floor(Math.random() * list.length);
      const f = t => verb ? mdFill(t, "xǐhuan hē kāfēi", "喜欢喝咖啡", "thích uống cà phê") : mdFill(t, "hǎochī", "好吃", "ngon");
      const pre = verb ? ["wǒ ", "我", "Tôi "] : ["huǒguō ", "火锅", "Lẩu "];
      const full = t => { const x = f(t); return { py: pre[0] + x.py + ".", hz: pre[1] + x.hz + "。", vi: pre[2] + x.vi.replace(/!$/, "") + "." }; };
      const others = shuffle(list.map((t, j) => j).filter(j => j !== i && Math.abs(j - i) <= 3)).slice(0, 2);
      return { ans: full(list[i]), opts: shuffle([i].concat(others)).map(j => full(list[j])) }; };
    function drawQ() {
      qbox.innerHTML = "";
      if (n >= N) { qbox.append(h("div.gp-qdone", "Đúng " + ok + "/" + N + (ok === N ? ". Giỏi quá!" : ". Làm lại để nhớ chắc hơn nhé."), h("button.b1-link", { onclick: () => { n = 0; ok = 0; drawQ(); } }, "↺ Làm lại"))); return; }
      const q = mkQ(), res = h("div.gp-qres");
      const btns = h("div.gp-qbtns.md-q", q.opts.map(o => h("button.b1-opt", { onclick: e => {
        if (res.childNodes.length) return; const good = o.py === q.ans.py; if (good) ok++;
        e.currentTarget.classList.add(good ? "ok" : "no"); [...btns.children].forEach((b, k) => { b.disabled = true; if (q.opts[k].py === q.ans.py) b.classList.add("ok"); });
        res.append(h("div.b1-msg" + (good ? ".good" : ".bad"), good ? "✓ Đúng rồi!" : "Chưa đúng."), exRow(l, C(q.ans.hz, q.ans.py, q.ans.vi)), h("button.b1-submit", { onclick: () => { n++; drawQ(); } }, n + 1 < N ? "Câu tiếp ▶" : "Xem kết quả"));
        sayX(q.ans);
      } }, Z.tonePy(o.py))));
      qbox.append(h("div.gp-qn", "Câu " + (n + 1) + "/" + N + ": câu nào đúng mức độ?"), h("div.gp-vi.big", q.ans.vi), btns, res);
    }
    drawQ();
    return [h("div.gp-lab.top", "Thang mức độ: từ ít đến nhiều (bấm để nghe)"), tabs, host,
      h("div.gp-why", h("p", "Câu khen, chê đơn giản nhất: chủ ngữ + từ chỉ mức độ + tính từ hoặc xǐhuan. Nói “cũng” thì thêm yě phía trước: wǒ yě hěn xǐhuan (tôi cũng rất thích).")),
      h("div.gp-lab.top", "yǒudiǎnr hay yìdiǎnr?"), cmp,
      h("div.gp-lab.top", "Thử nhanh"), qbox];
  }
  /** một mẫu ngữ pháp thành một thẻ (dùng ở tab Ngữ pháp và ở trang học Ngày 4) */
  function gramCard(l, g, k, all, practise) {
    const exs = (g.ex || []).map(e => Array.isArray(e) ? (e.length >= 3 ? C(e[0], e[1], e[2], e[3]) : X(e[0], e[1])) : X(e)).filter(x => x.py);
    const stepsEl = (g.steps || []).map(ch => h("div.gp-steps", ch.map(([lab, x], j) => { all.push(x); return [j ? h("div.gp-arrow", "↓") : null, h("div.gp-step", h("div.gp-lab", lab), exRow(l, x))]; })));
    exs.forEach(x => all.push(x));
    return h("section.b1-card.gp", { id: "tr-g" + k },
      h("h3", g.t), h("p.gp-use", g.use),
      g.md ? mucdoBlock(l) : g.cmp ? cmpBlock(l) : [
        h("div.gp-box", h("div.gp-lab", "Công thức"), g.f.map(f => formula(f, l, (g.steps || []).flat().map(z => z[1]).concat(exs)))),
        h("div.gp-why", g.p.map(t => h("p", t))),
        stepsEl.length ? [h("div.gp-lab.top", "Từng bước"), stepsEl] : null,
        exs.length ? [h("div.gp-lab.top", "Thêm ví dụ"), h("div.gp-exs", exs.map(x => exRow(l, x)))] : null],
      h("div.b1-acts", h("button.b1-btn.teach", { onclick: e => practise(g, "xep", e) }, "🧱 Dịch theo mẫu này"), h("button.b1-btn", { onclick: e => practise(g, "noi", e) }, "🗣 Nói theo mẫu này")));
  }
  /* ---------- 📖 Ngữ pháp dạng app: mỗi điểm một màn, chip chọn điểm, Trước / Sau, nhớ chỗ đang học, luyện ngay trong từng điểm ---------- */
  const GA_KEY = "lse_zh_ga_", GA_DONE = "lse_zh_ga_done";
  const gaGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
  const gaSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  /** câu ví dụ của một điểm: các bước rồi ví dụ thêm (không trùng) */
  function gaItems(g) {
    const out = [], seen = new Set(), add = x => { if (x && x.py && !seen.has(bareHz(x.hz))) { seen.add(bareHz(x.hz)); out.push(x); } };
    (g.steps || []).forEach(ch => ch.forEach(([, x]) => add(x)));
    (g.ex || []).forEach(e => add(Array.isArray(e) ? (e.length >= 3 ? C(e[0], e[1], e[2], e[3]) : X(e[0], e[1])) : typeof e === "object" ? e : X(e)));
    if (g.pat && !out.length) BANK.filter(x => x.pat === g.pat).slice(0, 4).forEach(add);
    return out;
  }
  /** câu luyện của một điểm: ví dụ + câu trong kho cùng mẫu */
  const gaPool = (g, ex) => { const seen = new Set(ex.map(x => bareHz(x.hz))); const a = ex.concat(BANK.filter(x => x.pat === g.pat && !seen.has(bareHz(x.hz)) && seen.add(bareHz(x.hz)))); return g.pat && B.cauBank ? a.concat(B.cauPick(B.cauBank(null, B.DAYS.map(x => x.d).filter(d => d <= (g.day || 3))).filter(x => x.pat === g.pat && !seen.has(bareHz(x.hz))), 24)) : a; };
  function grammarApp(l, list, scope) {
    const wrap = h("section.b1-card.ga");
    if (!list.length) { wrap.append(h("p.b1-sub", "Chưa có điểm ngữ pháp nào.")); return wrap; }
    const key = GA_KEY + scope, done = new Set(gaGet(GA_DONE, []));
    let i = Math.min(list.length - 1, Math.max(0, +gaGet(key, 0) || 0));
    const chipRow = h("div.ga-chips"), body = h("div.ga-body"), count = h("span.ga-count");
    function chips() {
      chipRow.innerHTML = "";
      list.forEach((g, k) => chipRow.append(h("button.ga-chip" + (k === i ? ".on" : "") + (done.has(g.pat) ? ".done" : ""), { onclick: () => show(k) },
        h("span.ga-n", done.has(g.pat) ? "✓" : k + 1), h("span", g.nav))));
      const on = chipRow.children[i]; if (on && on.scrollIntoView) setTimeout(() => { try { on.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) { } }, 30);
      count.textContent = "Điểm " + (i + 1) + "/" + list.length;
    }
    function markDone(g) { if (!done.has(g.pat)) { done.add(g.pat); gaSet(GA_DONE, [...done]); chips(); } }
    function show(k) {
      Z.stopAudio(); i = k; gaSet(key, i); chips(); body.innerHTML = "";
      const g = list[i], ex = gaItems(g); let pool = gaPool(g, ex);
      const notes = (g.p || []), shortN = notes.slice(0, 2), more = notes.slice(2);
      const exTable = ex.length ? h("table.ga-ex", h("thead", h("tr", h("th", "Câu"), h("th", "Nghĩa"), h("th", ""))),
        h("tbody", ex.map(x => { const st = h("small.tr-src"); return h("tr",
          h("td.ga-py", h("button.ga-say", { onclick: () => say(l, x, st) }, Z.tonePy(x.py)), (x.say || sandhi(x.py)) ? h("small.ga-sandhi", "🔁 khi nói đọc: ", Z.tonePy(x.say || sandhi(x.py))) : null, st),
          h("td.ga-vi", x.vi), h("td.ga-act", h("button.b1-play", { "aria-label": "Nghe", onclick: () => say(l, x, st) }, "🔊"), starBtn(l, x))); }))) : null;
      /* luyện ngay */
      const prac = h("div.ga-prac"), host = h("div.ga-host");
      const back = () => { Z.stopAudio(); host.innerHTML = ""; menu(); };
      const DR = [
        ["dich", "✍️", "Dịch Việt → pinyin", "Gõ cả dấu thanh, bấm từ để xem gợi ý", 2],
        ["xep", "🧱", "Xếp câu", "Xếp thẻ pinyin thành câu", 3],
        ["noi", "🗣", "Nói câu", "Đọc tiếng Việt, nói tiếng Trung, Gemini chấm", 1],
        ["nghe", "👂", "Nghe hiểu", "Nghe câu, chọn nghĩa", 1]];
      function menu() {
        host.innerHTML = "";
        host.append(h("div.ga-drills", DR.filter(d => pool.filter(x => toks(x.py).length >= d[4]).length).map(([m, ico, t, dd]) => h("button.ga-drill", { onclick: () => start(m) }, h("span.ga-dico", ico), h("b", t), h("small", dd)))));
      }
      function start(m) {
        host.innerHTML = ""; markDone(g); pool = gaPool(g, ex);   // mỗi lần luyện lấy nhóm câu ghép khác
        const title = ["📖", g.nav];
        if (m === "dich" && B.quiz) B.quiz(host, l, pool.map(x => Object.assign({}, x)), "dichvi", back, { n: Math.min(6, Math.max(3, pool.length)), title: ["✍️", "Dịch theo mẫu: " + g.nav], say: x => say(l, x) });
        else run(host, l, m, pool.filter(x => m !== "xep" || toks(x.py).length >= 3), back, title[0] + " " + g.nav);
      }
      menu();
      prac.append(h("div.ga-h", "🎯 Luyện ngay"), host);
      body.append(
        h("div.ga-head", h("h3", g.t), h("p.ga-use", g.use)),
        g.md ? mucdoBlock(l) : g.cmp ? cmpBlock(l) : [
          h("div.ga-box", h("div.ga-lab", "Công thức"), g.f.map(f => formula(f, l, ex))),
          shortN.length ? h("ul.ga-notes", shortN.map(t => h("li", t))) : null,
          more.length ? h("details.ga-more", h("summary", "Xem thêm " + more.length + " ghi chú"), h("ul.ga-notes", more.map(t => h("li", t)))) : null,
          exTable ? [h("div.ga-lab.top", "Ví dụ (bấm câu để nghe)"), exTable] : null],
        prac);
      if (ex.length) setTimeout(() => warmList(l, ex, body), 600);
      navP.disabled = i === 0; navN.textContent = i < list.length - 1 ? "Điểm sau ▶" : "✓ Xong phần ngữ pháp";
    }
    const navP = h("button.b1-btn.ghost", { onclick: () => { if (i > 0) { show(i - 1); window.scrollTo(0, wrap.offsetTop - 60); } } }, "◀ Điểm trước");
    const navN = h("button.b1-btn", { onclick: () => { if (i < list.length - 1) { show(i + 1); window.scrollTo(0, wrap.offsetTop - 60); } else { markDone(list[i]); toast("Xong phần ngữ pháp rồi! Qua phần Câu mẫu hoặc Luyện tập nhé.", 2500); } } }, "Điểm sau ▶");
    wrap.append(h("div.ga-top", h("b", "📖 Ngữ pháp"), count), chipRow, body, h("div.ga-nav", navP, navN));
    show(i);
    return wrap;
  }
  function nguphapView(box, l) {
    box.innerHTML = "";
    const days = [...new Set(G.map(g => g.day || 0))].sort((a, b) => a - b), FK = "lse_zh_ga_filter";
    let f = gaGet(FK, "all"); if (f !== "all" && !days.includes(f)) f = "all";
    const lab = d => d ? "Ngày " + d : "Ngày 1–3";
    const host = h("div");
    const chipsEl = h("div.ga-filter", h("span.b1-lab", "Xem:"), [["all", "Tất cả"]].concat(days.map(d => [d, lab(d)])).map(([k, t]) => h("button.zg-chip" + (k === f ? ".on" : ""), { onclick: e => { f = k; gaSet(FK, f); chipsEl.querySelectorAll("button").forEach(b => b.classList.remove("on")); e.currentTarget.classList.add("on"); draw(); } }, t)));
    function draw() { host.innerHTML = ""; const list = G.filter(g => f === "all" || (g.day || 0) === f); host.append(grammarApp(l, list, "tab_" + f)); }
    box.append(h("section.b1-card.ga-intro", h("div.b1-step", h("span.b1-num", "📖"), h("div", h("h3", "Ngữ pháp đã học"), h("p.b1-sub", "Mỗi điểm một màn: công thức, ví dụ có loa, rồi luyện ngay. Bấm chip để chọn điểm."))), chipsEl), host);
    draw();
  }

  /** các thẻ ngữ pháp của một ngày học (trang Học bài) */
  function gramSections(l, day) {
    const list = G.filter(g => g.day === day);
    return list.length ? [grammarApp(l, list, "d" + day)] : [];
  }
  function gramSectionsOld(l, day) {
    const all = [], cards = [];
    const practise = (g, mode, e) => { const host = e.currentTarget.closest(".b1-card").parentElement, keep = [...host.childNodes]; host.innerHTML = ""; window.scrollTo(0, 0); run(host, l, mode, g.pat, () => { host.innerHTML = ""; keep.forEach(n => host.append(n)); }, "📖 " + g.t); };
    G.forEach((g, k) => { if (g.day === day) cards.push(gramCard(l, g, k, all, practise)); });
    if (cards.length) setTimeout(() => warmList(l, all, cards[0]), 1500);
    return cards;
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
     Tự xếp từ của bài vào chủ đề: mỗi lần cô thêm từ vào bài, tab này tự cập nhật.
     - Từ đã học = từ có trong bài (dùng đúng dòng của bài, nên có giọng thầy thì phát giọng thầy).
     - Từ mới thêm = vài từ cùng chủ đề mà bài chưa có (Gemini đọc theo chữ Hán + pinyin, lưu lại).
     - Mẫu câu = khung câu theo chức năng giao tiếp, câu ví dụ ghép từ chính các từ trong bài.
     Một chủ đề chỉ hiện khi bài có từ 2 từ thuộc chủ đề đó. Chỉ pinyin + nghĩa (chưa học chữ Hán). */
  const cleanVi = v => String(v || "").split(/[,(;]/)[0].trim().toLowerCase();
  const T = (hz, py, vi) => ({ hz, py, vi });
  const mk = (hz, py, vi, extra) => { const x = Object.assign({ id: "cd_" + bareHz(hz), hz, py, vi }, extra || {}); const s = sandhi(py); if (s && !x.say) x.say = s; return x; };
  /* biến điệu hai thanh 3 liền nhau (chỉ cặp đúng 2 âm, để không đoán sai chuỗi dài) */
  const PV = "aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ";
  const SYLRE = new RegExp("(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[" + PV + "]+(?:ng(?![" + PV + "])|n(?![" + PV + "])|r(?![" + PV + "]))?", "gi");
  const T32 = { "ǎ": "á", "ě": "é", "ǐ": "í", "ǒ": "ó", "ǔ": "ú", "ǚ": "ǘ" };
  /** cách đọc thật khi nói (biến điệu): chuỗi thanh 3 liền nhau -> các chữ trước đọc thanh 2; bù trước thanh 4 -> bú; yī trước thanh 4 -> yí, trước thanh khác -> yì.
      Trả về pinyin đọc thật, hoặc null nếu không đổi */
  const TONEOF = c => /[āēīōūǖ]/.test(c) ? 1 : /[áéíóúǘ]/.test(c) ? 2 : /[ǎěǐǒǔǚ]/.test(c) ? 3 : /[àèìòùǜ]/.test(c) ? 4 : 0;
  const NUMSYL = /^(líng|yī|èr|sān|sì|wǔ|liù|qī|bā|jiǔ|shí|bǎi|qiān)$/i;
  function sandhi(py) {
    const s = String(py || "").normalize("NFC"), m = [...s.matchAll(SYLRE)];
    if (m.length < 2) return null;
    const tone = m.map(x => TONEOF(x[0])), brk = m.map((x, i) => i > 0 && /[,.!?，。！？;:…]/.test(s.slice(m[i - 1].index + m[i - 1][0].length, x.index)));
    const rep = new Map();
    /* từ (cụm viết liền) của từng âm tiết: trong một từ thì chữ thanh 3 trước đổi thanh 2; giữa hai từ chỉ đổi khi từ sau là một chữ
       (lǎobǎn hǎo → láobán hǎo, wǒ hěn hǎo → wó hén hǎo), từ sau nhiều chữ thì giữ (nǐ kěyǐ → nǐ kéyǐ, như thầy đánh dấu 3-2-3) */
    const tokOf = [], tokLen = []; let t = -1, lastEnd = 0;
    m.forEach((x, i) => { if (i === 0 || /[\s,.!?，。！？;:…]/.test(s.slice(lastEnd, x.index))) t++; tokOf.push(t); tokLen[t] = (tokLen[t] || 0) + 1; lastEnd = x.index + x[0].length; });
    for (let i = 0; i + 1 < m.length; i++) {
      if (tone[i] !== 3 || tone[i + 1] !== 3 || brk[i + 1]) continue;
      if (m[i][0].toLowerCase() === m[i + 1][0].toLowerCase()) continue;   // chữ lặp (diǎndiǎn): cách đọc tùy người, không đoán
      if (tokOf[i] === tokOf[i + 1] || tokLen[tokOf[i + 1]] === 1) rep.set(i, m[i][0].replace(/[ǎěǐǒǔǚ]/, c => T32[c]));
    }
    m.forEach((x, i) => {
      const nx = i + 1 < m.length && !brk[i + 1] ? i + 1 : -1; if (nx < 0) return;
      const w = x[0].toLowerCase();
      if (w === "bù" && tone[nx] === 4) rep.set(i, x[0].replace("ù", "ú"));
      if (w === "yī" && !NUMSYL.test(m[nx][0]) && !(i > 0 && NUMSYL.test(m[i - 1][0]))) rep.set(i, x[0].replace("ī", tone[nx] === 4 ? "í" : tone[nx] ? "ì" : "ī"));
    });
    if (![...rep.entries()].some(([i, v]) => v !== m[i][0])) return null;
    let out = s; [...rep.keys()].sort((a, b) => b - a).forEach(i => { const x = m[i]; out = out.slice(0, x.index) + rep.get(i) + out.slice(x.index + x[0].length); });
    return out;
  }

  const one = (list, i) => list[Math.min(i || 0, list.length - 1)];
  const TOPICS = [
    { k: "giadinh", ico: "👪", t: "Gia đình", use: "Nói về người thân và giới thiệu gia đình mình.",
      keys: "妈妈 爸爸 哥哥 姐姐 弟弟 妹妹 爷爷 奶奶 姥姥 姥爷 外婆 外公 老公 老婆 丈夫 妻子 儿子 女儿 孩子 家",
      vi: /^(mẹ|bố|ba|má|anh trai|chị gái|em trai|em gái|ông nội|bà nội|ông ngoại|bà ngoại|chồng|vợ|con trai|con gái|gia đình)$/,
      added: [T("姐姐", "jiějie", "chị gái"), T("弟弟", "dìdi", "em trai"), T("妹妹", "mèimei", "em gái"), T("老婆", "lǎopó", "vợ"), T("儿子", "érzi", "con trai"), T("女儿", "nǚ'ér", "con gái"), T("家", "jiā", "nhà, gia đình")],
      pats: c => {
        const m = c.items.filter(w => bareHz(w.hz) !== "家"); if (!m.length) return [];
        const a = one(m, 0), b = one(m, 1), d = c.added.find(w => bareHz(w.hz) !== "家") || one(m, 2), th = one(c.things, 0);
        return [
          { t: "Giới thiệu thành viên gia đình", f: [W("zhè", "đây"), W("shì", "là"), W("wǒ", "tôi"), OP("+"), SL("thành viên")], p: "Giới thiệu người thân thì nói wǒ māma (mẹ tôi), bỏ de cho tự nhiên.",
            ex: [a, b].map(w => mk("这是我" + w.hz, "zhè shì wǒ " + w.py + ".", "Đây là " + cleanVi(w.vi) + " tôi.")) },
          { t: "Hỏi người đó là ai", f: [W("tā", "anh ấy, cô ấy"), W("shì", "là"), W("shéi", "ai"), OP("?  →"), W("tā", "anh ấy, cô ấy"), W("shì", "là"), W("wǒ", "tôi"), OP("+"), SL("thành viên")], p: "Câu hỏi có shéi (ai) thì không thêm ma. Trả lời: thay shéi bằng wǒ + thành viên.",
            ex: [mk("他是谁", "tā shì shéi?", "Người đó là ai?"), mk("他是我" + b.hz, "tā shì wǒ " + b.py + ".", "Đó là " + cleanVi(b.vi) + " tôi.")] },
          { t: "Hỏi có anh chị em không", f: [W("nǐ", "bạn"), W("yǒu", "có"), OP("+"), SL("thành viên"), OP("+"), W("ma", "không? (hỏi)")], p: "Trả lời có: wǒ yǒu …  Không có: wǒ méiyǒu … (không bao giờ nói bù yǒu).",
            ex: [mk("你有" + d.hz + "吗", "nǐ yǒu " + d.py + " ma?", "Bạn có " + cleanVi(d.vi) + " không?"), mk("我有" + d.hz, "wǒ yǒu " + d.py + ".", "Tôi có " + cleanVi(d.vi) + "."), mk("我没有" + d.hz, "wǒ méiyǒu " + d.py + ".", "Tôi không có " + cleanVi(d.vi) + ".")] },
          th ? { t: "Kể người thân thích gì", f: [W("wǒ", "tôi"), OP("+"), SL("thành viên"), OP("+"), W("xǐhuan", "thích"), OP("+"), SL("vật hoặc việc")], p: "Ghép với từ đã học để kể người thân thích gì.",
            ex: [a, b].map((w, i) => { const t = one(c.things, i); return mk("我" + w.hz + "喜欢" + t.hz, "wǒ " + w.py + " xǐhuan " + t.py + ".", cap(cleanVi(w.vi)) + " tôi thích " + cleanVi(t.vi) + "."); }) } : null];
      } },
    { k: "convat", ico: "🐾", t: "Con vật", use: "Nói mình thích con gì, nhà có nuôi con gì không.",
      keys: "狗 猫 鱼 鸟 鸡 马 牛 猪 兔子 熊猫 猴子 老鼠 老虎 大象",
      vi: /^(con )?(chó|mèo|cá|chim|gà|ngựa|bò|lợn|heo|thỏ|gấu trúc|khỉ|chuột|hổ|voi)$/, prefer: /chó|mèo|thỏ|chim/,
      added: [T("鸟", "niǎo", "con chim"), T("兔子", "tùzi", "con thỏ"), T("熊猫", "xióngmāo", "gấu trúc")],
      pats: c => { const a = one(c.items, 0), b = one(c.items, 1); return [
        { t: "Nói mình thích con gì", f: [W("wǒ", "tôi"), W("xǐhuan", "thích"), OP("+"), SL("con vật")], p: "Không thích thì thêm bù: wǒ bù xǐhuan …",
          ex: [mk("我喜欢" + a.hz, "wǒ xǐhuan " + a.py + ".", "Tôi thích " + cleanVi(a.vi) + "."), mk("我不喜欢" + b.hz, "wǒ bù xǐhuan " + b.py + ".", "Tôi không thích " + cleanVi(b.vi) + ".")] },
        { t: "Hỏi nhà có nuôi không", f: [W("nǐ", "bạn"), W("yǒu", "có"), OP("+"), SL("con vật"), OP("+"), W("ma", "không? (hỏi)")], p: "Trả lời: wǒ yǒu … (có) hoặc wǒ méiyǒu … (không có).",
          ex: [mk("你有" + a.hz + "吗", "nǐ yǒu " + a.py + " ma?", "Bạn có nuôi " + cleanVi(a.vi) + " không?"), mk("我没有" + a.hz, "wǒ méiyǒu " + a.py + ".", "Tôi không có " + cleanVi(a.vi) + ".")] }]; } },
    { k: "dovat", ico: "🎒", t: "Đồ vật", use: "Chỉ đồ vật, hỏi đồ này của ai.",
      keys: "书 本子 笔 钱 衣服 手机 手表 苹果手机 杯子 包 桌子 椅子 花儿 花 青草",
      vi: /^(cái |quyển |cuốn )?(sách|vở|bút|tiền|quần áo|áo|điện thoại|cốc|ly|túi|bàn|ghế|hoa|cỏ xanh)$/, prefer: /sách|quần áo|điện thoại|bút|hoa/,
      added: [T("手机", "shǒujī", "điện thoại"), T("笔", "bǐ", "cái bút"), T("杯子", "bēizi", "cái cốc")],
      pats: c => { const a = one(c.items, 0), b = one(c.items, 1); return [
        { t: "Chỉ đồ vật: Đây là …", f: [W("zhè", "đây"), W("shì", "là"), OP("+"), SL("đồ vật")], p: "Dùng khi cầm hoặc chỉ vào một đồ vật.",
          ex: [mk("这是" + a.hz, "zhè shì " + a.py + ".", "Đây là " + cleanVi(a.vi) + ".")] },
        { t: "Hỏi đây là cái gì", f: [W("zhège", "cái này"), W("shì", "là"), W("shénme", "cái gì"), OP("?")], p: "Trả lời: zhè shì + đồ vật. Câu có shénme thì không thêm ma.",
          ex: [mk("这个是什么", "zhège shì shénme?", "Cái này là cái gì?"), mk("那个是什么", "nàge shì shénme?", "Cái kia là cái gì?")] },
        { t: "Hỏi đồ này của ai", f: [W("zhè", "đây"), W("shì", "là"), W("shéi", "ai"), W("de", "của"), OP("+"), SL("đồ vật"), OP("?  →"), W("wǒ", "tôi"), W("de", "của")], p: "Trả lời: zhè shì wǒ de … (đây là … của tôi).",
          ex: [mk("这是谁的" + b.hz, "zhè shì shéi de " + b.py + "?", "Đây là " + cleanVi(b.vi) + " của ai?"), mk("这是我的" + b.hz, "zhè shì wǒ de " + b.py + ".", "Đây là " + cleanVi(b.vi) + " của tôi.")] }]; } },
    { k: "anuong", ico: "🍚", t: "Ăn uống", use: "Hỏi ăn chưa, nói mình thích ăn, uống gì.",
      keys: "吃 喝 吃饭 饭 米饭 水 茶 咖啡 牛奶 面条 火锅 烤鸭 烤鱼 北京烤鸭 菜 好吃 好喝 辣 麻辣 麻辣火锅 苹果 吃辣 吃鱼 喝咖啡", vi: /^(ăn|uống|ăn cơm|cơm|nước|trà|cà phê|sữa|mì|lẩu|vịt quay|cá nướng|món ăn|cay|ăn cay|ăn cá|uống cà phê)$/,
      added: [T("喝", "hē", "uống"), T("水", "shuǐ", "nước"), T("茶", "chá", "trà")],
      pats: c => { const food = c.items.concat(c.lessonAll).filter(w => /^(cơm|cá|con cá|mì|thịt|rau)$/.test(cleanVi(w.vi)) && bareHz(w.hz) !== "吃饭"), f = food[0] || T("鱼", "yú", "cá"), drink = c.items.find(w => /^(nước|trà|cà phê|sữa)$/.test(cleanVi(w.vi))) || T("茶", "chá", "trà"); return [
        { t: "Hỏi ăn cơm chưa", f: [W("nǐ", "bạn"), W("chīfàn", "ăn cơm"), W("le", "rồi"), W("ma", "không? (hỏi)")], p: "Câu chào thân mật. Trả lời: wǒ chīfàn le (rồi) hoặc wǒ méi chīfàn (chưa).",
          ex: [mk("你吃饭了吗", "nǐ chīfàn le ma?", "Bạn ăn cơm chưa?"), mk("我吃饭了", "wǒ chīfàn le!", "Tôi ăn cơm rồi!"), mk("我没吃饭", "wǒ méi chīfàn.", "Tôi chưa ăn cơm.")] },
        { t: "Nói thích ăn, uống gì", f: [W("wǒ", "tôi"), W("xǐhuan", "thích"), W("chī", "ăn"), OP("/"), W("hē", "uống"), OP("+"), SL("món")], p: "Đồ ăn đi với chī, đồ uống đi với hē.",
          ex: [mk("我喜欢吃" + f.hz, "wǒ xǐhuan chī " + f.py + ".", "Tôi thích ăn " + cleanVi(f.vi).replace(/^con /, "") + "."), mk("我喜欢喝" + drink.hz, "wǒ xǐhuan hē " + drink.py + ".", "Tôi thích uống " + cleanVi(drink.vi) + ".")] }]; } },
    { k: "chaohoi", ico: "👋", t: "Chào hỏi", use: "Chào, cảm ơn, tạm biệt.",
      keys: "你好 老师好 谢谢 喂 再见 对不起 不客气 没关系 好 早 早安", vi: /^(xin chào|chào thầy|cảm ơn|alô|tạm biệt|xin lỗi|không có gì)$/,
      added: [T("再见", "zàijiàn", "tạm biệt"), T("不客气", "bú kèqi", "không có gì"), T("对不起", "duìbuqǐ", "xin lỗi")],
      pats: () => [
        { t: "Chào ai đó", f: [SL("người"), OP("+"), W("hǎo", "tốt, khỏe")], p: "Chào bạn: nǐ hǎo. Chào thầy, cô: lǎoshī hǎo.",
          ex: [mk("你好", "nǐ hǎo!", "Xin chào!"), mk("老师好", "lǎoshī hǎo!", "Chào thầy!")] },
        { t: "Cảm ơn và đáp lại", f: [W("xièxie", "cảm ơn"), OP("→"), W("bú", "không"), W("kèqi", "khách sáo")], p: "bù đứng trước kè (thanh 4) nên đọc thành bú.",
          ex: [mk("谢谢老师", "xièxie lǎoshī!", "Cảm ơn thầy!"), mk("不客气", "bú kèqi.", "Không có gì.")] },
        { t: "Chào tạm biệt", f: [W("zàijiàn", "tạm biệt")], p: "Dùng khi chia tay, cuối buổi học.", ex: [mk("老师再见", "lǎoshī zàijiàn!", "Chào thầy ạ (tạm biệt)!")] },
        { t: "Chúc mừng", f: [SL("dịp"), OP("+"), W("kuàilè", "vui vẻ")], p: "Dịp đứng trước, kuàilè đứng sau.",
          ex: [mk("生日快乐", "shēngrì kuàilè!", "Sinh nhật vui vẻ!"), mk("新年快乐", "xīnnián kuàilè!", "Năm mới vui vẻ!")] }] },
    { k: "xungho", ico: "🧑‍🤝‍🧑", t: "Xưng hô", use: "Tôi, bạn, anh ấy, cô ấy, nó và số nhiều -men.",
      keys: "我 你 他 她 它 我们 你们 他们 她们", vi: /^(tôi|bạn( \(ngôi thứ hai\))?|anh ấy.*|cô ấy.*|nó.*|chúng tôi.*|các bạn|họ.*)$/,
      added: [T("她们", "tāmen", "các cô ấy, họ (nữ)")],
      pats: () => [
        { t: "Thêm men: số nhiều", f: [SL("wǒ / nǐ / tā"), OP("+"), W("men", "các, những (đọc nhẹ)")], p: "wǒmen (chúng tôi), nǐmen (các bạn), tāmen (họ).",
          ex: [mk("我们喜欢吃火锅", "wǒmen xǐhuan chī huǒguō.", "Chúng tôi thích ăn lẩu."), mk("你们喝咖啡吗", "nǐmen hē kāfēi ma?", "Các bạn uống cà phê không?")] },
        { t: "Đổi người trong câu", f: [SL("wǒ / nǐ / tā"), OP("+"), W("chīfàn", "ăn cơm"), W("le", "rồi"), W("ma", "không? (hỏi)")], p: "Cùng một câu, đổi người là hỏi về người khác. Ba chữ tā đọc giống nhau.",
          ex: [mk("他吃饭了吗", "tā chīfàn le ma?", "Anh ấy ăn cơm chưa?"), mk("她很漂亮", "tā hěn piàoliang!", "Cô ấy rất đẹp!")] }] },
    { k: "banthan", ico: "🙋", t: "Giới thiệu bản thân, đất nước", use: "Nói mình là ai, người nước nào, thích đi nước nào chơi.",
      keys: "越南人 越南 中国人 中国 人 美国 英国 台湾 是 青草 老师 老板 中文 汉语 韩语 叫 名字", vi: /^(người việt nam|việt nam|người|người trung quốc|trung quốc|nước mỹ|nước anh|đài loan|là|tiếng trung|tiếng hán)$/,
      added: [T("中国人", "Zhōngguórén", "người Trung Quốc"), T("美国人", "Měiguórén", "người Mỹ"), T("英国人", "Yīngguórén", "người Anh")],
      pats: () => [
        { t: "Hỏi và nói tên", f: [W("nǐ", "bạn"), W("jiào", "tên là"), W("shénme", "gì"), W("míngzi", "tên"), OP("?  →"), W("wǒ", "tôi"), W("jiào", "tên là"), OP("+"), SL("tên")], p: "shénme đứng trước míngzi, ngược với tiếng Việt “tên gì”.",
          ex: [mk("你叫什么名字", "nǐ jiào shénme míngzi?", "Bạn tên là gì?"), mk("我叫青草", "wǒ jiào Qīngcǎo.", "Tôi tên là Thanh Thảo.")] },
        { t: "Nói mình là người nước nào", f: [W("wǒ", "tôi"), W("shì", "là"), OP("+"), SL("người nước …")], p: "Không phải thì nói bú shì (bù đứng trước shì thanh 4 đọc thành bú).",
          ex: [mk("我是越南人", "wǒ shì Yuènánrén.", "Tôi là người Việt Nam."), mk("你是越南人吗", "nǐ shì Yuènánrén ma?", "Bạn là người Việt Nam không?"), mk("我不是中国人", "wǒ bú shì Zhōngguórén.", "Tôi không phải người Trung Quốc.")] },
        { t: "Tên nước + rén = người nước đó", f: [SL("Zhōngguó / Měiguó / Yīngguó / Yuènán"), OP("+"), W("rén", "người")], p: "Viết liền: Zhōngguórén, Měiguórén, Yīngguórén, Yuènánrén.",
          ex: [mk("他是美国人", "tā shì Měiguórén.", "Anh ấy là người Mỹ."), mk("她是英国人吗", "tā shì Yīngguórén ma?", "Cô ấy là người Anh phải không?")] },
        { t: "Đi nước nào chơi", f: [W("qù", "đi"), OP("+"), SL("nước"), OP("+"), W("wán", "chơi")], p: "Nơi chốn đứng giữa qù và wán.",
          ex: [mk("你喜欢去美国玩吗", "nǐ xǐhuan qù Měiguó wán ma?", "Bạn thích đi Mỹ chơi không?"), mk("我喜欢去英国玩", "wǒ xǐhuan qù Yīngguó wán!", "Tôi thích đi Anh chơi!")] }] }
  ];
  /* ---------- 🔢 Số đếm: đổi số sang chữ Hán + pinyin (đọc đúng biến điệu của yī) ---------- */
  const DH = "零一二三四五六七八九", DP = ["líng", "yī", "èr", "sān", "sì", "wǔ", "liù", "qī", "bā", "jiǔ"];
  /** n: 0..99999. Trả về {hz, py}. 11-19: shí + số; hàng chục: số + shí; số 0 ở giữa đọc líng;
      yī đổi thanh: yì bǎi, yì qiān, yí wàn; 2 trước bǎi/qiān/wàn đọc liǎng khi đứng đầu số */
  function numWords(n) {
    n = Math.floor(+n || 0);
    if (n < 10) return { hz: DH[n], py: DP[n] };
    const parts = [], U = [[10000, "万", "wàn"], [1000, "千", "qiān"], [100, "百", "bǎi"], [10, "十", "shí"]];
    let rest = n, zero = false, started = false;
    for (const [v, hz, py] of U) {
      const d = Math.floor(rest / v); rest %= v;
      if (!d) { if (started) zero = true; continue; }
      if (zero) { parts.push(["零", "líng"]); zero = false; }
      let dp = DP[d], dh = DH[d];
      if (d === 1 && v === 10 && !started) { parts.push([hz, py]); started = true; continue; }   // 10-19: shí …, không nói yī shí
      if (d === 1 && v >= 100) dp = v === 10000 ? "yí" : "yì";
      if (d === 2 && v >= 1000 && !started) { dp = "liǎng"; dh = "两"; }
      parts.push([dh, dp], [hz, py]); started = true;
    }
    if (rest) { if (zero) parts.push(["零", "líng"]); parts.push([DH[rest], DP[rest]]); }
    return { hz: parts.map(p => p[0]).join(""), py: parts.map(p => p[1]).join(" ") };
  }
  const fmtN = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  /** một câu luyện số: số đếm, tuổi, giá tiền hoặc số điện thoại */
  function numItem(kind) {
    kind = kind || ["n", "n", "n", "age", "price", "phone"][rnd(0, 5)];
    if (kind === "age") { const a = rnd(18, 65), w = numWords(a); return { hz: "我" + w.hz + "岁", py: "wǒ " + w.py + " suì", vi: "Tôi " + a + " tuổi.", digits: String(a), show: a + " tuổi", ctx: "Nói tuổi: “Tôi … tuổi”", num: 1 }; }
    if (kind === "price") { let a = rnd(3, 99); if (a === 2) a = 3; const w = numWords(a); return { hz: w.hz + "块", py: w.py + " kuài", vi: a + " đồng (tệ)", digits: String(a), show: a + " đồng", ctx: "Nói giá tiền: “… kuài”", num: 1 }; }
    if (kind === "phone") { const ds = "1" + String(rnd(30, 89)) + String(rnd(1000, 9999)); return { hz: [...ds].map(c => c === "1" ? "幺" : DH[+c]).join(""), py: [...ds].map(c => c === "1" ? "yāo" : DP[+c]).join(" "), vi: "Số điện thoại " + ds.slice(0, 3) + " " + ds.slice(3), digits: ds, show: ds.slice(0, 3) + " " + ds.slice(3), ctx: "Đọc số điện thoại từng số (số 1 đọc yāo)", num: 1 }; }
    const pick = [() => rnd(0, 10), () => rnd(11, 19), () => rnd(2, 9) * 10 + rnd(0, 9), () => rnd(2, 9) * 10 + rnd(0, 9),
      () => { let h = rnd(1, 9); if (h === 2) h = 3; let t = rnd(0, 9); if (t === 1) t = 0; return h * 100 + t * 10 + rnd(0, 9); },
      () => rnd(1, 9) * 1000 + rnd(0, 9) * 100][rnd(0, 5)];
    const n = pick(), w = numWords(n);
    return { hz: w.hz, py: w.py, vi: "số " + fmtN(n), digits: String(n), show: fmtN(n), ctx: "Đọc số này", num: 1 };
  }
  /** câu có chữ số (máy nghe ra "我35岁") -> đổi chữ số sang chữ Hán để so */
  const digitsToHz = s => String(s || "").replace(/\d+/g, m => m.length > 5 || /^0/.test(m) && m.length > 1 ? [...m].map(c => DH[+c]).join("") : numWords(+m).hz);
  const N_ = (d, vi) => { const w = numWords(d); return T(w.hz, w.py, vi || (d + " · " + ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười"][d])); };
  const NUM_TOPIC = { k: "so", ico: "🔢", t: "Số đếm", always: true, use: "Đếm số, nói tuổi, hỏi giá, đọc số điện thoại. Số tiếng Trung ghép giống tiếng Việt.",
    keys: "一 二 三 四 五 六 七 八 九 十 零 百 千 万 两 岁 块", vi: /^$/,
    added: [N_(0), N_(1), N_(2), N_(3), N_(4), N_(5), N_(6), N_(7), N_(8), N_(9), N_(10), T("百", "bǎi", "trăm"), T("千", "qiān", "nghìn"), T("万", "wàn", "vạn (10.000)"),
      T("两", "liǎng", "hai (khi đếm đồ vật)"), T("个", "gè", "cái, chiếc (từ đếm chung)"), T("几", "jǐ", "mấy (số nhỏ)"), T("岁", "suì", "tuổi"), T("多大", "duō dà", "bao nhiêu tuổi (hỏi người lớn)"), T("多少", "duōshao", "bao nhiêu"), T("块", "kuài", "đồng (tiền tệ, nói thường ngày)"), T("幺", "yāo", "một (khi đọc số điện thoại)")],
    pats: () => [
      { t: "Số 11 đến 19", f: [W("shí", "mười"), OP("+"), SL("số 1 đến 9")], p: "Giống tiếng Việt: mười một là shí yī (mười + một). Không có từ riêng như eleven, twelve.",
        ex: [11, 15, 19].map(n => mk(numWords(n).hz, numWords(n).py, "Số " + n + ".")) },
      { t: "Hàng chục: 20, 35, 99", f: [SL("số 2 đến 9"), OP("+"), W("shí", "mười"), OP("+"), SL("số lẻ (nếu có)")], p: "Hai mươi là èr shí (hai + mười). Ba mươi lăm là sān shí wǔ. Đọc như tiếng Việt, bỏ chữ “mươi”.",
        ex: [20, 35, 99].map(n => mk(numWords(n).hz, numWords(n).py, "Số " + n + ".")) },
      { t: "Trăm, nghìn và số 0 ở giữa", f: [SL("số"), OP("+"), W("bǎi", "trăm"), OP("/"), W("qiān", "nghìn")], p: "Số 0 ở giữa đọc líng, giống “lẻ”: 105 là yì bǎi líng wǔ (một trăm lẻ năm). Một trăm, một nghìn thì yī đổi thành yì: yì bǎi, yì qiān.",
        ex: [100, 105, 350, 1500].map(n => mk(numWords(n).hz, numWords(n).py, "Số " + fmtN(n) + ".")) },
      { t: "Vạn: đếm theo 10.000", f: [SL("số"), OP("+"), W("wàn", "vạn = 10.000")], p: "Tiếng Trung đếm theo vạn: 10.000 là yí wàn (một vạn), 100.000 là shí wàn (mười vạn). yī trước wàn (thanh 4) đọc yí.",
        ex: [10000, 50000, 100000].map(n => { const w = n === 100000 ? { hz: "十万", py: "shí wàn" } : numWords(n); return mk(w.hz, w.py, "Số " + fmtN(n) + "."); }) },
      { t: "Hai: èr hay liǎng?", f: [W("liǎng", "hai"), OP("+"), W("gè", "cái"), OP("+"), SL("người / vật")], p: "Đọc số, đếm 1 2 3 thì dùng èr (shí èr, èr shí). Nói “hai cái, hai người” thì dùng liǎng, và phải có từ đếm gè ở giữa.",
        ex: [mk("两个人", "liǎng gè rén", "Hai người."), mk("两个哥哥", "liǎng gè gēge", "Hai anh trai."), mk("十二", "shí èr", "Số 12 (đếm số vẫn là èr).")] },
      { t: "Hỏi tuổi", f: [W("nǐ", "bạn"), W("duō dà", "bao nhiêu tuổi"), OP("?  →"), W("wǒ", "tôi"), OP("+"), SL("số"), OP("+"), W("suì", "tuổi")], p: "Hỏi người lớn: nǐ duō dà? Hỏi trẻ nhỏ (dưới 10 tuổi): nǐ jǐ suì? Trả lời: wǒ + số + suì.",
        ex: [mk("你多大", "nǐ duō dà?", "Bạn bao nhiêu tuổi?"), mk("你几岁", "nǐ jǐ suì?", "Con mấy tuổi? (hỏi trẻ nhỏ)"), mk("我三十岁", "wǒ sān shí suì.", "Tôi 30 tuổi.")] },
      { t: "Hỏi giá tiền", f: [W("duōshao", "bao nhiêu"), W("qián", "tiền"), OP("?  →"), SL("số"), OP("+"), W("kuài", "đồng")], p: "Hỏi giá: duōshao qián? Trả lời: số + kuài. Hai đồng nói liǎng kuài.",
        ex: [mk("多少钱", "duōshao qián?", "Bao nhiêu tiền?"), mk("十五块", "shí wǔ kuài.", "15 đồng."), mk("两块", "liǎng kuài.", "2 đồng.")] },
      { t: "Đọc số điện thoại", f: [SL("từng chữ số"), OP("·"), W("yāo", "số 1")], p: "Số điện thoại đọc từng số một. Số 1 đọc yāo cho khỏi nhầm với qī (7).",
        ex: [mk("幺三八", "yāo sān bā", "1 3 8"), mk("幺零零八六", "yāo líng líng bā liù", "1 0 0 8 6")] }] };
  TOPICS.push(NUM_TOPIC);
  TOPICS.forEach(tp => { tp.keySet = new Set(tp.keys.split(" ")); });
  /** từ của bài thuộc chủ đề: khớp chữ Hán, hoặc khớp nghĩa */
  const inTopic = (tp, w) => tp.keySet.has(bareHz(w.hz)) || tp.vi.test(cleanVi(w.vi));
  /** các chủ đề của bài, tính lại mỗi lần mở (thêm từ vào bài là tự cập nhật) */
  function topicsOf(l) {
    const lw = l.words.filter(w => !w.key && w.hz && w.vi && bareHz(w.hz).length <= 4);
    const seen = new Set(), uniq = lw.filter(w => { const k = bareHz(w.hz); if (seen.has(k)) return false; seen.add(k); return true; }).map(w => lessonItem(l, w) || w);
    const things = uniq.filter(w => (inTopic(TOPICS[1], w) || inTopic(TOPICS[2], w)) && !/tiền|cỏ/.test(cleanVi(w.vi)));   // vật để "thích": bỏ tiền, cỏ cho câu tự nhiên
    return TOPICS.map(tp => {
      const rank = w => (tp.prefer && tp.prefer.test(cleanVi(w.vi)) ? 0 : 2) + (w.clip ? 0 : 1);
      const learned = uniq.filter(w => inTopic(tp, w)).sort((a, b) => rank(a) - rank(b));
      if (learned.length < 2 && !tp.always) return null;
      const added = tp.added.filter(x => !seen.has(bareHz(x.hz))).map(x => mk(x.hz, x.py, x.vi, { say: null }));
      const pats = tp.pats({ items: learned.concat(added), added, things: things.filter(w => !learned.includes(w)).concat(things.filter(w => learned.includes(w))), lessonAll: uniq }).filter(Boolean);
      return { k: tp.k, ico: tp.ico, t: tp.t, use: tp.use, learned, added, pats };
    }).filter(Boolean);
  }
  const sentsOf = tp => [].concat(...tp.pats.map(pt => pt.ex));
  /** từ + câu của một chủ đề (cho thu âm và cho tab Luyện tập) */
  const readList = tp => tp.learned.concat(tp.added, sentsOf(tp));
  /** giọng Gemini đã lưu của từ, câu ghép thêm */
  const withAi = (l, x) => lessonItem(l, x) || Object.assign({}, x, { ai: (l.aiv || {})[bareHz(x.hz)] || null });
  function topicItems(l) {
    const seen = new Set(l.words.concat(l.sentences).map(w => bareHz(w.hz)));
    return [].concat(...topicsOf(l).map(tp => tp.added.concat(sentsOf(tp)))).filter(x => !seen.has(bareHz(x.hz)) && seen.add(bareHz(x.hz))).map(x => withAi(l, x));
  }
  const topicSets = l => topicsOf(l).map(tp => ({ k: tp.k, ico: tp.ico, t: tp.t, items: readList(tp).map(x => withAi(l, x)) }));
  const isTeacher = (l, x) => { const r = ready(l, x); return !!(r && r.own && (r.w.clip || B.hasTeacher(l, r.w))); };
  /* luyện tập theo chủ đề: tick chủ đề + dạng bài, trộn thành một lượt (web nhớ lựa chọn) */
  const CDKEY = "lse_zh_cd_cfg";
  const CD_KINDS = [["hz2vi", "🀄", "Nhìn pinyin, chọn nghĩa"], ["vi2hz", "🇻🇳", "Nhìn nghĩa, chọn pinyin"], ["listen", "🎧", "Nghe, chọn pinyin"], ["py", "🎵", "Chọn đúng thanh"],
    ["type", "⌨️", "Nhìn nghĩa, gõ pinyin"], ["typel", "✍️", "Nghe, gõ pinyin"], ["speak", "🗣", "Nói, Gemini chấm"], ["xep", "🧱", "Xếp câu"], ["match", "🧩", "Ghép cặp"],
    ["numl", "🔢", "Nghe số, gõ chữ số", "so"], ["nums", "🔢", "Nhìn số, nói (Gemini chấm)", "so"], ["numt", "🔢", "Nhìn số, gõ pinyin", "so"]];
  /* chọn nhiều mục bằng danh sách xổ xuống (chủ đề càng nhiều càng gọn): nút ▾, ô tìm, tick, chip đã chọn có ✕ */
  function multiPick(o) {
    const sel = o.sel, its = o.items, many = its.length > 6;
    const wrap = h("div.mp"), chips = h("div.mp-chips"), list = h("div.mp-list"), btnTxt = h("span.mp-bt");
    const find = many ? h("input.mp-find", { type: "search", placeholder: "🔎 Tìm " + (o.noun || "mục") + "…", oninput: () => paintList() }) : null;
    const panel = h("div.mp-panel", { hidden: true },
      find, h("div.mp-tools", h("button", { type: "button", onclick: () => { its.forEach(x => sel.add(x.k)); changed(); } }, "Chọn hết"), h("button", { type: "button", onclick: () => { sel.clear(); changed(); } }, "Bỏ hết"), h("button.mp-done", { type: "button", onclick: () => close() }, "Xong")),
      list);
    const btn = h("button.mp-btn", { type: "button", "aria-haspopup": "listbox", onclick: () => panel.hidden ? open() : close() }, btnTxt, h("span.mp-car", "▾"));
    function paintList() {
      const q = find ? find.value.trim().toLowerCase() : "";
      list.innerHTML = "";
      const show = its.filter(x => !q || (x.label + " " + (x.sub || "")).toLowerCase().includes(q));
      if (!show.length) list.append(h("p.mp-none", "Không có " + (o.noun || "mục") + " nào khớp."));
      show.forEach(x => list.append(h("label.mp-opt" + (sel.has(x.k) ? ".on" : ""), h("input", { type: "checkbox", checked: sel.has(x.k), onchange: e => { e.target.checked ? sel.add(x.k) : sel.delete(x.k); changed(true); } }), h("span", h("b", x.label), x.sub ? h("small", x.sub) : null))));
    }
    function paint() {
      const n = its.filter(x => sel.has(x.k)).length;
      btnTxt.textContent = (o.ico || "📂") + " " + (n ? (o.title || "Đã chọn") + ": " + n + "/" + its.length : (o.placeholder || "Bấm để chọn"));
      chips.innerHTML = "";
      its.filter(x => sel.has(x.k)).forEach(x => chips.append(h("span.mp-chip", x.label, h("button", { type: "button", title: "Bỏ chọn", onclick: () => { sel.delete(x.k); changed(); } }, "✕"))));
    }
    function changed(keepList) { paint(); if (!keepList) paintList(); else list.querySelectorAll(".mp-opt").forEach(lb => lb.classList.toggle("on", lb.querySelector("input").checked)); if (o.onchange) o.onchange(sel); }
    const outside = e => { if (!wrap.contains(e.target)) close(); };
    const esc = e => { if (e.key === "Escape") close(); };
    function open() { paintList(); panel.hidden = false; wrap.classList.add("open"); document.addEventListener("pointerdown", outside, true); document.addEventListener("keydown", esc); if (find && !/iPad|iPhone|Android/i.test(navigator.userAgent)) find.focus(); }
    function close() { panel.hidden = true; wrap.classList.remove("open"); document.removeEventListener("pointerdown", outside, true); document.removeEventListener("keydown", esc); }
    wrap.append(h("div.mp-box", btn, panel), chips);
    paint();
    wrap.close = close;
    return wrap;
  }
  const loadSet = (key, def) => { try { const v = JSON.parse(localStorage.getItem(key) || "null"); if (Array.isArray(v)) return new Set(v); } catch (e) { } return new Set(def || []); };
  const saveSet = (key, s) => { try { localStorage.setItem(key, JSON.stringify([...s])); } catch (e) { } };
  const SHOWKEY = "lse_zh_cd_show";
  /* luyện tập: dùng các chủ đề đang chọn ở trên, chọn dạng bài trong danh sách xổ xuống */
  function topicPractice(box, l, tps, sel) {
    let cfg = {}; try { cfg = JSON.parse(localStorage.getItem(CDKEY) || "{}") || {}; } catch (e) { }
    const kinds = new Set((cfg.kinds || ["hz2vi", "vi2hz", "listen", "speak", "xep"]).filter(k => CD_KINDS.some(x => x[0] === k))); let n = cfg.n || 10;
    const sets = topicSets(l);
    const start = h("button.b1-submit", { onclick: go }, "🎯 Bắt đầu luyện"), note = h("p.b1-sub.cd-note");
    const refresh = () => {
      const chosen = tps.filter(t => sel.has(t.k));
      start.disabled = !chosen.length || !kinds.size;
      note.textContent = !chosen.length ? "Chọn ít nhất một chủ đề ở trên để luyện." : !kinds.size ? "Chọn ít nhất một dạng bài." : "Sẽ luyện: " + chosen.map(t => t.ico + " " + t.t).join(", ") + ".";
    };
    const kindPick = multiPick({ items: CD_KINDS.map(([k, ico, t, need]) => ({ k, label: ico + " " + t, sub: need ? "luyện số: tuổi, giá tiền, số điện thoại" : k === "speak" ? "cần micro, Gemini chấm" : "" })),
      sel: kinds, ico: "🧩", title: "Dạng bài", placeholder: "Chọn dạng bài", noun: "dạng bài", onchange: () => { saveCfg(); refresh(); } });
    const saveCfg = () => { try { localStorage.setItem(CDKEY, JSON.stringify({ kinds: [...kinds], n })); } catch (e) { } };
    const card = h("section.b1-card.cd-prac",
      h("div.b1-step", h("span.b1-num", "🎯"), h("div", h("h3", "Luyện các chủ đề đã chọn"), h("p.b1-sub", "Web trộn từ và mẫu câu thành một lượt. Câu sai sẽ quay lại sau vài câu khác. Chỉ dùng pinyin."))),
      h("div.cd-row", kindPick, h("div.zg-chips", [10, 20].map(v => h("button.zg-chip" + (v === n ? ".on" : ""), { onclick: e => { n = v; saveCfg(); e.currentTarget.parentNode.querySelectorAll(".zg-chip").forEach(b => b.classList.toggle("on", b === e.currentTarget)); } }, v + " câu")))),
      note, h("div.b1-acts", start));
    card.refresh = refresh;
    refresh();
    function go() {
      saveCfg();
      const seen = new Set(), items = [];
      tps.forEach((tp, k) => { if (sel.has(tp.k) && sets[k]) sets[k].items.forEach(x => { const id = bareHz(x.hz); if (!seen.has(id)) { seen.add(id); items.push(x); } }); });
      const names = tps.filter(t => sel.has(t.k)).map(t => t.t);
      box.innerHTML = ""; window.scrollTo(0, 0);
      B.quiz(box, l, items, "mix", () => chudeView(box, l), { kinds: [...kinds], n, title: ["🎯", "Luyện chủ đề: " + names.join(", ")] });
    }
    return card;
  }
  function chudeView(box, l) {
    box.innerHTML = "";
    const tps = topicsOf(l);
    const sel = loadSet(SHOWKEY); [...sel].forEach(k => { if (!tps.some(t => t.k === k)) sel.delete(k); });
    const area = h("div.cd-area");
    let prac = null;
    const pick = multiPick({ items: tps.map(tp => ({ k: tp.k, label: tp.ico + " " + tp.t, sub: (tp.learned.length + tp.added.length) + " từ · " + tp.pats.length + " mẫu câu" })),
      sel, ico: "📂", title: "Chủ đề đang học", placeholder: "Chọn chủ đề muốn học", noun: "chủ đề", onchange: () => { saveSet(SHOWKEY, sel); paint(); if (prac) prac.refresh(); } });
    box.append(h("section.b1-card", h("div.b1-step", h("span.b1-num", "👪"), h("div", h("h3", "Từ vựng theo chủ đề"),
      h("p.b1-sub", "Bấm ô bên dưới, tick chủ đề muốn học. Web chỉ hiện những chủ đề đã chọn. Từ có 🎓 là giọng thầy."))),
      tps.length ? pick : h("p.b1-sub", "Bài chưa có đủ từ để xếp chủ đề (mỗi chủ đề cần ít nhất 2 từ của bài).")));
    if (tps.length) { prac = topicPractice(box, l, tps, sel); box.append(prac); }
    box.append(area);
    let warmT = null;
    function paint() {
      area.innerHTML = "";
      const chosen = tps.filter(tp => sel.has(tp.k));
      if (tps.length && !chosen.length) area.append(h("section.b1-card.cd-empty", h("p", "📂 Chưa chọn chủ đề nào."), h("p.b1-sub", "Bấm “Chọn chủ đề muốn học” ở trên rồi tick chủ đề bạn muốn xem.")));
      const all = [];
      if (!chosen.length) return;
      /* mỗi chủ đề một tab; trong chủ đề: Từ vựng / Mẫu câu / Đọc theo */
      let curK = gaGet("lse_zh_cd_cur", chosen[0].k); if (!chosen.some(tp => tp.k === curK)) curK = chosen[0].k;
      const tbar = h("div.ap-tabs.cd-tabs"), pane = h("div");
      chosen.forEach(tp => tbar.append(h("button.ap-tab" + (tp.k === curK ? ".on" : ""), { onclick: () => { gaSet("lse_zh_cd_cur", tp.k); paint(); } }, h("span.ap-ico", tp.ico), h("span.ap-lab", tp.t))));
      const tp = chosen.find(x => x.k === curK);
      const word = (x, neu) => { all.push(x);
        return h("tr", h("td.ga-py", h("button.ga-say", { onclick: () => say(l, x) }, Z.tonePy(x.py))), h("td.ga-vi", cleanVi(x.vi)), h("td.ga-act", neu ? h("em.cd-tag", "mới") : isTeacher(l, x) ? h("em.cd-tag.t", { title: "Giọng thầy" }, "🎓") : null, h("button.b1-play", { onclick: () => say(l, x) }, "🔊"), starBtn(l, x))); };
      const vocab = h("div",
        tp.learned.length ? [h("div.ga-lab", "Từ đã học trong bài"), h("table.ga-ex", h("tbody", tp.learned.map(w => word(w, false))))] : null,
        tp.added.length ? [h("div.ga-lab" + (tp.learned.length ? ".top" : ""), tp.learned.length ? "Từ mới thêm" : "Từ vựng"), h("table.ga-ex", h("tbody", tp.added.map(w => word(w, true))))] : null);
      tp.pats.forEach(pt => pt.ex.forEach(x => all.push(x)));
      const gl = tp.pats.map((pt, k) => ({ pat: "cd_" + tp.k + "_" + k, nav: pt.t, t: pt.t, use: pt.p, f: [pt.f], p: [], ex: pt.ex }));
      const read = B.practiceGroup("🎙 Đọc theo: từ và câu của chủ đề", "Bấm 🔊 nghe mẫu, rồi 🎙 thu âm, nghe lại giọng mình và nộp cho Gemini chấm",
        readList(tp).map(x => B.practiceRow(l, { id: x.id, hz: x.hz, py: x.py, vi: x.vi, ref: () => refOf(l, x), play: () => say(l, x) },
          h("div.b1-item.word", h("div.b1-wtxt", Z.tonePy(x.py), h("span.b1-vi", x.vi))))));
      const SUB = [["tu", "📚", "Từ vựng", () => vocab], ["mau", "📖", "Mẫu câu", () => grammarApp(l, gl, "cd_" + tp.k)], ["doc", "🎙", "Đọc theo", () => read]];
      let sub = gaGet("lse_zh_cd_sub", "tu"); if (!SUB.some(x => x[0] === sub)) sub = "tu";
      const sbar = h("div.cd-sub"), sbody = h("div.cd-subbody");
      const showSub = k => { sub = k; gaSet("lse_zh_cd_sub", k); Z.stopAudio(); sbar.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.k === k)); sbody.innerHTML = ""; const it = SUB.find(x => x[0] === k); sbody.append(it[3]()); };
      SUB.forEach(([k, ico, t]) => sbar.append(h("button.zg-chip", { "data-k": k, onclick: () => showSub(k) }, ico + " " + t)));
      pane.append(h("section.b1-card.cd-one", { id: "cd-" + tp.k }, h("div.cd-head", h("h3", tp.ico + " " + tp.t), h("p.gp-use", tp.use)), sbar, sbody));
      area.append(tbar, pane);
      showSub(sub);
      clearTimeout(warmT); warmT = setTimeout(() => warmList(l, all, area), 1200);
    }
    paint();
  }

  Object.assign(B, { multiPick, loadSet, saveSet, CD_SHOWKEY: SHOWKEY, gramSections, grammarApp, grammarFor: (l, pats, scope) => grammarApp(l, G.filter(g => pats.includes(g.pat)), scope), dichView, nguphapView, tudienView, chudeView, topicItems, topicSets, starBtn, toggleSave, isSaved, TR_BANK: BANK, TR_QS: QS, trFits: fits, formulaCard, numWords, numItem, digitsToHz, trSay: say, trReady: ready, trRef: refOf, glossOf, sandhi, speakBox, speedPick, pandaRate, toksPy: toks });
})(window.LSE);
