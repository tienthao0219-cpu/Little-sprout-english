# Little Sprout English — hướng dẫn cài đặt (làm 1 lần, khoảng 30–40 phút)

Website gồm 2 phần ghép với nhau:
- **Phần giao diện** (các file trong thư mục này) đặt trên **GitHub Pages** — miễn phí.
- **Phần lưu dữ liệu** (lịch sử chơi, bài tập, điểm) nằm trong **Google Sheets** của cô, chạy bằng **Google Apps Script** — miễn phí.

Khoản $100 "Cloud session credits" chỉ dùng cho phiên làm việc với Claude, **không** dùng để trả hosting. Website này không cần trả tiền hosting.

> Lưu ý: tên nút và vị trí menu của GitHub/Google đôi khi đổi. Nếu cô không thấy đúng chữ ghi bên dưới, hãy tìm mục có ý nghĩa gần nhất hoặc gửi ảnh chụp cho mình.

---

## Bước 1. Đưa website lên GitHub
1. Đăng nhập GitHub → bấm **New repository**.
2. Đặt tên kho, ví dụ `little-sprout-english`. Chọn **Public**. Bấm **Create repository**.
   *(Kho Private muốn bật GitHub Pages thường cần gói trả phí; kho Public thì file app và bài tập ai có đường link đều mở được. Với lớp 1–1 thì thường chấp nhận được, nhưng cô nên biết điều này.)*
3. Trong kho mới, bấm **uploading an existing file** (hoặc **Add file → Upload files**), kéo **toàn bộ nội dung** của thư mục website vào (cả các thư mục `css`, `js`, `assets`, `data`, `apps`, `apps-script`, `docs` và file `index.html`, `.nojekyll`). Bấm **Commit changes**.

## Bước 2. Bật GitHub Pages
1. Trong kho: **Settings → Pages**.
2. Mục **Build and deployment → Source**: chọn **Deploy from a branch**; Branch: `main`, thư mục `/ (root)`; bấm **Save**.
3. Chờ 1–3 phút. Địa chỉ website sẽ là: `https://TEN-GITHUB.github.io/little-sprout-english/`

## Bước 3. Tạo nơi lưu dữ liệu (Google Sheets + Apps Script)
1. Vào Google Sheets, tạo bảng tính trống, đặt tên `Little Sprout – Dữ liệu`.
2. Menu **Tiện ích mở rộng → Apps Script**.
3. Xoá hết code mẫu, mở file `apps-script/Code.gs`, copy toàn bộ rồi dán vào.
4. **Đổi 2 mật khẩu** ở đầu file: `STUDENT_PASSWORD` (mật khẩu chung cho học viên — cô muốn dễ nhớ thì đặt ngắn gọn) và `TEACHER_PASSWORD` (mật khẩu của cô, nên khác).
5. Bấm **Lưu**. Chọn hàm `thietLapLanDau` ở thanh trên rồi bấm **Chạy**. Google sẽ hỏi cấp quyền (truy cập Sheets và Drive của cô): cho phép. Việc này tạo sẵn các trang tính và một thư mục `LittleSprout_BaiTap` trong Drive để lưu bài tập.
6. Bấm **Triển khai → Tùy chọn triển khai mới**: loại **Ứng dụng web**; *Thực thi dưới tên*: **Tôi**; *Ai có quyền truy cập*: **Bất kỳ ai**. Bấm **Triển khai**, copy **URL ứng dụng web** (dạng `https://script.google.com/macros/s/…/exec`).
7. Sau này nếu sửa `Code.gs`, phải **Triển khai → Quản lý triển khai → Sửa → Phiên bản mới** thì thay đổi mới có hiệu lực.

## Bước 4. Nối website với Google Sheets
1. Trong kho GitHub, mở file `js/config.js` → biểu tượng bút chì (Edit).
2. Dán URL ở bước 3 vào giữa hai dấu nháy của dòng `apiUrl: ""`.
3. Bấm **Commit changes**. Chờ 1–3 phút, tải lại website. Ô đăng nhập sẽ **không còn** dòng "chế độ DEMO".

## Bước 5. Cho phép đăng app ngay trên website (token GitHub)
Để nút **Đăng app** hoạt động, website cần quyền ghi vào kho của cô. Cô tạo một "chìa khoá" riêng, chỉ có quyền với đúng kho này:
1. GitHub → ảnh đại diện → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Đặt tên, chọn hạn dùng (ví dụ 1 năm). **Repository access: Only select repositories** → chọn kho `little-sprout-english`.
3. **Permissions → Repository permissions → Contents: Read and write**. Bấm **Generate token** và copy (chỉ hiện 1 lần).
4. Mở website → đăng nhập bằng mật khẩu giáo viên → **Khu của cô → Cài đặt**: dán token (tài khoản và tên kho thường tự nhận), bấm **Lưu & kiểm tra**.

Token chỉ lưu trong trình duyệt của cô trên máy đó. Đổi máy thì nhập lại. Không gửi token cho ai.

---

## Dùng hằng ngày
**Đăng app:** Khu của cô → *Đăng app* → chọn giáo trình, chọn hoặc tạo unit → chọn file HTML → *Đăng lên web*. Sau 1–3 phút học viên chơi được.
**Thêm unit / đổi tên / sắp xếp:** Khu của cô → *Giáo trình & unit*. Tên unit do cô tự đặt, website không có sẵn nội dung sách.
**Tạo bài tập:** *Bài tập → Tạo bài tập mới*. Mỗi bài có nhiều phần, mỗi phần chọn một dạng. Nhấn **🤖 Prompt cho AI** để lấy câu lệnh gửi ChatGPT/Gemini/NotebookLM, rồi dán kết quả vào ô nội dung. Có xem trước ngay, báo lỗi cú pháp theo từng câu.
**GAME VOCAB (kho từ vựng riêng trong khu Trò chơi):** vào *Trò chơi* → bấm tab *📚 GAME VOCAB* ở đầu trang (hai tab song song: *🎮 Game theo giáo trình* và *📚 GAME VOCAB*). **GAME VOCAB là phần riêng, có bộ game riêng, hoàn toàn tách khỏi các game cũ** (game cũ chỉ ở trang *Trò chơi*, không lẫn sang đây và ngược lại). Game của GAME VOCAB là các file trong `apps/vocab-games/`, khai báo ở `data/vocab/games.json` (xem `apps/vocab-games/README.txt`); cô gửi game mới cho mình là mình up vào đây. Cô bấm *➕ Thêm sách / giáo trình* (ví dụ Global Success 7, Cambridge Flyers) → vào sách, *➕ Thêm unit* hoặc *📥 Dán nhiều unit* (dòng `# Unit 1` rồi mỗi dòng một từ) → vào unit, *📥 Thêm từ*. **Mỗi dòng chỉ cần từ tiếng Anh**; muốn thì thêm nghĩa Việt và định nghĩa Anh: `từ - nghĩa Việt - định nghĩa Anh` (hoặc dán từ Excel/Google Sheets theo cột `từ | nghĩa Việt | định nghĩa Anh | phiên âm | hình`). Hình thêm bằng *🖼️ Thêm hình* (chọn nhiều ảnh cùng lúc, tên file = từ, ví dụ `cooker.jpg`; hoặc bấm vào ô hình của từng từ); từ nào cũng có thể lấy ảnh cùng tên trong tab *🖼️ Hình*. **Từ đủ điều kiện = có từ tiếng Anh + có hình; nghĩa Việt và định nghĩa Anh là tuỳ chọn.** Ô "Chỉ dùng từ có hình" (bật sẵn) quyết định có loại các từ chưa có hình khỏi game và random hay không; chỉ game của GAME VOCAB dùng bộ từ này. Mỗi từ có ô tick; tick nhiều unit rồi bấm *🎮 Chơi game* (tới phần *Chơi game* ngay trên trang GAME VOCAB). Nút *🎲* lấy ngẫu nhiên N từ mỗi unit, chia đều: từ nào đã bốc thì không bị bốc lại cho tới khi cả unit đi hết một lượt. Từ vựng lưu trong `data/vocab/library.json`, hình trong `assets/vocab/` (cần token GitHub như khi *Đăng app*); ô tick và tiến độ random lưu trên máy đang dùng.

**✨ Gemini tự build cho GAME VOCAB:** trong một unit (hoặc trang sách, để chạy cả sách) bấm *✨ Gemini tự build* → tick việc cần làm (nghĩa Việt, định nghĩa Anh, phiên âm, vẽ hình) → *Bắt đầu*. Gemini **chỉ điền chỗ đang trống**, không ghi đè những gì cô đã nhập; có nút *Dừng*, phần đã làm vẫn được lưu; cô nên xem lại kết quả vì AI có thể sai. Cần làm một lần: (1) dán lại file `apps-script/Code.gs` mới vào Apps Script rồi *Triển khai → Quản lý bản triển khai → Sửa → Phiên bản mới*; (2) đã có `GEMINI_API_KEY` ở *Thuộc tính tập lệnh* (dùng chung với Chấm Speaking, khoá không lộ ra trình duyệt). Model điền chữ dùng `GEMINI_MODEL`; model vẽ hình đặt ở `GEMINI_IMAGE_MODEL` (không bắt buộc, mặc định `gemini-nano-banana-2.1`, tự thử `gemini-2.5-flash-image` nếu model chính không còn). Lưu ý: vẽ hình có thể cần bật thanh toán trong Google AI Studio; nếu chưa bật thì web báo lỗi và cô vẫn tải hình bằng tay như cũ.
**Xem báo cáo:** *Báo cáo học viên* → bấm tên học viên để xem chủ điểm sai nhiều, câu hay sai; có nút sao chép báo cáo.

## Học viên vào học
**Cách 1 – mật khẩu lớp chung** (khi chưa có học viên nào trong tab *Học viên*): gửi đường link + mật khẩu lớp. Học viên nhập tên + mật khẩu. Cùng một tên thì lịch sử gộp chung, và em này có thể gõ tên em kia để xem.

**Cách 2 – mỗi em một mật khẩu riêng** (khuyên dùng): Khu của cô → *👥 Học viên* → dán danh sách tên, trang tự tạo mật khẩu 5 ký tự cho từng em → bấm *Sao chép tên + mật khẩu* để gửi riêng cho từng em/phụ huynh. Khi có ít nhất 1 học viên đang hoạt động trong danh sách, **mật khẩu lớp chung ngừng dùng được**. Em nào chỉ xem được lịch sử, điểm của chính em đó (tên được lấy từ danh sách chứ không tin tên trình duyệt gửi).

**Giao riêng:** ở bài tập có dòng *Giao cho → Chọn học viên…*; ở tab *Giáo trình & unit* mỗi app có nút *👥*. Không chọn ai = tất cả đều thấy. Với bài tập, máy chủ chặn thật (em không được giao thì không mở, không nộp được). Với app, chỉ **ẩn khỏi danh sách** (xem mục "nói thật").

---

