import { useEffect, useState } from 'react';
import { X } from '@phosphor-icons/react';
import { DynamicIcon } from '../common/IconRenderer';
import { formatInputNumber, formatVND, parseAmountInput } from '../../utils/formatters';
import { getTodayString } from '../../utils/dateUtils';

export function DebtPaymentModal({ isOpen, debt, wallets, onClose, onConfirm }) {
  const activeWallets = wallets.filter((w) => !w.is_archived);
  const [amountText, setAmountText] = useState('');
  const [paymentDate, setPaymentDate] = useState(getTodayString());
  const [walletId, setWalletId] = useState('');
  const [recordAsExpense, setRecordAsExpense] = useState(true);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !debt) return;
    const suggested =
      debt.remainingThisMonth > 0
        ? Math.min(debt.remaining, debt.remainingThisMonth)
        : debt.monthlyObligation > 0
          ? Math.min(debt.remaining, debt.monthlyObligation)
          : debt.remaining;

    setAmountText(formatInputNumber(suggested));
    setPaymentDate(getTodayString());
    setWalletId(activeWallets[0]?.id || '');
    setRecordAsExpense(true);
    setNote(`Trả nợ ${debt.name}`);
    setError('');
  }, [isOpen, debt]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !debt) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const amount = parseAmountInput(amountText);
    if (amount <= 0) {
      setError('Vui lòng nhập số tiền trả lớn hơn 0.');
      return;
    }
    if (recordAsExpense && !walletId) {
      setError('Vui lòng chọn ví trích tiền.');
      return;
    }

    onConfirm({
      debt,
      amount,
      payment_date: paymentDate,
      wallet_id: recordAsExpense ? walletId : null,
      recordAsExpense,
      note,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="debt-pay-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-2xl sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="debt-pay-title" className="text-lg font-bold text-slate-950 dark:text-white">
              Ghi nhận trả nợ
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {debt.name} · Còn nợ {formatVND(debt.remaining)}
            </p>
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

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </p>
          )}

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="pay-amount" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Số tiền thanh toán (VNĐ)
              </label>
              <button
                type="button"
                onClick={() => setAmountText(formatInputNumber(debt.remaining))}
                className="cursor-pointer text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
              >
                Tất toán toàn bộ
              </button>
            </div>
            <input
              id="pay-amount"
              type="text"
              inputMode="numeric"
              value={amountText}
              onChange={(e) => {
                setAmountText(formatInputNumber(e.target.value));
                setError('');
              }}
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xl font-bold text-slate-950 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900"
            />
          </div>

          <div>
            <label htmlFor="pay-date" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Ngày thanh toán
            </label>
            <input
              id="pay-date"
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              required
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900"
            />
          </div>

          {/* Toggle link to Expense Ledger */}
          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <input
              type="checkbox"
              checked={recordAsExpense}
              onChange={(e) => setRecordAsExpense(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              <strong>Tự động ghi vào Sổ Chi tiêu</strong> (trừ trực tiếp số dư nguồn tiền bên dưới và hiển thị lên Lịch ngày)
            </span>
          </label>

          {recordAsExpense && (
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Trích tiền từ ví
              </span>
              <div className="flex flex-wrap gap-2">
                {activeWallets.map((w) => {
                  const selected = walletId === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setWalletId(w.id)}
                      className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                        selected
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <DynamicIcon name={w.icon} size={15} weight="duotone" />
                      <span>{w.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="pay-note" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Ghi chú
            </label>
            <input
              id="pay-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={120}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-11 cursor-pointer rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="h-11 cursor-pointer rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Xác nhận trả nợ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
