# Control of Income and Expenditure

Phần mềm cá nhân hỗ trợ **quản lý thu nhập và chi tiêu** theo **chu kỳ 1 tháng**, với khả năng tách và quan sát chi tiết dòng tiền theo **từng ngày** trong tháng.

---

## 🎯 Mục tiêu dự án

- Kiểm soát rõ ràng các khoản **thu nhập** và **chi tiêu** cá nhân trong từng chu kỳ 1 tháng.
- Quan sát biến động tài chính chi tiết **theo từng ngày** để dễ dàng nhận diện thói quen chi tiêu và điều chỉnh kịp thời.
- Tổng hợp nhanh bức tranh tài chính cuối tháng: tổng thu, tổng chi, số dư còn lại và tỷ lệ tiết kiệm.

---

## 🧩 Mô hình quản lý thời gian

Dự án tổ chức dữ liệu theo cấu trúc 2 cấp rõ ràng:

```text
Chu kỳ 1 tháng (VD: Tháng 12/2026)
 ├── Ngày 01 ──▶ Các giao dịch Thu / Chi trong ngày (Tổng thu, Tổng chi, Chênh lệch)
 ├── Ngày 02 ──▶ Các giao dịch Thu / Chi trong ngày
 ├── ...
 └── Ngày 31 ──▶ Các giao dịch Thu / Chi trong ngày
```

---

## ✨ Tính năng chính (Dự kiến)

1. **Quản lý theo chu kỳ 1 tháng**
   - Tạo và chuyển đổi giữa các chu kỳ tháng.
   - Xem tổng quan tháng: Tổng thu nhập, Tổng chi tiêu, Số dư ròng (Thu - Chi).
   - Thiết lập ngân sách / hạn mức chi tiêu cho cả tháng (tùy chọn).

2. **Tách và quan sát chi tiết theo từng ngày**
   - Ghi nhận giao dịch **Thu** hoặc **Chi** gắn với ngày cụ thể.
   - Xem danh sách hoặc lịch (Calendar view) hiển thị tổng thu/chi của từng ngày trong tháng.
   - Theo dõi số dư lũy kế theo từng ngày để biết mức chi tiêu có đang nằm trong tầm kiểm soát hay không.

3. **Phân loại danh mục**
   - **Thu nhập**: Lương, thưởng, thu nhập phụ, khác...
   - **Chi tiêu**: Ăn uống, đi lại, sinh hoạt/hóa đơn, mua sắm, giải trí, tiết kiệm...

4. **Báo cáo & Trực quan hóa**
   - Biểu đồ chi tiêu theo từng ngày trong tháng (phát hiện những ngày chi tiêu đột biến).
   - Biểu đồ cơ cấu chi tiêu theo danh mục.
   - So sánh tình hình thu chi giữa các tháng.

---

## 🛠️ Công nghệ sử dụng

> *Đang cập nhật — sẽ bổ sung sau khi chốt nền tảng (Web / Desktop / Mobile) và ngôn ngữ lập trình.*

- **Nền tảng**: TBD
- **Frontend / UI**: TBD
- **Backend / Lưu trữ dữ liệu**: TBD

---

## 🗺️ Lộ trình phát triển (Roadmap)

- [x] Khởi tạo repository và tài liệu mô tả dự án (`README.md`)
- [ ] Chốt nền tảng, công nghệ và thiết kế cấu trúc dữ liệu (Chu kỳ tháng – Ngày – Giao dịch)
- [ ] Xây dựng chức năng thêm/sửa/xóa giao dịch thu, chi theo ngày
- [ ] Xây dựng giao diện quan sát theo từng ngày trong chu kỳ 1 tháng
- [ ] Thêm thống kê, biểu đồ và tổng kết cuối tháng

---

## 📄 Ghi chú

Dự án đang trong giai đoạn khởi tạo. Các hướng dẫn cài đặt, cấu trúc thư mục và tài liệu kỹ thuật sẽ được cập nhật khi bắt đầu triển khai mã nguồn.