## Những điều cô nên biết (nói thật)
- **Giao app riêng cho từng em chỉ là ẩn trên giao diện**, không phải khoá kín: file app nằm trong kho công khai, ai biết đường dẫn trực tiếp vẫn mở được. Còn lịch sử/điểm của từng em và việc giao *bài tập* thì được máy chủ kiểm tra thật.
- **Đừng đưa thông tin riêng của học viên (điểm cá nhân, nhận xét, liên lạc) vào kho GitHub** vì kho đang công khai. Tên và mật khẩu học viên chỉ nằm trong Google Sheet của cô (trang tính `students`), không nằm trong kho.
- **Mật khẩu chỉ bảo vệ việc lưu điểm và bài tập**, không "khoá" được file app: ai biết đường dẫn trực tiếp tới file HTML vẫn mở được (vì web tĩnh trên GitHub Pages công khai). Nội dung bài tập (đáp án) cũng được gửi về trình duyệt học viên để chấm, nên học viên rành kỹ thuật có thể xem được. Với lớp 1–1 thì thường ổn; nếu cần thi nghiêm túc thì không dùng cách này.
- **Báo câu sai chi tiết chỉ hoạt động với app có "báo kết quả".** App Countryside Hub (và các app cùng khuôn) được tự gắn. App khác chỉ ghi được "đã chơi lần mấy, bao lâu", trừ khi cô (hoặc mình) dán đoạn trong `docs/lse-report.js` vào app.
- Tiến trình riêng *bên trong* app (xu, trang bị…) vẫn lưu trên từng thiết bị theo cách app cũ, không theo tài khoản học viên.
- Chưa có dạng bài **Chọn vùng** và **Gắn nhãn** trên hình (cần công cụ vẽ vùng). Chưa có chỉnh từng câu bằng giao diện: cô sửa trực tiếp trong ô cú pháp rồi xem trước.
- **Không có kết nối trực tiếp với NotebookLM.** Cô copy nội dung/kết quả từ NotebookLM rồi dán vào.
- Phần Apps Script mình **chưa chạy thử trên tài khoản Google thật** (chỉ kiểm tra cú pháp; phần giao diện đã chạy thử với bộ nhớ giả lập). Lần đầu cài, cô thử nhanh: đăng nhập học viên → làm 1 bài → xem có dòng mới trong Google Sheets không. Nếu lỗi, gửi mình thông báo lỗi.
- Chế độ DEMO (khi chưa điền `apiUrl`): dữ liệu chỉ nằm trong trình duyệt đang dùng, mật khẩu thử là `sprout` (học viên) và `thao` (giáo viên).


## Hình cho từng từ / câu (đợt 1)
- Trong khung soạn bài, thêm dòng `IMG: ...` ngay trước câu. Sau `IMG:` có thể là emoji (`IMG: 🍎`), tên từ đã tải ở tab **🖼️ Hình** (`IMG: apple`) hoặc đường dẫn ảnh.
- Dạng ghép cặp: vế trái viết `img:dog = con chó`.
- Nút **🪄 Gợi ý hình** tự gắn emoji cho các câu có danh từ cụ thể/màu sắc; cô xem lại và xoá dòng chưa đúng.
- Tab **🖼️ Hình**: tải nhiều ảnh cùng lúc, tên file = từ (dog.png → `dog`). Cần token GitHub ở tab Cài đặt.

## Ảnh sách → bài tập (miễn phí, đọc chữ ngay trên máy cô)
1. Khu của cô → **📝 Bài tập** → **📷 Tạo từ ảnh sách** (hoặc nút **📷 Tạo phần từ ảnh sách** khi đang soạn bài).
2. Chọn ảnh (xoay nếu nghiêng) → **Đọc chữ trong ảnh**. Lần đầu nạp 10–30 giây.
3. Sửa chữ bị đọc sai. Muốn bỏ trống từ nào thì bọc `[[từ]]`. Dòng `dog - con chó` dùng cho ghép cặp/trắc nghiệm.
4. Chọn dạng bài → **Tạo bài** → xem lại từng phần trong trang soạn bài rồi Lưu.
- Giới hạn: đọc tốt chữ in tiếng Anh, ảnh thẳng, đủ sáng. Chữ tiếng Việt có dấu (tick ô "có tiếng Việt") và chữ viết tay có thể sai. Đây là đọc chữ + dựng bài theo mẫu, không phải AI "hiểu" sách; luôn cần cô xem lại.

## 7 dạng bài trò chơi mới
| Dạng | Cú pháp 1 dòng |
|---|---|
| 🔊 Nghe chọn từ | `dog \| cat, bird, fish` (từ đầu là đáp án; bỏ phần sau \| thì tự lấy đáp án nhiễu) |
| 🎯 Nhìn nghĩa chọn từ | `con chó => dog \| cat, bird, fish` (thêm `IMG: 🐰` phía trên để hiện hình) |
| 🔤 Xếp chữ cái | `dog \| con chó` |
| 🃏 Lật thẻ ghép cặp | `dog = con chó` (ván cách nhau 1 dòng trống; `img:🍎 = apple`) |
| 🔎 Tìm từ trong bảng | mỗi dòng 1 từ hoặc `dog \| con chó` |
| 📰 Ô chữ | `apple \| a red fruit` (cần 3 từ trở lên, có chữ cái chung) |
| 🕵️ Thám tử bắt lỗi | `She [[go]] to school. => goes` |
- Nghe chọn từ dùng giọng đọc có sẵn của trình duyệt (miễn phí). Muốn dùng file MP3 riêng: thêm dòng `AUDIO: assets/media/ten.mp3` ngay trước dòng đó.
- Màu folder: 16 màu pastel, giáo trình mới tự lấy màu chưa dùng.

## Cập nhật đợt 2
- 🃏 Lật thẻ: cả phần là MỘT bàn thẻ (mỗi dòng một cặp, tối đa 15 cặp = 30 thẻ). Mẫu có 10 cặp hình–từ (20 thẻ).
- 🔎 Tìm từ: học sinh chọn mức Dễ / Vừa / Khó. Cô đặt mức mặc định bằng dòng `LEVEL: dễ` (hoặc vừa, khó).
- 🗂️ Phân loại: mặc định kéo thẻ vào cột của nhóm. Muốn kiểu bấm chọn nhóm cũ: ô "Cách làm (Phân loại)" trong phần bài.
- Thanh menu: cô hiện ảnh chibi, học sinh hiện chữ cái đầu của tên trên nền màu pastel.

## Cập nhật đợt 3
- ✍️ **Viết lại câu (đồng nghĩa)**: `câu gốc | bắt đầu bằng => đáp án 1 / đáp án 2`. Chấm không phân biệt hoa thường, bỏ dấu câu, coi isn't = is not, I'm = I am.
- 🎮 **Luyện tập** (nút trên mỗi bài tập): kiểm tra từng câu, có gợi ý (−2 xu), kiếm xu, chuỗi đúng liên tiếp, **Fix it!** làm lại các câu vừa sai. Không tính điểm vào báo cáo.
- 🪙 **Xu và cửa hàng avatar**: xu kiếm từ luyện tập và nộp bài; đổi avatar ở mục xu trên thanh menu. LƯU Ý: xu và avatar lưu trên từng thiết bị (trình duyệt) của học sinh, chưa đồng bộ giữa các máy.
- 🔊 Nút nghe từ ở trắc nghiệm, đúng/sai, trả lời ngắn, ghép cặp, lật thẻ, tìm từ. Muốn tắt trong một phần: tick "Ẩn các nút 🔊" ở phần bài.
- 🔈 Nút Âm thanh trên menu để bật/tắt tiếng hiệu ứng.

## Cập nhật đợt 4 (xu & avatar lưu Google Sheets, thú nuôi, nhiệm vụ, ôn lại, Boss, bản đồ, chủ đề, in phiếu, báo cáo phụ huynh)

### A. Cách cập nhật (làm 1 lần, đúng thứ tự — xem 3 hình `dot4-b1`, `dot4-b2`, `dot4-b3`)
1. **Dán Code.gs mới** vào Apps Script (xoá hết code cũ, dán file `apps-script/Code.gs`). Gõ lại 2 mật khẩu: dòng `DOI-MAT-KHAU-LOP` → mật khẩu lớp (ví dụ 123), `DOI-MAT-KHAU-CO` → mật khẩu cô (ví dụ 1909). Bấm Lưu.
2. **Triển khai → Quản lý bản triển khai → ✏️ → Phiên bản: Phiên bản mới → Triển khai.** (Không tạo triển khai mới để link /exec không đổi.)
3. **Up lên GitHub** (repo, thư mục gốc): `index.html`, thư mục `css`, thư mục `js` (chỉ ghi đè các file có trong gói; **KHÔNG ghi đè `js/config.js`** của cô), `HUONG-DAN.md`. Chờ 1–2 phút rồi bấm **Ctrl+Shift+R** (điện thoại: mở tab ẩn danh).
- Lần đầu chạy, Google Sheets tự tạo thêm trang tính **`profiles`** (mỗi học sinh 1 dòng: xu, avatar, thú nuôi, chủ đề, nhiệm vụ, câu sai…). Cô không cần sửa trang này.
- Gói này đã gồm các đợt 1–3: nếu cô chưa cập nhật các đợt trước, chỉ cần làm gói này là đủ.

### B. Xu & avatar lưu trên Google Sheets
- Xu, avatar, thú nuôi, chủ đề, nhiệm vụ, chuỗi ngày, danh sách câu sai đều lưu theo **tên học sinh** trong trang tính `profiles`. Đổi máy/điện thoại, đăng nhập lại vẫn còn.
- Máy lưu tạm trước rồi gửi lên sau ~3 giây; mất mạng vẫn chơi được, có mạng lại thì tự gửi. Nhiều máy cùng lúc: xu được cộng theo phần chênh lệch nên không bị ghi đè mất.
- Giới hạn chống gian lận: mỗi lần lưu, xu cộng thêm tối đa 400. Đây chỉ là rào cơ bản, không phải chống gian lận tuyệt đối (học sinh rành kỹ thuật vẫn có thể thử mở công cụ trình duyệt).
- Khu của cô → **Học viên**: mỗi em hiện xu, thú nuôi, chuỗi ngày từ `profiles`.

### C. Viết lại câu dạng điền chỗ trống + từ gợi ý (✍️ Viết lại câu)
Cú pháp: `câu gốc => câu thứ hai có chỗ trống ............ (từ gợi ý) => đáp án`
- Ví dụ 1: `she hates learning English => She ............ (dislike) => dislikes learning English / does not like learning English`
  → Học sinh thấy: *she hates learning English* và *She ............ (dislike)*; gõ vào chỗ trống. Chấp nhận cả 2 đáp án (ngăn bằng dấu `/`).
