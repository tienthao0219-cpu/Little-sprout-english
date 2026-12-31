/* Khu giáo viên › 🀄 Tự học tiếng Trung › Bài 1: tab 🤝 Thực tế (31/12)
   Câu trong bài (Ngày 1 đến Ngày 7) nói ngoài đời ra sao: với bạn bè, với người lớn hoặc cần lịch sự, câu nào dùng được với cả hai.
   Chỉ hiện pinyin + nghĩa. Mỗi câu có nghe, thu âm, Gemini chấm. Bài luyện "Chọn câu đúng người" có ở đây và trong 🎯 Luyện tập.
   Thêm ngày mới: thêm tình huống vào LIST, days là các ngày có câu đó. */
(function (L) {
  "use strict";
  const { h, shuffle } = L;
  const Z = L.zh, B = Z.B1;
  const KEY = "lse_zh_tt_day";
  const bareHz = t => String(t || "").replace(/[！!。.？?，,、\s]/g, "");
  const V = (who, hz, py, vi) => ({ id: "tt_" + bareHz(hz), who, hz, py, vi });
  const WHO = { ban: ["🧑‍🤝‍🧑", "Bạn bè"], lon: ["🙇‍♀️", "Người lớn, lịch sự"], ca: ["👌", "Ai cũng được"] };
  /* q: [câu với bạn bè, câu với người lớn, "bạn muốn …"] dùng cho bài luyện chọn câu đúng người */
  const LIST = [
    { days: [1, 6], ico: "👋", t: "Chào hỏi", book: ["你好", "老师好", "老板好", "大家好"],
      tip: "nǐ hǎo lịch sự và hơi trang trọng, hợp khi mới gặp. Bạn thân ít khi chào nhau như vậy. Với người lớn đổi nǐ thành nín, hoặc gọi chức danh rồi thêm hǎo.",
      v: [V("ban", "嗨，好久不见！", "hāi, hǎojiǔ bú jiàn!", "Hi, lâu rồi không gặp!"), V("lon", "您好！", "nín hǎo!", "Chào ông / bà / cô / chú ạ!"), V("lon", "老师好！", "lǎoshī hǎo!", "Em chào thầy (cô) ạ!")], q: [0, 1, "chào hỏi"] },
    { days: [7], ico: "☀️", t: "Chào buổi sáng", book: ["早", "早安"],
      tip: "zǎo'ān hay dùng khi nhắn tin và ở Đài Loan. Ở Trung Quốc người ta hay nói zǎo hoặc zǎoshang hǎo.",
      v: [V("ban", "早！", "zǎo!", "Chào buổi sáng!"), V("lon", "老师早！", "lǎoshī zǎo!", "Em chào thầy (cô) buổi sáng ạ!"), V("ca", "早上好！", "zǎoshang hǎo!", "Chào buổi sáng!")], q: [0, 1, "chào buổi sáng"] },
    { days: [1, 5], ico: "💗", t: "Nói mình quý ai", book: ["我喜欢你", "我想你"],
      tip: "wǒ xǐhuan nǐ thường được hiểu là tỏ tình. Muốn nói quý một người bạn thì khen người đó tốt.",
      v: [V("ban", "你人真好！", "nǐ rén zhēn hǎo!", "Bạn tốt thật đấy!"), V("ban", "我想你了！", "wǒ xiǎng nǐ le!", "Mình nhớ bạn rồi!"), V("lon", "我很喜欢您的课。", "wǒ hěn xǐhuan nín de kè.", "Em rất thích giờ học của thầy (cô) ạ.")] },
    { days: [1], ico: "👌", t: "Nói mình biết rồi", book: ["我知道了"],
      tip: "Chỉ nói zhīdào le với người lớn nghe hơi cụt. Thêm hǎo de ở đầu, hoặc dùng míngbai (hiểu rõ).",
      v: [V("ban", "知道了！", "zhīdào le!", "Biết rồi!"), V("lon", "好的，我知道了。", "hǎo de, wǒ zhīdào le.", "Dạ vâng, em biết rồi ạ."), V("lon", "我明白了，谢谢您。", "wǒ míngbai le, xièxie nín.", "Em hiểu rồi ạ, em cảm ơn.")], q: [0, 1, "nói là mình biết rồi"] },
    { days: [1, 5], ico: "🍚", t: "Hỏi ăn cơm chưa", book: ["我吃饭了", "你吃饭了吗", "他吃饭了吗"],
      tip: "Đây cũng là cách hỏi thăm. Bạn bè nói gọn chī le ma. Với người lớn dùng nín và nói đủ câu.",
      v: [V("ban", "吃了吗？", "chī le ma?", "Ăn chưa?"), V("ban", "吃了，你呢？", "chī le, nǐ ne?", "Ăn rồi, còn bạn?"), V("lon", "您吃饭了吗？", "nín chīfàn le ma?", "Thầy (cô) ăn cơm chưa ạ?"), V("lon", "我吃过了，谢谢您。", "wǒ chī guo le, xièxie nín.", "Em ăn rồi ạ, em cảm ơn.")], q: [0, 2, "hỏi người đó ăn cơm chưa"] },
    { days: [2], ico: "🙏", t: "Cảm ơn", book: ["谢谢"],
      tip: "xièxie dùng được với mọi người. Thêm nín là lịch sự hơn.",
      v: [V("ban", "谢啦！", "xiè la!", "Cảm ơn nha!"), V("lon", "谢谢您！", "xièxie nín!", "Em cảm ơn ạ!"), V("lon", "非常感谢！", "fēicháng gǎnxiè!", "Em vô cùng cảm ơn ạ!")], q: [0, 1, "cảm ơn"] },
    { days: [2], ico: "📞", t: "Nghe điện thoại", book: ["喂"],
      tip: "Bắt máy nói wéi. Gọi cho người lớn thì chào nín hǎo rồi xưng tên.",
      v: [V("ban", "喂，你在哪儿？", "wéi, nǐ zài nǎr?", "Alô, bạn đang ở đâu?"), V("lon", "喂，您好，我是青草。", "wéi, nín hǎo, wǒ shì Qīngcǎo.", "Alô, em chào thầy (cô), em là Thanh Thảo ạ.")] },
    { days: [2], ico: "😂", t: "Nói đùa", book: ["你疯了"],
      tip: "nǐ fēng le chỉ nói với bạn rất thân. Không dùng với người lớn hoặc người mới quen, vì nghe như mắng.",
      v: [V("ban", "你疯了！", "nǐ fēng le!", "Bạn điên rồi! (nói đùa)"), V("ban", "你太搞笑了！", "nǐ tài gǎoxiào le!", "Bạn hài quá!"), V("lon", "您真幽默！", "nín zhēn yōumò!", "Thầy (cô) hài hước thật ạ!")], q: [1, 2, "khen người đó hài hước"] },
    { days: [3], ico: "👩‍👧", t: "Giới thiệu mẹ", book: ["我的妈妈"],
      tip: "Nói wǒ māma, bỏ de. Giới thiệu trang trọng thì thêm wèi, lượng từ lịch sự cho người.",
      v: [V("ban", "这是我妈。", "zhè shì wǒ mā.", "Đây là mẹ mình."), V("lon", "这位是我妈妈。", "zhè wèi shì wǒ māma.", "Đây là mẹ em ạ.")], q: [0, 1, "giới thiệu mẹ"] },
    { days: [3, 4, 5, 7], ico: "❤️", t: "Hỏi và nói sở thích", book: ["你喜欢衣服吗", "我喜欢衣服", "买衣服", "我喜欢买衣服", "我很喜欢猫", "你喜欢吃火锅吗", "我喜欢吃鱼", "我喜欢喝咖啡", "我们喜欢吃火锅", "他喜欢吃台湾火锅"],
      tip: "Câu trong sách dùng được. Ngoài đời hay hỏi mở “thích ăn gì” hơn là hỏi có hoặc không.",
      v: [V("ban", "你喜欢吃什么？", "nǐ xǐhuan chī shénme?", "Bạn thích ăn gì?"), V("ban", "我超喜欢火锅！", "wǒ chāo xǐhuan huǒguō!", "Mình siêu thích lẩu!"), V("lon", "您喜欢吃什么？", "nín xǐhuan chī shénme?", "Thầy (cô) thích ăn gì ạ?"), V("ca", "我很喜欢吃火锅。", "wǒ hěn xǐhuan chī huǒguō.", "Tôi rất thích ăn lẩu.")], q: [0, 2, "hỏi người đó thích ăn gì"] },
    { days: [3, 4, 6, 7], ico: "🙅", t: "Nói không thích", book: ["我不喜欢衣服", "我不喜欢吃鱼", "我不喜欢看书", "我不太喜欢去台湾", "他不喜欢这个"],
      tip: "bù xǐhuan nghe khá thẳng. Với người lớn nên xin lỗi trước và dùng bú tài (không … lắm).",
      v: [V("ban", "我不喜欢这个。", "wǒ bù xǐhuan zhège.", "Mình không thích cái này."), V("ban", "还行吧。", "hái xíng ba.", "Cũng tạm thôi."), V("lon", "不好意思，我不太喜欢吃鱼。", "bù hǎoyìsi, wǒ bú tài xǐhuan chī yú.", "Xin lỗi ạ, em không thích ăn cá lắm.")] },
    { days: [3], ico: "🤔", t: "Hiểu và không hiểu", book: ["你懂吗", "我懂了", "我听不懂"],
      tip: "Hỏi người lớn nǐ dǒng ma nghe như chê họ không hiểu. Hãy hỏi mình nói đã rõ chưa.",
      v: [V("ban", "懂了吗？", "dǒng le ma?", "Hiểu chưa?"), V("lon", "我说清楚了吗？", "wǒ shuō qīngchu le ma?", "Em nói rõ chưa ạ?"), V("lon", "不好意思，我没听懂。", "bù hǎoyìsi, wǒ méi tīng dǒng.", "Xin lỗi ạ, em nghe chưa hiểu."), V("lon", "请您说慢一点。", "qǐng nín shuō màn yìdiǎn.", "Thầy (cô) nói chậm một chút giúp em ạ.")], q: [0, 1, "hỏi người đó đã hiểu chưa"] },
    { days: [4, 5, 7], ico: "😍", t: "Khen người đẹp", book: ["你很帅", "她很漂亮", "那个老师很漂亮"],
      tip: "hěn nghe đều đều. Khen tự nhiên thì dùng hǎo … a với bạn bè, và zhēn (thật) với người lớn.",
      v: [V("ban", "你今天好帅啊！", "nǐ jīntiān hǎo shuài a!", "Hôm nay bạn đẹp trai quá!"), V("lon", "老师，您今天真漂亮！", "lǎoshī, nín jīntiān zhēn piàoliang!", "Cô ơi, hôm nay cô đẹp quá ạ!"), V("lon", "您今天真精神！", "nín jīntiān zhēn jīngshen!", "Hôm nay trông thầy (cô) khỏe khoắn quá ạ!")] },
    { days: [4, 7], ico: "😋", t: "Khen món ăn, nói cay", book: ["鱼很好吃", "很好吃", "我觉得火锅很好吃", "烤鱼很好吃", "麻辣火锅很辣", "不太辣"],
      tip: "Được người lớn nấu cho ăn thì khen “món cô nấu”, không chỉ khen món ăn.",
      v: [V("ban", "太好吃了！", "tài hǎochī le!", "Ngon quá!"), V("ban", "好辣啊！", "hǎo là a!", "Cay quá!"), V("lon", "您做的菜真好吃！", "nín zuò de cài zhēn hǎochī!", "Món cô nấu ngon thật ạ!"), V("lon", "有点儿辣，不过很好吃。", "yǒudiǎnr là, búguò hěn hǎochī.", "Hơi cay nhưng rất ngon ạ.")], q: [0, 2, "khen món người đó nấu"] },
    { days: [4], ico: "📱", t: "Hỏi ý kiến, khen đồ", book: ["你觉得我的手机漂亮吗", "我觉得你的手机很漂亮"],
      tip: "Hỏi ý kiến ngoài đời hay nói gọn: … juéde zěnmeyàng?",
      v: [V("ban", "你觉得怎么样？", "nǐ juéde zěnmeyàng?", "Bạn thấy thế nào?"), V("ban", "你的手机真好看！", "nǐ de shǒujī zhēn hǎokàn!", "Điện thoại của bạn đẹp thật!"), V("lon", "您觉得怎么样？", "nín juéde zěnmeyàng?", "Thầy (cô) thấy thế nào ạ?"), V("lon", "您的手机真好看！", "nín de shǒujī zhēn hǎokàn!", "Điện thoại của cô đẹp thật ạ!")], q: [0, 2, "hỏi ý kiến người đó"] },
    { days: [5], ico: "☕", t: "Mời, nhận lời và từ chối", book: ["你们喝咖啡吗", "好的", "可以", "我不喝，谢谢"],
      tip: "Nhận lời người lớn thì nói hǎo de, xièxie nín. Chỉ nói kěyǐ nghe như mình cho phép. Từ chối nên dùng búyòng le (không cần đâu).",
      v: [V("ban", "喝咖啡吗？", "hē kāfēi ma?", "Uống cà phê không?"), V("ban", "好啊，走吧！", "hǎo a, zǒu ba!", "Được đó, đi thôi!"), V("lon", "您想喝点儿什么？", "nín xiǎng hē diǎnr shénme?", "Thầy (cô) muốn uống gì ạ?"), V("lon", "好的，谢谢您！", "hǎo de, xièxie nín!", "Dạ vâng, em cảm ơn ạ!"), V("lon", "不用了，谢谢您！", "búyòng le, xièxie nín!", "Dạ thôi ạ, em cảm ơn!")], q: [0, 2, "mời người đó uống nước"] },
    { days: [5], ico: "🧾", t: "Gọi đồ uống ở quán", book: ["我想喝咖啡"],
      tip: "Ở quán, người ta dùng yào (lấy, muốn) và nói rõ số lượng. Câu này lịch sự với mọi người.",
      v: [V("ca", "你好，我要一杯咖啡，谢谢。", "nǐ hǎo, wǒ yào yì bēi kāfēi, xièxie.", "Chào bạn, cho tôi một ly cà phê, cảm ơn.")] },
    { days: [5], ico: "🌶️", t: "Ăn cay được không", book: ["你可以吃辣吗", "我可以吃辣", "一点点"],
      tip: "Hỏi ăn cay được không, người bản xứ hay dùng néng hơn kěyǐ.",
      v: [V("ban", "你能吃辣吗？", "nǐ néng chī là ma?", "Bạn ăn cay được không?"), V("lon", "您能吃辣吗？", "nín néng chī là ma?", "Thầy (cô) ăn cay được không ạ?"), V("ca", "能吃一点儿。", "néng chī yìdiǎnr.", "Ăn được một chút."), V("ca", "我不太能吃辣。", "wǒ bú tài néng chī là.", "Tôi không ăn cay giỏi lắm.")], q: [0, 1, "hỏi người đó ăn cay được không"] },
    { days: [5], ico: "💭", t: "Xin thời gian suy nghĩ", book: ["我想想"],
      tip: "Với người lớn, thêm kěyǐ ma? (được không ạ?) để xin phép.",
      v: [V("ban", "让我想想。", "ràng wǒ xiǎngxiang.", "Để mình nghĩ đã."), V("lon", "我想一下，可以吗？", "wǒ xiǎng yíxià, kěyǐ ma?", "Cho em nghĩ một chút được không ạ?")], q: [0, 1, "xin nghĩ thêm một chút"] },
    { days: [6], ico: "🙋", t: "Giới thiệu mình", book: ["我是青草"],
      tip: "Gặp người lớn lần đầu: chào, nói tên, rồi nói rất vui được gặp.",
      v: [V("ban", "我是青草，很高兴认识你！", "wǒ shì Qīngcǎo, hěn gāoxìng rènshi nǐ!", "Mình là Thanh Thảo, rất vui được quen bạn!"), V("lon", "您好，我叫青草，很高兴认识您。", "nín hǎo, wǒ jiào Qīngcǎo, hěn gāoxìng rènshi nín.", "Em chào thầy (cô), em tên là Thanh Thảo, rất vui được gặp ạ.")], q: [0, 1, "giới thiệu mình"] },
    { days: [6], ico: "🌏", t: "Hỏi người nước nào", book: ["他是中国人", "她是越南人吗", "对！她是越南人", "是！她是越南人", "不是，她是中国人"],
      tip: "Hỏi thẳng người đó thì dùng nǎ guó rén (người nước nào). Hỏi người lạ hoặc người lớn, mở đầu bằng qǐngwèn (xin hỏi).",
      v: [V("ban", "你是哪国人？", "nǐ shì nǎ guó rén?", "Bạn là người nước nào?"), V("lon", "请问，您是哪国人？", "qǐngwèn, nín shì nǎ guó rén?", "Xin hỏi, cô là người nước nào ạ?"), V("ca", "是的，我是越南人。", "shì de, wǒ shì Yuènánrén.", "Vâng, tôi là người Việt Nam."), V("ca", "不是，我是越南人。", "bú shì, wǒ shì Yuènánrén.", "Không phải, tôi là người Việt Nam.")], q: [0, 1, "hỏi người đó là người nước nào"] },
    { days: [6], ico: "🌟", t: "Quen ai, khen giỏi", book: ["我知道她", "我觉得她很厉害"],
      tip: "zhīdào là biết, có nghe tới. Quen mặt, từng gặp thì dùng rènshi.",
      v: [V("ban", "你好厉害啊！", "nǐ hǎo lìhai a!", "Bạn giỏi quá!"), V("lon", "您真厉害！", "nín zhēn lìhai!", "Thầy (cô) giỏi thật ạ!"), V("lon", "您教得真好！", "nín jiāo de zhēn hǎo!", "Thầy (cô) dạy hay thật ạ!"), V("ca", "我认识她。", "wǒ rènshi tā.", "Tôi quen cô ấy.")], q: [0, 1, "khen người đó giỏi"] },
    { days: [6], ico: "🗣️", t: "Nói về tiếng Trung của mình", book: ["她可以说一点点中文", "我很喜欢学中文"],
      tip: "Khả năng do học mà có thì dùng huì tự nhiên hơn kěyǐ. Nói khiêm tốn trước, rồi nhờ người lớn nói chậm.",
      v: [V("ban", "我会说一点儿中文。", "wǒ huì shuō yìdiǎnr Zhōngwén.", "Mình biết nói một chút tiếng Trung."), V("lon", "我中文不太好，请您说慢一点。", "wǒ Zhōngwén bú tài hǎo, qǐng nín shuō màn yìdiǎn.", "Tiếng Trung của em chưa tốt, thầy (cô) nói chậm giúp em ạ.")] },
    { days: [6], ico: "✈️", t: "Rủ và hỏi đi chơi", book: ["你喜欢去美国玩吗", "我喜欢去英国玩"],
      tip: "Rủ bạn bè thì thêm ba (nhé, đi) cuối câu. Với người lớn, hỏi người ta có thời gian không trước.",
      v: [V("ban", "周末一起去玩吧！", "zhōumò yìqǐ qù wán ba!", "Cuối tuần cùng đi chơi nhé!"), V("lon", "您周末有时间吗？", "nín zhōumò yǒu shíjiān ma?", "Cuối tuần thầy (cô) có thời gian không ạ?"), V("lon", "您喜欢去哪儿玩？", "nín xǐhuan qù nǎr wán?", "Thầy (cô) thích đi đâu chơi ạ?")] },
    { days: [7], ico: "🏷️", t: "Hỏi tên", book: ["你叫什么名字"],
      tip: "nǐ jiào shénme míngzi hợp với bạn cùng tuổi và trẻ em. Với người lớn, hãy hỏi họ: nín guìxìng? Biết họ rồi thì gọi họ + lǎoshī, xiānsheng (ông), nǚshì (bà).",
      v: [V("ban", "你叫什么名字？", "nǐ jiào shénme míngzi?", "Bạn tên là gì?"), V("lon", "请问，您贵姓？", "qǐngwèn, nín guìxìng?", "Xin hỏi, ông (bà) họ gì ạ?"), V("lon", "请问，怎么称呼您？", "qǐngwèn, zěnme chēnghu nín?", "Xin hỏi, em nên xưng hô với thầy (cô) thế nào ạ?"), V("ca", "我姓庄，叫庄青草。", "wǒ xìng Zhuāng, jiào Zhuāng Qīngcǎo.", "Tôi họ Trang, tên là Trang Thanh Thảo.")], q: [0, 1, "hỏi tên người đó"] },
    { days: [7], ico: "👂", t: "Khi nghe không rõ", book: ["你说什么"],
      tip: "nǐ shuō shénme? nói với người lớn dễ nghe như đang gắt. Hãy xin lỗi rồi nhờ nói lại.",
      v: [V("ban", "啊？你说什么？", "á? nǐ shuō shénme?", "Hả? Bạn nói gì?"), V("lon", "不好意思，您可以再说一遍吗？", "bù hǎoyìsi, nín kěyǐ zài shuō yí biàn ma?", "Xin lỗi ạ, thầy (cô) nói lại một lần được không ạ?")], q: [0, 1, "nhờ người đó nói lại"] },
    { days: [7], ico: "🍜", t: "Hỏi muốn ăn gì", book: ["你吃什么"],
      tip: "Thêm xiǎng (muốn) nghe mềm hơn. Với người lớn thêm diǎnr (chút) nữa.",
      v: [V("ban", "你想吃什么？", "nǐ xiǎng chī shénme?", "Bạn muốn ăn gì?"), V("lon", "您想吃点儿什么？", "nín xiǎng chī diǎnr shénme?", "Thầy (cô) muốn ăn gì ạ?")], q: [0, 1, "hỏi người đó muốn ăn gì"] },
    { days: [7], ico: "❓", t: "Hỏi đây là cái gì", book: ["这个是什么", "我喜欢那个"],
      tip: "Ngoài đời hay nói gọn zhè shì shénme. Hỏi người lạ thì mở đầu bằng qǐngwèn.",
      v: [V("ban", "这是什么呀？", "zhè shì shénme ya?", "Cái gì đây?"), V("lon", "请问，这是什么？", "qǐngwèn, zhè shì shénme?", "Xin hỏi, đây là cái gì ạ?"), V("ca", "我要那个，谢谢。", "wǒ yào nàge, xièxie.", "Cho tôi cái đó, cảm ơn.")], q: [0, 1, "hỏi đây là cái gì"] },
    { days: [7], ico: "⌚", t: "Xem đồ, mua đồ", book: ["如果我有钱，我会买这个手表"],
      tip: "Với bạn bè, câu “có tiền là mua” nói bằng děng … jiù … nghe tự nhiên. Với người bán thì hỏi giá.",
      v: [V("ban", "等我有钱了，我就买！", "děng wǒ yǒu qián le, wǒ jiù mǎi!", "Khi nào có tiền là mình mua liền!"), V("ca", "请问，这个手表多少钱？", "qǐngwèn, zhège shǒubiǎo duōshao qián?", "Xin hỏi, đồng hồ này bao nhiêu tiền?"), V("ca", "我再看看，谢谢。", "wǒ zài kànkan, xièxie.", "Tôi xem thêm đã, cảm ơn.")] },
    { days: [7], ico: "📲", t: "Hỏi dùng điện thoại gì", book: ["你喜欢什么手机", "我喜欢苹果手机"],
      tip: "Ngoài đời hay hỏi “dùng điện thoại gì” với động từ yòng (dùng).",
      v: [V("ban", "你用什么手机？", "nǐ yòng shénme shǒujī?", "Bạn dùng điện thoại gì?"), V("lon", "您用什么手机？", "nín yòng shénme shǒujī?", "Thầy (cô) dùng điện thoại gì ạ?"), V("ca", "我用苹果手机。", "wǒ yòng píngguǒ shǒujī.", "Tôi dùng iPhone.")], q: [0, 1, "hỏi người đó dùng điện thoại gì"] },
    { days: [7], ico: "⏳", t: "Đang làm gì, có bận không", book: ["你在看什么书", "我在吃饭", "我会吃饭"],
      tip: "wǒ huì chīfàn dễ bị hiểu là “tôi biết ăn cơm”. Muốn nói “lát nữa mình ăn” thì nói wǒ děng yíxià chī.",
      v: [V("ban", "你在干嘛？", "nǐ zài gànmá?", "Bạn đang làm gì đó?"), V("ban", "我等一下吃。", "wǒ děng yíxià chī.", "Lát nữa mình ăn."), V("lon", "您现在忙吗？", "nín xiànzài máng ma?", "Bây giờ thầy (cô) có bận không ạ?"), V("lon", "不好意思，我在吃饭。", "bù hǎoyìsi, wǒ zài chīfàn.", "Xin lỗi ạ, em đang ăn cơm.")], q: [0, 2, "hỏi thăm trước khi nói chuyện"] },
    { days: [7], ico: "🎂", t: "Chúc sinh nhật", book: ["生日快乐"],
      tip: "Chúc người lớn thì thêm zhù nín (chúc thầy, cô) và lời chúc sức khỏe.",
      v: [V("ban", "生日快乐！", "shēngrì kuàilè!", "Sinh nhật vui vẻ!"), V("lon", "祝您生日快乐，身体健康！", "zhù nín shēngrì kuàilè, shēntǐ jiànkāng!", "Chúc thầy (cô) sinh nhật vui vẻ, nhiều sức khỏe ạ!")], q: [0, 1, "chúc sinh nhật"] },
    { days: [7], ico: "🧧", t: "Chúc năm mới", book: ["新年快乐"],
      tip: "gōngxǐ fācái là chúc phát tài. wànshì rúyì là vạn sự như ý, hợp để chúc người lớn.",
      v: [V("ban", "新年快乐，恭喜发财！", "xīnnián kuàilè, gōngxǐ fācái!", "Năm mới vui vẻ, phát tài nha!"), V("lon", "祝您新年快乐，万事如意！", "zhù nín xīnnián kuàilè, wànshì rúyì!", "Chúc thầy (cô) năm mới vui vẻ, vạn sự như ý ạ!")], q: [0, 1, "chúc năm mới"] }
  ];
  const say = (l, x) => (B.trSay ? B.trSay(l, x) : Z.tts(x.hz, 0.8));
  const forDays = days => LIST.filter(s => s.days.some(d => days.includes(d)));

  /* ---------- bài luyện: chọn câu đúng người ---------- */
  const FRIEND = ["bạn thân", "bạn cùng lớp"], ELDER = ["thầy cô giáo", "sếp", "bác hàng xóm lớn tuổi"];
  let recent = [];
  function thucteQ(days) {
    let pool = forDays(days && days.length ? days : LIST.flatMap(s => s.days)).filter(s => s.q);
    if (!pool.length) pool = LIST.filter(s => s.q);
    const all = LIST.filter(s => s.q), fresh = pool.filter(s => !recent.includes(s)), s = shuffle((fresh.length ? fresh : pool).slice())[0];
    recent = recent.concat(s).slice(-Math.min(6, Math.max(0, pool.length - 1)) || recent.length + 1);
    const elder = Math.random() < 0.6, ok = s.v[s.q[elder ? 1 : 0]], other = s.v[s.q[elder ? 0 : 1]];
    const far = shuffle(all.filter(x => x !== s))[0], off = far.v[far.q[elder ? 1 : 0]];   // đúng kiểu nói nhưng sai việc cần nói
    return { k: "thucte", s, elder, who: shuffle((elder ? ELDER : FRIEND).slice())[0], ok, ans: ok.hz, opts: shuffle([ok, other, off]), other };
  }
  function thucteDraw(stage, q, l, foot, done) {
    let picked = false;
    const wrap = h("div.b1-opts.tl", q.opts.map(o => h("button.b1-opt.tl-opt", { onclick: e => {
      if (picked) return; picked = true; const ok = o === q.ok;
      e.currentTarget.classList.add(ok ? "ok" : "no");
      [...wrap.children].forEach((b, k) => { if (q.opts[k] === q.ok) b.classList.add("ok"); b.disabled = true; });
      foot.append(h("div.b1-msg" + (ok ? ".good" : ".bad"), ok ? "✓ Đúng rồi! " : o === q.other ? "Câu này hợp với " + (q.elder ? "bạn bè" : "người lớn") + " hơn. " : "Câu này nói về việc khác. ", q.s.tip),
        h("div.b1-reveal", h("div.tr-revrow", Z.tonePy(q.ok.py), h("button.b1-play", { "aria-label": "Nghe", onclick: () => say(l, q.ok) }, "🔊")), h("span", q.ok.vi)));
      say(l, q.ok); done(ok);
    } }, h("span.tl-py", Z.tonePy(o.py)))));
    stage.append(h("div.b1-qq", "Chọn câu hợp nhất với người đang nói chuyện"),
      h("div.tl-ctx", (q.elder ? "🙇‍♀️ " : "🧑‍🤝‍🧑 ") + "Bạn đang nói chuyện với " + q.who + ". Bạn muốn " + q.s.q[2] + "."), wrap, foot);
  }

  /* ---------- trang 🤝 Thực tế ---------- */
  B.thucteView = function (box, l, startDay) {
    const days = B.DAYS.map(x => x.d).filter(d => LIST.some(s => s.days.includes(d)));
    let cur = "all"; try { const v = localStorage.getItem(KEY); if (days.includes(+v)) cur = +v; } catch (e) { }
    if (startDay && days.includes(startDay)) cur = startDay;
    const bookOf = hz => l.sentences.concat(l.words).find(w => !w.key && bareHz(w.hz) === bareHz(hz));
    const row = x => {
      const r = B.practiceRow(l, { id: x.id, hz: x.hz, py: x.py, vi: x.vi, ref: () => (B.trRef ? B.trRef(l, x) : null), play: () => say(l, x) },
        h("div.b1-item.word", h("div.b1-wtxt", Z.tonePy(x.py), h("span.b1-vi", x.vi))));
      r.classList.add("tt-row"); return r;
    };
    function card(s) {
      const books = s.book.map(bookOf).filter(Boolean);
      return h("section.tt-card",
        h("div.tt-h", h("span.tt-ico", s.ico), h("div.grow", h("h3", s.t), h("small", s.days.map(d => "Ngày " + d).join(", ")))),
        books.length ? h("details.tt-book", { open: books.length <= 2 }, h("summary", "📘 Câu trong bài", books.length > 2 ? " (" + books.length + ")" : ""),
          books.map(w => h("button.tt-bk", { type: "button", onclick: () => B.sayItem(l, w) }, h("span", Z.tonePy(w.py), h("small", w.vi)), h("b", "🔊")))) : null,
        h("p.tt-tip", s.tip),
        ["ban", "lon", "ca"].map(w => { const vs = s.v.filter(x => x.who === w); return vs.length ? h("div.tt-side." + w, h("div.tt-who", h("span", WHO[w][0]), WHO[w][1]), vs.map(row)) : null; }));
    }
    function draw() {
      Z.stopAudio(); box.innerHTML = "";
      const ds = cur === "all" ? days : [cur], list = forDays(ds);
      const pick = d => { cur = d; try { localStorage.setItem(KEY, d); } catch (e) { } draw(); };
      const start = () => { Z.stopAudio(); box.innerHTML = ""; window.scrollTo(0, 0); B.ttDays = ds; B.quiz(box, l, [], "thucte", draw, { n: 8, title: ["🤝", "Chọn câu đúng người"] }); };
      box.append(h("section.b1-card.tt-intro",
        h("div.b1-step", h("span.b1-num", "🤝"), h("div", h("h3", "Nói sao cho đúng người"), h("p.b1-sub", "Câu trong bài khi ra đời thật: bạn bè nói thoải mái, người lớn thì lịch sự. Mẹo chung: đổi nǐ thành nín, thêm qǐngwèn (xin hỏi) hoặc bù hǎoyìsi (xin lỗi) ở đầu câu."))),
        h("div.zg-chips.tt-days", [["all", "Tất cả"]].concat(days.map(d => [d, "Ngày " + d])).map(([d, t]) => h("button.zg-chip" + (d === cur ? ".on" : ""), { type: "button", "aria-pressed": String(d === cur), onclick: () => pick(d) }, t))),
        h("div.b1-acts", h("button.b1-submit", { type: "button", onclick: start }, "🎯 Luyện chọn câu đúng người"))),
        h("div.tt-grid", list.map(card)));
    }
    draw();
  };
  Object.assign(B, { THUCTE: LIST, thucteQ, thucteDraw });
})(window.LSE);
