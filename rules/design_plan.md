# Bản Thiết Kế Chi Tiết — Control of Income and Expenditure (MVP)

Tài liệu này mô tả đầy đủ **cấu trúc dữ liệu (Database)**, **thiết kế các màn hình (Desktop & Mobile)** và **cấu trúc mã nguồn** cho ứng dụng quản lý thu chi theo **tháng dương lịch**, quan sát chi tiết theo **từng ngày**, hỗ trợ **đa nguồn tiền** và **biểu đồ trực quan**.

---

## 1. Thiết kế Cơ sở dữ liệu (Supabase / PostgreSQL)

Ứng dụng sử dụng **4 bảng dữ liệu gọn gàng**, tối ưu cho người mới dễ đọc và dễ mở rộng. Toàn bộ số tiền lưu bằng kiểu `bigint` (đơn vị VNĐ nguyên) để tránh sai số thập phân.

```mermaid
erDiagram
    USERS ||--o{ WALLETS : "sở hữu"
    USERS ||--o{ CATEGORIES : "tạo"
    USERS ||--o{ TRANSACTIONS : "ghi nhận"
    USERS ||--o{ MONTHLY_BUDGETS : "đặt hạn mức"
    WALLETS ||--o{ TRANSACTIONS : "ví nguồn / nhận"
    WALLETS ||--o{ TRANSACTIONS : "ví đích (chuyển ví)"
    CATEGORIES ||--o{ TRANSACTIONS : "phân loại"

    WALLETS {
        uuid id PK
        uuid user_id FK
        text name
        text type "cash | bank | e_wallet | other"
        bigint initial_balance
        text color
        text icon
        boolean is_archived
        timestamptz created_at
    }

    CATEGORIES {
        uuid id PK
        uuid user_id FK
        text name
        text type "income | expense"
        text icon
        text color
        int sort_order
        timestamptz created_at
    }

    TRANSACTIONS {
        uuid id PK
        uuid user_id FK
        text type "income | expense | transfer"
        bigint amount
        date transaction_date "YYYY-MM-DD"
        time transaction_time "HH:MM (optional)"
        uuid wallet_id FK
        uuid to_wallet_id FK "nullable, chỉ dùng cho transfer"
        uuid category_id FK "nullable khi transfer"
        text note
        timestamptz created_at
    }

    MONTHLY_BUDGETS {
        uuid id PK
        uuid user_id FK
        text month "YYYY-MM"
        bigint expense_limit
        bigint daily_warning_threshold "nullable"
        text note
        timestamptz created_at
    }

    DEBTS {
        uuid id PK
        uuid user_id FK
        text name
        text source_type "bank | e_wallet | other"
        text provider "Vietcombank | MoMo | ShopeePay..."
        bigint total_amount
        bigint initial_paid
        bigint monthly_payment
        int due_day "1-31 (nullable)"
        text color
        text note
        timestamptz created_at
    }

    DEBT_PAYMENTS {
        uuid id PK
        uuid debt_id FK
        bigint amount
        date payment_date "YYYY-MM-DD"
        uuid wallet_id FK "nullable"
        uuid transaction_id FK "nullable"
        text note
        timestamptz created_at
    }
```

### Chi tiết nghiệp vụ dữ liệu quan trọng

> [!IMPORTANT]
> **1. Tách riêng giao dịch Chuyển ví (`transfer`):**
> Khi bạn rút tiền mặt từ ngân hàng hoặc nạp tiền vào MoMo, giao dịch có `type = 'transfer'`, `wallet_id` là ví gửi và `to_wallet_id` là ví nhận. Giao dịch này **chỉ thay đổi số dư giữa 2 ví, KHÔNG tính vào tổng Thu hay tổng Chi của tháng**.

> [!TIP]
> **2. Tính số dư ví động (không bao giờ bị lệch khi sửa/xóa giao dịch cũ):**
> $$\text{Số dư ví} = \text{initial\_balance} + \sum \text{Thu vào ví} - \sum \text{Chi từ ví} + \sum \text{Chuyển đến} - \sum \text{Chuyển đi}$$

