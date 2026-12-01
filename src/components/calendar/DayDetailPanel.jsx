import { CalendarCheck, Plus, Trash } from '@phosphor-icons/react';
import { formatDateHeader, formatShortDate } from '../../utils/dateUtils';
import { formatVND } from '../../utils/formatters';
import { TransactionItem } from '../transactions/TransactionItem';

export function DayDetailPanel({
  selectedDate,
  selectedWeek = null,
  transactions,
  categoriesMap,
  walletsMap,
  onAddForDate,
  onDeleteForDate,
  onEditTx,
  onDeleteTx,
}) {
  const isWeekView = Boolean(selectedWeek);

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const targetAddDate = isWeekView ? selectedWeek.startDate : selectedDate;

  return (
    <aside
      aria-label={isWeekView ? 'Chi tiết giao dịch trong tuần' : 'Chi tiết giao dịch trong ngày'}
      className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3.5 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-400">
            {isWeekView ? 'Chi tiết theo tuần' : 'Chi tiết theo ngày'}
          </p>
          <h3 className="mt-0.5 text-base font-bold text-slate-950 dark:text-white">
            {isWeekView
              ? `${selectedWeek.label} (${selectedWeek.rangeLabel})`
              : formatDateHeader(selectedDate)}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {!isWeekView && transactions.length > 0 && onDeleteForDate && (
            <button
              type="button"
              onClick={() => onDeleteForDate(selectedDate)}
              aria-label="Xóa dữ liệu ngày này"
              title="Xóa dữ liệu theo ngày / tháng / năm"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-700 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-400 dark:hover:bg-rose-900/60"
            >
              <Trash size={16} weight="bold" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onAddForDate(targetAddDate)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <Plus size={15} weight="bold" aria-hidden="true" />
            <span>Thêm</span>
          </button>
        </div>
      </div>

      {/* Summary Pills */}
      <div className="my-3.5 grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/70 px-3 py-2.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <span className="block text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
            {isWeekView ? 'Thu trong tuần' : 'Thu trong ngày'}
          </span>
          <span className="mt-0.5 block text-sm font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
            +{formatVND(totalIncome)}
          </span>
        </div>

        <div className="rounded-xl border border-rose-200/70 bg-rose-50/70 px-3 py-2.5 dark:border-rose-900/60 dark:bg-rose-950/30">
          <span className="block text-[11px] font-medium text-rose-800 dark:text-rose-300">
            {isWeekView ? 'Chi trong tuần' : 'Chi trong ngày'}
          </span>
          <span className="mt-0.5 block text-sm font-bold text-rose-700 tabular-nums dark:text-rose-400">
            -{formatVND(totalExpense)}
          </span>
        </div>
      </div>

      {/* Transaction List */}
      {transactions.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center dark:border-slate-700">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
            <CalendarCheck size={24} weight="duotone" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
            Không có giao dịch nào
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {isWeekView
              ? 'Tuần này chưa ghi nhận khoản thu hay chi nào.'
              : 'Ngày này chưa ghi nhận khoản thu hay chi nào.'}
          </p>
          <button
            type="button"
            onClick={() => onAddForDate(targetAddDate)}
            className="mt-4 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Plus size={15} weight="bold" aria-hidden="true" />
            <span>Ghi khoản đầu tiên</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.map((tx) => (
            <div key={tx.id}>
              {isWeekView && (
                <p className="mb-1 text-[11px] font-semibold text-slate-400 tabular-nums">
                  {formatShortDate(tx.transaction_date)}
                </p>
              )}
              <TransactionItem
                transaction={tx}
                category={categoriesMap[tx.category_id]}
                wallet={walletsMap[tx.wallet_id]}
                toWallet={tx.to_wallet_id ? walletsMap[tx.to_wallet_id] : null}
                onEdit={onEditTx}
                onDelete={onDeleteTx}
                compact
              />
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
