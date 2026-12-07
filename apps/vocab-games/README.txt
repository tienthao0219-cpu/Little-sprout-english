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
