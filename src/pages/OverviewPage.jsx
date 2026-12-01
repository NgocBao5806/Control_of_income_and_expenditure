import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Scales } from '@phosphor-icons/react';
import { MonthCalendar } from '../components/calendar/MonthCalendar';
import { DayDetailPanel } from '../components/calendar/DayDetailPanel';
import { formatVND } from '../utils/formatters';

export function OverviewPage({
  summary,
  selectedDate,
  onSelectDate,
  categoriesMap,
  walletsMap,
  onOpenAddForDate,
  onOpenDeletePeriod,
  onEditTx,
  onDeleteTx,
}) {
  const [viewMode, setViewMode] = useState('daily'); // 'daily' | 'weekly'
  const [selectedWeekId, setSelectedWeekId] = useState(null);

  // Reset selected week when switching month
  useEffect(() => {
    if (viewMode === 'weekly' && summary.weeklySeries.length > 0) {
      const matchingWeek = summary.weeklySeries.find((w) =>
        w.days.some((d) => d.dateStr === selectedDate)
      );
      setSelectedWeekId(matchingWeek?.id || summary.weeklySeries[0].id);
    } else {
      setSelectedWeekId(null);
    }
  }, [summary.monthKey]);

  const handleChangeViewMode = (nextMode) => {
    setViewMode(nextMode);
    if (nextMode === 'weekly') {
      const matchingWeek = summary.weeklySeries.find((w) =>
        w.days.some((d) => d.dateStr === selectedDate)
      );
      setSelectedWeekId(matchingWeek?.id || summary.weeklySeries[0]?.id || null);
    } else {
      setSelectedWeekId(null);
    }
  };

  const handleSelectDateFromCalendar = (dateStr) => {
    setSelectedWeekId(null);
    onSelectDate(dateStr);
  };

  const selectedWeek = selectedWeekId
    ? summary.weeklySeries.find((w) => w.id === selectedWeekId) || null
    : null;

  const panelTxs = selectedWeek
    ? summary.monthTxs.filter(
        (tx) =>
          tx.transaction_date >= selectedWeek.startDate &&
          tx.transaction_date <= selectedWeek.endDate
      )
    : summary.monthTxs.filter((tx) => tx.transaction_date === selectedDate);

  const budgetPct = summary.expenseLimit > 0
    ? Math.min(Math.round((summary.totalExpense / summary.expenseLimit) * 100), 100)
    : 0;
  const overBudget = summary.expenseLimit > 0 && summary.totalExpense > summary.expenseLimit;

  return (
    <div className="space-y-5">
      {/* 3 KPI Summary Cards */}
      <section aria-label="Tổng quan thu chi trong tháng" className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {/* Income */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Tổng Thu tháng
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <ArrowDownLeft size={18} weight="bold" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold tracking-tight text-emerald-700 tabular-nums sm:text-2xl dark:text-emerald-400">
            +{formatVND(summary.totalIncome)}
          </p>
          {summary.incomeChangePct !== null && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {summary.incomeChangePct >= 0 ? '+' : ''}
              {summary.incomeChangePct}% so với tháng trước
            </p>
          )}
        </div>

        {/* Expense */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Tổng Chi tháng
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold tracking-tight text-rose-700 tabular-nums sm:text-2xl dark:text-rose-400">
            -{formatVND(summary.totalExpense)}
          </p>
          {summary.expenseLimit > 0 ? (
            <div className="mt-2">
              <div className="flex items-center justify-between text-[11px] font-medium">
                <span className={overBudget ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'}>
                  {overBudget ? 'Vượt hạn mức' : `Hạn mức: ${formatVND(summary.expenseLimit)}`}
                </span>
                <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                  {Math.round((summary.totalExpense / summary.expenseLimit) * 100)}%
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    overBudget ? 'bg-rose-600' : budgetPct > 80 ? 'bg-amber-500' : 'bg-blue-600'
                  }`}
                  style={{ width: `${budgetPct}%` }}
                />
              </div>
            </div>
          ) : (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              TB {formatVND(summary.avgDailyExpense)} / ngày có chi
            </p>
          )}
        </div>

        {/* Net Balance */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Chênh lệch (Thu − Chi)
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <Scales size={18} weight="duotone" aria-hidden="true" />
            </span>
          </div>
          <p
            className={`mt-2 text-xl font-bold tracking-tight tabular-nums sm:text-2xl ${
              summary.netBalance >= 0
                ? 'text-slate-950 dark:text-white'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {formatVND(summary.netBalance, { showSign: true })}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {summary.monthTxs.length} giao dịch · {summary.weeklySeries.length} tuần trong tháng
          </p>
        </div>
      </section>

      {/* Main Split View: Monthly/Weekly Observation (Left/Top) + Detail Panel (Right/Bottom) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <MonthCalendar
            monthKey={summary.monthKey}
            dailyMap={summary.dailyMap}
            weeklySeries={summary.weeklySeries}
            dailyThreshold={summary.dailyThreshold}
            viewMode={viewMode}
            onChangeViewMode={handleChangeViewMode}
            selectedDate={selectedDate}
            selectedWeekId={selectedWeekId}
            onSelectDate={handleSelectDateFromCalendar}
            onSelectWeek={(weekId) => setSelectedWeekId(weekId)}
          />
        </div>

        <div className="xl:col-span-4">
          <DayDetailPanel
            selectedDate={selectedDate}
            selectedWeek={selectedWeek}
            transactions={panelTxs}
            categoriesMap={categoriesMap}
            walletsMap={walletsMap}
            onAddForDate={onOpenAddForDate}
            onDeleteForDate={(date) => onOpenDeletePeriod({ scope: 'day', date })}
            onEditTx={onEditTx}
            onDeleteTx={onDeleteTx}
          />
        </div>
      </div>
    </div>
  );
}
