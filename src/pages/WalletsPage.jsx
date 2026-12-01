import { useEffect, useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowsLeftRight,
  CloudCheck,
  DownloadSimple,
  Key,
  PencilSimple,
  Plus,
  SignIn,
  SignOut,
  SlidersHorizontal,
  Trash,
} from '@phosphor-icons/react';
import { DynamicIcon } from '../components/common/IconRenderer';
import { PwaInstallCard } from '../components/common/PwaInstallCard';
import { WalletModal } from '../components/wallets/WalletModal';
import {
  CATEGORY_ICON_OPTIONS,
  COLOR_SWATCHES,
  WALLET_TYPES,
} from '../constants/defaults';
import { formatMonthLabel } from '../utils/dateUtils';
import { formatInputNumber, formatVND, parseAmountInput } from '../utils/formatters';

export function WalletsPage({
  monthKey,
  wallets,
  walletBalances,
  usedWalletIds,
  totalAssets,
  categories,
  currentBudget,
  onSaveWallet,
  onArchiveWallet,
  onOpenTransfer,
  onSaveBudget,
  onAddCategory,
  onDeleteCategory,
  onOpenDeletePeriod,
  onExportJSON,
  onResetEmpty,
  onResetSample,
  userEmail = null,
  isSupabaseConfigured = false,
  syncStatus = 'local',
  onRefreshCloud,
  onRequestAuth,
  onUpdatePassword,
  onSignOut,
}) {
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [editingWallet, setEditingWallet] = useState(null);
  const [defaultWalletType, setDefaultWalletType] = useState('bank');
  const [walletGroupFilter, setWalletGroupFilter] = useState('all'); // 'all' | 'cash' | 'bank' | 'e_wallet' | 'other'
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Monthly budget form state
  const [limitText, setLimitText] = useState('');
  const [dailyThresholdText, setDailyThresholdText] = useState('');
  const [budgetSavedNote, setBudgetSavedNote] = useState(false);

  // New category quick form
  const [catName, setCatName] = useState('');
  const [catType, setCatType] = useState('expense');
  const [catIcon, setCatIcon] = useState('coffee');
  const [catColor, setCatColor] = useState('#0D9488');

  useEffect(() => {
    setLimitText(currentBudget?.expense_limit ? formatInputNumber(currentBudget.expense_limit) : '');
    setDailyThresholdText(
      currentBudget?.daily_warning_threshold
        ? formatInputNumber(currentBudget.daily_warning_threshold)
        : ''
    );
  }, [currentBudget, monthKey]);

  const activeWallets = wallets.filter((w) => !w.is_archived);
  const typeLabelMap = Object.fromEntries(WALLET_TYPES.map((t) => [t.value, t.label]));

  // Hide empty placeholder generic "Ngân hàng" / "Ví điện tử" from individual cards
  // so the top summary group cards act as the true totals of individual banks & e-wallets.
  const isUnusedGenericGroupWallet = (w) => {
    const normalized = (w.name || '').trim().toLowerCase();
    const isGenericName =
      (w.type === 'bank' && normalized === 'ngân hàng' && !w.provider) ||
      (w.type === 'e_wallet' && normalized === 'ví điện tử' && !w.provider);
    if (!isGenericName) return false;
    const bal = walletBalances[w.id] ?? w.initial_balance ?? 0;
    const hasTx = usedWalletIds ? usedWalletIds.has(w.id) : false;
    return Number(w.initial_balance || 0) === 0 && Number(bal) === 0 && !hasTx;
  };

  const individualWallets = activeWallets.filter((w) => !isUnusedGenericGroupWallet(w));

  const groupSummaries = [
    {
      type: 'cash',
      title: 'Tổng Tiền mặt',
      icon: 'money',
      color: '#059669',
      addLabel: 'Thêm ví tiền mặt',
    },
    {
      type: 'bank',
      title: 'Tổng Ngân hàng',
      icon: 'bank',
      color: '#1D4ED8',
      addLabel: 'Thêm ngân hàng',
    },
    {
      type: 'e_wallet',
      title: 'Tổng Ví điện tử',
      icon: 'device-mobile',
      color: '#0284C7',
      addLabel: 'Thêm ví điện tử',
    },
  ].map((group) => {
    const members = activeWallets.filter((w) => w.type === group.type);
    const visibleMembers = individualWallets.filter((w) => w.type === group.type);
    const total = members.reduce((sum, w) => sum + (walletBalances[w.id] ?? w.initial_balance ?? 0), 0);
    return {
      ...group,
      total,
      members: visibleMembers,
    };
  });

  const filteredIndividualWallets = individualWallets.filter((w) =>
    walletGroupFilter === 'all' ? true : w.type === walletGroupFilter
  );

  const openAddWalletOfType = (targetType = 'bank') => {
    setEditingWallet(null);
    setDefaultWalletType(targetType);
    setWalletModalOpen(true);
  };

  const handleBudgetSubmit = (e) => {
    e.preventDefault();
    onSaveBudget({
      month: monthKey,
      expense_limit: parseAmountInput(limitText),
      daily_warning_threshold: parseAmountInput(dailyThresholdText),
    });
    setBudgetSavedNote(true);
    setTimeout(() => setBudgetSavedNote(false), 2200);
  };

  const handleCategorySubmit = (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    onAddCategory({
      name: catName.trim(),
      type: catType,
      icon: catIcon,
      color: catColor,
    });
    setCatName('');
  };

  return (
    <div className="space-y-6">
      {/* Total Assets Hero Banner */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-white shadow-sm sm:p-6 dark:border-slate-700">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tổng số dư tất cả nguồn tiền
            </p>
            <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
              {formatVND(totalAssets)}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Đang theo dõi {individualWallets.length} nguồn tiền chi tiết
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenTransfer}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <ArrowsLeftRight size={17} weight="bold" aria-hidden="true" />
              <span>Chuyển tiền giữa ví</span>
            </button>
            <button
              type="button"
              onClick={() => openAddWalletOfType('bank')}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <Plus size={17} weight="bold" aria-hidden="true" />
              <span>Thêm nguồn tiền</span>
            </button>
          </div>
        </div>
      </section>

      {/* Group Summary Cards: Tiền mặt / Tổng Ngân hàng / Tổng Ví điện tử */}
      <section aria-label="Tổng hợp theo nhóm nguồn tiền">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
              Tổng hợp theo nhóm nguồn tiền
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tự động cộng tổng các ngân hàng lẻ và ví điện tử lẻ · Chạm vào từng nhóm để lọc bên dưới
            </p>
          </div>
          {walletGroupFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setWalletGroupFilter('all')}
              className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/60"
            >
              Hiện tất cả
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {groupSummaries.map((group) => {
            const isSelected = walletGroupFilter === group.type;
            return (
              <div
                key={group.type}
                role="button"
                tabIndex={0}
                onClick={() =>
                  setWalletGroupFilter((prev) => (prev === group.type ? 'all' : group.type))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setWalletGroupFilter((prev) => (prev === group.type ? 'all' : group.type));
                  }
                }}
                className={`flex cursor-pointer flex-col justify-between rounded-2xl border bg-white p-4 shadow-xs transition-all hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-slate-900 ${
                  isSelected
                    ? 'border-blue-600 ring-1 ring-blue-600 dark:border-blue-400 dark:ring-blue-400'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
                      style={{ backgroundColor: group.color }}
                    >
                      <DynamicIcon name={group.icon} size={22} weight="duotone" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-950 dark:text-white">{group.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {group.members.length > 0
                          ? `${group.members.length} tài khoản lẻ`
                          : 'Chưa thêm tài khoản lẻ'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openAddWalletOfType(group.type);
                    }}
                    aria-label={group.addLabel}
                    title={group.addLabel}
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-400 dark:hover:text-blue-300"
                  >
                    <Plus size={16} weight="bold" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Tổng số dư nhóm</p>
                  <p
                    className={`mt-0.5 text-xl font-bold tabular-nums ${
                      group.total < 0
                        ? 'text-rose-700 dark:text-rose-400'
                        : 'text-slate-950 dark:text-white'
                    }`}
                  >
                    {formatVND(group.total)}
                  </p>
                  <p className="mt-1 truncate text-[11px] text-slate-400">
                    {group.members.length > 0
                      ? group.members.map((m) => m.name).join(' · ')
                      : `Bấm + để ${group.addLabel.toLowerCase()}`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Individual Wallets Grid */}
      <section aria-label="Chi tiết từng nguồn tiền">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
            Chi tiết từng nguồn tiền
            {walletGroupFilter !== 'all' ? ` (${typeLabelMap[walletGroupFilter]})` : ''}
          </h3>
          <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
            {filteredIndividualWallets.length} nguồn tiền
          </span>
        </div>

        {filteredIndividualWallets.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Chưa có tài khoản lẻ nào trong nhóm này
            </p>
            <button
              type="button"
              onClick={() => openAddWalletOfType(walletGroupFilter === 'all' ? 'bank' : walletGroupFilter)}
              className="mt-3 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <Plus size={15} weight="bold" aria-hidden="true" />
              <span>Thêm ngay</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filteredIndividualWallets.map((w) => {
              const bal = walletBalances[w.id] ?? w.initial_balance;
              return (
                <div
                  key={w.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-2xs"
                        style={{ backgroundColor: w.color }}
                      >
                        <DynamicIcon name={w.icon} size={22} weight="duotone" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-950 dark:text-white">{w.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {typeLabelMap[w.type] || 'Khác'}
                          {w.provider && w.provider !== w.name ? ` · ${w.provider}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingWallet(w);
                          setWalletModalOpen(true);
                        }}
                        aria-label={`Sửa ví ${w.name}`}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-blue-700 dark:text-slate-400 dark:hover:bg-slate-800"
                      >
                        <PencilSimple size={16} weight="bold" aria-hidden="true" />
                      </button>
                      {activeWallets.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onArchiveWallet(w)}
                          aria-label={`Ẩn ví ${w.name}`}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 dark:text-slate-400 dark:hover:bg-rose-950/60"
                        >
                          <Trash size={16} weight="bold" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Số dư hiện tại</p>
                    <p
                      className={`mt-0.5 text-xl font-bold tabular-nums ${
                        bal < 0 ? 'text-rose-700 dark:text-rose-400' : 'text-slate-950 dark:text-white'
                      }`}
                    >
                      {formatVND(bal)}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
                      Số dư ban đầu: {formatVND(w.initial_balance)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Budget & Heatmap Threshold + Category Manager */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Monthly Budget Settings */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={20} weight="duotone" className="text-blue-700 dark:text-blue-400" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-950 sm:text-base dark:text-white">
              Hạn mức & Màu lịch ({formatMonthLabel(monthKey)})
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Cài đặt hạn mức tháng và ngưỡng cảnh báo mỗi ngày để lịch tự động đổi màu xanh / vàng / đỏ.
          </p>

          <form onSubmit={handleBudgetSubmit} className="mt-4 space-y-4">
            <div>
              <label htmlFor="budget-limit" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Hạn mức chi tiêu cả tháng (VNĐ)
              </label>
              <input
                id="budget-limit"
                type="text"
                inputMode="numeric"
                value={limitText}
                onChange={(e) => setLimitText(formatInputNumber(e.target.value))}
                placeholder="VD: 9.000.000"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-bold text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="budget-daily" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Ngưỡng chi tiêu mỗi ngày trên Lịch (VNĐ)
              </label>
              <input
                id="budget-daily"
                type="text"
                inputMode="numeric"
                value={dailyThresholdText}
                onChange={(e) => setDailyThresholdText(formatInputNumber(e.target.value))}
                placeholder="Bỏ trống = Hạn mức tháng / Số ngày"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-bold text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="h-10 cursor-pointer rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                Lưu hạn mức
              </button>
              {budgetSavedNote && (
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Đã cập nhật!
                </span>
              )}
            </div>
          </form>
        </section>

        {/* Category Manager */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-bold text-slate-950 sm:text-base dark:text-white">
            Quản lý danh mục Thu / Chi
          </h3>

          <form onSubmit={handleCategorySubmit} className="mt-3 flex flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Tên danh mục mới (VD: Cà phê, Thể thao...)"
                maxLength={32}
                className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <select
                aria-label="Loại danh mục"
                value={catType}
                onChange={(e) => setCatType(e.target.value)}
                className="h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="expense">Danh mục Chi</option>
                <option value="income">Danh mục Thu</option>
              </select>
              <button
                type="submit"
                className="h-10 cursor-pointer rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Thêm
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_ICON_OPTIONS.slice(0, 10).map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setCatIcon(ic)}
                  aria-label={`Biểu tượng ${ic}`}
                  className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                    catIcon === ic
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                      : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                  }`}
                >
                  <DynamicIcon name={ic} size={16} weight="duotone" />
                </button>
              ))}
              <span className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
              {COLOR_SWATCHES.slice(0, 6).map((sw) => (
                <button
                  key={sw}
                  type="button"
                  onClick={() => setCatColor(sw)}
                  aria-label={`Màu ${sw}`}
                  className={`h-6 w-6 cursor-pointer rounded-full ${
                    catColor === sw ? 'ring-2 ring-slate-900 ring-offset-1 dark:ring-white' : ''
                  }`}
                  style={{ backgroundColor: sw }}
                />
              ))}
            </div>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((c) => (
              <div
                key={c.id}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pr-2 pl-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-md text-white"
                  style={{ backgroundColor: c.color }}
                >
                  <DynamicIcon name={c.icon} size={13} weight="duotone" />
                </span>
                <span>{c.name}</span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 dark:bg-slate-700 dark:text-slate-300">
                  {c.type === 'income' ? 'Thu' : 'Chi'}
                </span>
                {categories.filter((x) => x.type === c.type).length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteCategory(c)}
                    aria-label={`Xóa danh mục ${c.name}`}
                    className="ml-0.5 cursor-pointer rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60"
                  >
                    <Trash size={13} weight="bold" aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Account, Cloud Sync & Data Management */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                {userEmail
                  ? 'Tài khoản Cloud & Quản lý dữ liệu'
                  : 'Quản lý dữ liệu cục bộ (LocalStorage)'}
              </h3>
              {userEmail && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  <CloudCheck size={13} weight="fill" aria-hidden="true" />
                  {syncStatus === 'syncing' ? 'Đang đồng bộ...' : 'Supabase Realtime'}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {userEmail ? (
                <>
                  Đang đăng nhập với <strong className="text-slate-700 dark:text-slate-200">{userEmail}</strong>. Mọi thay đổi tự động đồng bộ giữa máy tính và điện thoại.
                </>
              ) : isSupabaseConfigured ? (
                'Bạn đang dùng chế độ cục bộ. Đăng nhập tài khoản để đồng bộ dữ liệu giữa máy tính và điện thoại.'
              ) : (
                'Đang chạy chế độ cục bộ. Để bật đồng bộ Cloud Supabase, sao chép .env.example thành .env.local và chạy supabase/schema.sql.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {userEmail && onRefreshCloud && (
              <button
                type="button"
                onClick={onRefreshCloud}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300"
              >
                <ArrowCounterClockwise size={16} weight="bold" aria-hidden="true" />
                <span>Đồng bộ lại</span>
              </button>
            )}

            {!userEmail && isSupabaseConfigured && onRequestAuth && (
              <button
                type="button"
                onClick={onRequestAuth}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <SignIn size={16} weight="bold" aria-hidden="true" />
                <span>Đăng nhập Cloud</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExportJSON}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <DownloadSimple size={16} weight="bold" aria-hidden="true" />
              <span>Sao lưu JSON</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenDeletePeriod({ scope: 'month' })}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
            >
              <Trash size={16} weight="bold" aria-hidden="true" />
              <span>Xóa theo ngày / tháng / năm</span>
            </button>

            {!userEmail && (
              <>
                <button
                  type="button"
                  onClick={onResetSample}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <ArrowCounterClockwise size={16} weight="bold" aria-hidden="true" />
                  <span>Nạp dữ liệu mẫu</span>
                </button>
                <button
                  type="button"
                  onClick={onResetEmpty}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300"
                >
                  <Trash size={16} weight="bold" aria-hidden="true" />
                  <span>Bắt đầu sổ trắng</span>
                </button>
              </>
            )}

            {userEmail && onUpdatePassword && (
              <button
                type="button"
                onClick={() => {
                  setShowPasswordForm((prev) => !prev);
                  setPasswordError('');
                  setNewPassword('');
                }}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Key size={16} weight="bold" aria-hidden="true" />
                <span>Đặt mật khẩu</span>
              </button>
            )}

            {userEmail && onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300"
              >
                <SignOut size={16} weight="bold" aria-hidden="true" />
                <span>Đăng xuất</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Set/Change Password (helps Google users stay logged in permanently on iPhone PWA) */}
        {userEmail && showPasswordForm && onUpdatePassword && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (newPassword.length < 6) {
                setPasswordError('Mật khẩu phải có ít nhất 6 ký tự.');
                return;
              }
              setPasswordBusy(true);
              setPasswordError('');
              try {
                await onUpdatePassword(newPassword);
                setShowPasswordForm(false);
                setNewPassword('');
              } catch (err) {
                setPasswordError(err?.message || 'Không thể đặt mật khẩu.');
              } finally {
                setPasswordBusy(false);
              }
            }}
            className="mt-4 rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 dark:border-blue-900/70 dark:bg-slate-950/60"
          >
            <p className="text-xs font-bold text-slate-900 dark:text-white">
              Đặt mật khẩu đăng nhập cho {userEmail}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Sau khi đặt mật khẩu, bạn có thể đăng nhập bằng Email + Mật khẩu này trên app màn hình chính iPhone để tự nhớ tài khoản vĩnh viễn (dùng chung 100% dữ liệu với tài khoản Google của bạn).
            </p>
            {passwordError && (
              <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                {passwordError}
              </p>
            )}
            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
              <input
                type="password"
                minLength={6}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setPasswordError('');
                }}
                placeholder="Nhập mật khẩu mới (ít nhất 6 ký tự)"
                className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
              />
              <button
                type="submit"
                disabled={passwordBusy}
                className="h-10 cursor-pointer rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60 dark:bg-blue-600"
              >
                {passwordBusy ? 'Đang lưu...' : 'Lưu mật khẩu'}
              </button>
            </div>
          </form>
        )}
      </section>

      <PwaInstallCard />

      <WalletModal
        isOpen={walletModalOpen}
        initialWallet={editingWallet}
        defaultType={defaultWalletType}
        onClose={() => setWalletModalOpen(false)}
        onSave={(payload) => {
          onSaveWallet(payload);
          setWalletModalOpen(false);
        }}
      />
    </div>
  );
}
