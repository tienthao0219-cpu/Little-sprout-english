GAME RIÊNG CỦA GAME VOCAB  (tách hẳn khỏi game cũ ở apps/games/)

Thêm một game mới:
1) Bỏ file HTML của game vào thư mục này, ví dụ apps/vocab-games/doan-hinh.html
2) Khai báo trong data/vocab/games.json, thêm một mục vào "games":
   { "id": "doan-hinh", "title": "Đoán từ qua hình", "desc": "Mô tả ngắn",
     "file": "apps/vocab-games/doan-hinh.html", "icon": "🖼️", "color": "pink",
     "tags": ["Hình", "Từ vựng"], "v": "20261207" }
   (posterImg: đường dẫn ảnh bìa, có hoặc không)

Game đọc bộ từ ở đầu file như các game cũ:
   <script src="../../js/gameset.js"></script>
   window.GAMESET.items = [ { w: "apple", vi: "quả táo", def: "a round fruit", ipa: "ˈæp.əl", img: "https://.../apple.webp" }, ... ]
- w là từ tiếng Anh (luôn có); img là đường dẫn hình đầy đủ (có thể không có nếu cô tắt "Chỉ dùng từ có hình");
- vi (nghĩa Việt) và def (định nghĩa Anh) tuỳ chọn; nếu từ chỉ có định nghĩa Anh thì vi = def.
- Game được mở với ?set=custom, nên GAMESET luôn có sẵn. Chơi xong gọi hàm báo xu giống các game cũ nếu có.

Game đã có:
- lucky-ludo.html (Lucky Ludo – Cá Ngựa Từ Vựng): đã nối với GAMESET. Khi mở từ GAME VOCAB, game lấy từ + hình + nghĩa/định nghĩa từ kho,
  ẩn nút "Lesson" (không dùng bài học tự nhập). Câu hỏi tự chọn theo dữ liệu có sẵn: nhìn hình đoán từ (cần hình), đọc định nghĩa (cần định nghĩa Anh), xếp chữ (cần nghĩa).
  Mở trực tiếp file (không qua GAME VOCAB) thì vẫn chạy như bản gốc với bài học tự nhập.

- 10 game nữa (keep-or-give, vit-luoi-ne-bom, san-xu-vang, be-ca-duc, sinh-to-tu-vung, den-pin-soi-hinh, lo-nuong-banh-quy, bao-manh-ghep, cao-the-dua-gio, whats-behind-the-ufo) cũng đã nối với GAMESET.
  + 3 game dùng khung "bài học" như Lucky Ludo (keep-or-give, san-xu-vang, vit-luoi-ne-bom): từ, nghĩa, định nghĩa lấy từ kho, ẩn nút Lesson.
    Câu hỏi nào cần dữ liệu mà từ không có (nghĩa Việt, định nghĩa Anh) thì tự bỏ qua cho từ đó.
  + 7 game dùng danh sách "từ + hình" (be-ca-duc, sinh-to-tu-vung, den-pin-soi-hinh, lo-nuong-banh-quy, bao-manh-ghep, cao-the-dua-gio, whats-behind-the-ufo):
    lấy từ có hình trong kho (định nghĩa Anh nếu có), mỗi lần bấm chơi đều nạp lại từ kho; nút ⚙️ chỉ còn các tuỳ chọn độ khó, không còn phần thêm hình/từ.
  Mở trực tiếp file (không qua GAME VOCAB) thì các game vẫn chạy như bản gốc.

Câu ngữ pháp (8 game: lucky-ludo, keep-or-give, san-xu-vang, vit-luoi-ne-bom, treasure-island, buzzer-battle, vocab-auction, lucky-claw):
  Cô up file Word/PDF ở trang unit (📝 Thêm câu ngữ pháp). Câu lưu ở library.json (units[].qs = [{q, o:[đúng, ...nhiễu], why?}])
  và được gửi sang game qua GAMESET.mcq. Game đổi bằng GAMESET.mcqBracket() thành câu "... [đúng|sai|sai] // giải thích" rồi đọc bằng parseQs có sẵn.

- tia-chop-doi-dau.html (Tia Chớp Đối Đầu – Lightning Duel): 2 đội bấm nhanh trên 1 bàn phím (A S D F / J K L ;) hoặc bấm ô, dùng cho lớp đông chiếu máy chiếu.
  Đã nối với GAMESET (từ, hình, nghĩa, định nghĩa, câu ngữ pháp). Mở trực tiếp thì chọn bộ từ trên web hoặc dán từ.

