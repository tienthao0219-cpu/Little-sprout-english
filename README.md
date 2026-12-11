# Little Sprout English
Website lớp tiếng Anh của Miss Thảo. Xem HUONG-DAN.md để cài đặt.

- `index.html`, `css/`, `js/`: giao diện (web tĩnh, không cần build)
- `data/manifest.json`: danh mục giáo trình, unit, app
- `apps/`: nơi chứa file HTML của app/game
- `apps-script/Code.gs`: máy chủ lưu dữ liệu (dán vào Google Apps Script)
- `docs/lse-report.js`: đoạn mã cho app mới muốn báo kết quả
- `data/vocab/library.json`: kho từ vựng GAME VOCAB (sách → unit → từ; mỗi từ cần từ tiếng Anh + hình, nghĩa Việt `vi` và định nghĩa Anh `def` là tuỳ chọn), nằm trong khu Trò chơi (`#/games/vocab`) nhưng là phần riêng: game riêng ở `apps/vocab-games/` + `data/vocab/games.json`, tách hẳn game cũ ở `apps/games/`. Cô thêm/sửa ngay trên web, code ở `js/vocab.js` (nút ✨ Gemini tự build gọi 2 action `vocabAi`/`vocabImg` trong `apps-script/Code.gs`); hình ở `assets/vocab/`
- Tự học tiếng Trung (chỉ cô): tab 🀄 trong Khu của cô, code ở `js/zh.js`, `js/zh-study.js`, `css/zh.css`; máy chủ là các action `zh*` trong `apps-script/Code.gs` (bài lưu thành file JSON trong thư mục Drive `LittleSprout_TiengTrung`, danh sách ở trang tính `zhLessons`). Hướng dẫn ở HUONG-DAN.md, mục Tự học tiếng Trung
- Sổ từ vựng Giao tiếp người lớn: `apps/adult/tu-vung-theo-bai/` (trang + Excel + audio), nguồn và cách thêm bài ở `_src/README.md`
- Điểm danh & thu chi (chỉ cô): tab 🌸 trong Khu của cô, code ở `js/dd.js`, `css/dd.css`, avatar ở `assets/diem-danh/avatars/`; máy chủ là các action `ddLoad`/`ddSave`/`ddDelete` trong `apps-script/Code.gs` (dữ liệu ở trang tính `ddLearners` và `ddMeta` trong Google Sheet của cô, không nằm trong code). Hướng dẫn ở HUONG-DAN.md, mục Điểm danh & thu chi


## Nghe chép chính tả (`js/dictation.js`)
Dạng bài tập `dict`: cô tải MP3 + dán lời, trình duyệt tự cắt từng câu theo chỗ ngắt nghỉ (Web Audio, không cần máy chủ), học sinh nghe 3 tốc độ (1 · 0.8 · 0.6) và điền từ. Trang thử độc lập: `listening-preview.html`. Hướng dẫn chi tiết trong `HUONG-DAN.md`.
