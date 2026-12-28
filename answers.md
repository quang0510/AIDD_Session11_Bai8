# Biên bản điểm dừng sau Task 2: Đổi giờ theo lô (Ex08)

## 1. Lời giao đã dùng

> Làm **Task 1** và **Task 2** theo đúng kế hoạch TDD trong `./docs/plans/reschedule.md`.
> - **Làm task nào**: Task 1 (hai hàm kiểm trong `src/date.js` và dùng chung trong `server/index.js`) và Task 2 (API `PATCH /api/bookings/:id/reschedule`, chỉ kiểm đầu vào và tạm trả `501` khi hợp lệ).
> - **Quy tắc TDD**: Mỗi task phải viết test trước, chạy thấy đỏ, sau đó mới viết code để xanh.
> - **Dừng sau task nào**: **Dừng ngay sau Task 2**.
> - **Chưa làm task nào**: Không làm Task 3 (kiểm trùng và lưu giờ mới) và Task 4 (nút "Đổi giờ" trên `src/MyBookingsView.jsx` / `src/styles.css`). Không tự commit.

## 2. Kết quả kiểm tra bốn việc ở điểm dừng

| Việc kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| 1. Chạy `npm test` | `tests 16 \| pass 16 \| fail 0 \| skipped 0` | `./evidence/06-checkpoint-npm-test.txt` |
| 2. Xem `git status` và `git diff --stat`, so với mục "File sẽ sửa" | Chỉ sửa/thêm đúng 4 tệp trong phạm vi Task 1 & 2: `server/index.js`, `src/date.js`, `tests/date.test.js`, `tests/reschedule.test.js`. Không chạm `src/MyBookingsView.jsx`, `src/styles.css`. | `./evidence/07-checkpoint-git-status-diff.txt` |
| 3. Đọc diff đối chiếu quy tắc | Task 1 dùng chung `isBookingNotStarted` và `isValidTimeRange` ở `src/date.js`. Task 2 trả đúng `404` (không thấy lịch), `400` (giờ sai dạng `HH:MM` hoặc không tăng), `409` (đã hủy hoặc đã bắt đầu, dữ liệu không đổi), `501` (hợp lệ, chưa lưu). | `./evidence/02-task1-red.txt` đến `./evidence/05-task2-green.txt` |
| 4. Commit điểm dừng | Đã commit bản gốc tại `7b0a59a` và commit điểm dừng sau Task 2 (`Submit homework`). | `git log --oneline` |

### Đối chiếu tệp đã chạm với kế hoạch

| Task | File theo kế hoạch (`docs/plans/reschedule.md`) | File thực tế đã chạm | Đúng phạm vi? |
|---|---|---|---|
| Task 1 | `tests/date.test.js`, `src/date.js`, `server/index.js` | `tests/date.test.js` (mới), `src/date.js` (sửa), `server/index.js` (sửa) | Đúng |
| Task 2 | `tests/reschedule.test.js`, `server/index.js` | `tests/reschedule.test.js` (mới), `server/index.js` (sửa) | Đúng |
| Task 3 | `tests/reschedule.test.js`, `server/index.js` (lưu giờ mới) | Chưa làm | Đúng |
| Task 4 | `src/MyBookingsView.jsx`, `src/styles.css` | Không chạm | Đúng |

## 3. Biên bản điểm dừng: "Đã có" và "Chưa có"

### Đã có
- Hai hàm dùng chung trong `./src/date.js`: `isBookingNotStarted(booking, current)` và `isValidTimeRange(startTime, endTime)`.
- `./server/index.js` đã import và dùng lại `isBookingNotStarted` từ `./src/date.js`.
- Endpoint `PATCH /api/bookings/:id/reschedule` xử lý đầy đủ kiểm tra đầu vào:
  - Không thấy lịch → `404`.
  - Khung giờ sai định dạng `HH:MM` hoặc `endTime <= startTime` → `400`.
  - Lịch đã hủy hoặc đã bắt đầu / đã qua → `409`, giữ nguyên dữ liệu.
- Bộ test TDD `./tests/date.test.js` (2 test) và `./tests/reschedule.test.js` (5 test) đều đã qua bước đỏ rồi mới xanh.

### Chưa có
- Chưa kiểm tra trùng giờ mới với các lịch `booked` khác trong cùng phòng, cùng ngày (loại trừ chính lịch đang đổi).
- Chưa cập nhật (`UPDATE`) giờ mới vào SQLite khi dữ liệu hợp lệ (đang tạm trả `501`).
- Chưa có nút "Đổi giờ" và hộp thoại đổi giờ trên màn "Lịch của tôi" (`./src/MyBookingsView.jsx`, `./src/styles.css`).

## 4. Tự kiểm một điều "chưa có" (Task 3)

Gọi API `PATCH /api/bookings/4/reschedule` với lịch hợp lệ (phòng 1, ngày `2099-07-01`, đang là `09:00–10:00`) đổi sang `14:00–15:00` (bằng chứng tại `./evidence/08-check-unimplemented-501.txt`):

- **Phản hồi máy chủ**: `501 {"error":"Chức năng lưu giờ mới chưa triển khai"}`
- **Bản ghi sau khi gọi**: giữ nguyên `startTime: "09:00"`, `endTime: "10:00"`, `status: "booked"` — đúng yêu cầu điểm dừng sau Task 2.
