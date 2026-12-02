# 💰 Control of Income and Expenditure (Thu Chi Hằng Ngày)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%2B_Auth-3ECF8E?logo=supabase&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-Installable-000000)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

Ứng dụng web cá nhân (PWA) giúp theo dõi **thu nhập, chi tiêu và khoản nợ** theo **chu kỳ tháng dương lịch**, tách chi tiết để quan sát dòng tiền theo **từng ngày và từng tuần**. Dự án được xây dựng nhằm giải quyết nhu cầu ghi chép nhanh hằng ngày trên điện thoại và xem báo cáo trực quan trên máy tính với dữ liệu đồng bộ theo thời gian thực.

---

## 🌐 Demo & Hình ảnh

- **Live Demo:** https://controlofie.vercel.app

<!--
  Mẹo thêm ảnh chụp màn hình:
  1. Tạo thư mục "docs/screenshots/" và bỏ 2-3 ảnh chụp (Lịch tháng, Biểu đồ, Giao diện điện thoại) vào đó.
  2. Bỏ chú thích bên dưới và thay bằng tên file ảnh thật của bạn.
-->
<!--
| Lịch quan sát theo ngày (Dark OLED) | Biểu đồ ngày & tuần | Giao diện điện thoại (PWA) |
| :---: | :---: | :---: |
| ![Calendar](docs/screenshots/calendar.png) | ![Analytics](docs/screenshots/analytics.png) | ![Mobile](docs/screenshots/mobile.png) |
-->

---

## ✨ Tính năng chính

- **Lịch quan sát theo ngày & tuần (Calendar Heatmap):** Hiển thị tổng thu/chi mỗi ngày trên lịch dương lịch kèm thang màu nhiệt (xanh/vàng/đỏ) so với ngưỡng chi ngày, hỗ trợ chuyển sang góc nhìn **Theo tuần** (`Tuần 1 → 5`).
- **Nhập nhanh giao dịch:** Hỗ trợ 3 loại **Chi tiêu**, **Thu nhập**, **Chuyển ví nội bộ** (không làm lệch tổng thu/chi tháng), tùy chọn nhập **giờ giao dịch**, tạo nhanh danh mục và ngân hàng ngay trong lúc nhập.
- **Đa nguồn tiền (Tiền mặt · Ngân hàng · Ví điện tử):** Tính số dư động chính xác theo lịch sử giao dịch, tự động cộng tổng theo nhóm (**Tổng Tiền mặt**, **Tổng Ngân hàng**, **Tổng Ví điện tử**), tích hợp sẵn gợi ý 17 ngân hàng và 6 ví điện tử phổ biến tại Việt Nam.
- **Quản lý khoản nợ & Trả góp hàng tháng:** Theo dõi dư nợ còn lại, nghĩa vụ cần trả mỗi tháng, gom tổng nợ theo từng ngân hàng/ví điện tử và nút **Trả nợ** liên kết trực tiếp vào sổ chi tiêu.
- **Biểu đồ & Thống kê:** Biểu đồ cột dòng tiền theo ngày/tuần kèm đường ngưỡng mục tiêu, biểu đồ tròn cơ cấu danh mục (lọc theo cả tháng hoặc từng tuần) và so sánh với tháng trước.
- **Tiện ích dữ liệu & Giao diện:** Xóa dữ liệu an toàn 2 bước theo **Ngày / Tháng / Năm**, sao lưu JSON, hỗ trợ **Chế độ Sáng** và **Chế độ Tối Đen thuần (OLED Black)**.
- **Đồng bộ Cloud & PWA:** Đăng nhập **Email/Mật khẩu** hoặc **Google**, đồng bộ Realtime qua Supabase (bảo mật Row Level Security), tự động dự phòng `LocalStorage` khi chưa cấu hình `.env.local`, cài được ra màn hình chính iPhone/Android.

---

## 🛠️ Công nghệ sử dụng

- **Frontend:** React 19, Vite 6, Tailwind CSS v4
- **Biểu đồ & Biểu tượng:** Recharts, Phosphor Icons (`@phosphor-icons/react`)
- **Backend / Database / Auth:** Supabase (PostgreSQL, Row Level Security, Realtime, Email & Google OAuth)
- **PWA & Hosting:** `vite-plugin-pwa`, Vercel

---

## ⚙️ Yêu cầu hệ thống & Cài đặt