- Ví dụ 2 (nhiều chỗ trống, ngăn đáp án bằng `;`): `He started playing the piano two years ago. => He ............ (play) the piano ............ two years. => has played; for`
- Ví dụ 3 (cách gọn, đặt đáp án trong `[[ ]]`): `They built this bridge in 1990. => This bridge [[was built]] (build) in 1990.`
- Thêm dòng `EXP: ...` ngay sau câu để hiện lời giải thích khi xem đáp án.
- Cách cũ (`câu gốc | bắt đầu bằng => đáp án`) vẫn dùng được, có thể trộn chung 1 phần bài. Chấm không phân biệt hoa/thường, bỏ dấu câu; coi isn't = is not, I'm = I am.

### C2. Đặt câu hỏi cho phần gạch chân (Wh-questions) — ✍️ Viết lại câu
Cú pháp: `câu gốc có <u>phần cần hỏi</u> | ? => câu hỏi đúng`
- Ví dụ: `The Hmong people live <u>in the high mountains</u>. | ? => Where do the Hmong people live?` rồi dòng `EXP: Nơi chốn ➔ dùng Where`.
  → Học sinh thấy đề *"Đặt câu hỏi (Wh-question) cho phần được gạch chân"*, phần cần hỏi nổi bật (gạch chân hồng + nền vàng), và gõ cả câu hỏi.
- **Cách gạch chân khi soạn tay:** bôi đen chữ trong ô soạn bài rồi bấm nút **U Gạch chân** (bấm lại để bỏ). Nút **B In đậm** làm tương tự.
- **Dán từ Word / Google Docs:** chữ gạch chân tự được giữ (đổi thành `<u>…</u>`), không cần làm gì thêm.
- **Nhập cả file Word:** dòng `➔ ? ____` dưới mỗi câu, bảng đáp án có cột "Giải thích", khung "Hướng dẫn làm bài" và dòng "Bài tập: Hãy đặt câu hỏi…" đều được nhận; gạch chân giữ nguyên.
- Có nhiều câu hỏi đúng thì ngăn bằng ` / `, ví dụ: `... | ? => Which costume do the Thai women prefer? / What costume do the Thai women prefer?`

### D. 🐾 Thú nuôi (góc phải màn hình)
- Mỗi học sinh chọn 1 bé (11 bé: 4 bé đầu miễn phí, các bé còn lại 40–200 xu), đặt tên tối đa 14 ký tự. Bé hiện nhỏ ở góc dưới bên phải mọi trang (kéo đi chỗ khác được), chạm vào để xem độ cute, cho ăn (−3 xu, +8 cute), đổi bé.
- Trả lời đúng → bé cute hơn, vui, lên cấp (7 cấp). Sai nhiều → bé buồn. **Lâu không học → bé nằm ngủ**; vào học lại thì bé tỉnh dậy.
- Hình bé do website tự vẽ, không cần tải ảnh.

### E. 🎯 Nhiệm vụ mỗi ngày + 🔥 chuỗi ngày học
- Mỗi ngày 3 nhiệm vụ (chọn trong 9 loại: đúng 10/25 câu, 1 bài luyện tập, nộp 1 bài tập, ôn 5 câu, sửa đúng 3 câu từng sai, combo x5, đánh bại 1 Boss, chơi 1 app/game). Xong từng nhiệm vụ nhận 4–10 xu; xong cả 3 được +10 xu.
- Chuỗi ngày học liên tiếp: thưởng ở ngày 3 (+5), 7 (+15), 14 (+30), 30 (+60). Bỏ 1 ngày thì chuỗi về 1.

### F. 🔁 Ôn lại theo lịch (câu sai quay lại đúng lúc)
- Câu học sinh làm sai (ở Luyện tập hoặc khi nộp bài tập) được đưa vào "sổ câu sai". Hệ thống hẹn ôn lại sau 1 → 3 → 7 → 14 → 30 ngày; làm đúng thì sang mốc xa hơn, làm sai thì về mốc 1 ngày. Đúng liên tiếp 5 lần thì xem như đã thuộc.
- Học sinh vào **Trang chủ → Ôn lại hôm nay**. Chỉ áp dụng cho câu thuộc **bài tập cô giao** (không áp dụng cho app HTML đăng riêng).

### G. 👾 Đánh Boss từ câu sai
- Trang chủ → **Đánh Boss**: Boss (7 loại ngộ nghĩnh) có thanh HP, mỗi câu đúng trừ HP Boss (hết câu = thắng); sai thì mất 1 trong 3 tim ❤️. Hết tim thì làm 1 câu bổ sung để hồi lại 1 tim, đúng mới đánh tiếp. Thắng Boss nhận xu (nhiều hơn nếu còn nhiều tim) + tính vào nhiệm vụ. Câu trong trận lấy từ các câu em từng sai, nên Boss "mạnh" theo chỗ em còn yếu.

### H. 🗺️ Bản đồ đảo theo unit
- Trong trang giáo trình có nút **🗺️ Bản đồ đảo**: mỗi unit là một hòn đảo, sao ★ (tối đa 3) tính theo kết quả các bài tập/luyện tập của unit đó (từ 85% đúng trở lên được 3 sao, từ 60% được 2 sao, có làm là 1 sao), nhân vật của em đứng ở đảo đang học dở. Chỉ hiển thị dữ liệu của em, cô không phải nhập gì.

### I. 🎨 Chủ đề giao diện (13 chủ đề)
- Cửa hàng → tab **Chủ đề**: Cực quang pastel, Kẹo ngọt, Biển xanh (miễn phí), Hoa anh đào, Rừng xanh, Hoàng hôn, Mùa hè, Lá thu, Trung thu, Giáng sinh, Tết, Chiều tím, Cầu vồng (30–60 xu). Đổi màu cả website + hiệu ứng rơi (hoa, lồng đèn, tuyết…). Mỗi em chọn riêng.

### J. 🖨️ In phiếu bài tập có đáp án
- Khu của cô → **📝 Bài tập** → nút **🖨️ In phiếu** ở mỗi bài → trang xem trước. Tick **Kèm trang đáp án** để in thêm trang đáp án (ở trang riêng, để phát phiếu rồi giữ đáp án; bỏ tick nếu chỉ in phiếu cho học sinh). Chọn cỡ chữ → bấm **In / Lưu PDF** (trong hộp thoại chọn máy in hoặc "Lưu dưới dạng PDF").
- Dạng cần tương tác (ghép cặp, kéo thả, lật thẻ, tìm từ, ô chữ) được chuyển sang dạng in được (ví dụ nối cột, bảng chữ). Cô nên xem trước khi in vì mỗi dạng chuyển khác nhau.

### K. 📨 Báo cáo tuần cho phụ huynh
- Khu của cô → **📊 Báo cáo học viên** → nút **📨 Báo cáo tuần cho phụ huynh (cả lớp)**, hoặc nút cùng tên trong thẻ từng em. Văn bản tự viết từ 7 ngày gần nhất: số ngày học, số lượt chơi, số bài nộp, tỉ lệ đúng, điểm mạnh, phần cần ôn, gợi ý cho phụ huynh.
- Cô sửa trực tiếp trong khung, thêm lời nhắn, rồi **📋 Sao chép** (dán Zalo/tin nhắn) hoặc **🖨️ In**.

### L. Nói thật về giới hạn
- Chưa thử trên Apps Script thật và thiết bị thật của cô: các bước kiểm tra đã chạy ở chế độ thử trên máy tính. Cô thử 1 học sinh trước (đăng nhập, làm vài câu, đổi máy, xem trang tính `profiles`) rồi mới phát cho cả lớp.
- Kéo thú nuôi bằng cảm ứng và máy iPad chưa kiểm tra thực tế; nếu bé che nút, cô báo mình để chỉnh.
- Chống gian lận xu chỉ ở mức cơ bản (giới hạn 400 xu/lần lưu).
- Sổ câu sai/Ôn lại/Boss chỉ lấy từ bài tập cô giao và phần Luyện tập, không lấy từ app HTML đăng riêng (app chỉ cho xu khi chơi).
- Nội dung câu hỏi, tên unit vẫn do cô nhập; website không có sẵn nội dung sách giáo khoa.

## Cập nhật đợt 5 (ảnh biểu tượng của cô + chibi cô Thảo chuyển động)

### A. Cách cập nhật
Gói `cap-nhat-dot5.zip` chỉ gồm file website (không cần đổi Code.gs nếu cô đã làm đợt 4). Giải nén, up lên GitHub (thư mục gốc của repo): `index.html`, thư mục `css`, thư mục `js` (**không ghi đè `js/config.js`**), thư mục **`assets/ui`** (chứa ảnh), `HUONG-DAN.md`. Chờ 1–2 phút rồi bấm Ctrl+Shift+R.

### B. Ảnh đã được gắn vào đâu
| Ảnh | Hiển thị ở |
|---|---|
| nv-dung, nv-luyentap, nv-nopbai, nv-onlai, nv-suasai, nv-combo, nv-boss, nv-game | 9 nhiệm vụ hằng ngày (và nv-dung khi nhiệm vụ đã xong) |
| hop-qua | dòng "Xong cả 3 nhiệm vụ: +10 xu" |
| tim, tim-mat | 3 trái tim trong trận Boss (còn tim / mất tim) |
| nv-combo | chuỗi ngày học, combo |
| nv-onlai, o-boss, o-cuahang | 3 ô lớn ở trang chủ: Ôn lại hôm nay, Đánh Boss, Cửa hàng |
| o-bando | nút và tiêu đề Bản đồ đảo |
| o-boss | con Boss "Quái Vật Từ Vựng" trong trận và nút Boss của từng bài |
| gt-starters, gt-flyers | thẻ giáo trình có biểu tượng 🌱 (Starters) và 🚀 (Flyers) |
| chibi-chi-bang, chibi-nhay-mat, chibi-an-mung, chibi-ngap | chibi cô Thảo ở trang chủ và các màn hình kết quả |

Ảnh nào bị thiếu (xóa hoặc chưa tải lên) thì website tự quay về emoji cũ, không bị vỡ trang.

### C. Chibi cô Thảo chuyển động
- Ở trang chủ: chibi nhún nhảy nhẹ, lấp lánh xung quanh. **Chạm vào chibi**: chibi nhảy lên và nói một câu (có nhiều câu khác nhau).
- Tư thế tự đổi theo tình trạng của học sinh: chưa học hôm nay → chỉ bảng (hướng dẫn); đã học hôm nay → nháy mắt, giơ ngón cái; xong cả 3 nhiệm vụ → giơ cúp, bay confetti; **để yên 1 phút không chạm gì → chibi ngáp**, chạm lại thì tỉnh dậy.
- Màn kết quả luyện tập: ≥80% đúng → giơ cúp; từ 50% → nháy mắt; dưới 50% → chỉ bảng. Thắng Boss → giơ cúp; thua Boss → ngáp ("Không sao, mình thử lại nha!").
- Máy nào bật chế độ "giảm chuyển động" thì chibi đứng yên (cho học sinh dễ bị chóng mặt).
- Ảnh chibi chỉ dùng **nửa người trên** (từ đầu đến eo, mờ dần ở eo), không hiện chân và váy. Ảnh chibi toàn thân cô gửi sau này mình cũng sẽ cắt như vậy hoặc bỏ đi.
- Thanh menu vẫn dùng ảnh chibi đầu tròn cũ (`assets/chibi.png`). Cô muốn đổi thì gửi ảnh mới cho mình.

