# Thiết Kế Giai Đoạn 2 — Cloud Database, Đăng Nhập & Đồng Bộ Đa Thiết Bị (Supabase)

Tài liệu này thiết kế chi tiết kiến trúc **Giai đoạn 2** để nâng cấp ứng dụng từ lưu cục bộ (`localStorage`) lên **Supabase (PostgreSQL + Auth + Realtime)**, giúp dữ liệu thu chi, nguồn tiền và khoản nợ **đồng bộ tức thì giữa Máy tính và Điện thoại** mà vẫn an toàn tuyệt đối.

---

## 1. Kiến trúc tổng thể (Dual-Mode: Local Fallback + Supabase Cloud)

Để ứng dụng luôn chạy mượt kể cả khi chưa cấu hình biến môi trường hoặc đang phát triển trên máy, ta áp dụng kiến trúc **2 chế độ tự động**:

```mermaid
flowchart TD
    UI["Giao diện React<br/>(App.jsx & 5 trang chức năng)"] --> Check{"Đã cấu hình<br/>.env Supabase?"}
    Check -- "Chưa" --> Local["dataService.js<br/>(LocalStorage — Chế độ dùng thử cục bộ)"]
    Check -- "Đã cấu hình" --> Auth{"Người dùng đã<br/>đăng nhập?"}
    Auth -- "Chưa" --> AuthPage["AuthPage.jsx<br/>(Đăng nhập / Đăng ký)"]
    Auth -- "Đã đăng nhập" --> Cloud["supabaseService.js<br/>(PostgreSQL + RLS + Realtime)"]
    Cloud <--> DB[("Supabase Cloud<br/>Region: Singapore")]
    PC["Máy tính (Browser)"] <--> DB
    Phone["Điện thoại (PWA)"] <--> DB
```

### Nguyên tắc thiết kế quan trọng
- **Optimistic UI (Phản hồi tức thì):** Khi thêm/sửa/xóa giao dịch trên điện thoại, giao diện cập nhật ngay lập tức, đồng thời gửi yêu cầu lưu lên Supabase ở nền. Nếu mất kết nối mạng, hiển thị thông báo rõ ràng và hoàn tác để tránh lệch dữ liệu.
- **Realtime Sync:** Sử dụng `supabase.channel()` lắng nghe thay đổi bảng theo `user_id`. Ghi 1 ly cà phê trên điện thoại → màn hình máy tính tự động cập nhật trong ~1 giây mà không cần tải lại trang.
- **Tương thích 100% Giai đoạn 1:** Giữ nguyên toàn bộ 5 trang (Lịch ngày/tuần, Sổ giao dịch, Biểu đồ ngày/tuần, Khoản nợ, Nguồn tiền & Cài đặt) mà không phải viết lại giao diện.

---

## 2. Thiết kế Cơ sở dữ liệu PostgreSQL trên Supabase (6 Bảng)

Toàn bộ các tính năng đã hoàn thiện ở Giai đoạn 1 (bao gồm **Ngân hàng/Ví điện tử**, **Giờ giao dịch**, **Khoản nợ & Trả nợ hàng tháng**, **Xóa theo ngày/tháng/năm**) được ánh xạ sang **6 bảng chuẩn hóa**:

```mermaid
erDiagram
    AUTH_USERS ||--o{ WALLETS : "1..n"
    AUTH_USERS ||--o{ CATEGORIES : "1..n"
    AUTH_USERS ||--o{ TRANSACTIONS : "1..n"
    AUTH_USERS ||--o{ MONTHLY_BUDGETS : "1..n"
    AUTH_USERS ||--o{ DEBTS : "1..n"
    AUTH_USERS ||--o{ DEBT_PAYMENTS : "1..n"
    WALLETS ||--o{ TRANSACTIONS : "wallet_id / to_wallet_id"
    CATEGORIES ||--o{ TRANSACTIONS : "category_id"
    DEBTS ||--o{ DEBT_PAYMENTS : "debt_id"
    TRANSACTIONS ||--o| DEBT_PAYMENTS : "transaction_id (optional)"
```

### Chi tiết từng bảng & Chỉ mục (Indexes)

