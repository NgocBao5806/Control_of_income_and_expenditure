import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowsLeftRight,
  Check,
  Plus,
  Trash,
  X,
} from '@phosphor-icons/react';
import { DynamicIcon } from '../common/IconRenderer';
import {
  BANK_PRESETS,
  CATEGORY_ICON_OPTIONS,
  COLOR_SWATCHES,
  EWALLET_PRESETS,
  WALLET_TYPES,
} from '../../constants/defaults';
import { formatInputNumber, parseAmountInput } from '../../utils/formatters';
import { getCurrentTimeString, getTodayString } from '../../utils/dateUtils';

const QUICK_AMOUNTS = [
  { label: '+10k', value: 10_000 },
  { label: '+50k', value: 50_000 },
  { label: '+100k', value: 100_000 },
  { label: '+500k', value: 500_000 },
];

const TX_TABS = [
  { id: 'expense', label: 'Chi tiêu', icon: ArrowUpRight, activeClass: 'bg-rose-600 text-white shadow-xs' },
  { id: 'income', label: 'Thu nhập', icon: ArrowDownLeft, activeClass: 'bg-emerald-600 text-white shadow-xs' },
  { id: 'transfer', label: 'Chuyển ví', icon: ArrowsLeftRight, activeClass: 'bg-blue-600 text-white shadow-xs' },
];