### D. (đã cập nhật ở đợt 6, xem bên dưới)

## Cập nhật đợt 6 (bộ ảnh đầy đủ: avatar, thú nuôi, Boss, chủ đề, chibi 8 kiểu)

### A. Cách cập nhật (gói cuối, đủ mọi thứ từ đợt 4 đến đợt 6)
Gói `cap-nhat-cuoi.zip` gồm toàn bộ file website đã đổi từ đợt 4 trở đi. Cô **chỉ cần làm gói này** (không phải làm lại gói đợt 4 và đợt 5). Giải nén rồi up lên GitHub (thư mục gốc của repo): `index.html`, thư mục `css`, thư mục `js` (**không ghi đè `js/config.js`**, gói này cũng không có file đó), thư mục **`assets/ui`** (khoảng 7 MB ảnh), `HUONG-DAN.md`. Phần Google Sheets: dùng file `Code.gs` trong gói (nếu cô chưa dán Code.gs mới thì làm Bước "Cập nhật Code.gs" ở đợt 4; nhớ gõ lại 2 mật khẩu lớp/cô ở đầu file). Chờ 1–2 phút rồi bấm Ctrl+Shift+R.

### B. Ảnh đã gắn vào đâu
| Ảnh | Hiển thị ở |
|---|---|
| av-sprout, av-cat, av-dog, av-rabbit, av-fox, av-panda, av-frog, av-koala, av-tiger, av-lion, av-unicorn, av-dragon | 12 avatar: Cửa hàng → Avatar, ảnh nhỏ cạnh tên học sinh trên thanh menu, nhân vật đứng trên đảo đang học dở ở Bản đồ đảo |
| pet-cat, pet-dog, pet-bunny, pet-chick, pet-panda, pet-fox, pet-penguin, pet-hamster, pet-frog, pet-dragon, pet-unicorn | thú nuôi ở góc phải màn hình, trong bảng thú nuôi, khi chọn thú nuôi và Cửa hàng → Thú nuôi |
| boss-tuvung, boss-nguphap, boss-luoihoc, boss-muc, boss-rong, boss-chinhta, boss-robot | 7 con Boss, mỗi trận Boss gặp ngẫu nhiên một con |
| th-default (cực quang), th-candy, th-ocean, th-sakura, th-forest, th-sunset, th-summer, th-autumn, th-mooncake, th-xmas, th-tet, th-twilight, th-rainbow | 13 huy hiệu chủ đề trong Cửa hàng → Chủ đề |
| chibi-chi-bang, chibi-dung, chibi-vay-tay | tư thế "hướng dẫn" (trang chủ khi chưa học hôm nay) |
| chibi-nhay-mat, chibi-co-vu | tư thế "khen" (đã học hôm nay, kết quả 50–79%) |
| chibi-an-mung, chibi-reo-ho | tư thế "ăn mừng" (xong nhiệm vụ, thắng Boss, kết quả từ 80%) |
| chibi-ngap | tư thế "buồn ngủ" (để yên 1 phút, thua Boss) |

### C. Những điều cô nên biết
- **Chibi 8 kiểu**: mỗi tư thế có 2–3 kiểu ảnh. Mỗi lần vào trang, kiểu hiện ra ngẫu nhiên; **chạm vào chibi** thì đổi sang kiểu khác cùng tư thế, chibi nhảy và nói một câu. Cả 8 ảnh đều cắt **nửa người trên** (từ đầu đến eo, mờ dần ở eo), không hiện chân.
- **Thú nuôi chỉ có 1 dáng ảnh** (dáng bình thường), nên cảm xúc được thể hiện bằng hiệu ứng: vui/yêu thì nhún nhảy; buồn thì ảnh xám đi, cúi xuống, có giọt nước; ngủ thì nghiêng, tối đi, có chữ Zzz. Phụ kiện theo cấp (nơ, ngôi sao, mũ phù thủy, vương miện, lấp lánh) hiện **đè lên ảnh** dưới dạng biểu tượng nhỏ, không phải vẽ riêng cho từng bé. Nếu sau này cô vẽ thêm các dáng vui, buồn, ngủ thì mình thay vào được.
- **Kỳ lân (thú nuôi)** chưa có ảnh nên vẫn là hình vẽ cũ. Avatar Kỳ lân thì đã có ảnh.
- **Rô-bốt (Boss)**: ảnh gốc nằm trên nền tròn vàng giống avatar. Mình đã tách nền để giống các Boss khác. Cô muốn giữ nền tròn thì báo mình.
- Ảnh nào bị thiếu thì website tự quay về emoji hoặc hình vẽ cũ, không bị vỡ trang.
- Mở trang đầu tiên có thể chậm hơn một chút vì có nhiều ảnh (mạng yếu thì ảnh hiện dần).

### D. Còn thiếu ảnh nào (vẫn dùng emoji hoặc hình cũ)
- Thú nuôi: các dáng vui, buồn, ngủ của cả 11 bé (hiện dùng hiệu ứng thay thế).
- Ảnh chibi đầu tròn trên thanh menu (đang dùng ảnh cũ `assets/chibi.png`).
- Hiệu ứng rơi bằng ảnh riêng (hiện là emoji).

---

## Cập nhật đợt 7: Tạo bài tập từ file Word (.docx)

**Cách dùng:** Khu của cô → Bài tập → **📄 Tạo từ file Word** → chọn file .docx → xem bản xem trước (số phần, số câu, cảnh báo) → **Đưa vào bài tập** → chọn lớp/unit, kiểm tra lại, bấm **Lưu** → ở danh sách bài tập bấm **🔗 Link** để sao chép đường link gửi học sinh (học sinh đăng nhập bằng tên + mật khẩu lớp rồi làm bài).

**File Word cần có:**
- Câu hỏi dạng `Question 1.` / `Câu 1.` / `1.`; đáp án A. B. C. D. nằm cùng dòng hoặc xuống dòng đều được.
- Dòng yêu cầu (bắt đầu bằng Choose / Mark / Read / Supply / Find / Rewrite / Complete...) sẽ thành tên phần bài.
- Đoạn văn (đoạn thường hoặc trong bảng) đặt ngay sau dòng yêu cầu, trước câu hỏi → thành đoạn văn của phần.
- Cuối file: tiêu đề có chữ **ĐÁP ÁN** và bảng 3 cột **Câu | Đáp án | Giải thích**. Dòng "PHẦN I: ... (1 – 12)" trong bảng đáp án sẽ tách bài thành các phần tương ứng và làm chủ điểm cho báo cáo.

**Nhận ra được:** trắc nghiệm A/B/C/D (gồm phát âm, trọng âm, điền chỗ trống trong đoạn văn, đọc hiểu); điền từ có gợi ý `____ (BENEFIT)` (đáp án lấy từ bảng); chia động từ trong ngoặc `I ____ (do) my homework` (đề có dòng yêu cầu dạng `Exercise: Complete the sentences…`; câu hỏi có 2 chỗ trống như `____ you ____ (listen) to music?` thì ghi đáp án `Are ... listening` hoặc `Are you listening`, web tự chia vào từng ô; bảng đáp án có thêm cột **Từ nhận biết** thì web ghép vào phần giải thích); tìm lỗi sai `(A)(B)(C)(D)` với đáp án `C (find → finds)`; viết lại câu (dòng thứ hai bắt đầu bằng →, đáp án là câu đầy đủ).

**Chữ gạch chân** trong Word được giữ (hiện gạch chân cho học sinh và khi in).

**Chưa nhận ra:** hình ảnh trong file, đúng/sai, nối cột, câu không đánh số. Các câu này được báo ở khung "Cần cô lưu ý" để cô thêm tay.

**Cập nhật:** tải lên GitHub các file: `index.html`, `js/docx.js`, `js/engine.js`, `js/print.js`, `js/teacher.js`, thư mục `vendor/jszip/` và file này. KHÔNG ghi đè `js/config.js`.

## Cập nhật đợt 7 (bài đọc chọn ngay trong đoạn văn · đoạn văn ghim khi làm bài · báo cáo TỪNG BÀI nộp)

### A. Cách cập nhật (làm đúng thứ tự)
1. **Apps Script (bắt buộc, để lưu thêm "em chọn gì / đáp án đúng"):** mở Google Sheet của lớp → Tiện ích mở rộng → Apps Script → **xoá hết code cũ, dán toàn bộ file `apps-script/Code.gs` mới** (giữ nguyên hai mật khẩu ở đầu file như cô đã đặt, đừng để về `DOI-MAT-KHAU-...`) → Lưu → **Triển khai → Quản lý bản triển khai → ✏️ → Phiên bản: Phiên bản mới → Triển khai.** (Không tạo triển khai mới để link /exec không đổi.)
2. Tải lên GitHub: `index.html`, `css/style.css`, `js/engine.js`, `js/docx.js`, `js/api.js`, `js/app.js`, `js/play.js`, `js/teacher.js`. KHÔNG ghi đè `js/config.js`.
3. Trang tính `answers` sẽ tự có thêm 4 cột `sec`, `no`, `ans`, `key`; dữ liệu cũ giữ nguyên.

### B. Báo cáo từng bài nộp (không còn gộp lẫn các bài)
- **📊 Báo cáo học viên → bấm tên em → "📝 Từng bài đã nộp"**: mỗi bài một dòng (bài nào, lần mấy, ngày giờ, điểm). Bấm **Xem chi tiết** để thấy theo từng PHẦN → từng CÂU: đề bài, **em chọn gì**, **đáp án đúng**, đúng/sai. Có tab "Chỉ câu sai" / "Tất cả" và nút **📋 Sao chép** (dán gửi phụ huynh).
- **📝 Bài tập → Kết quả** của một bài: mỗi em có các nút "Lần 1, Lần 2…" để xem chi tiết đúng bài đó.
- Phần "Độ chính xác theo chủ điểm" vẫn là thống kê GỘP của mọi bài (để thấy chủ điểm yếu); bảng "Câu/ý sai nhiều nhất" nay có thêm cột **Bài / nguồn**. "Sao chép báo cáo" và báo cáo tuần cho phụ huynh có thêm danh sách các bài đã nộp, mỗi bài một dòng.
- **Bài nộp cũ** (trước đợt này) chỉ có đề và đúng/sai, không có "em chọn gì" vì lúc đó app chưa lưu; từ bài nộp mới trở đi sẽ đầy đủ.

