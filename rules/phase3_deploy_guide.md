# Hướng Dẫn Giai Đoạn 3 — Đóng Gói PWA & Phát Hành Lên Vercel (Miễn Phí)

Ứng dụng của bạn đã được đóng gói **PWA hoàn chỉnh** (`vite-plugin-pwa`, Service Worker tự động cập nhật, bộ icon PNG chuẩn Android `192/512` & iPhone `180`, tách bundle tải nhanh trên 4G và file `vercel.json`).

Chỉ cần làm đúng **4 bước (~3 phút)** sau là bạn có đường link HTTPS chạy vĩnh viễn trên cả **máy tính** lẫn **điện thoại**:

---

## Bước 1: Đẩy mã nguồn lên GitHub

Kiểm tra nhanh `git status` (lưu ý: file `.env.local` **đã nằm trong `.gitignore`** nên tuyệt đối không bị đẩy lên GitHub):

```bash
git add .
git commit -m "Complete Phase 1-3: Finance tracker, Supabase sync & PWA"
git push origin main
```

---

## Bước 2: Deploy miễn phí lên Vercel

1. Truy cập https://vercel.com → **Log in with GitHub**.
2. Bấm **Add New... → Project** → chọn repository `Control_of_income_and_expenditure` → bấm **Import**.
3. Framework Preset sẽ tự nhận diện là **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
4. Mở mục **Environment Variables** và thêm đúng 2 biến từ file `.env.local` trên máy bạn:
   - `VITE_SUPABASE_URL` = `https://eymgvdwjsfdbtmhtdgqf.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = *(key `sb_publishable_...` của bạn)*
5. Bấm **Deploy** và chờ ~1 phút → Vercel sẽ cấp cho bạn 1 đường link dạng:
   ```text
   https://<ten-project-cua-ban>.vercel.app
   ```

---

## Bước 3: Thêm link Vercel vào Supabase & Google Cloud (để Đăng nhập Google chạy trên điện thoại)

Sau khi có link Vercel (giả sử là `https://thu-chi-cua-ban.vercel.app`):

1. **Trên Supabase Dashboard → Authentication → URL Configuration:**
   - **Site URL:** đổi thành `https://thu-chi-cua-ban.vercel.app`
   - **Redirect URLs:** giữ `http://localhost:5173/**` và bấm **Add URL** thêm:
     ```text
     https://thu-chi-cua-ban.vercel.app/**
     ```
   - Bấm **Save**.

2. **Trên Google Cloud Console → Google Auth Platform → Clients → chọn Web Client của bạn:**
   - Mục **Authorized JavaScript origins:** bấm **+ Add URI** thêm:
     ```text
     https://thu-chi-cua-ban.vercel.app
     ```
   - *(Authorized redirect URIs vẫn giữ nguyên `https://eymgvdwjsfdbtmhtdgqf.supabase.co/auth/v1/callback`, không cần đổi!)*
   - Bấm **Save**.

---

## Bước 4: Cài icon ứng dụng lên màn hình chính Điện thoại

- **Trên Android (Chrome):**
  1. Mở link Vercel của bạn trên Chrome → Đăng nhập bằng Google hoặc Email.
  2. Bấm thanh gợi ý *"Cài đặt ứng dụng"* (hoặc vào tab **Ví → Cài ứng dụng ngay**, hoặc menu `⋮` → **Thêm vào màn hình chính**).
- **Trên iPhone / iPad (Safari):**
  1. Mở link Vercel bằng trình duyệt **Safari**.
  2. Bấm nút **Chia sẻ (Share)** ở thanh dưới cùng → chọn **Thêm vào MH chính (Add to Home Screen)** → bấm **Thêm**.
  3. Từ nay bạn bấm thẳng icon **Thu Chi** trên màn hình chính để mở toàn màn hình như app thật, ghi chi tiêu trên điện thoại là máy tính tự cập nhật ngay lập tức!
