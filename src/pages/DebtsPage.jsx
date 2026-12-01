import { useState } from 'react';
import {
  Bank,
  CalendarBlank,
  CheckCircle,
  CreditCard,
  DeviceMobile,
  HandCoins,
  PencilSimple,
  Plus,
  Trash,
} from '@phosphor-icons/react';
import { DebtModal } from '../components/debts/DebtModal';
import { DebtPaymentModal } from '../components/debts/DebtPaymentModal';
import { formatMonthLabel, formatShortDate } from '../utils/dateUtils';
import { formatVND } from '../utils/formatters';

const SOURCE_FILTER_TABS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'bank', label: 'Ngân hàng' },
  { id: 'e_wallet', label: 'Ví điện tử' },
  { id: 'other', label: 'Khác' },
];

export function DebtsPage({
  monthKey,
  debtSummary,
  wallets,
  onSaveDebt,
  onDeleteDebt,
  onRecordDebtPayment,
}) {
  const [sourceFilter, setSourceFilter] = useState('all');
  const [debtModalOpen, setDebtModalOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState(null);
  const [payingDebt, setPayingDebt] = useState(null);

  const filteredDebts = debtSummary.enrichedDebts.filter((d) =>
    sourceFilter === 'all' ? true : d.source_type === sourceFilter
  );

  const monthlyProgressPct =
    debtSummary.totalMonthlyDue > 0
      ? Math.min(
          100,
          Math.round((debtSummary.totalPaidThisMonth / debtSummary.totalMonthlyDue) * 100)
        )
      : 0;

  return (
    <div className="space-y-5">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-950 sm:text-lg dark:text-white">
            Theo dõi khoản nợ & Trả góp
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tổng hợp nghĩa vụ trả nợ hàng tháng và tổng dư nợ theo từng Ngân hàng / Ví điện tử
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingDebt(null);
            setDebtModalOpen(true);
          }}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          <Plus size={17} weight="bold" aria-hidden="true" />
          <span>Thêm khoản nợ</span>
        </button>
      </div>

      {/* 4 Key Debt KPI Cards */}
      <section aria-label="Tổng quan dư nợ" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total Remaining Debt */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Tổng nợ còn lại
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <CreditCard size={18} weight="duotone" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold tracking-tight text-rose-700 tabular-nums sm:text-2xl dark:text-rose-400">
            {formatVND(debtSummary.totalDebtRemaining)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {debtSummary.activeCount} khoản đang nợ · {debtSummary.settledCount} đã tất toán
          </p>
        </div>

        {/* Monthly Debt Obligation */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Nợ hàng tháng ({formatMonthLabel(monthKey)})
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <CalendarBlank size={18} weight="duotone" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-2xl dark:text-white">
            {formatVND(debtSummary.totalMonthlyDue)}
          </p>
          <div className="mt-2">
            <div className="flex items-center justify-between text-[11px] font-medium">
              <span className="text-slate-500 dark:text-slate-400">
                Đã trả: {formatVND(debtSummary.totalPaidThisMonth)}
              </span>
              <span className="font-semibold text-amber-700 tabular-nums dark:text-amber-400">
                Còn {formatVND(debtSummary.totalRemainingThisMonth)}
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${monthlyProgressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Total Debt from Banks */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Tổng nợ từ Ngân hàng
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400">
              <Bank size={18} weight="duotone" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-2xl dark:text-white">
            {formatVND(debtSummary.totalBankDebt)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {debtSummary.totalDebtRemaining > 0
              ? `${Math.round((debtSummary.totalBankDebt / debtSummary.totalDebtRemaining) * 100)}% tổng dư nợ`
              : '0% tổng dư nợ'}
          </p>
        </div>

        {/* Total Debt from E-Wallets */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Tổng nợ từ Ví điện tử
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-pink-50 text-pink-700 dark:bg-pink-950/60 dark:text-pink-400">
              <DeviceMobile size={18} weight="duotone" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-2xl dark:text-white">
            {formatVND(debtSummary.totalEwalletDebt)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {debtSummary.totalDebtRemaining > 0
              ? `${Math.round((debtSummary.totalEwalletDebt / debtSummary.totalDebtRemaining) * 100)}% tổng dư nợ`
              : '0% tổng dư nợ'}
          </p>
        </div>
      </section>

      {/* Breakdown by Specific Bank / E-Wallet */}
      {debtSummary.byProvider.length > 0 && (
        <section
          aria-label="Tổng nợ theo từng ngân hàng và ví điện tử"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-slate-950 sm:text-base dark:text-white">
                Tổng nợ chi tiết theo Ngân hàng & Ví điện tử
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gom nhóm tự động tất cả khoản nợ đang mở theo từng đơn vị
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {debtSummary.byProvider.map((item) => {
              const sharePct =
                debtSummary.totalDebtRemaining > 0
                  ? Math.round((item.remaining / debtSummary.totalDebtRemaining) * 100)
                  : 0;
              return (
                <div
                  key={item.key}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
                        style={{ backgroundColor: item.color }}
                      >
                        {item.source_type === 'bank' ? (
                          <Bank size={18} weight="duotone" aria-hidden="true" />
                        ) : item.source_type === 'e_wallet' ? (
                          <DeviceMobile size={18} weight="duotone" aria-hidden="true" />
                        ) : (
                          <CreditCard size={18} weight="duotone" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-950 dark:text-white">
                          {item.provider}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {item.source_type === 'bank'
                            ? 'Ngân hàng'
                            : item.source_type === 'e_wallet'
                              ? 'Ví điện tử'
                              : 'Khác'}{' '}
                          · {item.count} khoản
                        </p>
                      </div>
                    </div>

                    <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200 tabular-nums dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700">
                      {sharePct}%
                    </span>
                  </div>

                  <div className="mt-3 flex items-baseline justify-between border-t border-slate-200/70 pt-2.5 text-xs tabular-nums dark:border-slate-800">
                    <div>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">Tổng còn nợ</span>
                      <span className="text-sm font-bold text-rose-700 dark:text-rose-400">
                        {formatVND(item.remaining)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">Trả / tháng</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {formatVND(item.monthlyObligation)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Filter & Debt Cards List */}
      <section aria-label="Danh sách các khoản nợ" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-950 sm:text-base dark:text-white">
            Danh sách khoản nợ ({filteredDebts.length})
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {SOURCE_FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSourceFilter(tab.id)}
                className={`h-8 cursor-pointer rounded-xl px-3 text-xs font-semibold transition-colors ${
                  sourceFilter === tab.id
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredDebts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Không có khoản nợ nào trong mục này
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Bấm &quot;Thêm khoản nợ&quot; để theo dõi thẻ tín dụng, ví trả sau hoặc khoản trả góp hằng tháng.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {filteredDebts.map((debt) => {
              const monthPaidDone = debt.monthlyObligation > 0 && debt.remainingThisMonth === 0;
              return (
                <div
                  key={debt.id}
                  className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-xs transition-shadow hover:shadow-sm sm:p-5 dark:bg-slate-900 ${
                    debt.isSettled
                      ? 'border-emerald-200/80 opacity-85 dark:border-emerald-900/60'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
                          style={{ backgroundColor: debt.color || '#1D4ED8' }}
                        >
                          {debt.source_type === 'bank' ? (
                            <Bank size={22} weight="duotone" aria-hidden="true" />
                          ) : debt.source_type === 'e_wallet' ? (
                            <DeviceMobile size={22} weight="duotone" aria-hidden="true" />
                          ) : (
                            <CreditCard size={22} weight="duotone" aria-hidden="true" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="truncate text-sm font-bold text-slate-950 dark:text-white">
                              {debt.name}
                            </p>
                            {debt.isSettled && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                <CheckCircle size={12} weight="fill" aria-hidden="true" />
                                Đã tất toán
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {debt.provider ? `${debt.provider} · ` : ''}
                            {debt.due_day ? `Hạn trả ngày ${debt.due_day} hàng tháng` : 'Không cố định ngày hạn'}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDebt(debt);
                            setDebtModalOpen(true);
                          }}
                          aria-label={`Sửa khoản nợ ${debt.name}`}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-blue-700 dark:text-slate-400 dark:hover:bg-slate-800"
                        >
                          <PencilSimple size={16} weight="bold" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteDebt(debt)}
                          aria-label={`Xóa khoản nợ ${debt.name}`}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 dark:text-slate-400 dark:hover:bg-rose-950/60"
                        >
                          <Trash size={16} weight="bold" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-4">
                      <div className="flex items-baseline justify-between text-xs tabular-nums">
                        <span className="text-slate-500 dark:text-slate-400">
                          Đã trả {formatVND(debt.totalPaid)} / {formatVND(debt.total_amount)}
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {debt.progressPct}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${debt.progressPct}%`,
                            backgroundColor: debt.isSettled ? '#059669' : debt.color || '#1D4ED8',
                          }}
                        />
                      </div>
                    </div>

                    {/* Key numbers */}
                    <div className="mt-3.5 grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3 text-xs tabular-nums dark:bg-slate-950/60">
                      <div>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                          Dư nợ còn lại
                        </span>
                        <span className="mt-0.5 block text-base font-bold text-rose-700 dark:text-rose-400">
                          {formatVND(debt.remaining)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                          Trả hàng tháng
                        </span>
                        <span className="mt-0.5 block text-base font-bold text-slate-950 dark:text-white">
                          {formatVND(debt.monthly_payment)}
                        </span>
                      </div>
                    </div>

                    {debt.note && (
                      <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
                        Ghi chú: {debt.note}
                      </p>
                    )}

                    {/* Latest payment history preview */}
                    {debt.payments.length > 0 && (
                      <p className="mt-2 text-[11px] text-slate-400 tabular-nums">
                        Lần trả gần nhất: {formatVND(debt.payments[0].amount)} ngày{' '}
                        {formatShortDate(debt.payments[0].payment_date)}
                      </p>
                    )}
                  </div>

                  {/* Footer CTA */}
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <span className="text-xs font-semibold">
                      {debt.isSettled ? (
                        <span className="text-emerald-700 dark:text-emerald-400">Hoàn thành 100%</span>
                      ) : monthPaidDone ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                          <CheckCircle size={15} weight="fill" aria-hidden="true" />
                          Đã trả kỳ tháng này
                        </span>
                      ) : debt.paidThisMonth > 0 ? (
                        <span className="text-amber-700 dark:text-amber-400">
                          Tháng này còn {formatVND(debt.remainingThisMonth)}
                        </span>
                      ) : (
                        <span className="text-slate-600 dark:text-slate-300">
                          Chưa thanh toán kỳ tháng này
                        </span>
                      )}
                    </span>

                    {!debt.isSettled && (
                      <button
                        type="button"
                        onClick={() => setPayingDebt(debt)}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                      >
                        <HandCoins size={15} weight="bold" aria-hidden="true" />
                        <span>Trả nợ</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <DebtModal
        isOpen={debtModalOpen}
        initialDebt={editingDebt}
        onClose={() => setDebtModalOpen(false)}
        onSave={(payload) => {
          onSaveDebt(payload);
          setDebtModalOpen(false);
        }}
      />

      <DebtPaymentModal
        isOpen={Boolean(payingDebt)}
        debt={payingDebt}
        wallets={wallets}
        onClose={() => setPayingDebt(null)}
        onConfirm={(payload) => {
          onRecordDebtPayment(payload);
          setPayingDebt(null);
        }}
      />
    </div>
  );
}