### C. Bài đọc điền chỗ trống (21)(22)… và bài đọc hiểu
- Nhập file Word có đoạn văn "(21) ____" + các câu "Question 21. A. … B. … C. …": app tự gộp thành **một bài "Điền từ (chọn trong danh sách)"**, ô chọn nằm ngay trong đoạn văn, học sinh không phải kéo xuống. (Cần file Word có bảng đáp án để biết đáp án đúng; nếu thiếu, app giữ dạng trắc nghiệm cũ.)
- Bài đọc hiểu (đoạn văn dài + câu hỏi): đoạn văn được **ghim** cạnh câu hỏi (2 cột trên máy tính; dính ở đầu trang trên điện thoại, có nút "▲ Thu gọn").
## Speaking Test Flyers (mới)
- Vào lớp **Cambridge Flyers → SPEAKING → "Speaking Test – 40 bộ đề (4 Parts)"**.
- 40 bộ (28 từ sách + 12 bộ Claude soạn, ảnh AI): 5 bộ Practice Tests Plus (có script giám khảo, đáp án Part 1–3 và câu Part 4 chính thức), 12 bộ Cambridge Authentic Papers (Flyers 1–4), 3 bộ Collins, 8 bộ Succeed, 12 bộ "Bộ soạn thêm (ảnh AI)".
- Part 1 và Part 2: hai hình đặt cạnh nhau. Part 3: hình xoay ngang. Part 4: câu hỏi từng câu một.
- **Hint**: chạm vào hình để hiện từ vựng / giới từ / mẫu câu, chạm lần nữa để ẩn. Hint và câu Part 4 của các bộ ngoài Practice Tests Plus là **Claude soạn**, không phải đề gốc.
- Nút 👩‍🏫 hiện/ẩn gợi ý và đáp án cho cô.
- Hình nằm ở `apps/flyers/speaking/img/<mã bộ>/`. Dữ liệu (hint, câu Part 4) nằm trong thẻ `<script id="DATA">` ở đầu file `speaking.html`, cô sửa trực tiếp được.

## Starters Speaking (mới)
- Vào lớp **Cambridge Starters → SPEAKING → "Starters Speaking – bộ đề (4 Parts)"**. Hiện có **Test 1** (từ sách YLE Practice Tests Plus Starters); Test 2–5 hiện ổ "Sắp có" cho đến khi có ảnh.
- 4 Part: (1) chỉ tranh + kéo thẻ đặt lên tranh, (2) nhìn tranh trả lời, (3) thẻ đồ vật (chạm để lật), (4) nói về em. Giám khảo là chibi Miss Thảo hỏi bằng bong bóng chữ.
- **Nút "Em chưa hiểu"** cho nhiều mức gợi ý liên tiếp (câu hỏi dễ hơn → câu hỏi lựa chọn → câu mẫu để em nói theo). Mức 1 là câu back-up của sách (nếu có); các mức sau do Claude soạn (chế độ Cô sẽ ghi rõ).
- **Thẻ đã tách nền**: khi kéo thẻ lên tranh chỉ còn hình đồ vật (có viền trắng kiểu sticker), không còn khung trắng.
- **Âm thanh**: hiệu ứng là tiếng chuông mềm. Giọng giám khảo dùng giọng đọc của máy; bấm nút **🗣️ Giọng** (chỉ hiện với cô) để chọn giọng và tốc độ. Nếu nghe còn rè, chọn giọng có chữ "Natural", "Online" hoặc "Google". Muốn giọng thật tự nhiên hơn: bỏ file mp3 vào thư mục `img/` rồi khai báo trong `data.json` ở mục `audio` (câu tiếng Anh → đường dẫn file); app ưu tiên file mp3, không có thì dùng giọng máy.
- **Sao và sticker được lưu lên Google Sheets** (cùng trang tính `profiles` với xu, thú nuôi). Để bật: dán lại **`apps-script/Code.gs` mới** vào Apps Script (giữ nguyên 2 mật khẩu) → Lưu → **Triển khai → Quản lý bản triển khai → ✏️ → Phiên bản mới → Triển khai**. Chưa dán thì app vẫn chạy và lưu trên máy, sao sẽ tự đồng bộ lên Sheet sau khi cập nhật.
- **Thêm bộ mới** (thư mục `apps/starters/speaking/_work/`):
  1. Bỏ ảnh thẻ (nền trắng) vào `_work/raw/<mã bộ>/<tên>.png` và ảnh tranh cảnh vào `img/<mã bộ>/scene.webp`.
  2. Chạy `python3 _work/cutout.py <mã bộ>` để tách nền (cần `pip install pillow numpy`).
  3. Thêm bộ vào `_work/data.json` (sao chép cấu trúc của `ptp-t1`: vùng chỉ trên tranh `hot`, vùng đặt thẻ `zones`, câu Part 1–4 và `hints`).
  4. Chạy `python3 _work/build.py` để tạo lại `speaking.html`.

## Flyers Speaking: khoá, sao, sticker, mã của cô (mới)
- **Khoá:** học viên làm xong Part này (chọn mặt cười) mới mở Part sau; làm xong đủ 4 Part của một bộ mới mở bộ kế tiếp trong cùng sách.
- **Chế độ Cô:** học viên đã đăng nhập vào website không thấy nút "Cô". Khi mở app đứng riêng (chưa đăng nhập), bấm "Cô: TẮT" sẽ hỏi **mã của cô** (mặc định `thao2026`). Đổi mã: `python3 apps/flyers/speaking/_work/set_code.py <mã mới>` rồi `python3 apps/flyers/speaking/_work/build.py`. Mã chỉ để ngăn học sinh bấm nhầm, không phải bảo mật cao.
- **Sao + sticker:** mỗi bộ hoàn thành đủ 4 Part được ⭐; đủ mốc 1, 3, 5, 7, 10, 13, 16, 20, 24, 28, 34, 40 bộ thì mở sticker. Lưu trong hồ sơ website (trường `fly`) và đồng bộ lên Google Sheets (trang tính `profiles`).
- **Cần làm một lần:** dán lại `apps-script/Code.gs` vào Apps Script và **Triển khai phiên bản mới**, nếu không máy chủ cũ sẽ bỏ qua trường `fly` (sao/sticker vẫn lưu trên máy, chỉ chưa lên Google Sheets).


## Movers Speaking: sao, sticker, mã của cô (mới)
- **Giống Flyers:** mỗi bộ hoàn thành đủ 4 Part được ⭐; đủ mốc 1, 3, 5, 7, 10, 13, 16, 20, 24, 28, 34, 40 bộ thì mở sticker (12 sticker). Lưu trong hồ sơ website (trường `mov`) và đồng bộ lên Google Sheets (trang tính `profiles`). Mở app đứng riêng (chưa đăng nhập) thì sao/sticker chỉ lưu trên máy này.
- **Mã của cô:** mặc định `thao2026` (cùng mã với Flyers). Đổi mã: `python3 apps/movers/speaking/_work/set_code.py <mã mới>` rồi `python3 apps/movers/speaking/_work/build.py`. Học viên đã đăng nhập không thấy nút "Cô".
- **Cần làm một lần:** dán lại `apps-script/Code.gs` vào Apps Script và **Triển khai phiên bản mới** (nếu cô đã làm bước này cho Flyers thì phải làm lại một lần nữa, vì Code.gs có thêm trường `mov`). Chưa làm thì sao/sticker vẫn lưu trên máy, chỉ chưa lên Google Sheets.

## Chấm Speaking bằng AI (mới) — tab 🎤 Chấm Speaking trong Khu của cô

**Làm gì:** cô chọn bài, nhập tên học viên, up file ghi âm (mp3, m4a, wav). App đo ngắt nghỉ ngay trên máy cô, nhờ Gemini nghe và chấm theo rubric 100 điểm (phát âm 30, từ vựng 25, ngữ pháp 20, trôi chảy 15, phong thái 10), rồi hiện điểm mạnh, điểm yếu, điều cần cải thiện, gợi ý nói tự nhiên hơn và soạn sẵn tin Zalo kiểu "khen, góp ý, động viên". Cô xem, sửa điểm, chấm tay 10 điểm phong thái, sao chép tin gửi học viên.

### A. Cài đặt (làm 1 lần, khoảng 15 phút)
1. **Cập nhật Apps Script:** mở `apps-script/Code.gs` mới, copy toàn bộ, dán đè vào Apps Script của cô. **Nhớ giữ nguyên 2 mật khẩu** `STUDENT_PASSWORD` và `TEACHER_PASSWORD` (sửa lại như cô đang dùng, đừng để chữ DOI-MAT-KHAU).
2. **Lấy khoá Gemini:** vào https://aistudio.google.com/apikey bằng tài khoản Google, bấm tạo khoá, copy.
3. Trong Apps Script: biểu tượng bánh răng **Cài đặt dự án → Thuộc tính tập lệnh → Thêm thuộc tính**: tên `GEMINI_API_KEY`, giá trị là khoá vừa copy. Lưu. (Không dán khoá vào code hay vào GitHub.)
4. Chạy hàm `thietLapLanDau` một lần để tạo 2 trang tính mới (`spgLessons`, `spgResults`).
5. **Triển khai → Quản lý triển khai → Sửa → Phiên bản mới → Triển khai.** (Bắt buộc, nếu không web vẫn chạy code cũ.) Địa chỉ `/exec` giữ nguyên, không cần sửa `config.js`.
6. Đưa các file web mới lên GitHub (`index.html`, `css/style.css`, `js/teacher.js`, `js/speakgrade.js`, `js/speakgrade-core.js`), chờ 1-3 phút, tải lại trang (Ctrl+Shift+R / trên iPad đóng hẳn tab rồi mở lại).

### B. Dùng hằng ngày
1. Tab **📚 Cấu hình bài**: nhập cho từng bài *âm IPA trọng tâm, từ vựng cốt lõi, cụm từ, ngữ pháp trọng tâm, đề nói*. Nút "✨ Tạo sẵn bài 1, 4.1, 5.1, 6.1, 6.2, 7.1" chỉ điền phần cô đã viết trong rubric; cô tự bổ sung phần còn lại. Bài càng đầy đủ thì AI chấm càng sát. Cụm từ đắt giá (work-life balance, ...) và từ nối chỉnh ở "Cài đặt chung" cùng trang.
2. Tab **🎤 Chấm bài mới**: chọn bài, nhập tên, chọn file, bấm **Chấm điểm** (20-60 giây). Bản nháp AI tự lưu vào Lịch sử.
3. Cô nghe lại ở các mốc giờ AI nêu, sửa điểm nếu cần, nhập 2 ô **Giao tiếp ánh mắt (7)** và **Biểu cảm (3)**, sửa tin Zalo, bấm **Lưu kết quả**.
4. Tab **🗂️ Lịch sử**: xem lại, lọc theo học viên, xem tiến bộ qua các bài.