- **Truy vấn chu kỳ tháng dương lịch:** Lọc `transaction_date` trong khoảng từ ngày `01` đến ngày cuối tháng (`28`/`29`/`30`/`31`), sau đó gom nhóm theo từng ngày để hiển thị lên Lịch và Biểu đồ.
- **Bảo mật dữ liệu (Giai đoạn 2 — Supabase RLS):** Bật Row Level Security trên cả 4 bảng với quy tắc `auth.uid() = user_id` để chỉ tài khoản của bạn mới đọc/ghi được dữ liệu tài chính cá nhân.
- **Dữ liệu khởi tạo mặc định (Seed):** Khi mở ứng dụng lần đầu, tự động tạo sẵn:
  - **3 nguồn tiền:** Tiền mặt, Ngân hàng, Ví điện tử.
  - **Danh mục Chi tiêu:** Ăn uống, Di chuyển, Hóa đơn & Nhà ở, Mua sắm, Giải trí, Sức khỏe, Khác.
  - **Danh mục Thu nhập:** Lương, Thưởng, Thu nhập phụ, Khác.

---

## 2. Thiết kế Giao diện & Các Màn hình (Desktop & Mobile)

Ứng dụng có **4 màn hình chính** và **1 hộp thoại Nhập nhanh giao dịch**:
- **Trên Máy tính (Desktop):** Thanh điều hướng bên trái (**Sidebar**) + vùng làm việc rộng (tận dụng chế độ chia 2 cột cho Lịch & Chi tiết ngày).
- **Trên Điện thoại (Mobile):** Thanh điều hướng dưới đáy (**Bottom Navigation Bar**) + nút **`+`** nổi dễ bấm bằng ngón cái.

```mermaid
flowchart LR
    Nav["Thanh điều hướng<br/>(Sidebar / Bottom Bar)"] --> Tab1["1. Tổng quan & Lịch tháng"]
    Nav --> Tab2["2. Sổ giao dịch"]
    Nav --> Tab3["3. Biểu đồ & Thống kê"]
    Nav --> Tab4["4. Nguồn tiền & Cài đặt"]
    FAB["Nút + Nhập nhanh<br/>(Có mặt mọi màn hình)"] --> Modal["Hộp thoại Thêm/Sửa<br/>(Chi | Thu | Chuyển ví)"]
```

### Màn hình 1: Tổng quan & Lịch tháng *(Trang chính)*
- **Thanh chọn tháng dương lịch:** `< Tháng 12 / 2026 >` kèm nút quay nhanh về `Tháng này`.
- **3 thẻ chỉ số (KPI Cards):**
  1. **Tổng Thu** (màu xanh lá)
  2. **Tổng Chi** (màu đỏ/cam)
  3. **Chênh lệch tháng (Thu − Chi)** + thanh tiến độ ngân sách tháng (nếu có cài hạn mức).
- **Lịch quan sát theo từng ngày (Calendar Heatmap):**
  - Lưới 7 cột (`T2` → `CN`), mỗi ô ngày hiển thị: số ngày, tổng thu (`+...`), tổng chi (`-...`) dạng rút gọn (`45k`, `1.2tr`).
  - **Thang màu mức chi theo ngày** (so với ngưỡng chi/ngày):
    - Trống / Xám nhạt: Không có chi tiêu trong ngày.
    - Xanh lá nhạt: Chi thấp (< 50% ngưỡng ngày).
    - Vàng nhạt: Chi trung bình (50% – 100% ngưỡng ngày).
    - Đỏ nhạt: Chi cao (> 100% ngưỡng ngày).
- **Khung chi tiết ngày đang chọn:**
  - *Desktop:* Hiển thị ngay bên phải Lịch (Split View).
  - *Mobile:* Hiển thị ngay bên dưới Lịch khi chạm vào bất kỳ ô ngày nào, kèm nút **`+ Thêm giao dịch ngày này`**.

### Màn hình 2: Sổ giao dịch *(Danh sách & Bộ lọc)*
- Hiển thị toàn bộ giao dịch trong tháng, gom nhóm theo từng ngày (mới nhất lên đầu), có tổng thu/chi riêng cho mỗi ngày.
- **Bộ lọc nhanh:**
  - Theo loại: `Tất cả` | `Chi tiêu` | `Thu nhập` | `Chuyển ví`.
  - Theo nguồn tiền (Tiền mặt / Ngân hàng / Ví điện tử...).
  - Theo danh mục & ô tìm kiếm theo ghi chú.
- Chạm vào từng dòng để **Sửa** hoặc **Xóa** giao dịch.