| Bảng | Các cột chính | Ràng buộc & Index quan trọng |
| :--- | :--- | :--- |
| `wallets` | `id (uuid PK)`, `user_id (uuid FK)`, `name`, `type`, `provider`, `initial_balance (bigint)`, `color`, `icon`, `is_archived`, `created_at` | `type in ('cash','bank','e_wallet','other')`, Index `(user_id)` |
| `categories` | `id (uuid PK)`, `user_id (uuid FK)`, `name`, `type`, `icon`, `color`, `sort_order`, `created_at` | `type in ('income','expense')`, Index `(user_id, type)` |
| `transactions` | `id (uuid PK)`, `user_id (uuid FK)`, `type`, `amount (bigint)`, `transaction_date (date)`, `transaction_time (text)`, `wallet_id`, `to_wallet_id`, `category_id`, `note`, `created_at` | `amount > 0`, Index `(user_id, transaction_date DESC)` để truy vấn nhanh theo ngày/tuần/tháng/năm |
| `monthly_budgets` | `id (uuid PK)`, `user_id (uuid FK)`, `month (text 'YYYY-MM')`, `expense_limit (bigint)`, `daily_warning_threshold (bigint)`, `note`, `created_at` | `UNIQUE (user_id, month)` |
| `debts` | `id (uuid PK)`, `user_id (uuid FK)`, `name`, `source_type`, `provider`, `total_amount (bigint)`, `initial_paid (bigint)`, `monthly_payment (bigint)`, `due_day (int 1..31)`, `color`, `note`, `created_at` | `source_type in ('bank','e_wallet','other')`, Index `(user_id)` |
| `debt_payments` | `id (uuid PK)`, `user_id (uuid FK)`, `debt_id (FK cascade)`, `amount (bigint)`, `payment_date (date)`, `wallet_id`, `transaction_id (FK set null)`, `note`, `created_at` | Index `(user_id, payment_date DESC)` & `(debt_id)` |

### Bảo mật tuyệt đối bằng Row Level Security (RLS)

> [!IMPORTANT]
> Vì Frontend gọi trực tiếp Supabase bằng `VITE_SUPABASE_ANON_KEY`, bảo mật dữ liệu tài chính cá nhân được đảm bảo 100% ở tầng Database nhờ **RLS**:
> - Bật `ENABLE ROW LEVEL SECURITY` trên **cả 6 bảng**.
> - Mỗi bảng đều có Policy: `auth.uid() = user_id` cho mọi thao tác `SELECT`, `INSERT`, `UPDATE`, `DELETE`.
> - Ngay cả khi ai đó có key công khai của ứng dụng, họ cũng **không thể đọc hoặc sửa bất kỳ dòng dữ liệu nào** của tài khoản khác.

---

## 3. Luồng Xác thực (Auth) & Giao diện Đăng nhập

### 3.1. Phương thức đăng nhập
- **Chính (Ưu tiên GĐ 2):** **Email + Mật khẩu** (Đăng ký, Đăng nhập, Quên mật khẩu / đổi mật khẩu). Đơn giản, không phải cấu hình Google Cloud Console phức tạp.
- **Mở rộng tùy chọn:** Đăng nhập bằng **Google** (có thể bật thêm trong Supabase Dashboard sau này chỉ với 1 nút gạt).

### 3.2. Thiết kế màn hình `AuthPage.jsx`
Tuân thủ đúng `MASTER.md` (Minimalism & Swiss Style + hỗ trợ Light/Dark mode + chuẩn Accessibility):
- Thẻ đăng nhập căn giữa, nền sạch, tiêu đề rõ ràng (*"Quản Lý Thu Chi — Đồng bộ máy tính & điện thoại"*).
- Chuyển tab mượt giữa **Đăng nhập** và **Đăng ký tài khoản mới**.
- Hỗ trợ trình quản lý mật khẩu (`autoComplete="email"`, `autoComplete="current-password"` / `"new-password"`) và cho phép dán mật khẩu.
- Báo lỗi tiếng Việt dễ hiểu (VD: sai email/mật khẩu, email đã tồn tại, mật khẩu dưới 6 ký tự).
- Có nút phụ **"Tiếp tục dùng cục bộ trên máy này (không cần tài khoản)"** nếu người dùng muốn xem thử nhanh.

### 3.3. Khu vực Tài khoản & Trạng thái đồng bộ trong App
- **Sidebar (Desktop) & Trang Nguồn tiền / Cài đặt:**
  - Hiển thị email đang đăng nhập.
  - Badge trạng thái đồng bộ:
    - Chấm xanh lá: `Đã đồng bộ Cloud`
    - Xoay nhẹ xanh dương: `Đang đồng bộ...`
    - Chấm vàng: `Chế độ cục bộ (chưa đăng nhập)`
  - Nút **Làm mới dữ liệu** và nút **Đăng xuất**.

---

## 4. Luồng Chuyển Dữ Liệu từ Máy Lên Cloud (Local → Supabase Migration)

Khi bạn đăng nhập lần đầu vào một tài khoản mới tạo (Cloud chưa có dữ liệu) nhưng trên trình duyệt hiện có dữ liệu từ Giai đoạn 1:

```mermaid
flowchart LR
    Login["Đăng nhập thành công"] --> CheckCloud{"Tài khoản Cloud<br/>đã có dữ liệu?"}
    CheckCloud -- "Đã có" --> LoadCloud["Tải dữ liệu từ Cloud<br/>(ưu tiên Cloud)"]
    CheckCloud -- "Trống" --> CheckLocal{"LocalStorage<br/>có dữ liệu cũ?"}
    CheckLocal -- "Không" --> Seed["Khởi tạo 3 ví &<br/>13 danh mục mặc định"]
    CheckLocal -- "Có" --> Prompt["Hiện hộp thoại MigrateLocalModal"]
    Prompt -- "Đồng bộ lên Cloud" --> MapUUID["Ánh xạ ID cũ → UUID mới<br/>giữ nguyên mọi liên kết"]
    MapUUID --> Upload["Ghi lần lượt:<br/>Wallets → Categories → Transactions<br/>→ Budgets → Debts → DebtPayments"]
    Prompt -- "Bắt đầu sổ mới" --> Seed
```

