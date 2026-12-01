import { useEffect, useMemo, useState } from 'react';
import { DownloadSimple, Trash, Warning, X } from '@phosphor-icons/react';
import { formatMonthLabel, formatShortDate } from '../../utils/dateUtils';
import { formatVND } from '../../utils/formatters';

const SCOPE_TABS = [
  { id: 'day', label: 'Theo ngày' },
  { id: 'month', label: 'Theo tháng' },
  { id: 'year', label: 'Theo năm' },
];

export function DeletePeriodModal({
  isOpen,
  initialScope = 'month',
  defaultDate,
  defaultMonthKey,
  transactions,
  debtPayments = [],
  onClose,
  onConfirmDelete,
  onExportJSON,
}) {
  const [scope, setScope] = useState(initialScope);
  const [targetDate, setTargetDate] = useState(defaultDate || '');
  const [targetMonth, setTargetMonth] = useState(defaultMonthKey || '');
  const [targetYear, setTargetYear] = useState((defaultMonthKey || '2026').slice(0, 4));
  const [includeDebtPayments, setIncludeDebtPayments] = useState(false);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setScope(initialScope || 'month');
    setTargetDate(defaultDate || '');
    setTargetMonth(defaultMonthKey || '');
    setTargetYear((defaultMonthKey || defaultDate || '2026').slice(0, 4));
    setIncludeDebtPayments(false);
    setArmed(false);
  }, [isOpen, initialScope, defaultDate, defaultMonthKey]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  // Reset confirmation arm if user changes scope or target period
  useEffect(() => {
    setArmed(false);
  }, [scope, targetDate, targetMonth, targetYear, includeDebtPayments]);

  const availableYears = useMemo(() => {
    const set = new Set([(defaultMonthKey || '2026').slice(0, 4)]);
    for (const tx of transactions) {
      if (tx.transaction_date) set.add(tx.transaction_date.slice(0, 4));
    }
    for (const dp of debtPayments) {
      if (dp.payment_date) set.add(dp.payment_date.slice(0, 4));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions, debtPayments, defaultMonthKey]);

  const matchPrefix = useMemo(() => {
    if (scope === 'day') return targetDate;
    if (scope === 'month') return `${targetMonth}-`;
    return `${targetYear}-`;
  }, [scope, targetDate, targetMonth, targetYear]);

  const preview = useMemo(() => {
    if (!matchPrefix) {
      return { txCount: 0, income: 0, expense: 0, debtPaymentCount: 0 };
    }
    const matchedTxs = transactions.filter((tx) => {
      if (!tx.transaction_date) return false;
      return scope === 'day'
        ? tx.transaction_date === matchPrefix
        : tx.transaction_date.startsWith(matchPrefix);
    });

    const matchedDebtPayments = debtPayments.filter((dp) => {
      if (!dp.payment_date) return false;
      return scope === 'day'
        ? dp.payment_date === matchPrefix
        : dp.payment_date.startsWith(matchPrefix);
    });

    let income = 0;
    let expense = 0;
    for (const tx of matchedTxs) {
      if (tx.type === 'income') income += Number(tx.amount) || 0;
      else if (tx.type === 'expense') expense += Number(tx.amount) || 0;
    }

    return {
      txCount: matchedTxs.length,
      income,
      expense,
      debtPaymentCount: matchedDebtPayments.length,
    };
  }, [transactions, debtPayments, scope, matchPrefix]);

  if (!isOpen) return null;

  const periodLabel =
    scope === 'day'
      ? `ngày ${formatShortDate(targetDate)}`
      : scope === 'month'
        ? formatMonthLabel(targetMonth).toLowerCase()
        : `năm ${targetYear}`;

  const totalItemsToDelete =
    preview.txCount + (includeDebtPayments ? preview.debtPaymentCount : 0);

  const handleAction = () => {
    if (totalItemsToDelete === 0) return;
    if (!armed) {
      setArmed(true);
      return;
    }
    onConfirmDelete({
      scope,
      value: scope === 'day' ? targetDate : scope === 'month' ? targetMonth : targetYear,
      includeDebtPayments,
      periodLabel,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-period-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-2xl sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <Trash size={20} weight="duotone" aria-hidden="true" />
            </span>
            <div>
              <h2 id="delete-period-title" className="text-base font-bold text-slate-950 dark:text-white">
                Xóa dữ liệu theo thời gian
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chọn ngày, tháng hoặc năm cần dọn sạch giao dịch
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X size={20} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {/* Scope Tabs */}
        <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {SCOPE_TABS.map((tab) => {
            const active = scope === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScope(tab.id)}
                className={`h-9 cursor-pointer rounded-lg text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-white text-rose-700 shadow-2xs dark:bg-slate-900 dark:text-rose-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Period Picker */}
        <div className="mt-4">
          {scope === 'day' && (
            <div>
              <label htmlFor="del-day" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Chọn ngày cần xóa
              </label>
              <input
                id="del-day"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900"
              />
            </div>
          )}

          {scope === 'month' && (
            <div>
              <label htmlFor="del-month" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Chọn tháng cần xóa
              </label>
              <input
                id="del-month"
                type="month"
                value={targetMonth}
                onChange={(e) => setTargetMonth(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900"
              />
            </div>
          )}

          {scope === 'year' && (
            <div>
              <label htmlFor="del-year" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Chọn năm cần xóa
              </label>
              <select
                id="del-year"
                value={targetYear}
                onChange={(e) => setTargetYear(e.target.value)}
                className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900"
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    Năm {y}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Live Impact Preview */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Dữ liệu tìm thấy trong <span className="text-rose-700 dark:text-rose-400">{periodLabel}</span>:
          </p>

          {preview.txCount === 0 && preview.debtPaymentCount === 0 ? (
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Không có giao dịch nào trong khoảng thời gian này.
            </p>
          ) : (
            <div className="mt-2 space-y-1.5 text-xs tabular-nums">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Giao dịch Thu / Chi / Chuyển ví:</span>
                <span className="font-bold text-slate-950 dark:text-white">{preview.txCount} giao dịch</span>
              </div>
              {preview.income > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Tổng Thu sẽ bị xóa:</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    +{formatVND(preview.income)}
                  </span>
                </div>
              )}
              {preview.expense > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Tổng Chi sẽ bị xóa:</span>
                  <span className="font-semibold text-rose-700 dark:text-rose-400">
                    -{formatVND(preview.expense)}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Optional: also delete debt payments in this range */}
        {preview.debtPaymentCount > 0 && (
          <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/40">
            <input
              type="checkbox"
              checked={includeDebtPayments}
              onChange={(e) => setIncludeDebtPayments(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-600"
            />
            <span className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              Xóa luôn <strong>{preview.debtPaymentCount} lần trả nợ</strong> ghi nhận trong {periodLabel} (số dư nợ sẽ tự cộng lại tương ứng)
            </span>
          </label>
        )}

        {/* Second-step confirmation warning */}
        {armed && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
          >
            <Warning size={18} weight="fill" className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            <div>
              <p className="font-bold">Xác nhận xóa vĩnh viễn?</p>
              <p className="mt-0.5">
                Sẽ xóa <strong>{totalItemsToDelete} mục</strong> trong {periodLabel}. Hành động này không thể hoàn tác.
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          {onExportJSON && totalItemsToDelete > 0 ? (
            <button
              type="button"
              onClick={onExportJSON}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <DownloadSimple size={15} weight="bold" aria-hidden="true" />
              <span>Sao lưu trước</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-11 cursor-pointer rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={totalItemsToDelete === 0}
              onClick={handleAction}
              className={`inline-flex h-11 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-white transition-colors ${
                totalItemsToDelete === 0
                  ? 'cursor-not-allowed bg-slate-300 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
                  : armed
                    ? 'cursor-pointer bg-rose-700 hover:bg-rose-800'
                    : 'cursor-pointer bg-rose-600 hover:bg-rose-700'
              }`}
            >
              <Trash size={16} weight="bold" aria-hidden="true" />
              <span>{armed ? 'Bấm lần nữa để xóa' : `Xóa (${totalItemsToDelete})`}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