### C. Nói thật về giới hạn (cô nên đọc)
- **Điểm AI là bản nháp, không thay tai của cô.** Phát âm và ngữ điệu là phần AI yếu nhất: AI có thể nghe sai hoặc bỏ sót. Mỗi lỗi có nhãn độ tin cậy; lỗi "thấp" cô nghe lại rồi hãy tin. Từ vựng, ngữ pháp, từ nối thì đáng tin hơn. Chưa có dữ liệu chấm thật nào để đối chiếu, nên 3-5 bài đầu cô nên so điểm AI với cảm nhận của cô.
- **10 điểm phong thái** (ánh mắt, nụ cười) không chấm được từ file âm thanh, cô tự chấm. Khi chưa nhập, điểm hiện "x/90 (tạm)".
- **Điểm độ dài (5đ) và số lần ngắt** do app tính bằng công thức từ file, không phải AI đoán. Các mức giữa (50-59s, 91-105s, 40-49s, 106-120s) là đề xuất của mình; mốc 60-90s, dưới 40s, quá 2 phút là của cô. Muốn đổi mức, sửa hàm `lengthScore` trong `js/speakgrade-core.js`.
- **Quyền riêng tư:** file ghi âm được gửi cho Google Gemini. Với khoá miễn phí, Google có thể dùng nội dung để cải thiện sản phẩm; gói trả phí thì không. Nếu học viên là người lớn gửi giọng nói thật, cô nên báo trước và cân nhắc bật thanh toán trên khoá. App không lưu file âm thanh, chỉ lưu phiên âm và điểm trong Google Sheets của cô.
- **Giới hạn:** mỗi file tối đa 5 phút. Khoá miễn phí giới hạn số lần chấm mỗi phút/ngày; gặp lỗi "hết lượt" thì đợi 1-2 phút. Mặc định dùng model `gemini-3.8-flash`; nếu Google đổi tên/ngừng model, thêm thuộc tính `GEMINI_MODEL` trong Apps Script để đổi.
- Chế độ DEMO (chưa nối Apps Script) chỉ cho xem giao diện: điểm AI là kết quả mẫu.


### Chấm Speaking: hai chế độ (mới)
- Ở màn **Chấm bài mới** có ô tick **"Chấm điểm theo rubric 100 điểm"**. Mặc định **tắt**: app chỉ phân tích (điểm mạnh, điểm cần cải thiện, nhận xét theo tiêu chí, cụm từ nói chưa tự nhiên, phát âm cần nghe lại) và soạn tin Zalo **không có số điểm**. Bật ô tick nếu cần chấm điểm (ví dụ lớp thi). Lựa chọn được nhớ trên máy cô.
- Kết quả "chỉ nhận xét" lưu trong Lịch sử với nhãn **Nhận xét**, cột điểm hiển thị "—". Không cần cập nhật Apps Script.
- Nút **Chọn file HTML bài dạy** trong Cấu hình bài điền sẵn từ vựng, cụm từ, âm IPA, ngữ pháp, đề nói từ file slide của cô. App chỉ chép chữ có trong file và chưa lưu cho đến khi cô bấm Lưu.
- Có thể up cả file video (mp4, mov); app chỉ lấy phần tiếng, tối đa 5 phút.


## AI soạn bài tập từ ảnh sách (✨ AI soạn bài từ ảnh)
Ở khu giáo viên › **Bài tập**, nút **✨ AI soạn bài từ ảnh**: chọn ảnh sách, chọn giáo trình/unit, chọn các dạng bài và số câu, bấm **Soạn bài**. AI (Gemini) đọc ảnh và soạn khung lý thuyết + các phần câu hỏi có đáp án, rồi mở sang trang soạn bài để cô xem lại và chỉnh trước khi lưu.
- Dùng chung khoá `GEMINI_API_KEY` (và `GEMINI_MODEL`) với phần Chấm Speaking, không cần cài thêm.
- Lần đầu: dán lại toàn bộ `apps-script/Code.gs` vào Apps Script rồi **Triển khai → Quản lý triển khai → Sửa → Phiên bản mới → Triển khai** (bước này bắt buộc thì máy chủ mới hiểu lệnh `hwAi`).
- Ảnh được thu nhỏ trên máy cô (tối đa 8 ảnh, mỗi ảnh ≤ 1600 px) rồi gửi cho Gemini. AI chỉ được dặn dùng nội dung trong ảnh, nhưng vẫn có thể sai: luôn đọc lại câu và đáp án.

## Cập nhật đợt 8: Nhập file PDF khi tạo bài tập

Ở **Bài tập → 📄 Tạo từ file Word / PDF** (và nút **Thêm phần từ file Word / PDF** trong trang soạn bài) giờ chọn được cả file **.pdf**. Web đọc chữ trong PDF, tự nhận bố cục 2 cột, bảng đáp án (kể cả bảng mỗi dạng bài một cột như "Dạng 1 | Dạng 2"), rồi tách câu hỏi giống như file Word.

- **Chỉ đọc được PDF có chữ** (xuất từ Word, Google Docs, NotebookLM, ChatGPT…). PDF là ảnh chụp/scan không có chữ thì web báo rõ; khi đó dùng **✨ AI soạn bài** với ảnh các trang.
- **Chữ gạch chân / in đậm không được giữ lại** (ví dụ bài "đặt câu hỏi cho phần gạch chân"), bảng phức tạp có thể bị lệch: có bản Word thì nên dùng Word. Web luôn hiện cảnh báo và cô xem lại ở bước chỉnh sửa trước khi lưu.
- Câu dạng "bếp nấu (6 chữ cái): c _ _ _ _ r" kèm dòng "Trả lời: ……" được nhận thành bài **Điền từ (có gợi ý)**, chữ cái gợi ý hiện cạnh ô trống.
- Thư viện đọc PDF nằm ở `vendor/pdfjs/` (pdf.js bản cũ, chạy được trên Safari/iPad đời cũ); nhớ tải cả thư mục này lên GitHub.


## Cập nhật: báo cáo học sinh tính theo TỪ (không đếm theo "ý") — 04/12/2026
- **Cách tính mới:** một từ làm ở nhiều dạng bài hoặc làm đi làm lại nhiều lần chỉ tính **1 từ**, lấy kết quả của **lần làm cuối cùng**: đúng = *đã thuộc*, sai = *chưa thuộc* (sai lúc đầu nhưng lần cuối đúng = "đã sửa được", tính là thuộc). Không còn "83 ý / 195 ý".
- **Chỉ áp dụng cho app/từ vựng.** Phần **bài tập giao qua link** giữ nguyên cách báo cáo cũ (đếm theo câu/ý của từng bài).
- **Báo cáo theo nhóm** (📊 Báo cáo học viên → bấm tên em → chọn ngày): mỗi nhóm một thẻ, ví dụ *Irregular verbs · V1 → V2 & V3 · nhóm B–H · 42 từ → đã trả 42/42 từ: thuộc 36, chưa thuộc 6*, bên dưới **liệt kê từng từ chưa thuộc** + đáp án đúng + số lần sai. Nút "Sao chép báo cáo" và "Báo cáo tuần cho phụ huynh" cũng theo cách tính này.
- **App Irregular verbs tự ghi nhóm em chọn:** chọn nguyên cả nhóm chữ cái → "B–H"; nguyên cả Part → "Part 1–3"; cả bảng → "Tất cả"; chọn lẻ → "Tự chọn". Tổng số từ của nhóm lấy theo số từ em tick. Nếu em bỏ giữa chừng, báo cáo ghi "đã trả 30/42 từ, còn 12 từ chưa trả tới". Nút "Fix it" vẫn tính vào cùng nhóm nên thấy được từ đã sửa được chưa.
- Nhóm được ghi trong mã câu dạng `bring:mc@B–H/42` (từ:dạng@nhóm/tổng từ) nên **không cần cập nhật Apps Script**. Dữ liệu cũ (không có nhóm) vẫn được gộp theo từ, chỉ thiếu nhãn nhóm.
- **Cập nhật:** tải lên GitHub `index.html`, `js/api.js`, `js/teacher.js`, `data/manifest.json`, `apps/grammar/irregular-verbs/irregular-verbs.html`.

## Cập nhật: Câu ngữ pháp cho GAME VOCAB (up file Word / PDF)

**Cách dùng:** Trò chơi → tab **📚 GAME VOCAB** → mở sách → mở unit → **📝 Thêm câu ngữ pháp** (hoặc nút **📄 Thêm từ file Word / PDF** ở khung "📝 Câu ngữ pháp" bên dưới bảng từ) → chọn file .docx hoặc .pdf → xem danh sách câu web đọc được → **➕ Thêm … câu vào unit**.

- Dùng đúng kiểu file như khi tạo **Bài tập** (Question 1. / Câu 1., đáp án A/B/C/D, bảng ĐÁP ÁN ở cuối, cột Giải thích sẽ thành lời giải thích trong game). Web dùng chung bộ đọc file với phần Bài tập.
- Game chỉ dùng **câu trắc nghiệm 1 đáp án** (không chữ gạch chân). Các dạng khác (điền từ, tìm lỗi, viết lại câu…) web báo "chưa dùng cho game"; chúng vẫn làm được ở phần Bài tập.
- Câu nằm theo từng **unit**: chọn unit (hoặc các từ đã tick từ nhiều unit) rồi chơi thì câu ngữ pháp của các unit đó tự được trộn vào game.
- Game có câu ngữ pháp: **Lucky Ludo, Keep or Give, Săn Xu Vàng, Vịt Lười Né Bom, Treasure Island, Buzzer Battle, Vocab Auction, Lucky Claw**. Các game đoán hình vẫn chỉ dùng từ + hình.
- Xoá từng câu bằng nút ✕ hoặc **🗑️ Xoá hết** ở khung "📝 Câu ngữ pháp". Câu lưu trong `data/vocab/library.json` (mục `qs` của từng unit), lưu lên GitHub giống từ vựng.

## Cập nhật: Boss Battle trong "Game theo giáo trình"

- Game **Boss Battle – Đánh Boss Từ Vựng**, **Kingdom War – Đại Chiến Vương Quốc**, **Island Rush – Chiếm Đảo Trên Biển**, **Shadow Lands – Lãnh Thổ Bóng Tối** và **Tic-Tac-BOOM – Cờ Caro Khổng Lồ** nằm ở tab **🎮 Game theo giáo trình** (`#/games`), không nằm trong GAME VOCAB.
- Chọn bài ở bước ① rồi bấm **Chơi ▶**. Game tự lấy từ vựng, hình và câu trắc nghiệm của bài; chơi được cả bài chỉ có trắc nghiệm.
- Nút **⚙️ Cài đặt** trong game chỉ còn độ khó, loại câu hỏi, vòng may mắn, rương… (phần nhập bài thủ công đã ẩn vì bài lấy từ web).
- File: `apps/games/boss-battle.html`, ảnh bìa `apps/games/img/poster-boss-battle.webp`, khai báo trong `data/games.json`.

