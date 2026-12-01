import { useEffect, useMemo, useState } from 'react';
import { MagnifyingGlass, X } from '@phosphor-icons/react';
import {
  BANK_PRESETS,
  COLOR_SWATCHES,
  EWALLET_PRESETS,
  WALLET_TYPES,
} from '../../constants/defaults';
import { formatInputNumber, parseAmountInput } from '../../utils/formatters';

export function WalletModal({ isOpen, initialWallet, defaultType = 'bank', onClose, onSave }) {
  const [name, setName] = useState('');
  const [type, setType] = useState(defaultType);
  const [provider, setProvider] = useState('');
  const [presetSearch, setPresetSearch] = useState('');
  const [initialBalanceText, setInitialBalanceText] = useState('');
  const [color, setColor] = useState('#1D4ED8');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialWallet) {
      setName(initialWallet.name);
      setType(initialWallet.type);
      setProvider(initialWallet.provider || '');
      setInitialBalanceText(formatInputNumber(initialWallet.initial_balance));
      setColor(initialWallet.color || '#1D4ED8');
    } else {
      const nextType = defaultType || 'bank';
      const typeMeta = WALLET_TYPES.find((t) => t.value === nextType) || WALLET_TYPES[1];
      setName('');
      setType(nextType);
      setProvider('');
      setInitialBalanceText('');
      setColor(typeMeta.defaultColor);
    }
    setPresetSearch('');
    setError('');
  }, [isOpen, initialWallet, defaultType]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const activePresets = useMemo(() => {
    const source = type === 'bank' ? BANK_PRESETS : type === 'e_wallet' ? EWALLET_PRESETS : [];
    const q = presetSearch.trim().toLowerCase();
    if (!q) return source;
    return source.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.short.toLowerCase().includes(q)
    );
  }, [type, presetSearch]);

  if (!isOpen) return null;

  const handleSelectPreset = (preset) => {
    setProvider(preset.name);
    setColor(preset.color);
    // If name is empty or matches another preset, fill it directly with selected bank/e-wallet
    const allPresetNames = [...BANK_PRESETS, ...EWALLET_PRESETS].map((p) => p.name);
    if (!name.trim() || allPresetNames.includes(name.trim())) {
      setName(preset.name);
    }
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Vui lòng chọn hoặc nhập tên nguồn tiền.');
      return;
    }
    const typeMeta = WALLET_TYPES.find((t) => t.value === type) || WALLET_TYPES[0];
    onSave({
      id: initialWallet?.id,
      name: name.trim(),
      type,
      provider: type === 'bank' || type === 'e_wallet' ? provider : '',
      initial_balance: parseAmountInput(initialBalanceText),
      color,
      icon: typeMeta.defaultIcon,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallet-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h2 id="wallet-modal-title" className="text-lg font-bold text-slate-950 dark:text-white">
            {initialWallet ? 'Chỉnh sửa nguồn tiền' : 'Thêm nguồn tiền mới'}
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
            <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </p>
          )}

          {/* Wallet Type */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Loại nguồn tiền
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {WALLET_TYPES.map((wt) => (
                <button
                  key={wt.value}
                  type="button"
                  onClick={() => {
                    setType(wt.value);
                    setPresetSearch('');
                    if (wt.value !== 'bank' && wt.value !== 'e_wallet') {
                      setProvider('');
                    }
                    if (!initialWallet) setColor(wt.defaultColor);
                  }}
                  className={`h-10 cursor-pointer rounded-xl border text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    type === wt.value
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {wt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Bank / E-Wallet Presets */}
          {(type === 'bank' || type === 'e_wallet') && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {type === 'bank' ? 'Chọn nhanh ngân hàng' : 'Chọn nhanh ví điện tử'}
                </span>
                {type === 'bank' && (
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

              <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto pr-1">
                {activePresets.map((preset) => {
                  const selected = provider === preset.name;
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        selected
                          ? 'border-blue-600 bg-blue-50 text-blue-900 ring-1 ring-blue-600 dark:border-blue-400 dark:bg-blue-950/70 dark:text-blue-200'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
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
                {activePresets.length === 0 && (
                  <p className="py-1 text-xs text-slate-500 dark:text-slate-400">
                    Không có trong gợi ý — bạn có thể tự gõ tên ở ô bên dưới.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Wallet Display Name */}
          <div>
            <label htmlFor="wallet-name" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Tên hiển thị nguồn tiền
            </label>
            <input
              id="wallet-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder={
                type === 'bank'
                  ? 'VD: Vietcombank - Lương, MB Bank...'
                  : type === 'e_wallet'
                    ? 'VD: MoMo, ZaloPay, ShopeePay...'
                    : 'VD: Ví tiền mặt, Quỹ dự phòng...'
              }
              maxLength={40}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
            />
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Có thể thêm ghi chú phân biệt nếu bạn dùng nhiều tài khoản cùng ngân hàng (VD: Techcombank - Tiết kiệm).
            </p>
          </div>

          {/* Initial Balance */}
          <div>
            <label htmlFor="wallet-initial" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Số dư ban đầu (VNĐ)
            </label>
            <input
              id="wallet-initial"
              type="text"
              inputMode="numeric"
              value={initialBalanceText}
              onChange={(e) => setInitialBalanceText(formatInputNumber(e.target.value))}
              placeholder="0"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-bold text-slate-900 placeholder:text-slate-400 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
            />
          </div>

          {/* Color Swatches */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Màu nhận diện
            </span>
            <div className="flex flex-wrap gap-2">
              {COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  aria-label={`Chọn màu ${swatch}`}
                  className={`h-8 w-8 cursor-pointer rounded-full transition-transform ${
                    color === swatch ? 'ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900' : ''
                  }`}
                  style={{ backgroundColor: swatch }}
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
              {initialWallet ? 'Lưu ví' : 'Tạo nguồn tiền'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