### Yêu cầu (Prerequisites)
- [Node.js](https://nodejs.org/) phiên bản `>= 18`
- `npm` (đi kèm với Node.js)
- *(Tùy chọn — để bật đồng bộ Cloud)* Tài khoản miễn phí tại [Supabase](https://supabase.com/)

### Các bước cài đặt (Installation)

1. **Clone repository về máy:**
   ```bash
   git clone https://github.com/NgocBao5806/Control_of_income_and_expenditure.git
   cd Control_of_income_and_expenditure
   ```

2. **Cài đặt thư viện phụ thuộc:**
   ```bash
   npm install
   ```

3. **Cấu hình Supabase (tùy chọn — bỏ qua bước này nếu chỉ muốn chạy thử cục bộ bằng `LocalStorage`):**
   - Tạo dự án trên Supabase và chạy toàn bộ file `supabase/schema.sql` trong **SQL Editor**.
   - Sao chép `.env.example` thành `.env.local`:
     ```bash
     cp .env.example .env.local
     ```
   - Điền thông tin dự án của bạn vào `.env.local`:
     ```env
     VITE_SUPABASE_URL=https://your-project-id.supabase.co
     VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
     ```

---

## 🚀 Hướng dẫn sử dụng (Usage)

- **Chạy môi trường phát triển (Development):**
  ```bash
  npm run dev
  ```
  Mở trình duyệt tại `http://localhost:5173`.

- **Build bản production (kèm Service Worker PWA):**
  ```bash
  npm run build
  ```

- **Xem trước bản build production trên máy:**
  ```bash
  npm run preview
  ```

---

## 📁 Cấu trúc thư mục (Project Structure)

```text
Control_of_income_and_expenditure/
├── public/                     # Icon SVG & bộ icon PNG cho PWA (iOS/Android)
├── supabase/
│   └── schema.sql              # Script SQL tạo 6 bảng + Index + RLS + Realtime
├── rules/                      # Tài liệu thiết kế, lộ trình & hướng dẫn triển khai
├── src/
│   ├── components/
│   │   ├── auth/               # Đăng nhập/Đăng ký & chuyển dữ liệu Local -> Cloud
│   │   ├── calendar/           # Lịch nhiệt tháng/tuần & bảng chi tiết ngày
│   │   ├── common/             # IconRenderer, DeletePeriodModal, PwaInstallCard
│   │   ├── debts/              # Hộp thoại thêm khoản nợ & ghi nhận trả nợ
│   │   ├── layout/             # Sidebar (Desktop), BottomNav (Mobile), MonthSelector
│   │   ├── transactions/       # Hộp thoại nhập nhanh & dòng giao dịch
│   │   └── wallets/            # Hộp thoại thêm/sửa ngân hàng & ví điện tử
│   ├── constants/              # Danh mục, ví, 17 ngân hàng & 6 ví điện tử gợi ý
│   ├── lib/                    # Khởi tạo Supabase client (PKCE + AutoRefresh)
│   ├── pages/                  # 5 trang: Overview, Transactions, Analytics, Debts, Wallets
│   ├── services/               # dataService (LocalStorage) & supabaseService (Cloud)
│   ├── utils/                  # Format VNĐ, xử lý lịch dương lịch & tính số dư động
│   ├── App.jsx                 # State tổng & điều phối chế độ Local/Cloud
│   └── index.css               # Tailwind v4 & biến màu Light / Dark OLED
├── .env.example                # Mẫu biến môi trường Supabase
├── vercel.json                 # Cấu hình SPA & Cache-Control khi deploy Vercel
└── vite.config.js              # Cấu hình Vite, tách gói bundle & PWA
```

---

## 🗺️ Lộ trình phát triển (Roadmap)

- [x] **Giai đoạn 1:** Giao diện responsive, lịch nhiệt ngày/tuần, sổ giao dịch, biểu đồ, đa ngân hàng/ví điện tử, quản lý khoản nợ, xóa theo ngày/tháng/năm.
- [x] **Giai đoạn 2:** Kết nối Supabase (6 bảng + RLS + Realtime), đăng nhập Email & Google, di chuyển dữ liệu Local → Cloud.
- [x] **Giai đoạn 3:** Đóng gói PWA (iOS/Android), tối ưu bundle, phát hành lên Vercel.
- [ ] **Dự kiến tương lai:** Xuất báo cáo Excel/CSV, giao dịch định kỳ tự động (lương, tiền nhà), nhắc nhở ngày đến hạn trả nợ.

---

## 🤝 Đóng góp (Contributing)

Đây là dự án cá nhân nhỏ được xây dựng để phục vụ nhu cầu hằng ngày và rèn luyện lập trình web, tuy nhiên mọi góp ý hoặc báo lỗi đều rất được hoan nghênh:

1. Mở một **Issue** để mô tả lỗi hoặc đề xuất ý tưởng mới.
2. Nếu muốn gửi code: **Fork** repo → tạo nhánh mới (`git checkout -b feat/ten-tinh-nang`) → commit rõ ràng → tạo **Pull Request**.

---

## 📄 Giấy phép (License)

Dự án được phát hành dưới giấy phép **MIT** — bạn có thể tự do tham khảo, chỉnh sửa và sử dụng lại cho mục đích cá nhân hoặc học tập.

---

## 👤 Tác giả & Cảm ơn (Author & Acknowledgments)

- **Tác giả:** Ngọc Bảo — GitHub: [@NgocBao5806](https://github.com/NgocBao5806)
- **Liên hệ:** *(Điền email hoặc link Facebook/LinkedIn nếu bạn muốn công khai)*
- **Cảm ơn:** Các thư viện mã nguồn mở tuyệt vời như [React](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/), [Recharts](https://recharts.org/), [Phosphor Icons](https://phosphoricons.com/), [Supabase](https://supabase.com/) và [Vercel](https://vercel.com/).