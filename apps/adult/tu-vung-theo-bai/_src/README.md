# Sổ từ vựng theo bài (Giao tiếp người lớn)

- `data.py`: toàn bộ từ vựng + cụm mở rộng theo bài (thêm bài mới ở cuối danh sách LESSONS).
- `gen.py`: tạo audio giọng Mỹ (Kokoro af_heart, sinh ở tốc độ 1.0 rồi giãn bằng ffmpeg: `_n` = 0.75, `_s` = 0.5). Tên file = 10 ký tự đầu md5 của chữ tiếng Anh. `custom.txt` = các từ bổ sung vào lexicon (nối sau lexicon-us-en.txt).
- `build.py <thư mục tu-vung-theo-bai>`: ghép `template.html` + dữ liệu thành `so-tu-vung.html` và xuất `So-tu-vung-Giao-tiep.xlsx`.