### Màn hình 3: Biểu đồ & Thống kê *(Analytics)*
- **Biểu đồ chi tiêu theo từng ngày (Ngày 01 → 31):** Biểu đồ cột (Bar Chart bằng `Recharts`) thể hiện tổng chi từng ngày, có thể bật thêm cột Thu hoặc đường trung bình chi/ngày để phát hiện ngay ngày chi đột biến.
- **Biểu đồ cơ cấu danh mục:** Biểu đồ tròn (Donut Chart) + bảng chi tiết tỷ trọng `%` và số tiền của từng danh mục (chuyển đổi qua lại giữa *Chi tiêu* và *Thu nhập*).
- **Tóm tắt nhanh cuối tháng:** Ngày chi nhiều nhất, Top 3 danh mục tốn tiền nhất, mức chi trung bình/ngày và so sánh tăng/giảm so với tháng trước.

### Màn hình 4: Nguồn tiền & Cài đặt *(Wallets & Settings)*
- **Tổng tài sản hiện có** = tổng số dư tất cả các ví đang hoạt động.
- **Thẻ từng nguồn tiền:** Hiển thị tên, loại ví, số dư hiện tại, nút *Chuyển tiền*, *Chỉnh sửa*, *Thêm nguồn tiền mới*.
- **Cài đặt hạn mức tháng & ngưỡng màu lịch:** Cho phép đặt hạn mức chi tháng và ngưỡng chi ngày (nếu bỏ trống ngưỡng ngày, tự lấy `Hạn mức tháng / Số ngày trong tháng`).
- **Quản lý danh mục:** Thêm, sửa tên/màu/icon danh mục Thu – Chi.

### Hộp thoại: Nhập nhanh giao dịch (`+`)
Thiết kế để ghi xong 1 khoản chi trong **dưới 5 giây**:
1. Chọn tab: **`Chi tiêu`** *(mặc định)* | **`Thu nhập`** | **`Chuyển ví`**.
2. **Số tiền:** Tự động định dạng `50.000 đ`, có các nút cộng nhanh (`+10k`, `+50k`, `+100k`, `+500k`).
3. **Ngày giao dịch:** Mặc định là ngày đang chọn trên Lịch (hoặc hôm nay).
4. **Nguồn tiền:** Chọn nhanh 1 chạm (nếu chọn `Chuyển ví` thì hiện *Ví nguồn → Ví đích*).
5. **Danh mục:** Lưới icon/nhãn chọn 1 chạm.
6. **Ghi chú:** Tùy chọn (VD: *"Cơm trưa"*, *"Đổ xăng"*).

---

## 3. Kiến trúc Mã nguồn & Lộ trình Chuyển đổi Local → Supabase

Để bạn thấy sản phẩm chạy ngay ở Giai đoạn 1 mà **không phải sửa lại giao diện** khi nối Supabase ở Giai đoạn 2, ta tách riêng tầng dữ liệu `src/services/dataService.js`:

```text
src/
├── components/
│   ├── layout/          # AppLayout, Sidebar (Desktop), BottomNav (Mobile), MonthSelector
│   ├── calendar/        # MonthCalendar, DayCell, DayDetailPanel
│   ├── transactions/    # TransactionModal, TransactionList, TransactionItem
│   ├── charts/          # DailyBarChart, CategoryDonutChart, MonthlyInsights
│   └── wallets/         # WalletCard, WalletModal, CategoryManager
├── pages/               # OverviewPage, TransactionsPage, AnalyticsPage, WalletsPage
├── services/            # dataService.js (GĐ1: localStorage -> GĐ2: Supabase client)
├── utils/               # formatters.js (VNĐ), dateUtils.js (tháng dương lịch), financeUtils.js
├── constants/           # defaults.js (ví & danh mục mặc định)
├── App.jsx
└── main.jsx
```

### Quy trình triển khai kế tiếp
1. **Khởi tạo dự án:** Cài đặt `React + Vite + Tailwind CSS + Recharts + Lucide Icons`.
2. **Xây dựng tầng dữ liệu & logic tính toán:** Tạo `dataService.js` (localStorage kèm dữ liệu mẫu tùy chọn) và bộ hàm tính số dư ví, gom nhóm ngày, màu lịch.
3. **Hoàn thiện 4 màn hình & Hộp thoại nhập nhanh:** Tối ưu giao diện đẹp, mượt cho cả màn hình máy tính và điện thoại.
4. **Kiểm thử trên trình duyệt:** Chạy thử các kịch bản thêm/sửa/xóa Thu – Chi – Chuyển ví và kiểm tra hiển thị trên cả kích thước PC & Mobile.
5. **Nâng cấp Giai đoạn 2 & 3 (sau khi bạn dùng thử thấy ưng):** Tạo dự án Supabase, chạy SQL tạo 4 bảng trên, nối Auth + đồng bộ đa thiết bị và triển khai PWA lên Vercel.
