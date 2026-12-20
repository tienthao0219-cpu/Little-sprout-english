/* ============================================================
   DÁN ĐOẠN NÀY VÀO APP HTML MỚI để app báo kết quả về trang Little Sprout English.
   (App cùng "họ" với Countryside Hub không cần đoạn này, trang tự gắn mã.)

   Mỗi khi học viên trả lời xong một câu, gọi:
       LSE_REPORT.answer("ma-cau", "Chủ điểm của câu", true /* đúng */, "Nội dung câu hỏi ngắn");
   Câu SAI thì gửi thêm em trả lời gì + đáp án đúng, để cô xem trong báo cáo:
       LSE_REPORT.answer("ma-cau", "Chủ điểm", false, "Nội dung câu hỏi", "B. went", "C. goes");
   ĐỀ THI / bài kiểm tra: ghi nội dung câu dạng "Đề 1 · Câu 12: …" (trang tự tách số câu) và thêm
   "exam": true cho app trong data/manifest.json -> báo cáo hiện ở mục "📝 Đề thi đã làm", xem từng câu theo từng phần.
   Khi kết thúc một lượt chơi (không bắt buộc):
       LSE_REPORT.finish(diemDat, diemToiDa);
   ============================================================ */
window.LSE_REPORT = {
  answer: function (qid, topic, ok, text, ans, key) {
    try { parent.postMessage({ lse: 1, kind: "answer", qid: String(qid), topic: String(topic || ""), ok: !!ok, q: String(text || "").slice(0, 160), ans: String(ans == null ? "" : ans).slice(0, 100), key: String(key == null ? "" : key).slice(0, 100) }, "*"); } catch (e) { }
  },
  finish: function (score, max) {
    try { parent.postMessage({ lse: 1, kind: "finish", score: +score || 0, max: +max || 0 }, "*"); } catch (e) { }
  }
};
