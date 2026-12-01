import { CloudArrowUp, Sparkle } from '@phosphor-icons/react';

export function MigrateLocalModal({
  isOpen,
  localData,
  busy,
  error,
  onMigrate,
  onStartFresh,
}) {
  if (!isOpen || !localData) return null;

  const txCount = localData.transactions?.length || 0;
  const walletCount = localData.wallets?.length || 0;
  const debtCount = localData.debts?.length || 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="migrate-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-400">
            <CloudArrowUp size={24} weight="duotone" aria-hidden="true" />
          </span>
          <div>
            <h2 id="migrate-title" className="text-base font-bold text-slate-950 dark:text-white">
              Đồng bộ dữ liệu từ máy lên Cloud?
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tài khoản Cloud mới của bạn đang trống
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950/60">
          <p className="font-semibold text-slate-700 dark:text-slate-200">
            Phát hiện dữ liệu đã lưu sẵn trên trình duyệt này:
          </p>
          <ul className="mt-2 space-y-1 text-slate-600 tabular-nums dark:text-slate-300">
            <li>• <strong>{walletCount}</strong> nguồn tiền (Tiền mặt / Ngân hàng / Ví điện tử)</li>
            <li>• <strong>{txCount}</strong> giao dịch thu chi</li>
            <li>• <strong>{debtCount}</strong> khoản nợ đang theo dõi</li>
          </ul>
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={onMigrate}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <CloudArrowUp size={18} weight="bold" aria-hidden="true" />
            <span>{busy ? 'Đang tải dữ liệu lên Cloud...' : 'Đồng bộ toàn bộ lên Cloud (Khuyên dùng)'}</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onStartFresh}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Sparkle size={17} weight="duotone" aria-hidden="true" />
            <span>Bắt đầu sổ mới trống trên Cloud</span>
          </button>
        </div>
      </div>
    </div>
  );
}