- mat-thu-dac-vu.html (Mật Thư Đặc Vụ – Secret Agents): 2–4 đội giải mật thư tìm từ, có in phiếu cho các đội; lớp đông chiếu máy chiếu.
  Đã nối với GAMESET (từ, hình, nghĩa, định nghĩa, câu ngữ pháp). Mở trực tiếp thì chọn bộ từ trên web hoặc dán từ.

GAME TỪ VỰNG (VOCAB) thêm ngày 21/12/2026, ghi chú "kind": "vocab" và nhãn "🔤 VOCAB" trong data/vocab/games.json:
- washing-machine.html (Washing Machine – Máy Giặt Từ Vựng), ant-parade.html (Ant Parade – Kiến Tha Mồi), broken-copier.html (Broken Copier – Máy Photocopy Hỏng).
  Cùng kiểu 7 game "từ + hình": lấy từ có hình trong kho (định nghĩa Anh nếu có), ⚙️ Options chỉ còn tuỳ chọn game, có "📖 Question type"
  (Picture only / Definition / Mix) như Kaleidoscope. Không tự đọc từ sau khi trả lời (nút 🔈 Listen again vẫn còn). Chơi theo đội như cũ.
  Mở trực tiếp file (không qua GAME VOCAB) thì vẫn chạy như bản gốc với hình tự thêm.

GAME ĐỌC HIỂU (không dùng bộ từ):
- Trong data/vocab/games.json, game có "fixed": true thì nút Chơi luôn bấm được, mở thẳng file, không cần chọn từ. "kind": "reading" đánh dấu là game đọc hiểu.
- dao-kho-bau.html (Đảo Kho Báu – Đọc hiểu đối đầu): game ĐỌC HIỂU cho lớp đông, 2 đội bấm phím A S D F / J K L ; trên 1 máy chiếu.
  Mỗi đoạn văn là 1 hòn đảo. Cô dán bài đọc và câu hỏi trong Cài đặt của game (lưu trên máy đang mở).
  Cú pháp: dòng "Tên bài: ...", các đoạn cách nhau 1 dòng trống, câu hỏi "? Câu hỏi = đáp án | nhiễu | nhiễu | nhiễu", đúng sai "+ câu đúng" / "- câu sai".
  Game tự tạo thêm các dạng Vẹt trộm từ, Ống nhòm, Dấu vết, Sương mù từ đoạn văn. Nếu trang có window.READSET (chuỗi như trên, hoặc
  {title, text, questions:[{q,a,opts,ev}], tf}) thì game đọc từ đó.
  Ảnh do cô tự tạo, đã nhúng sẵn trong file (một file chạy được trên iPad).
- pha-ket-sat.html (Phá Két Sắt – Đọc hiểu theo nhóm): game ĐỌC HIỂU cho lớp đông, 2–6 nhóm, chỉ cần máy chiếu. Khác với safe-cracker.html (game từ vựng).
  3 phần mỗi két: Giơ số (mỗi nhóm có số riêng cho từng đáp án, cô chạm số nhóm giơ vào két), Sửa bài (Space hiện đáp án + tô sáng câu trong bài), Mở két (dò từng ô, vàng + quà bí mật).
  Cô dán bài đọc và câu hỏi trong "Bài đọc và cài đặt" (lưu trên máy đang mở). Cú pháp: "Title: ...", đoạn cách 1 dòng trống, "# Tên két | dòng phụ",
  "? câu hỏi" + "* đúng" + "- sai", "T: câu đúng" / "F: câu sai", "> câu trích trong bài" để tô sáng. Nếu trang có window.VAULTSET (chuỗi như trên) thì game đọc từ đó.
- chiem-lanh-tho.html (Reading Territory – Chiếm Lãnh Thổ, READING GAME): game ĐỌC HIỂU cho lớp đông, 2–6 đội chiếm ô đất trên bản đồ, chỉ cần máy chiếu.
  Tiêu đề tiếng Anh, có nút EN + VI (phím B) để hiện tiếng Việt cho học sinh. Thẻ bí ẩn: rương vàng, tháp canh, cầu, động đất. Có in phiếu.
  Cô dán bài đọc và câu hỏi trong Cài đặt của game (lưu trên máy đang mở); dòng đầu "Title: ..." (vẫn nhận "Tên bài: ...").
  Ảnh do cô tự tạo, đã nhúng sẵn trong file (một file chạy được trên iPad).