## Cập nhật: câu hỏi bằng định nghĩa (GAME VOCAB)
- Game câu hỏi (Buzzer Battle, Keep or Give, Lucky Claw, Lucky Ludo, Săn Xu Vàng, Treasure Island, Vocab Auction, Vịt Lười Né Bom): chọn loại câu 📖 Definition trong ⚙️ Cài đặt. Học sinh thấy định nghĩa, nói đáp án; giáo viên bấm đúng từ thì đáp án hiện ra luôn.
- Game đoán hình (Bão Mảnh Ghép, Cào Thẻ, Đèn Pin, UFO, Lò Nướng): ⚙️ Cài đặt có mục **📖 Question type** (Picture only / Definition / Mix). Ở câu định nghĩa, màn hình chỉ hiện định nghĩa (từ cần đoán thay bằng ___). Học sinh nói, giáo viên bấm **Answer / Show answer** hoặc **Correct** thì hiện từ vựng và hình. Từ không có định nghĩa luôn chơi bằng hình.
- Bể Cá Đục và Sinh Tố Từ Vựng đã có sẵn chế độ định nghĩa.

## Cập nhật: thêm 3 game vào GAME VOCAB (08/12)
- **Kaleidoscope – Kính Vạn Hoa**, **Safe Cracker – Phá Két Sắt**, **Secret Fireworks – Pháo Hoa Bí Mật**: từ + hình + định nghĩa lấy từ kho từ vựng của bài, không cần nhập lại. ⚙️ Options chỉ còn phần cài đặt game.
- Cả 3 game có mục **📖 Question type** (Picture only / Definition / Mix). Câu định nghĩa: màn hình chỉ hiện định nghĩa (từ được che thành ___), học sinh nói, cô bấm **👀 Answer** hoặc **✅ Correct!** thì từ + hình hiện ra. Chế độ chơi theo đội vẫn hỏi đội nào đúng như bình thường.
- **Safe Cracker**: nếu bài có câu ngữ pháp/trắc nghiệm thì các câu này tự thành "câu thử thách" của két (trộn với nghe số, chính tả, chữ cái thiếu, tìm hình). Bài không có câu trắc nghiệm thì ô nhập câu thử thách riêng vẫn hiện trong ⚙️ Options.

## Tự học tiếng Trung (mới) — tab 🀄 Tự học tiếng Trung trong Khu của cô

**Làm gì:** góc ôn tiếng Trung riêng cho cô. Mỗi bài có: 📇 thẻ từ (tự hẹn ngày ôn lại), 🎤 luyện phát âm (cô thu âm, Gemini chấm từng âm đầu, vần, thanh điệu, kèm đường lên xuống của giọng cô so với giọng thầy), ⚡ ôn nhanh, 📝 bài tập Gemini soạn từ lý thuyết, 📖 bài học giải thích lại, 🐼 hỏi gia sư Gấu Trúc. Chỉ cô (mật khẩu giáo viên) mở được.

### A. Cài đặt (làm 1 lần, khoảng 5 phút)
1. **Cập nhật Apps Script:** copy toàn bộ `apps-script/Code.gs` mới, dán đè vào Apps Script. **Giữ nguyên 2 mật khẩu** `STUDENT_PASSWORD` và `TEACHER_PASSWORD` như cô đang dùng.
2. **Triển khai → Quản lý triển khai → ✏️ Sửa → Phiên bản: Phiên bản mới → Triển khai.** Địa chỉ `/exec` giữ nguyên.
3. Khoá Gemini dùng chung với Chấm Speaking (`GEMINI_API_KEY` trong Thuộc tính tập lệnh), không cần cài thêm.
4. Lần đầu dùng, Google có thể hỏi lại quyền truy cập Drive: cô bấm cho phép bằng chính tài khoản của cô.
5. (Không bắt buộc) Giọng đọc chuẩn dùng model `gemini-2.5-flash-preview-tts`. Nếu Google đổi tên model, thêm thuộc tính `GEMINI_TTS_MODEL` với tên mới.

### B. Thêm một bài
1. Bấm **➕ Thêm bài mới** (hoặc **Tạo bài này** ở thẻ “Bài 1 dựng sẵn”).
2. **📁 Lấy file từ thư mục Google Drive:** dán link thư mục có PDF, ảnh slide và file giọng thầy. Web chép file sang thư mục `LittleSprout_TiengTrung` trong Drive của cô, bản gốc giữ nguyên. Hoặc chọn file từ máy ở bước 1 và 2.
3. **✨ Gemini đọc bài:** lấy từ vựng, câu mẫu và lý thuyết từ PDF, ảnh chụp hoặc chữ cô dán vào. Cô xem lại, sửa chỗ sai.
4. **Giọng thầy:** tên file giống từ (ví dụ `B,P,M, F.aac`, `你好.m4a`, `nihao.mp3`) thì web tự nối. Một file dài đọc nhiều từ: bấm **🔗 Gemini tự nối giọng thầy**, rồi chỉnh số giây nếu lệch. Tin nhắn thoại Zalo không tải được: mở tin trên điện thoại, để gần máy tính, bấm 🎙 ở dòng từ đó để thu lại.
5. **🔈 Tạo giọng đọc chuẩn** cho từ, câu chưa có giọng thầy. Thứ tự ưu tiên khi nghe: 🔊 giọng thầy → 🔈 giọng chuẩn Gemini → 🤖 máy đọc của trình duyệt.
6. Bấm **💾 Lưu bài**.

**📇 Flashcard (trong Bài 1):** chọn **Từng ngày** hoặc **Trộn nhiều ngày**, rồi chọn **Trung → Việt** hoặc **Việt → Trung**. Bấm thẻ để lật, cuối lượt ôn lại riêng các từ chưa nhớ.

**🤝 Thực tế (trong Bài 1):** câu trong bài nói ngoài đời ra sao, chia theo **Bạn bè**, **Người lớn, lịch sự** và **Ai cũng được**. Lọc theo ngày, nghe, thu âm, rồi bấm **Luyện chọn câu đúng người**.

**Câu mới từ vốn từ đã học** (`js/zh-cau.js`): web tự ghép câu từ các từ đã học (theo ngày) cho Luyện tập, Luyện tổng hợp, Nói & dịch, Ngữ pháp và Cô giáo Gemini. Khi thêm ngày học mới: thêm từ vào bảng `LEX` (kèm số ngày) và vào các danh sách `VP`, `CO`, `NGON`… là câu tự có thêm.

### C. Nói thật về giới hạn
- Gemini chấm phát âm khá tốt phần âm đầu và vần; chấm thanh điệu chỉ ở mức tham khảo. Cô xem thêm đường thanh điệu (so hình dáng lên xuống với giọng thầy) và tin tai thầy hơn.
- Mỗi lần đọc bài, chấm, soạn bài tập, tạo giọng là một lượt gọi Gemini (dùng chung hạn mức với Chấm Speaking).
- Tiến độ thẻ từ và điểm phát âm lưu cùng bài trong Drive, nên mở trên máy khác vẫn còn.

## Điểm danh & thu chi (tab 🌸 trong Khu của cô)

Chỉ cô thấy và sửa được: dữ liệu học viên, học phí và thu chi nằm trong Google Sheet của cô (trang tính `ddLearners` và `ddMeta`, tự tạo ở lần đầu), mỗi lần đọc hay lưu đều cần mật khẩu giáo viên. Code trên GitHub không chứa tên học viên hay số tiền nào của cô.

### A. Cập nhật Apps Script (làm 1 lần)
1. Mở Google Sheet → Tiện ích → Apps Script.
2. Trước khi xoá, chép lại 2 dòng mật khẩu của cô ở đầu `Code.gs` cũ (`STUDENT_PASSWORD` và `TEACHER_PASSWORD`).
3. Xoá hết nội dung `Code.gs` cũ, dán toàn bộ file `apps-script/Code.gs` mới vào, rồi thay 2 dòng mật khẩu mẫu bằng 2 dòng cô vừa chép. Bấm 💾 Lưu.
4. Triển khai → Quản lý bản triển khai → bấm ✏️ → Phiên bản: **Phiên bản mới** → Triển khai.
5. Mở lại web, vào Khu của cô → 🌸 Điểm danh & thu chi.

Nếu chưa làm bước này, tab sẽ hiện lời nhắc cập nhật thay vì sổ học viên.

### B. Nhập sẵn các khoản thu chi
Vào ⚙️ Cài đặt → **Nhập từ file** → chọn file `thu-chi-ban-dau.json` (Claude gửi riêng cho cô, không đưa lên GitHub). Nhập lại lần nữa cũng không bị trùng. Sau đó cô sửa, xoá, thêm khoản nào cũng được ngay trong 💰 Thu chi.

### C. Cách dùng
- **👩‍🎓 Học viên**: cô tự tạo từng bạn (tên, avatar, khối/lớp, giáo trình (hiện dưới tên), Online/Offline, học phí, 60 hay 90 phút, lịch học quen). Mỗi khoá 8 buổi: bấm **✓ Đã học** (ghi ngày hôm nay, sửa được), **↻ Dời lịch** (không tính buổi, ghi lý do). Học phí tính theo khoá, thu trước mỗi khoá: học hết 8/8 là tự sang khoá mới. Mỗi khoá có ô **Đã đóng** để tick nhanh (ghi ngày hôm nay và học phí của bạn đó, bấm **Sửa** để đổi số tiền hoặc ngày, có Hoàn tác). Khoá mới chưa tick thì thẻ báo **chưa tick đã đóng**, có nút 💌 soạn sẵn tin nhắn Zalo. Ở mục Thu chi, tiền được cộng vào tháng của ngày nhận tiền. Dữ liệu cũ ghi tiền đóng lúc hết 8 buổi vào khoá vừa học xong sẽ được tự chuyển sang khoá mới. Học viên được xếp theo giáo trình, mỗi giáo trình một hàng có tiêu đề (trên điện thoại vuốt ngang để xem cả hàng); chữ hoa thường được viết lại cho đồng đều khi hiển thị. Nếu một khoá bị trùng ngày với khoá trước, hoặc một ngày vừa học vừa dời, thẻ hiện dòng ⚠️ để cô bấm sửa (gộp khoá, hoặc chọn hôm đó có học hay đã dời). Buổi 1 của khoá mới không cho chọn trước buổi cuối của khoá trước.
- **Ngày dự kiến**: nhập ngày buổi 1 (khi thêm học viên, hoặc bấm vào vòng tròn trống), các buổi sau tự hiện theo lịch học thường ngày (vòng tròn nét đứt). Bấm vào một ngày dự kiến để ghi Đã học, Dời buổi này (ngày đó ẩn đi, các buổi sau lùi lại, khoá vẫn đủ 8 buổi) hoặc đổi riêng buổi đó sang ngày khác.
- **Tự tính đã học**: ngày theo lịch đã qua mà cô không dời thì web tự tính là đã học (hôm nay qua hết ngày mới tính). Cô chỉ cần bấm khi dời buổi. Lỡ có buổi không học mà chưa kịp dời thì bấm vào vòng tròn đó → **↻ Dời buổi này**.
- **Xoá ngày dời lỡ thêm dư**: bấm "Xem ngày dời" trên thẻ, bấm 🗑 cạnh ngày đó. Buổi đó tính lại theo lịch, các buổi sau lùi về lấp chỗ, có nút "Hoàn tác". Muốn sửa ngày hoặc lý do thì bấm "✏️ Sửa ngày hoặc lý do".
- **Sửa ngày một buổi đã học**: bấm vào vòng tròn đã học, đổi ngày rồi Lưu. Các buổi đã học phía sau tự chạy lại theo lịch học (bỏ qua ngày đã dời); buổi nào rơi vào hôm nay hoặc sau đó thì thành ngày dự kiến. Muốn giữ nguyên các buổi sau thì bỏ tick "Các buổi sau tự chạy theo lịch". Lỡ tay thì bấm "Hoàn tác" ngay trên thông báo.
- **Dời một buổi đã đánh dấu học**: bấm vào vòng tròn đó, chọn **↻ Dời buổi này** ở trên cùng, chọn lý do. Buổi đó bỏ đánh dấu, ngày vào mục "Xem ngày dời", các buổi sau lùi lên theo lịch. Có nút "Hoàn tác".
- **🗓️ Giờ trống**: xem giờ trống từng ngày, có ô ghi chú cho từng khung giờ. Bảng "Cả tuần" vẽ mỗi buổi là một khối đặt đúng giờ bắt đầu và cao đúng độ dài buổi (ví dụ 17:30–18:30), xanh là online, cam là offline, nên nhìn ra ngay khoảng trống thật. Lịch kết thúc sau 21:00 (T2–T7) hoặc 20:00 (CN) sẽ được nhắc.
- **💰 Thu chi**: thu = học phí đã đóng trong tháng + khoản thu khác; trừ các khoản chi → tháng này còn dư bao nhiêu, kèm biểu đồ 6 tháng.
- **⚙️ Cài đặt**: sửa danh sách khối/lớp, lý do dời lịch, giờ dạy muộn nhất, mẫu tin nhắn; **Tải bản sao lưu** về máy để giữ phòng khi cần.


