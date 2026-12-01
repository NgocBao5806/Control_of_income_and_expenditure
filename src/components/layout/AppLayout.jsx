import {
  CalendarDots,
  ChartBar,
  CloudCheck,
  CloudSlash,
  CreditCard,
  ListBullets,
  Moon,
  Plus,
  SignIn,
  SignOut,
  Sun,
  Wallet,
} from '@phosphor-icons/react';
import { formatVND } from '../../utils/formatters';
import { MonthSelector } from './MonthSelector';

const NAV_ITEMS = [
  { id: 'overview', label: 'Lịch tháng', shortLabel: 'Lịch', icon: CalendarDots },
  { id: 'transactions', label: 'Sổ giao dịch', shortLabel: 'Giao dịch', icon: ListBullets },
  { id: 'analytics', label: 'Biểu đồ', shortLabel: 'Biểu đồ', icon: ChartBar },
  { id: 'debts', label: 'Khoản nợ', shortLabel: 'Khoản nợ', icon: CreditCard },
  { id: 'wallets', label: 'Nguồn tiền', shortLabel: 'Ví', icon: Wallet },
];

export function AppLayout({
  activeTab,
  onChangeTab,
  monthKey,
  onPrevMonth,
  onNextMonth,
  onResetMonth,
  totalAssets,
  totalDebtRemaining = 0,
  theme,
  onToggleTheme,
  onOpenAddModal,
  userEmail = null,
  syncStatus = 'local', // 'local' | 'synced' | 'syncing' | 'error'
  isSupabaseConfigured = false,
  onRequestAuth,
  onSignOut,
  children,
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-50">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex dark:border-slate-800 dark:bg-slate-900">
        {/* Brand */}
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 dark:border-slate-800">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs dark:bg-blue-600">
            <CalendarDots size={22} weight="duotone" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-slate-950 dark:text-white">
              Thu Chi Hằng Ngày
            </h1>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              Chu kỳ tháng dương lịch
            </p>
          </div>
        </div>

        {/* Primary CTA */}
        <div className="px-4 pt-5 pb-3">
          <button
            type="button"
            onClick={() => onOpenAddModal()}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:bg-blue-600 dark:hover:bg-blue-500 dark:focus-visible:ring-offset-slate-900"
          >
            <Plus size={18} weight="bold" aria-hidden="true" />
            <span>Thêm giao dịch</span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Điều hướng chính" className="flex-1 space-y-1 px-3 py-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs dark:bg-slate-800 dark:text-blue-400'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white'
                }`}
              >
                <Icon
                  size={20}
                  weight={isActive ? 'fill' : 'regular'}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Summary, Account Sync & Theme */}
        <div className="space-y-2.5 border-t border-slate-100 p-4 dark:border-slate-800">
          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Tổng số dư các ví
              </p>
              <p className="mt-0.5 text-lg font-bold tracking-tight text-slate-950 tabular-nums dark:text-white">
                {formatVND(totalAssets)}
              </p>
            </div>
            {totalDebtRemaining > 0 && (
              <button
                type="button"
                onClick={() => onChangeTab('debts')}
                className="flex w-full cursor-pointer items-center justify-between border-t border-slate-200/80 pt-2 text-left text-xs transition-colors hover:opacity-80 dark:border-slate-800"
              >
                <span className="font-medium text-slate-500 dark:text-slate-400">Tổng nợ</span>
                <span className="font-bold text-rose-700 tabular-nums dark:text-rose-400">
                  {formatVND(totalDebtRemaining)}
                </span>
              </button>
            )}
          </div>

          {/* Account & Sync Pill */}
          {userEmail ? (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3 py-2 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                  <CloudCheck size={14} weight="fill" aria-hidden="true" />
                  <span>{syncStatus === 'syncing' ? 'Đang đồng bộ...' : 'Cloud đã đồng bộ'}</span>
                </p>
                <p className="truncate text-[11px] text-slate-600 dark:text-slate-400" title={userEmail}>
                  {userEmail}
                </p>
              </div>
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  aria-label="Đăng xuất"
                  title="Đăng xuất"
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-rose-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400"
                >
                  <SignOut size={16} weight="bold" aria-hidden="true" />
                </button>
              )}
            </div>
          ) : isSupabaseConfigured && onRequestAuth ? (
            <button
              type="button"
              onClick={onRequestAuth}
              className="flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300"
            >
              <SignIn size={15} weight="bold" aria-hidden="true" />
              <span>Đăng nhập đồng bộ Cloud</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2 text-[11px] font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
              <CloudSlash size={14} weight="duotone" aria-hidden="true" />
              <span>Đang lưu cục bộ trên máy</span>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-10 w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <span>{theme === 'dark' ? 'Chế độ tối' : 'Chế độ sáng'}</span>
            {theme === 'dark' ? (
              <Sun size={18} weight="duotone" className="text-amber-400" aria-hidden="true" />
            ) : (
              <Moon size={18} weight="duotone" className="text-slate-600" aria-hidden="true" />
            )}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top Bar (Sticky with iOS safe-area top inset) */}
        <header className="pt-safe sticky top-0 z-20 border-b border-slate-200/90 bg-slate-50/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2.5 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-blue-600">
                <CalendarDots size={19} weight="duotone" aria-hidden="true" />
              </div>
              <span className="text-sm font-bold tracking-tight text-slate-950 dark:text-white">
                Thu Chi
              </span>
            </div>

            <div className="hidden lg:block">
              <h2 className="text-lg font-bold tracking-tight text-slate-950 dark:text-white">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {activeTab !== 'wallets' && (
                <MonthSelector
                  monthKey={monthKey}
                  onPrev={onPrevMonth}
                  onNext={onNextMonth}
                  onResetToday={onResetMonth}
                  compact
                />
              )}

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 lg:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {theme === 'dark' ? (
                  <Sun size={19} weight="duotone" className="text-amber-400" aria-hidden="true" />
                ) : (
                  <Moon size={19} weight="duotone" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Page Content — extra bottom padding on mobile so BottomNav never hides content */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-4 pb-28 sm:px-6 sm:pt-6 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Floating Quick-Add Button */}
      <button
        type="button"
        onClick={() => onOpenAddModal()}
        aria-label="Thêm giao dịch mới"
        className="fixed right-4 bottom-20 z-30 flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl bg-blue-700 text-white shadow-lg shadow-blue-900/25 transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 lg:hidden dark:bg-blue-600 dark:shadow-black/40"
      >
        <Plus size={26} weight="bold" aria-hidden="true" />
      </button>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Điều hướng di động"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden dark:border-slate-800 dark:bg-slate-900/95"
      >
        <div className="grid grid-cols-5 px-1 pt-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[48px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'text-blue-700 dark:text-blue-400'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon
                  size={22}
                  weight={isActive ? 'fill' : 'regular'}
                  aria-hidden="true"
                />
                <span className="truncate">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