- 6 READING GAME thêm ngày 12/12/2026, dùng chung khung (tiêu đề tiếng Anh, nút EN + VI phím L, Space/Enter để cô điều khiển, in và tải phiếu).
  Không có dạng Not Given. Cô dán bài đọc trong Cài đặt của game (lưu trên máy đang mở); mỗi game có bài mẫu và hướng dẫn cú pháp ngay trong Cài đặt.
  · dau-gia-dap-an.html (Answer Auction – Đấu Giá Đáp Án): nhóm trả giá mua câu về bài đọc, lật màn thật hay giả, sửa câu giả có thưởng, Lô vàng x2.
  · ban-tin-gia.html (Fake News Desk – Bàn Tin Giả): đoán tin thật hay giả và đặt cược, mỗi đội 1 lần cược Trang nhất x2.
  · doc-dan-doan-truoc.html (Read & Predict – Đọc Dần Đoán Trước): bài hiện dần, đoán sớm nhiều điểm, nút All-in.
  · ban-sao-danh-trao.html (The Swap – Bản Sao Bị Đánh Tráo): tìm từ bị tráo trong bản sao, chế độ đua: đội tìm ra trước 3/2/1 điểm.
  · cau-bi-danh-cap.html (Stolen Sentences – Câu Bị Đánh Cắp): chế độ Phi vụ trộm (đọc nhớ rồi chim ác là trộm câu), nhóm giơ chữ cái thẻ câu cho từng chỗ trống, có thẻ mồi.
  · san-tieu-de.html (Headline Hunters – Săn Tiêu Đề): chọn tiêu đề cho từng đoạn, 3 vòng (từ khóa 3 điểm, nhìn nhanh 2 điểm, mở hết 1 điểm); đánh dấu *từ khóa* trong bài hoặc để game tự chọn.
  Ảnh bìa trong img/ là hình minh hoạ tạm, cô có thể thay bằng ảnh tự tạo (800x450, cùng tên file).
- 4 READING GAME thêm ngày 12/12/2026 (cùng khung với 6 game trên, không có dạng Not Given):
  · doi-go-bom.html (Bomb Squad – Đội Gỡ Bom): mỗi câu đúng cắt một dây, sai thì mất giờ và đồng hồ chạy nhanh hơn, dây đỏ cuối x2.
  · san-chu-sieu-toc.html (Speed Scanner – Săn Chữ Siêu Tốc): tìm đúng chữ trong bài theo gợi ý, nhất/nhì/ba 3/2/1 điểm, có vòng chớp mắt.
  · co-may-thoi-gian.html (Time Machine – Cỗ Máy Thời Gian): xếp vé sự kiện theo đúng thứ tự, có vé trục trặc; mặc định phát bài đọc trên giấy.
  · no-bong-ngo.html (Popcorn Party – Nổ Bỏng Ngô): hạt nổ trúng nhóm nào thì nhóm đó trả lời; đúng được túi bỏng ngô giữ hoặc tặng; có chảo nóng, chuỗi thắng x2, túi vàng +10.

GAME TỪ VỰNG CẢ LỚP TRÊN TIVI THƯỜNG (26/12/2026), "kind": "vocab", cô điều khiển bằng bàn phím/chuột, không cần màn cảm ứng:
- bi-roi-than-toc.html (Plinko Drop – Bi Rơi Thần Tốc): chia 2–4 đội, câu hỏi hình / định nghĩa / nghĩa Việt, Space xem đáp án, 1–4 đội đúng, 0 không ai,
  Space hoặc chạm bảng để thả bi đúng chỗ đang dừng. Mỗi vòng một kiểu bảng (cọc kẹo, nấm nhún, chong chóng, ô chạy ngang, cổng dịch chuyển), vòng cuối bi khổng lồ.
  F toàn màn hình, L hiện tiếng Việt, M tắt tiếng. Mã nguồn tách phần ở thư mục làm việc của Claude; file ở đây là bản đã ghép, một file chạy được.
- ban-phao-dai.html (Castle Catapult – Bắn Pháo Đài): 2–4 đội, mỗi đội một lâu đài 42 viên gạch. Đội đúng chọn 1 bắn / 2 sửa (+4 viên), chọn đội để bắn bằng số 1–4,
  Space hai lần để dừng góc bắn rồi lực bắn (dừng ở ngôi sao là chuẩn), gió đổi mỗi lượt. Thùng quà thả dù: khiên, bom khổng lồ, bắn 3 tia, gạch miễn phí.
  Lâu đài sập hết bị hạ gục, trả lời đúng thì xây lại 8 viên. Bật/tắt gió, thùng quà, cầu lửa 3 lượt cuối và tốc độ kim ngắm ở màn cài đặt. Điểm = số gạch còn đứng.
- dj-tu-vung.html (DJ Word Party – DJ Từ Vựng): 2–4 đội, máy đọc từ bằng các kiểu phối giọng; P phát / R nghe lại (mỗi lần nghe lại bớt điểm), Space xem đáp án, 1–4 đội đúng.
  Nhạc nền chọn ở màn cài đặt: Pop, Disco, Tiệc thiếu nhi, 📁 Nhạc của cô (chọn file MP3 trên máy, chỉ lưu trong trình duyệt của máy đó, không đưa lên web) hoặc tắt.
  Nút "Thử giọng đọc và loa" để kiểm tra trước giờ học. Trên iPhone/iPad nhớ tắt chế độ im lặng thì mới nghe giọng đọc.