- **An toàn dữ liệu:** Toàn bộ liên kết `wallet_id`, `to_wallet_id`, `category_id`, `debt_id`, `transaction_id` được ánh xạ sang `UUID` mới qua bảng map tạm nên **không bao giờ gãy liên kết khóa ngoại**.

---

## 5. Xử lý Xóa Theo Ngày / Tháng / Năm trên Supabase

Thao tác **Xóa theo ngày / tháng / năm** đã làm ở Giai đoạn 1 sẽ ánh xạ thẳng sang câu lệnh Supabase cực nhanh và gọn:
- **Theo ngày (`YYYY-MM-DD`):** `.delete().eq('transaction_date', value)`
- **Theo tháng (`YYYY-MM`):** `.delete().gte('transaction_date', 'YYYY-MM-01').lte('transaction_date', 'YYYY-MM-31')` (tính đúng ngày cuối tháng `28/29/30/31`)
- **Theo năm (`YYYY`):** `.delete().gte('transaction_date', 'YYYY-01-01').lte('transaction_date', 'YYYY-12-31')`
- Nếu người dùng tick chọn xóa cả lịch sử trả nợ → chạy truy vấn tương tự trên bảng `debt_payments` theo `payment_date`.

---

## 6. Cấu trúc tệp dự kiến sẽ thêm ở Giai đoạn 2

```text
supabase/
└── schema.sql                       # File SQL đầy đủ 6 bảng + Index + RLS (chạy 1 lần)
.env.example                         # Mẫu biến môi trường cho dự án
src/
├── lib/
│   └── supabaseClient.js            # Khởi tạo Supabase client an toàn từ import.meta.env
├── services/
│   ├── dataService.js               # Giữ nguyên cho chế độ LocalStorage
│   └── supabaseService.js           # Tầng gọi API Supabase (CRUD, Bulk Delete, Realtime, Migration)
└── components/
    └── auth/
        ├── AuthPage.jsx             # Màn hình Đăng nhập / Đăng ký
        └── MigrateLocalModal.jsx    # Hộp thoại chuyển dữ liệu Local -> Cloud lần đầu
```

---

## 7. Hướng dẫn thiết lập Supabase (Cho bạn thao tác trong ~5 phút)

1. Truy cập https://supabase.com → Đăng nhập bằng GitHub → Bấm **New Project**.
2. Đặt tên dự án (VD: `control-income-expenditure`), đặt Database Password, chọn Region **Southeast Asia (Singapore)** (độ trễ thấp nhất tại Việt Nam) → bấm **Create new project**.
3. Chờ ~1 phút tạo xong → vào **SQL Editor** → tạo query mới → dán toàn bộ nội dung file `supabase/schema.sql` (tôi sẽ tạo sẵn) → bấm **Run**.
4. Vào **Project Settings → API** (hoặc **Connect → App Frameworks → Vite**):
   - Copy **Project URL** (`https://xxxx.supabase.co`)
   - Copy **anon public key** (`eyJ...` hoặc `sb_publishable_...`)
5. Tạo file `.env.local` ở thư mục gốc dự án (file này đã nằm trong `.gitignore`, không bị đẩy lên GitHub):
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
6. *(Gợi ý khi dùng cá nhân)* Vào **Authentication → Providers → Email**, có thể tắt **Confirm email** nếu muốn đăng ký xong vào app ngay không cần bấm link xác nhận qua hòm thư.
7. *(Để dùng nút **Tiếp tục với Google**)*:
   - Vào **Google Cloud Console** → *APIs & Services → Credentials → Create OAuth client ID (Web application)*.
   - Thêm Authorized redirect URI từ Supabase: `https://<your-project-id>.supabase.co/auth/v1/callback`.
   - Copy **Client ID** và **Client Secret** dán vào **Supabase Dashboard → Authentication → Providers → Google → Enable**.
   - Trong **Authentication → URL Configuration**, đặt **Site URL** là `http://localhost:5173` (và sau này thêm link Vercel ở Giai đoạn 3 vào **Redirect URLs**).

---

## 8. Lộ trình triển khai code Giai đoạn 2

1. Cài đặt `@supabase/supabase-js` và tạo `supabase/schema.sql` + `.env.example`.
2. Xây dựng `supabaseClient.js` và `supabaseService.js` (đầy đủ 6 bảng + Realtime + Bulk Delete + Migration).
3. Xây dựng `AuthPage.jsx` và `MigrateLocalModal.jsx` theo đúng `MASTER.md`.
4. Tích hợp vào `App.jsx` & `AppLayout.jsx` (hiển thị trạng thái đồng bộ, tài khoản, đăng xuất, fallback Local khi chưa có `.env.local`).
5. Kiểm thử cả 2 chế độ: chưa có `.env.local` (Local) và đã nối Supabase (Cloud + Realtime giữa 2 tab/thiết bị).
