# Little Sprout English
Website lớp tiếng Anh của Miss Thảo. Xem HUONG-DAN.md để cài đặt.

- `index.html`, `css/`, `js/`: giao diện (web tĩnh, không cần build)
- `data/manifest.json`: danh mục giáo trình, unit, app
- `apps/`: nơi chứa file HTML của app/game
- `apps-script/Code.gs`: máy chủ lưu dữ liệu (dán vào Google Apps Script)
- `docs/lse-report.js`: đoạn mã cho app mới muốn báo kết quả
- `data/vocab/library.json`: kho từ vựng GAME VOCAB (sách → unit → từ; mỗi từ cần từ tiếng Anh + hình, nghĩa Việt `vi` và định nghĩa Anh `def` là tuỳ chọn), nằm trong khu Trò chơi (`#/games/vocab`) nhưng là phần riêng: game riêng ở `apps/vocab-games/` + `data/vocab/games.json`, tách hẳn game cũ ở `apps/games/`. Cô thêm/sửa ngay trên web, code ở `js/vocab.js` (nút ✨ Gemini tự build gọi 2 action `vocabAi`/`vocabImg` trong `apps-script/Code.gs`); hình ở `assets/vocab/`