3 GAME TỪ VỰNG ĐOÁN HÌNH (28/12/2026), "kind": "vocab", từ + hình + định nghĩa lấy từ kho qua ?set=custom:
- mystery-elevator.html (Mystery Elevator – Thang Máy Bí Ẩn): trả lời đúng thì cửa thang máy hé hình, 15 kiểu vòng, 5/8/10/12 tầng.
- ink-spill.html (Ink Spill – Đổ Mực Lên Hình): trả lời đúng thì lau bớt mực, 16 loại mực, 4/6/8 bước.
- haunted-house-candles.html (Haunted House Candles – Nhà Ma Soi Đèn): trả lời đúng thì thắp một cây nến, 15 căn phòng, 3 mức chơi.
  Câu hỏi phụ (mở cửa / lau mực / thắp nến) tự lấy từ của bài đang chơi và không hỏi trúng từ đang giấu; ⚙️ Options có "Words in the questions" để đổi sang danh sách cô tự viết.
  File ở đây là bản đã nối kho từ; bản gốc ở thư mục làm việc của Claude, vá bằng website-vocab/patch_vocab.py. Sửa game thì sửa bản gốc rồi vá lại.

3 GAME TỪ VỰNG ĐOÁN HÌNH, đợt 2 (28/12/2026), "kind": "vocab", từ + hình + định nghĩa lấy từ kho qua ?set=custom:
- magic-bakery.html (Magic Bakery – Tiệm Bánh Thần Kỳ): trả lời đúng thì chạm bánh để nướng, hình rõ dần, 16 kiểu vòng, 5/8/10/12 bước.
- deep-sea-submarine.html (Deep Sea Submarine – Tàu Ngầm Đáy Biển): trả lời đúng thì sạc một ngọn đèn, 16 vùng biển, 3 mức chơi.
- time-machine.html (Time Machine – Máy Thời Gian): trả lời đúng thì máy nhảy về gần hôm nay, 18 thời đại, 5/8/10/12 cục pin, có Super jump.
  Câu hỏi phụ lấy từ của bài đang chơi, không hỏi trúng từ đang giấu; đổi sang danh sách của cô ở ⚙️ Options → "Words in the questions".
  Bản gốc ở thư mục làm việc của Claude, vá bằng website-vocab/patch_vocab.py (tiem-banh | tau-ngam | may-thoi-gian). Sửa game thì sửa bản gốc rồi vá lại.

GAME TỪ VỰNG ĐOÁN HÌNH thêm ngày 28/12/2026, "kind": "vocab", từ + hình + định nghĩa lấy từ kho qua ?set=custom:
- candy-factory.html (Candy Factory – Nhà Máy Kẹo): trả lời đúng thì kéo cần gạt cho máy kẹo chạy, hình lộ dần, 16 cỗ máy, 5/8/10/12 bước, có kẹo vàng x2.
  Bản gốc ở thư mục làm việc của Claude (nha-may-keo), vá bằng website-vocab/patch_vocab.py nha-may-keo. Sửa game thì sửa bản gốc rồi vá lại.

GAME TỪ VỰNG ĐOÁN HÌNH thêm ngày 29/12/2026, "kind": "vocab", từ + hình + định nghĩa lấy từ kho qua ?set=custom:
- crystal-cave.html (Crystal Cave – Hang Động Pha Lê): trả lời đúng thì được một nhát cuốc đập pha lê, hình lộ dần, 16 kiểu vòng, 6 nhát mỗi vòng, đúng 3 câu liên tiếp có cuốc vàng.
  Bản gốc ở thư mục làm việc của Claude (hang-pha-le), vá bằng website-vocab/patch_vocab.py hang-pha-le. Sửa game thì sửa bản gốc rồi vá lại.

GAME TỪ VỰNG ĐOÁN HÌNH thêm ngày 29/12/2026, "kind": "vocab", từ + hình + định nghĩa lấy từ kho qua ?set=custom:
- mystery-circus.html (Mystery Circus – Rạp Xiếc Bí Ẩn): trả lời đúng thì chạm sân khấu cho tiết mục xiếc diễn, hình lộ dần, 18 tiết mục, 5/8/10/12 lượt, có vé vàng x2.
  Bản gốc ở thư mục làm việc của Claude (rap-xiec), vá bằng website-vocab/patch_vocab.py rap-xiec. Sửa game thì sửa bản gốc rồi vá lại.
