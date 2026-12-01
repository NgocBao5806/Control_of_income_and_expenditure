-- ============================================================================
-- Control of Income and Expenditure — Phase 2 Supabase Schema (PostgreSQL + RLS)
-- ============================================================================
-- Hướng dẫn: Mở Supabase Dashboard -> SQL Editor -> New query -> Dán toàn bộ -> Run.
-- Script an toàn để chạy lại (idempotent).

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. WALLETS (Nguồn tiền: Tiền mặt, Ngân hàng, Ví điện tử)
-- ----------------------------------------------------------------------------
create table if not exists public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('cash', 'bank', 'e_wallet', 'other')),
  provider text not null default '',
  initial_balance bigint not null default 0,
  color text not null default '#1D4ED8',
  icon text not null default 'wallet',
  is_archived boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_wallets_user on public.wallets (user_id);

-- ----------------------------------------------------------------------------
-- 2. CATEGORIES (Danh mục Thu nhập & Chi tiêu)
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('income', 'expense')),
  icon text not null default 'dots-three-circle',
  color text not null default '#64748B',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_categories_user_type on public.categories (user_id, type);

-- ----------------------------------------------------------------------------
-- 3. TRANSACTIONS (Giao dịch Thu / Chi / Chuyển ví)
-- ----------------------------------------------------------------------------
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('income', 'expense', 'transfer')),
  amount bigint not null check (amount > 0),
  transaction_date date not null,
  transaction_time text,
  wallet_id uuid not null references public.wallets(id) on delete restrict,
  to_wallet_id uuid references public.wallets(id) on delete restrict,
  category_id uuid references public.categories(id) on delete set null,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_transactions_user_date
  on public.transactions (user_id, transaction_date desc);

-- ----------------------------------------------------------------------------
-- 4. MONTHLY_BUDGETS (Hạn mức chi tiêu tháng & ngưỡng cảnh báo màu lịch)
-- ----------------------------------------------------------------------------
create table if not exists public.monthly_budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  month text not null check (month ~ '^\d{4}-\d{2}$'),
  expense_limit bigint not null default 0,
  daily_warning_threshold bigint not null default 0,
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, month)
);

-- ----------------------------------------------------------------------------
-- 5. DEBTS (Khoản nợ ngân hàng, thẻ tín dụng, ví trả sau, trả góp)
-- ----------------------------------------------------------------------------
create table if not exists public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  source_type text not null check (source_type in ('bank', 'e_wallet', 'other')),
  provider text not null default '',
  total_amount bigint not null check (total_amount > 0),
  initial_paid bigint not null default 0 check (initial_paid >= 0),
  monthly_payment bigint not null default 0 check (monthly_payment >= 0),
  due_day integer check (due_day is null or (due_day >= 1 and due_day <= 31)),
  color text not null default '#1D4ED8',
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_debts_user on public.debts (user_id);

-- ----------------------------------------------------------------------------
-- 6. DEBT_PAYMENTS (Lịch sử trả nợ từng kỳ)
-- ----------------------------------------------------------------------------
create table if not exists public.debt_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  debt_id uuid not null references public.debts(id) on delete cascade,
  amount bigint not null check (amount > 0),
  payment_date date not null,
  wallet_id uuid references public.wallets(id) on delete set null,
  transaction_id uuid references public.transactions(id) on delete set null,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_debt_payments_user_date
  on public.debt_payments (user_id, payment_date desc);
create index if not exists idx_debt_payments_debt
  on public.debt_payments (debt_id);

-- ----------------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY (RLS) & GRANTS — Chỉ chủ tài khoản được truy cập dữ liệu
-- ----------------------------------------------------------------------------
grant usage on schema public to authenticated;
grant select, insert, update, delete on
  public.wallets,
  public.categories,
  public.transactions,
  public.monthly_budgets,
  public.debts,
  public.debt_payments
to authenticated;

alter table public.wallets enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.monthly_budgets enable row level security;
alter table public.debts enable row level security;
alter table public.debt_payments enable row level security;

-- Wallets policy
drop policy if exists "wallets_owner_all" on public.wallets;
create policy "wallets_owner_all" on public.wallets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Categories policy
drop policy if exists "categories_owner_all" on public.categories;
create policy "categories_owner_all" on public.categories
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Transactions policy
drop policy if exists "transactions_owner_all" on public.transactions;
create policy "transactions_owner_all" on public.transactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Monthly budgets policy
drop policy if exists "monthly_budgets_owner_all" on public.monthly_budgets;
create policy "monthly_budgets_owner_all" on public.monthly_budgets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Debts policy
drop policy if exists "debts_owner_all" on public.debts;
create policy "debts_owner_all" on public.debts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Debt payments policy
drop policy if exists "debt_payments_owner_all" on public.debt_payments;
create policy "debt_payments_owner_all" on public.debt_payments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 8. REALTIME PUBLICATION — Tự động đồng bộ giữa Máy tính & Điện thoại
-- ----------------------------------------------------------------------------
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'wallets',
    'categories',
    'transactions',
    'monthly_budgets',
    'debts',
    'debt_payments'
  ] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    exception when duplicate_object then
      null;
    end;
  end loop;
end $$;