export function TransactionModal({
  isOpen,
  initialTx,
  defaultDate,
  defaultType = 'expense',
  wallets,
  categories,
  onClose,
  onSave,
  onDelete,
  onQuickAddCategory,
  onQuickAddWallet,
}) {
  const rawActiveWallets = wallets.filter((w) => !w.is_archived);
  const hasSpecificBank = rawActiveWallets.some(
    (w) => w.type === 'bank' && (w.name || '').trim().toLowerCase() !== 'ngân hàng'
  );
  const hasSpecificEwallet = rawActiveWallets.some(
    (w) => w.type === 'e_wallet' && (w.name || '').trim().toLowerCase() !== 'ví điện tử'
  );
  const activeWallets = rawActiveWallets.filter((w) => {
    const normalized = (w.name || '').trim().toLowerCase();
    const isInitialZero = Number(w.initial_balance || 0) === 0;
    if (hasSpecificBank && w.type === 'bank' && normalized === 'ngân hàng' && !w.provider && isInitialZero) {
      return initialTx?.wallet_id === w.id || initialTx?.to_wallet_id === w.id;
    }
    if (hasSpecificEwallet && w.type === 'e_wallet' && normalized === 'ví điện tử' && !w.provider && isInitialZero) {
      return initialTx?.wallet_id === w.id || initialTx?.to_wallet_id === w.id;
    }
    return true;
  });
  const amountRef = useRef(null);
  const newCatInputRef = useRef(null);
  const newWalletInputRef = useRef(null);

  const [type, setType] = useState('expense');
  const [amountText, setAmountText] = useState('');
  const [transactionDate, setTransactionDate] = useState(getTodayString());
  const [transactionTime, setTransactionTime] = useState('');
  const [walletId, setWalletId] = useState('');
  const [toWalletId, setToWalletId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  // Inline quick category creator state
  const [showNewCatForm, setShowNewCatForm] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('coffee');
  const [newCatColor, setNewCatColor] = useState('#0D9488');
  const [newCatError, setNewCatError] = useState('');

  // Inline quick wallet/bank creator state
  const [showNewWalletForm, setShowNewWalletForm] = useState(false);
  const [newWalletType, setNewWalletType] = useState('bank');
  const [newWalletProvider, setNewWalletProvider] = useState('');
  const [newWalletName, setNewWalletName] = useState('');
  const [newWalletColor, setNewWalletColor] = useState('#1D4ED8');
  const [newWalletError, setNewWalletError] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    if (initialTx) {
      setType(initialTx.type);
      setAmountText(formatInputNumber(initialTx.amount));
      setTransactionDate(initialTx.transaction_date);
      setTransactionTime(initialTx.transaction_time || '');
      setWalletId(initialTx.wallet_id);
      setToWalletId(initialTx.to_wallet_id || activeWallets.find((w) => w.id !== initialTx.wallet_id)?.id || '');
      setCategoryId(initialTx.category_id || '');
      setNote(initialTx.note || '');
    } else {
      const nextType = defaultType || 'expense';
      setType(nextType);
      setAmountText('');
      setTransactionDate(defaultDate || getTodayString());
      setTransactionTime('');
      const firstWallet = activeWallets[0]?.id || '';
      const secondWallet = activeWallets[1]?.id || '';
      setWalletId(firstWallet);
      setToWalletId(secondWallet);
      const firstCat = categories.find((c) => c.type === (nextType === 'income' ? 'income' : 'expense'))?.id || '';
      setCategoryId(firstCat);
      setNote('');
    }
    setError('');
    setShowNewCatForm(false);
    setNewCatName('');
    setNewCatError('');
    setShowNewWalletForm(false);
    setNewWalletType('bank');
    setNewWalletProvider('');
    setNewWalletName('');
    setNewWalletColor('#1D4ED8');
    setNewWalletError('');

    const timer = setTimeout(() => {
      amountRef.current?.focus();
    }, 60);
    return () => clearTimeout(timer);
  }, [isOpen, initialTx, defaultDate, defaultType]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredCategories = categories.filter((c) => c.type === type);

  const handleTypeSwitch = (nextType) => {
    setType(nextType);
    setError('');
    setShowNewCatForm(false);
    setNewCatName('');
    setNewCatError('');
    setShowNewWalletForm(false);
    setNewWalletType('bank');
    setNewWalletProvider('');
    setNewWalletName('');
    setNewWalletColor('#1D4ED8');
    setNewWalletError('');
    if (nextType !== 'transfer') {
      const hasCurrent = categories.some((c) => c.id === categoryId && c.type === nextType);
      if (!hasCurrent) {
        const firstMatch = categories.find((c) => c.type === nextType);
        setCategoryId(firstMatch?.id || '');
      }
    } else if (walletId && toWalletId === walletId) {
      const alt = activeWallets.find((w) => w.id !== walletId);
      setToWalletId(alt?.id || '');
    }
  };

  const handleOpenNewCatForm = () => {
    setShowNewCatForm(true);
    setNewCatName('');
    setNewCatError('');
    setTimeout(() => newCatInputRef.current?.focus(), 40);
  };

  const handleCreateQuickCategory = async () => {
    const trimmed = newCatName.trim();
    if (!trimmed) {
      setNewCatError('Vui lòng nhập tên danh mục.');
      newCatInputRef.current?.focus();
      return;
    }
    const exists = filteredCategories.some(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setNewCatError('Danh mục này đã tồn tại.');
      newCatInputRef.current?.focus();
      return;
    }
    if (onQuickAddCategory) {
      const created = await onQuickAddCategory({
        name: trimmed,
        type,
        icon: newCatIcon,
        color: newCatColor,
      });
      if (created?.id) {
        setCategoryId(created.id);
      }
    }
    setShowNewCatForm(false);
    setNewCatName('');
    setNewCatError('');
    setError('');
  };

  const handleOpenNewWalletForm = () => {
    setShowNewWalletForm(true);
    setNewWalletType('bank');
    setNewWalletProvider('');
    setNewWalletName('');
    setNewWalletColor('#1D4ED8');
    setNewWalletError('');
    setTimeout(() => newWalletInputRef.current?.focus(), 40);
  };

  const handleSelectQuickWalletPreset = (preset) => {
    setNewWalletProvider(preset.name);
    setNewWalletColor(preset.color);
    const allPresetNames = [...BANK_PRESETS, ...EWALLET_PRESETS].map((p) => p.name);
    if (!newWalletName.trim() || allPresetNames.includes(newWalletName.trim())) {
      setNewWalletName(preset.name);
    }
    setNewWalletError('');
  };

  const handleCreateQuickWallet = async () => {
    const trimmed = newWalletName.trim();
    if (!trimmed) {
      setNewWalletError('Vui lòng chọn ngân hàng hoặc nhập tên nguồn tiền.');
      newWalletInputRef.current?.focus();
      return;
    }
    const exists = activeWallets.some(
      (w) => w.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setNewWalletError('Nguồn tiền này đã tồn tại.');
      newWalletInputRef.current?.focus();
      return;
    }
    if (onQuickAddWallet) {
      const typeMeta = WALLET_TYPES.find((t) => t.value === newWalletType) || WALLET_TYPES[1];
      const created = await onQuickAddWallet({
        name: trimmed,
        type: newWalletType,
        provider: newWalletType === 'bank' || newWalletType === 'e_wallet' ? newWalletProvider : '',
        initial_balance: 0,
        color: newWalletColor,
        icon: typeMeta.defaultIcon,
      });
      if (created?.id) {
        setWalletId(created.id);
        if (type === 'transfer' && toWalletId === created.id) {
          const alt = activeWallets.find((w) => w.id !== created.id);
          setToWalletId(alt?.id || '');
        }
      }
    }
    setShowNewWalletForm(false);
    setNewWalletName('');
    setNewWalletProvider('');
    setNewWalletError('');
    setError('');
  };

  const handleQuickAdd = (delta) => {
    const current = parseAmountInput(amountText);
    setAmountText(formatInputNumber(current + delta));
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const amount = parseAmountInput(amountText);
    if (amount <= 0) {
      setError('Vui lòng nhập số tiền lớn hơn 0.');
      amountRef.current?.focus();
      return;
    }
    if (!walletId) {
      setError('Vui lòng chọn nguồn tiền.');
      return;
    }
    if (type === 'transfer') {
      if (!toWalletId || toWalletId === walletId) {
        setError('Ví nhận phải khác ví chuyển đi.');
        return;
      }
    } else if (!categoryId) {
      setError('Vui lòng chọn danh mục.');
      return;
    }

    onSave({
      id: initialTx?.id,
      type,
      amount,
      transaction_date: transactionDate,
      transaction_time: transactionTime || null,
      wallet_id: walletId,
      to_wallet_id: type === 'transfer' ? toWalletId : null,
      category_id: type === 'transfer' ? null : categoryId,
      note,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 id="tx-modal-title" className="text-lg font-bold text-slate-950 dark:text-white">
            {initialTx ? 'Chỉnh sửa giao dịch' : 'Thêm giao dịch nhanh'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X size={20} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {/* Type Switcher */}
        <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {TX_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = type === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTypeSwitch(tab.id)}
                className={`flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-sm ${
                  active
                    ? tab.activeClass
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Icon size={16} weight="bold" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          {/* Amount Input */}
          <div>
            <label
              htmlFor="tx-amount"
              className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Số tiền (VNĐ)
            </label>
            <div className="relative">
              <input
                ref={amountRef}
                id="tx-amount"
                type="text"
                inputMode="numeric"
                value={amountText}
                onChange={(e) => {
                  setAmountText(formatInputNumber(e.target.value));
                  setError('');
                }}
                placeholder="0"
                className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 pr-12 pl-4 text-2xl font-bold text-slate-950 placeholder:text-slate-400 tabular-nums transition-colors focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
              />
              <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-base font-bold text-slate-400">
                ₫
              </span>
            </div>

            {/* Quick Amount Buttons */}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_AMOUNTS.map((q) => (
                <button
                  key={q.value}
                  type="button"
                  onClick={() => handleQuickAdd(q.value)}
                  className="h-8 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {q.label}
                </button>
              ))}
              {amountText && (
                <button
                  type="button"
                  onClick={() => setAmountText('')}
                  className="h-8 cursor-pointer rounded-lg px-2.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  Xóa số
                </button>
              )}
            </div>
          </div>

          {/* Date & Optional Time */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tx-date"
                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Ngày giao dịch
              </label>
              <input
                id="tx-date"
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                required
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="tx-time"
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Giờ giao dịch (tùy chọn)
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTransactionTime(getCurrentTimeString())}
                    className="cursor-pointer rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-blue-700 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/60"
                  >
                    Hiện tại
                  </button>
                  {transactionTime && (
                    <button
                      type="button"
                      onClick={() => setTransactionTime('')}
                      className="cursor-pointer rounded-md px-1.5 py-0.5 text-[11px] font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                    >
                      Xóa
                    </button>
                  )}
                </div>
              </div>
              <input
                id="tx-time"
                type="time"
                value={transactionTime}
                onChange={(e) => setTransactionTime(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900"
              />
            </div>
          </div>

          {/* Wallets */}
          <div className="space-y-3">
            <div className={type === 'transfer' ? 'grid grid-cols-1 gap-3 sm:grid-cols-2' : ''}>
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {type === 'transfer' ? 'Từ ví (nguồn)' : type === 'income' ? 'Nhận vào ví' : 'Thanh toán từ ví'}
                  </span>
                  {onQuickAddWallet && !showNewWalletForm && (
                    <button
                      type="button"
                      onClick={handleOpenNewWalletForm}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-blue-400 dark:hover:bg-blue-950/60"
                    >
                      <Plus size={13} weight="bold" aria-hidden="true" />
                      <span>Thêm ngân hàng / ví</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {activeWallets.map((w) => {
                    const selected = walletId === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => {
                          setWalletId(w.id);
                          if (type === 'transfer' && toWalletId === w.id) {
                            const alt = activeWallets.find((item) => item.id !== w.id);
                            setToWalletId(alt?.id || '');
                          }
                        }}
                        className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          selected
                            ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: selected ? '#FFFFFF' : w.color }}
                          aria-hidden="true"
                        />
                        <DynamicIcon name={w.icon} size={15} weight="duotone" />
                        <span>{w.name}</span>
                      </button>
                    );
                  })}

                  {onQuickAddWallet && !showNewWalletForm && (
                    <button
                      type="button"
                      onClick={handleOpenNewWalletForm}
                      className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3 text-xs font-semibold text-slate-600 transition-colors hover:border-blue-500 hover:bg-blue-50/50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:text-blue-300"
                    >
                      <Plus size={14} weight="bold" aria-hidden="true" />
                      <span>Thêm mới</span>
                    </button>
                  )}
                </div>
              </div>

              {type === 'transfer' && (
                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Đến ví (đích)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {activeWallets.map((w) => {
                      const disabled = w.id === walletId;
                      const selected = toWalletId === w.id;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => setToWalletId(w.id)}
                          className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                            disabled
                              ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600'
                              : selected
                                ? 'cursor-pointer border-blue-700 bg-blue-700 text-white'
                                : 'cursor-pointer border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                          }`}
                        >
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: disabled ? '#94A3B8' : selected ? '#FFFFFF' : w.color }}
                            aria-hidden="true"
                          />
                          <DynamicIcon name={w.icon} size={15} weight="duotone" />
                          <span>{w.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Inline Quick Bank / E-Wallet Creator */}
            {showNewWalletForm && (
              <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3 dark:border-blue-900/70 dark:bg-slate-800/80">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    Thêm nhanh ngân hàng / ví mới
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewWalletForm(false);
                      setNewWalletError('');
                    }}
                    aria-label="Đóng form thêm nguồn tiền"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-700"
                  >
                    <X size={14} weight="bold" aria-hidden="true" />
                  </button>
                </div>

                {/* Type selector */}
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  {WALLET_TYPES.map((wt) => (
                    <button
                      key={wt.value}
                      type="button"
                      onClick={() => {
                        setNewWalletType(wt.value);
                        setNewWalletColor(wt.defaultColor);
                        if (wt.value !== 'bank' && wt.value !== 'e_wallet') {
                          setNewWalletProvider('');
                        }
                      }}
                      className={`h-8 cursor-pointer rounded-lg border text-[11px] font-semibold transition-colors ${
                        newWalletType === wt.value
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600'
                          : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {wt.label}
                    </button>
                  ))}
                </div>

                {/* Preset Bank / E-Wallet Chips */}
                {(newWalletType === 'bank' || newWalletType === 'e_wallet') && (
                  <div className="mt-2.5 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto pr-1">
                    {(newWalletType === 'bank' ? BANK_PRESETS : EWALLET_PRESETS).map((preset) => {
                      const active = newWalletProvider === preset.name;
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => handleSelectQuickWalletPreset(preset)}
                          className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border px-2 text-[11px] font-semibold transition-colors ${
                            active
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: active ? '#FFFFFF' : preset.color }}
                            aria-hidden="true"
                          />
                          <span>{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {newWalletError && (
                  <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {newWalletError}
                  </p>
                )}

                <div className="mt-2.5 flex gap-2">
                  <input
                    ref={newWalletInputRef}
                    type="text"
                    value={newWalletName}
                    onChange={(e) => {
                      setNewWalletName(e.target.value);
                      setNewWalletError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleCreateQuickWallet();
                      }
                    }}
                    placeholder={
                      newWalletType === 'bank'
                        ? 'Chọn ở trên hoặc nhập tên ngân hàng...'
                        : newWalletType === 'e_wallet'
                          ? 'VD: MoMo, ZaloPay, ShopeePay...'
                          : 'Tên nguồn tiền mới...'
                    }
                    maxLength={40}
                    className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
                  />
                  <button
                    type="button"
                    onClick={handleCreateQuickWallet}
                    className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-blue-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    <Check size={15} weight="bold" aria-hidden="true" />
                    <span>Tạo</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Categories (hidden for transfer) */}
          {type !== 'transfer' && (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Danh mục
                </span>
                {onQuickAddCategory && !showNewCatForm && (
                  <button
                    type="button"
                    onClick={handleOpenNewCatForm}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-blue-400 dark:hover:bg-blue-950/60"
                  >
                    <Plus size={13} weight="bold" aria-hidden="true" />
                    <span>Thêm danh mục</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {filteredCategories.map((cat) => {
                  const selected = categoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryId(cat.id)}
                      className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        selected
                          ? 'border-blue-600 bg-blue-50 text-blue-900 ring-1 ring-blue-600 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-200'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white"
                        style={{ backgroundColor: cat.color }}
                      >
                        <DynamicIcon name={cat.icon} size={15} weight="duotone" />
                      </span>
                      <span className="truncate">{cat.name}</span>
                    </button>
                  );
                })}

                {onQuickAddCategory && (
                  <button
                    type="button"
                    onClick={handleOpenNewCatForm}
                    className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-2.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-blue-500 hover:bg-blue-50/50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:bg-blue-950/40 dark:hover:text-blue-300"
                  >
                    <Plus size={15} weight="bold" aria-hidden="true" />
                    <span>Thêm mới</span>
                  </button>
                )}
              </div>

              {/* Inline Quick Category Creator */}
              {showNewCatForm && (
                <div className="mt-2.5 rounded-xl border border-blue-200 bg-blue-50/50 p-3 dark:border-blue-900/70 dark:bg-slate-800/80">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      Tạo danh mục {type === 'income' ? 'Thu nhập' : 'Chi tiêu'} mới
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowNewCatForm(false);
                        setNewCatError('');
                      }}
                      aria-label="Đóng form thêm danh mục"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-700"
                    >
                      <X size={14} weight="bold" aria-hidden="true" />
                    </button>
                  </div>

                  {newCatError && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {newCatError}
                    </p>
                  )}

                  <div className="mt-2 flex gap-2">
                    <input
                      ref={newCatInputRef}
                      type="text"
                      value={newCatName}
                      onChange={(e) => {
                        setNewCatName(e.target.value);
                        setNewCatError('');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleCreateQuickCategory();
                        }
                      }}
                      placeholder={type === 'income' ? 'VD: Đầu tư, Cho thuê...' : 'VD: Trà sữa, Thú cưng, Hiếu hỉ...'}
                      maxLength={32}
                      className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
                    />
                    <button
                      type="button"
                      onClick={handleCreateQuickCategory}
                      className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-blue-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
                    >
                      <Check size={15} weight="bold" aria-hidden="true" />
                      <span>Tạo</span>
                    </button>
                  </div>

                  {/* Quick Icon & Color Picker */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {CATEGORY_ICON_OPTIONS.slice(0, 9).map((ic) => (
                      <button
                        key={ic}
                        type="button"
                        onClick={() => setNewCatIcon(ic)}
                        aria-label={`Chọn biểu tượng ${ic}`}
                        className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                          newCatIcon === ic
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                        }`}
                      >
                        <DynamicIcon name={ic} size={14} weight="duotone" />
                      </button>
                    ))}
                    <span className="mx-0.5 h-5 w-px bg-slate-300 dark:bg-slate-600" aria-hidden="true" />
                    {COLOR_SWATCHES.slice(0, 6).map((sw) => (
                      <button
                        key={sw}
                        type="button"
                        onClick={() => setNewCatColor(sw)}
                        aria-label={`Chọn màu ${sw}`}
                        className={`h-6 w-6 cursor-pointer rounded-full ${
                          newCatColor === sw ? 'ring-2 ring-slate-900 ring-offset-1 dark:ring-white dark:ring-offset-slate-800' : ''
                        }`}
                        style={{ backgroundColor: sw }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Note */}
          <div>
            <label
              htmlFor="tx-note"
              className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Ghi chú (tùy chọn)
            </label>
            <input
              id="tx-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={type === 'transfer' ? 'VD: Rút tiền mặt ATM' : 'VD: Cơm trưa, đổ xăng, cà phê...'}
              maxLength={120}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between gap-2 pt-2">
            {initialTx && onDelete ? (
              <button
                type="button"
                onClick={() => onDelete(initialTx)}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/60"
              >
                <Trash size={17} weight="bold" aria-hidden="true" />
                <span>Xóa</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-11 cursor-pointer rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="h-11 cursor-pointer rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                {initialTx ? 'Lưu thay đổi' : 'Lưu giao dịch'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