## 📥 Phiếu gửi phụ huynh
- Bấm nút 📥 trên thẻ học viên (hoặc ⋯ → 📥 Phiếu) để xem phiếu nhỏ của khoá đang học: 8 buổi (ô xanh là đã học, ô viền chấm là ngày dự kiến), các ngày đã dời và một dòng học phí khoá mới (không ghi ngày cô đã nhận tiền). Khi khoá đã đủ 8 buổi, dòng chú thích ô dự kiến tự ẩn.
- Có thể bỏ "Ghi lý do dời" hoặc "Ghi học phí khoá mới". Lời nhắn và chữ ký chỉ hiện trên phiếu khi cô có gõ (chữ ký được nhớ cho lần sau). Ô "Học phí khoá mới" ngay trong khung tạo phiếu dùng để sửa học phí của bạn đó cho khoá mới và các khoá sau (khác với hộp "Học phí khoá N" là số tiền khoá đó đã đóng).
- Bấm **📥 Tải về** để lưu ảnh PNG, hoặc **📤 Gửi** trên điện thoại để gửi thẳng qua Zalo. Trên iPhone, nút Tải về mở bảng chia sẻ để chọn **Lưu hình ảnh** (vào app Ảnh); nếu không thấy thì phiếu mở to ra, cô nhấn giữ ảnh → Thêm vào Ảnh.

## Nghe chép chính tả (🎧 dạng bài mới trong Bài tập)

**Cô làm:** soạn bài tập như mọi khi, thêm một phần, chọn dạng **🎧 Nghe chép chính tả** (nhóm "Nghe"), bấm **🎧 Tải file nghe & tự cắt câu**.
1. Chọn file MP3 của giáo trình (dưới 40 MB).
2. Dán lời bài nghe (tapescript). Xoá các dòng tiêu đề như "Track 12".
3. Bấm **✂️ Tự cắt câu**. Hệ thống tìm chỗ người đọc ngắt nghỉ để cắt từng câu theo lời cô dán.
4. Bấm ▶ ở từng câu để nghe thử. Lệch thì kéo vạch trên sóng âm, hoặc bấm Đầu/Cuối −/+ (mỗi lần 0,1 giây).
5. Bấm vào từ để đục lỗ (tím). Câu cô không chọn thì hệ thống tự đục 1 từ (câu từ 12 từ trở lên thì 2 từ), tô vàng.
6. Bấm **💾 Lưu vào bài**. File nghe được tải lên thư mục `assets/listening/` bằng token GitHub của cô (Bước 5), rồi lưu bài như thường.

**Học sinh thấy:** mỗi câu có 3 nút **Normal (×1) · Medium (×0.8) · Slow (×0.6)**, giọng không bị méo, và câu có ô trống để gõ. Màn hình bằng tiếng Anh, có nút EN/VI đổi lời nhắc sang tiếng Việt.

**Chấm:** không phân biệt hoa thường, bỏ dấu câu; đáp án là số thì gõ "five" hay "5" đều đúng. Muốn chấp nhận nhiều đáp án: `[[ride/cycle]]`. Điểm và từng câu đúng sai lưu vào báo cáo như các bài tập khác.

**Cú pháp (nếu cô muốn sửa tay):**
```
AUDIO: assets/listening/unit-1-ab12.mp3
[0:01.20 - 0:04.80] Hello, my name is [[Mai]].
[0:05.10 - 0:08.00] I [[ride/cycle]] my bike to school.
```
Không có dòng `AUDIO:` thì máy tự đọc câu bằng giọng của trình duyệt.

**Nói thật:** cắt tự động khớp tốt khi người đọc ngắt nghỉ rõ giữa các câu. Bài hội thoại nói nhanh, hoặc chỗ dấu phẩy nghỉ lâu bằng chỗ hết câu, có thể lệch một hai câu, cô nghe thử và kéo lại là xong.

## Cập nhật: thêm 3 game từ vựng vào GAME VOCAB (21/12)
- **Washing Machine – Máy Giặt Từ Vựng**, **Ant Parade – Kiến Tha Mồi**, **Broken Copier – Máy Photocopy Hỏng**: ghi chú thể loại **VOCAB** (nhãn 🔤 VOCAB). Từ + hình + định nghĩa lấy từ kho từ vựng của bài, không cần nhập lại. ⚙️ Options chỉ còn phần cài đặt game.
- Cả 3 game có mục **📖 Question type** (Picture only / Definition / Mix). Câu định nghĩa: màn hình chỉ hiện định nghĩa (từ được che thành ___), học sinh nói, cô bấm **👀 Answer** hoặc **✅ Correct!/Got it!** thì từ + hình hiện ra.
- Không tự đọc từ sau khi trả lời; muốn nghe thì bấm **🔈 Listen again**.

## Cập nhật: thêm 3 game từ vựng vào GAME VOCAB (28/12)
- **Mystery Elevator – Thang Máy Bí Ẩn**, **Ink Spill – Đổ Mực Lên Hình**, **Haunted House Candles – Nhà Ma Soi Đèn**: ghi chú thể loại **VOCAB** (nhãn 🔤 VOCAB). Từ + hình + định nghĩa lấy từ kho từ vựng của bài, không cần nhập lại.
- Câu hỏi để mở cửa / lau mực / thắp nến cũng tự lấy từ của bài đang chơi, không hỏi trúng từ đang giấu. Muốn dùng câu hỏi của cô: ⚙️ **Options** → **📚 Words in the questions** → **✍️ My own list**.
- Cả 3 game có mục **📖 Question type** (Picture only / Definition / Mix) và chơi theo đội (2–6 đội).
- Không tự đọc từ sau khi trả lời; muốn nghe thì bấm **🔈 Listen**.

## Cập nhật: thêm 3 game từ vựng vào GAME VOCAB, đợt 2 (28/12)
- **Magic Bakery – Tiệm Bánh Thần Kỳ**, **Deep Sea Submarine – Tàu Ngầm Đáy Biển**, **Time Machine – Máy Thời Gian**: ghi chú thể loại **VOCAB** (nhãn 🔤 VOCAB). Từ + hình + định nghĩa lấy từ kho từ vựng của bài, không cần nhập lại.
- Câu hỏi để nướng bánh / sạc đèn / nhảy thời gian tự lấy từ của bài đang chơi, không hỏi trúng từ đang giấu. Muốn dùng câu hỏi của cô: ⚙️ **Options** → **📚 Words in the questions** → **✍️ My own list**.
- Cả 3 game có mục **📖 Question type** (Picture only / Definition / Mix) và chơi theo đội (2–6 đội).
- Không tự đọc từ sau khi trả lời; muốn nghe thì bấm **🔈 Listen**.

## Cập nhật: giao diện mới cho Mystery Elevator – Thang Máy Bí Ẩn (28/12)
- Màn mở đầu và sảnh khách sạn dùng tranh bìa của cô, tường và thảm đổi màu theo từng kiểu vòng. Luật chơi, câu hỏi và ⚙️ Options giữ nguyên.

## Cập nhật: thêm Candy Factory – Nhà Máy Kẹo vào GAME VOCAB (28/12)
- Ghi chú thể loại **VOCAB** (nhãn 🔤 VOCAB). Từ + hình + định nghĩa và câu hỏi phụ tự lấy từ bài đang chơi, không hỏi trúng từ đang giấu. Muốn dùng câu hỏi của cô: ⚙️ **Options** → **📚 Words in the questions** → **✍️ My own list**.
- Trả lời đúng thì học sinh kéo (hoặc chạm) cần gạt đỏ. Muốn máy tự chạy: ⚙️ **Options** → **The lever** → **By itself**.
- Có **📖 Question type** (Picture only / Definition / Mix), chơi theo đội 2–6 đội, không tự đọc từ sau khi trả lời (bấm **Listen** để nghe).

## Cập nhật: thêm Crystal Cave – Hang Động Pha Lê vào GAME VOCAB (29/12)
- Ghi chú thể loại **VOCAB** (nhãn 🔤 VOCAB). Từ + hình + định nghĩa và câu hỏi phụ tự lấy từ bài đang chơi, không hỏi trúng từ đang giấu. Muốn dùng câu hỏi của cô: ⚙️ **Options** → **📚 Words in the questions** → **✍️ My own list**.
- Có **📖 Question type** (Picture only / Definition / Mix), chơi theo đội 2–6 đội, không tự đọc từ sau khi trả lời (bấm **Listen** để nghe).

## Cập nhật: thêm Mystery Circus – Rạp Xiếc Bí Ẩn vào GAME VOCAB (29/12)
- Ghi chú thể loại **VOCAB** (nhãn 🔤 VOCAB). Từ + hình + định nghĩa và câu hỏi phụ tự lấy từ bài đang chơi, không hỏi trúng từ đang giấu. Muốn dùng câu hỏi của cô: ⚙️ **Options** → **📚 Words in the questions** → **✍️ My own list**.
- Trả lời đúng thì học sinh chạm sân khấu 3 lần cho tiết mục diễn. Muốn máy tự diễn: ⚙️ **Options** → **Who does the act?** → **It plays by itself**.
- Có **📖 Question type** (Picture only / Definition / Mix), chơi theo đội 2–6 đội, không tự đọc từ sau khi trả lời (bấm **Listen** để nghe).
