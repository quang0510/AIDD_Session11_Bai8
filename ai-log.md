# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Commit bản nhận được làm mốc gốc và chạy `npm test`. | Commit `7b0a59a`, kết quả `tests 9, pass 9, fail 0, skipped 0`. | Kiểm `./evidence/01-baseline-test.txt`. |
| 2 | Làm Task 1 và Task 2 theo kế hoạch TDD trong `./docs/plans/reschedule.md`, mỗi task đỏ rồi mới xanh. Dừng sau Task 2, chưa làm Task 3 và Task 4, không tự commit. | Task 1 đỏ (`02-task1-red.txt`) → xanh (`03-task1-green.txt`, 2/2 pass). Task 2 đỏ (`04-task2-red.txt`, 1 pass / 4 fail vì 404) → xanh (`05-task2-green.txt`, 5/5 pass). Dừng đúng sau Task 2. | Kiểm `git status -s` và `git diff --stat` (`07-checkpoint-git-status-diff.txt`), chỉ chạm đúng 4 tệp của Task 1 & 2. |
| 3 | Kiểm tra một điều chưa có: gọi `PATCH /api/bookings/:id/reschedule` với dữ liệu hợp lệ và ghi phản hồi máy chủ. | Trả `501 {"error":"Chức năng lưu giờ mới chưa triển khai"}`, bản ghi trong DB giữ nguyên `09:00–10:00`. | Xem `./evidence/08-check-unimplemented-501.txt`, xác nhận Task 3 chưa bị làm sớm. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | `npm test` | `tests 9, pass 9, fail 0, skipped 0` | Không có | `7b0a59a` |
| Đỏ — Task 1 | `node --test tests/date.test.js` | `tests 1, pass 0, fail 1` | `does not provide an export named 'isBookingNotStarted'` | (chưa commit) |
| Xanh — Task 1 | `node --test tests/date.test.js` | `tests 2, pass 2, fail 0` | Không có | (chưa commit) |
| Đỏ — Task 2 | `node --test tests/reschedule.test.js` | `tests 5, pass 1, fail 4` | `404 !== 400`, `404 !== 409`, `404 !== 501` | (chưa commit) |
| Xanh — Task 2 | `node --test tests/reschedule.test.js` | `tests 5, pass 5, fail 0` | Không có | (chưa commit) |
| Điểm dừng sau Task 2 | `npm test` | `tests 16, pass 16, fail 0, skipped 0` | Không có | (commit nộp bài) |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Task 1 viết test trước khi thêm hàm vào `./src/date.js` | **Đỏ** (`SyntaxError` thiếu export `isBookingNotStarted`) | Triển khai `isBookingNotStarted` và `isValidTimeRange` trong `./src/date.js`, dùng chung trong `./server/index.js` → Xanh. |
| Task 2 viết test trước khi thêm route `PATCH /api/bookings/:id/reschedule` | **Đỏ** (4 test trả `404` thay vì `400`/`409`/`501`) | Triển khai route kiểm đầu vào và tạm trả `501` → Xanh. |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không thấy chỗ lệch khỏi phạm vi Task 1 & 2.
- Phát hiện bằng cách nào: Đã kiểm `git status -s`, `git diff --stat` (chỉ có `server/index.js`, `src/date.js`, `tests/date.test.js`, `tests/reschedule.test.js`), xác nhận không có thay đổi nào ở `src/MyBookingsView.jsx` hay `src/styles.css`, và đã gọi thử `PATCH /api/bookings/4/reschedule` hợp lệ nhận đúng `501`.
- Đã xử lý và kiểm lại ra sao: Chạy toàn bộ `npm test` tại điểm dừng đạt `16/16 pass, 0 fail, 0 skipped`.

## 5. Giải thích bằng lời của mình

- **Test nào canh quy tắc, nó gửi gì và mong gì?**
  - `./tests/date.test.js`: kiểm `isBookingNotStarted` ở các biên ngày sau, cùng ngày sau giờ, cùng ngày đúng giờ, cùng ngày trước giờ, ngày trước; kiểm `isValidTimeRange` với giờ hợp lệ và các ca lỗi (`10:00–10:00`, `10:30–10:00`, `9:00–10:00`, `25:00–26:00`, `09:60–10:00`, rỗng/`null`).
  - `./tests/reschedule.test.js`: gọi `PATCH /api/bookings/:id/reschedule` qua server thật cho 5 trường hợp: ID không tồn tại (`404`), giờ sai (`400`, giữ nguyên DB), lịch đã hủy (`409`, giữ nguyên DB), lịch đã bắt đầu (`409`, giữ nguyên DB), hợp lệ tạm trả `501` (chưa lưu giờ mới).
- **Bộ test còn chưa canh điều gì?**
  - Chưa canh toàn bộ Task 3 (lưu giờ mới trả `200`, trùng lịch khác cùng phòng/cùng ngày trả `409`, trùng chính giờ cũ / lịch đã hủy / phòng khác trả `200`) và Task 4 (giao diện nút "Đổi giờ" và hộp thoại lỗi).
