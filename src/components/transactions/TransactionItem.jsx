import { ArrowRight, ArrowsLeftRight, Clock, PencilSimple, Trash } from '@phosphor-icons/react';
import { DynamicIcon } from '../common/IconRenderer';
import { formatVND } from '../../utils/formatters';

export function TransactionItem({
  transaction,
  category,
  wallet,
  toWallet,
  onEdit,
  onDelete,
  compact = false,
}) {
  const isTransfer = transaction.type === 'transfer';
  const isIncome = transaction.type === 'income';

  const badgeBg = isTransfer
    ? '#2563EB'
    : category?.color || (isIncome ? '#059669' : '#64748B');

  const title = isTransfer
    ? 'Chuyển ví nội bộ'
    : category?.name || 'Chưa phân loại';

  const amountClass = isTransfer
    ? 'text-blue-700 dark:text-blue-400'
    : isIncome
      ? 'text-emerald-700 dark:text-emerald-400'
      : 'text-rose-700 dark:text-rose-400';

  const amountPrefix = isTransfer ? '' : isIncome ? '+' : '-';

  return (
    <div className="group flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition-colors hover:border-slate-200 hover:bg-slate-100/70 dark:border-slate-800/80 dark:bg-slate-800/40 dark:hover:border-slate-700 dark:hover:bg-slate-800/80">
      {/* Category / Transfer Icon */}
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
        style={{ backgroundColor: badgeBg }}
      >
        {isTransfer ? (
          <ArrowsLeftRight size={20} weight="bold" aria-hidden="true" />
        ) : (
          <DynamicIcon name={category?.icon || 'dots-three-circle'} size={20} weight="duotone" />
        )}
      </div>

      {/* Main Info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </p>
        </div>

        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
          {transaction.transaction_time && (
            <span className="inline-flex items-center gap-1 font-medium text-slate-600 tabular-nums dark:text-slate-300">
              <Clock size={12} weight="bold" aria-hidden="true" />
              <span>{transaction.transaction_time}</span>
            </span>
          )}
          {isTransfer ? (
            <span className="inline-flex items-center gap-1 font-medium text-blue-700 dark:text-blue-400">
              <span>{wallet?.name || 'Ví nguồn'}</span>
              <ArrowRight size={12} weight="bold" aria-hidden="true" />
              <span>{toWallet?.name || 'Ví đích'}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200/80 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
              {wallet?.name || 'Không rõ ví'}
            </span>
          )}
          {transaction.note && (
            <span className="truncate text-slate-600 dark:text-slate-300">
              · {transaction.note}
            </span>
          )}
        </div>
      </div>

      {/* Amount & Actions */}
      <div className="flex shrink-0 items-center gap-1.5">
        <span className={`text-sm font-bold tabular-nums ${amountClass}`}>
          {amountPrefix}
          {formatVND(transaction.amount)}
        </span>

        <div className={`flex items-center gap-0.5 ${compact ? '' : 'sm:opacity-80 sm:group-hover:opacity-100'}`}>
          <button
            type="button"
            onClick={() => onEdit(transaction)}
            aria-label={`Sửa giao dịch ${title}`}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-blue-400"
          >
            <PencilSimple size={16} weight="bold" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(transaction)}
            aria-label={`Xóa giao dịch ${title}`}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
          >
            <Trash size={16} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
