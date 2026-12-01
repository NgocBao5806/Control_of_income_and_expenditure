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

## ✨ Tính năng chính (Phiên bản MVP)

1. **Quản lý theo chu kỳ tháng dương lịch**
   - Chuyển đổi linh hoạt giữa các tháng dương lịch (từ ngày 01 đến cuối tháng).
   - Xem tổng quan tháng: Tổng thu nhập, Tổng chi tiêu, Chênh lệch ròng (Thu − Chi) và tiến độ hạn mức tháng.

2. **Lịch quan sát chi tiết theo từng ngày (Calendar View)**
   - Hiển thị lịch cả tháng với tổng thu/chi của từng ngày và **màu sắc thể hiện mức độ chi tiêu** (Heatmap).
   - Chọn bất kỳ ngày nào để xem, thêm, sửa, xóa ngay các giao dịch phát sinh trong ngày đó.

3. **Quản lý nhiều nguồn tiền (Ví)**
   - Theo dõi số dư riêng của từng nguồn: **Tiền mặt**, **Ngân hàng**, **Ví điện tử**...
   - Hỗ trợ giao dịch **Chuyển khoản nội bộ** giữa các ví (không bị tính nhầm thành thu nhập hay chi tiêu).

4. **Phân loại danh mục & Biểu đồ trực quan**
   - Phân loại danh mục **Thu nhập** (Lương, thưởng, thu nhập phụ...) và **Chi tiêu** (Ăn uống, di chuyển, hóa đơn, mua sắm, giải trí...).
   - Biểu đồ cột/đường **chi tiêu theo từng ngày** trong tháng và biểu đồ **cơ cấu chi tiêu theo danh mục**.

---

## 🛠️ Công nghệ sử dụng

- **Nền tảng**: Web App (PWA — Progressive Web App), tối ưu giao diện cho cả **máy tính** và **điện thoại**
- **Ngôn ngữ**: JavaScript
- **Frontend / UI**: React + Vite + Tailwind CSS
- **Biểu đồ**: Recharts
- **Backend / Database & Auth**: Supabase (PostgreSQL, đăng nhập cá nhân và đồng bộ dữ liệu giữa các thiết bị)
- **Triển khai (Hosting)**: Vercel

---

## 🗺️ Lộ trình phát triển (Roadmap)

- [x] Khởi tạo repository và tài liệu mô tả dự án (`README.md`)
- [x] Chốt nền tảng (Web App / PWA) và công nghệ (`React + Vite + Tailwind CSS + Supabase`)
- [ ] **Giai đoạn 1 (MVP Local):** Chốt tính năng cốt lõi, thiết kế cấu trúc dữ liệu (Chu kỳ tháng – Ngày – Giao dịch) và xây dựng giao diện nhập/xem thu chi theo từng ngày
- [ ] **Giai đoạn 2 (Cloud & Đồng bộ):** Kết nối Supabase để lưu trữ dữ liệu, thêm đăng nhập cá nhân và đồng bộ giữa máy tính & điện thoại
- [ ] **Giai đoạn 3 (PWA & Phát hành):** Đóng gói PWA, bổ sung biểu đồ/tổng kết cuối tháng và triển khai lên Vercel

---

## 📄 Ghi chú

Dự án đang trong giai đoạn khởi tạo. Các hướng dẫn cài đặt, cấu trúc thư mục và tài liệu kỹ thuật sẽ được cập nhật khi bắt đầu triển khai mã nguồn.
