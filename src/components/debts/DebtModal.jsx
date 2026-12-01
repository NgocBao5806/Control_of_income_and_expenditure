import { useEffect, useMemo, useState } from 'react';
import { MagnifyingGlass, X } from '@phosphor-icons/react';
import {
  BANK_PRESETS,
  COLOR_SWATCHES,
  DEBT_SOURCE_TYPES,
  EWALLET_PRESETS,
} from '../../constants/defaults';
import { formatInputNumber, parseAmountInput } from '../../utils/formatters';

export function DebtModal({ isOpen, initialDebt, onClose, onSave }) {
  const [sourceType, setSourceType] = useState('e_wallet');
  const [provider, setProvider] = useState('');
  const [presetSearch, setPresetSearch] = useState('');
  const [name, setName] = useState('');
  const [totalAmountText, setTotalAmountText] = useState('');
  const [initialPaidText, setInitialPaidText] = useState('');
  const [monthlyPaymentText, setMonthlyPaymentText] = useState('');
  const [dueDay, setDueDay] = useState('10');
  const [color, setColor] = useState('#A50064');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialDebt) {
      setSourceType(initialDebt.source_type || 'bank');
      setProvider(initialDebt.provider || '');
      setName(initialDebt.name || '');
      setTotalAmountText(formatInputNumber(initialDebt.total_amount));
      setInitialPaidText(initialDebt.initial_paid ? formatInputNumber(initialDebt.initial_paid) : '');
      setMonthlyPaymentText(
        initialDebt.monthly_payment ? formatInputNumber(initialDebt.monthly_payment) : ''
      );
      setDueDay(initialDebt.due_day ? String(initialDebt.due_day) : '');
      setColor(initialDebt.color || '#1D4ED8');
      setNote(initialDebt.note || '');
    } else {
      setSourceType('bank');
      setProvider('');
      setName('');
      setTotalAmountText('');
      setInitialPaidText('');
      setMonthlyPaymentText('');
      setDueDay('15');
      setColor('#1D4ED8');
      setNote('');
    }
    setPresetSearch('');
    setError('');
  }, [isOpen, initialDebt]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const activePresets = useMemo(() => {
    const source =
      sourceType === 'bank'
        ? BANK_PRESETS
        : sourceType === 'e_wallet'
          ? EWALLET_PRESETS
          : [];
    const q = presetSearch.trim().toLowerCase();
    if (!q) return source;
    return source.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.short.toLowerCase().includes(q)
    );
  }, [sourceType, presetSearch]);

  if (!isOpen) return null;

  const handleSelectPreset = (preset) => {
    setProvider(preset.name);
    setColor(preset.color);
    const defaultPrefix =
      sourceType === 'e_wallet' ? `Trả sau ${preset.name}` : `Thẻ / Vay ${preset.name}`;
    const allSuggested = [
      ...BANK_PRESETS.map((p) => `Thẻ / Vay ${p.name}`),
      ...EWALLET_PRESETS.map((p) => `Trả sau ${p.name}`),
      ...BANK_PRESETS.map((p) => p.name),
      ...EWALLET_PRESETS.map((p) => p.name),
    ];
    if (!name.trim() || allSuggested.includes(name.trim())) {
      setName(defaultPrefix);
    }
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const totalAmount = parseAmountInput(totalAmountText);
    const initialPaid = parseAmountInput(initialPaidText);
    const monthlyPayment = parseAmountInput(monthlyPaymentText);

    if (!name.trim()) {
      setError('Vui lòng nhập tên khoản nợ.');
      return;
    }
    if (totalAmount <= 0) {
      setError('Vui lòng nhập tổng số tiền nợ lớn hơn 0.');
      return;
    }
    if (initialPaid > totalAmount) {
      setError('Số tiền đã trả trước không được lớn hơn tổng khoản nợ.');
      return;
    }

    const parsedDue = dueDay ? Math.min(31, Math.max(1, Number(dueDay))) : null;

    onSave({
      id: initialDebt?.id,
      name: name.trim(),
      source_type: sourceType,
      provider: sourceType === 'other' ? '' : provider || name.trim(),
      total_amount: totalAmount,
      initial_paid: initialPaid,
      monthly_payment: monthlyPayment,
      due_day: parsedDue,
      color,
      note,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="debt-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h2 id="debt-modal-title" className="text-lg font-bold text-slate-950 dark:text-white">
            {initialDebt ? 'Chỉnh sửa khoản nợ' : 'Thêm khoản nợ mới'}
          </h2>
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
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </p>
          )}

          {/* Source Type */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Nguồn phát sinh nợ
            </span>
            <div className="grid grid-cols-3 gap-2">
              {DEBT_SOURCE_TYPES.map((st) => (
                <button
                  key={st.value}
                  type="button"
                  onClick={() => {
                    setSourceType(st.value);
                    setPresetSearch('');
                    setProvider('');
                    if (!initialDebt) setColor(st.defaultColor);
                  }}
                  className={`h-10 cursor-pointer rounded-xl border text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    sourceType === st.value
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Bank / E-Wallet Presets */}
          {(sourceType === 'bank' || sourceType === 'e_wallet') && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {sourceType === 'bank' ? 'Chọn ngân hàng' : 'Chọn ví điện tử'}
                </span>
                {sourceType === 'bank' && (
                  <div className="relative w-36 sm:w-44">
                    <MagnifyingGlass
                      size={14}
                      className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={presetSearch}
                      onChange={(e) => setPresetSearch(e.target.value)}
                      placeholder="Tìm ngân hàng..."
                      className="h-8 w-full rounded-lg border border-slate-200 bg-white pr-2 pl-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                    />
                  </div>
                )}
              </div>

              <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto pr-1">
                {activePresets.map((preset) => {
                  const selected = provider === preset.name;
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-all ${
                        selected
                          ? 'border-blue-600 bg-blue-50 text-blue-900 ring-1 ring-blue-600 dark:border-blue-400 dark:bg-blue-950/70 dark:text-blue-200'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: preset.color }}
                        aria-hidden="true"
                      />
                      <span>{preset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Debt Name */}
          <div>
            <label htmlFor="debt-name" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Tên khoản nợ
            </label>
            <input
              id="debt-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="VD: Ví Trả Sau MoMo, Thẻ tín dụng Techcombank, Trả góp điện thoại..."
              maxLength={60}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
            />
          </div>

          {/* Total Amount & Already Paid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="debt-total" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Tổng khoản nợ (VNĐ)
              </label>
              <input
                id="debt-total"
                type="text"
                inputMode="numeric"
                value={totalAmountText}
                onChange={(e) => {
                  setTotalAmountText(formatInputNumber(e.target.value));
                  setError('');
                }}
                placeholder="VD: 6.000.000"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-bold text-slate-900 placeholder:text-slate-400 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
              />
            </div>

            <div>
              <label htmlFor="debt-paid" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Đã trả trước đó (VNĐ)
              </label>
              <input
                id="debt-paid"
                type="text"
                inputMode="numeric"
                value={initialPaidText}
                onChange={(e) => setInitialPaidText(formatInputNumber(e.target.value))}
                placeholder="0"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-bold text-slate-900 placeholder:text-slate-400 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
              />
            </div>
          </div>

          {/* Monthly Payment & Due Day */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="debt-monthly" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Nợ cần trả hàng tháng (VNĐ)
              </label>
              <input
                id="debt-monthly"
                type="text"
                inputMode="numeric"
                value={monthlyPaymentText}
                onChange={(e) => setMonthlyPaymentText(formatInputNumber(e.target.value))}
                placeholder="VD: 1.000.000"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-bold text-slate-900 placeholder:text-slate-400 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
              />
            </div>

            <div>
              <label htmlFor="debt-due-day" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Ngày đến hạn mỗi tháng (1–31)
              </label>
              <input
                id="debt-due-day"
                type="number"
                min={1}
                max={31}
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
                placeholder="VD: 10, 20..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
              />
            </div>
          </div>

          {/* Note */}
          <div>
            <label htmlFor="debt-note" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Ghi chú (tùy chọn)
            </label>
            <input
              id="debt-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="VD: Trả góp 0% kỳ hạn 6 tháng, sao kê ngày 5..."
              maxLength={120}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
            />
          </div>

          {/* Color */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Màu nhận diện
            </span>
            <div className="flex flex-wrap gap-2">
              {COLOR_SWATCHES.map((sw) => (
                <button
                  key={sw}
                  type="button"
                  onClick={() => setColor(sw)}
                  aria-label={`Chọn màu ${sw}`}
                  className={`h-7 w-7 cursor-pointer rounded-full ${
                    color === sw ? 'ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900' : ''
                  }`}
                  style={{ backgroundColor: sw }}
                />
              ))}
            </div>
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
              className="h-11 cursor-pointer rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {initialDebt ? 'Lưu thay đổi' : 'Thêm khoản nợ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
