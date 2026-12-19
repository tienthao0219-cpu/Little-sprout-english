# Sổ từ vựng theo bài (Giao tiếp người lớn)

- `data.py`: toàn bộ từ vựng + cụm mở rộng theo bài (thêm bài mới ở cuối danh sách LESSONS).
- `gen.py`: tạo audio giọng Mỹ (Kokoro af_heart, sinh ở tốc độ 1.0 rồi giãn bằng ffmpeg: `_n` = 0.75, `_s` = 0.5). Tên file = 10 ký tự đầu md5 của chữ tiếng Anh. `custom.txt` = các từ bổ sung vào lexicon (nối sau lexicon-us-en.txt).
- `build.py <thư mục tu-vung-theo-bai>`: ghép `template.html` + dữ liệu thành `so-tu-vung.html` và xuất `So-tu-vung-Giao-tiep.xlsx`.

## Luyện tập (nghe – nói – phản xạ)
- Nằm hết trong `template.html` (không cần dữ liệu thêm): ô tick chọn từ (lưu trên máy), nút "Chọn cả bài", thanh nổi "Luyện tập", màn hình luyện tập toàn màn hình.
- Các kiểu: nghe chọn nghĩa, nhìn nghĩa nói từ, phản xạ đếm ngược, nghe nhắc lại, nói cả câu, trộn. Từ sai được xếp lại sau ~3 thẻ và lặp đến khi đúng.
- Micro tự chấm dùng Web Speech API (chỉ khi trình duyệt hỗ trợ), luôn có nút tự chấm thay thế.
- Danh sách từ "hay sai" và từ đã chọn lưu ở localStorage (`lse-adult-vocab-weak`, `lse-adult-vocab-selected`).
- Sau khi sửa `template.html`, chạy `build.py` như bình thường để ghép lại `so-tu-vung.html`.
