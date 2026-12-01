import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartPieSlice, Fire, TrendDown, TrendUp } from '@phosphor-icons/react';
import { DynamicIcon } from '../components/common/IconRenderer';
import { computeCategoryBreakdown } from '../utils/financeUtils';
import { formatCompactVND, formatVND } from '../utils/formatters';
import { formatShortDate } from '../utils/dateUtils';

function DailyTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="font-bold text-slate-900 dark:text-white">
        Ngày {formatShortDate(point.dateStr)}
      </p>
      <div className="mt-1.5 space-y-1 tabular-nums">
        <p className="flex items-center justify-between gap-4 text-rose-700 dark:text-rose-400">
          <span>Chi tiêu:</span>
          <span className="font-bold">{formatVND(point.expense)}</span>
        </p>
        {point.income > 0 && (
          <p className="flex items-center justify-between gap-4 text-emerald-700 dark:text-emerald-400">
            <span>Thu nhập:</span>
            <span className="font-bold">{formatVND(point.income)}</span>
          </p>
        )}
      </div>
    </div>
  );
}

function WeeklyTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="font-bold text-slate-900 dark:text-white">
        {point.label} ({point.rangeLabel})
      </p>
      <div className="mt-1.5 space-y-1 tabular-nums">
        <p className="flex items-center justify-between gap-4 text-rose-700 dark:text-rose-400">
          <span>Tổng chi tuần:</span>
          <span className="font-bold">{formatVND(point.expense)}</span>
        </p>
        <p className="flex items-center justify-between gap-4 text-emerald-700 dark:text-emerald-400">
          <span>Tổng thu tuần:</span>
          <span className="font-bold">{formatVND(point.income)}</span>
        </p>
        <p className="flex items-center justify-between gap-4 border-t border-slate-100 pt-1 text-slate-600 dark:border-slate-800 dark:text-slate-300">
          <span>TB chi / ngày:</span>
          <span className="font-semibold">{formatVND(point.avgPerDay)}</span>
        </p>
      </div>
    </div>
  );
}

function DonutTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="font-bold text-slate-900 dark:text-white">{item.name}</p>
      <p className="mt-1 font-semibold text-slate-700 tabular-nums dark:text-slate-200">
        {formatVND(item.total)} ({item.percentage}%)
      </p>
    </div>
  );
}

export function AnalyticsPage({ summary, categories, theme }) {
  const [chartGranularity, setChartGranularity] = useState('daily'); // 'daily' | 'weekly'
  const [showIncomeBars, setShowIncomeBars] = useState(false);
  const [breakdownType, setBreakdownType] = useState('expense');
  const [selectedWeekScope, setSelectedWeekScope] = useState('all'); // 'all' | week.id

  useEffect(() => {
    setSelectedWeekScope('all');
  }, [summary.monthKey]);

  const scopedWeek =
    selectedWeekScope === 'all'
      ? null
      : summary.weeklySeries.find((w) => w.id === selectedWeekScope) || null;

  const scopedTxs = scopedWeek
    ? summary.monthTxs.filter(
        (tx) =>
          tx.transaction_date >= scopedWeek.startDate &&
          tx.transaction_date <= scopedWeek.endDate
      )
    : summary.monthTxs;

  const expenseBreakdown = computeCategoryBreakdown(summary.monthTxs, categories, 'expense');
  const activeBreakdown = computeCategoryBreakdown(scopedTxs, categories, breakdownType);

  const topExpenseCat = expenseBreakdown.list[0] || null;
  const axisStroke = theme === 'dark' ? '#94A3B8' : '#64748B';
  const gridStroke = theme === 'dark' ? '#1E293B' : '#E2E8F0';
  const weeklyThresholdAvg = summary.dailyThreshold * 7;

  return (
    <div className="space-y-5">
      {/* Monthly Insights Row */}
      <section aria-label="Điểm nổi bật trong tháng" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>{chartGranularity === 'weekly' ? 'Chi TB / tuần' : 'Chi TB / ngày có chi'}</span>
            <TrendDown size={17} weight="bold" className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-lg font-bold text-slate-950 tabular-nums dark:text-white">
            {chartGranularity === 'weekly'
              ? formatVND(
                  summary.weeklySeries.length > 0
                    ? Math.round(summary.totalExpense / summary.weeklySeries.length)
                    : 0
                )
              : formatVND(summary.avgDailyExpense)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {chartGranularity === 'weekly'
              ? `Trên ${summary.weeklySeries.length} tuần trong tháng`
              : `Trên ${summary.activeSpendDaysCount} / ${summary.daysInMonth} ngày`}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>{chartGranularity === 'weekly' ? 'Tuần chi nhiều nhất' : 'Ngày chi nhiều nhất'}</span>
            <Fire size={17} weight="duotone" className="text-rose-600 dark:text-rose-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-lg font-bold text-rose-700 tabular-nums dark:text-rose-400">
            {chartGranularity === 'weekly'
              ? summary.highestSpendWeek
                ? formatVND(summary.highestSpendWeek.expense)
                : '0 ₫'
              : summary.highestSpendDay
                ? formatVND(summary.highestSpendDay.expense)
                : '0 ₫'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {chartGranularity === 'weekly'
              ? summary.highestSpendWeek
                ? `${summary.highestSpendWeek.label} (${summary.highestSpendWeek.rangeLabel})`
                : 'Chưa phát sinh chi tiêu'
              : summary.highestSpendDay
                ? `Ngày ${formatShortDate(summary.highestSpendDay.dateStr)}`
                : 'Chưa phát sinh chi tiêu'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Danh mục chi lớn nhất</span>
            <ChartPieSlice size={17} weight="duotone" className="text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
          <p className="mt-2 truncate text-lg font-bold text-slate-950 dark:text-white">
            {topExpenseCat ? topExpenseCat.name : 'Chưa có'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {topExpenseCat
              ? `${formatVND(topExpenseCat.total)} (${topExpenseCat.percentage}%)`
              : '—'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>So với tháng trước</span>
            <TrendUp size={17} weight="bold" className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-lg font-bold text-slate-950 tabular-nums dark:text-white">
            {summary.expenseChangePct === null
              ? 'Chưa có dữ liệu'
              : `${summary.expenseChangePct > 0 ? '+' : ''}${summary.expenseChangePct}% chi`}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            Tháng trước chi {formatVND(summary.prevExpense)}
          </p>
        </div>
      </section>

      {/* Daily / Weekly Trend Bar Chart */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-950 sm:text-base dark:text-white">
              {chartGranularity === 'weekly'
                ? `Biểu đồ dòng tiền theo từng tuần (${summary.weeklySeries.length} tuần)`
                : `Biểu đồ dòng tiền theo từng ngày (01 → ${summary.daysInMonth})`}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {chartGranularity === 'weekly'
                ? `Đường nét đứt là ngưỡng chi tiêu 7 ngày (${formatVND(weeklyThresholdAvg)})`
                : `Đường nét đứt là ngưỡng chi tiêu mục tiêu mỗi ngày (${formatVND(summary.dailyThreshold)})`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Daily vs Weekly Granularity Toggle */}
            <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setChartGranularity('daily')}
                className={`h-8 cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors ${
                  chartGranularity === 'daily'
                    ? 'bg-white text-slate-950 shadow-2xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Theo ngày
              </button>
              <button
                type="button"
                onClick={() => setChartGranularity('weekly')}
                className={`h-8 cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors ${
                  chartGranularity === 'weekly'
                    ? 'bg-white text-blue-700 shadow-2xs dark:bg-slate-900 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Theo tuần
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowIncomeBars((prev) => !prev)}
              className={`h-9 cursor-pointer rounded-xl border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                showIncomeBars
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {showIncomeBars ? 'Đang hiện Thu & Chi' : 'Hiện cột Thu'}
            </button>
          </div>
        </div>

        <div className="h-72 w-full sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            {chartGranularity === 'daily' ? (
              <BarChart data={summary.dailySeries} margin={{ top: 10, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: axisStroke }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCompactVND(v)}
                  tick={{ fontSize: 11, fill: axisStroke }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  content={<DailyTooltip />}
                  cursor={{
                    fill: theme === 'dark' ? 'rgba(148,163,184,0.1)' : 'rgba(15,23,42,0.04)',
                  }}
                />
                {summary.dailyThreshold > 0 && (
                  <ReferenceLine
                    y={summary.dailyThreshold}
                    stroke="#D97706"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                  />
                )}
                <Bar
                  dataKey="expense"
                  name="Chi tiêu"
                  fill="#DC2626"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
                {showIncomeBars && (
                  <Bar
                    dataKey="income"
                    name="Thu nhập"
                    fill="#059669"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={22}
                  />
                )}
              </BarChart>
            ) : (
              <BarChart data={summary.weeklySeries} margin={{ top: 10, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: axisStroke }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCompactVND(v)}
                  tick={{ fontSize: 11, fill: axisStroke }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  content={<WeeklyTooltip />}
                  cursor={{
                    fill: theme === 'dark' ? 'rgba(148,163,184,0.1)' : 'rgba(15,23,42,0.04)',
                  }}
                />
                {weeklyThresholdAvg > 0 && (
                  <ReferenceLine
                    y={weeklyThresholdAvg}
                    stroke="#D97706"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                  />
                )}
                <Bar
                  dataKey="expense"
                  name="Chi tiêu"
                  fill="#DC2626"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={44}
                />
                {showIncomeBars && (
                  <Bar
                    dataKey="income"
                    name="Thu nhập"
                    fill="#059669"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={44}
                  />
                )}
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Accessible Weekly Comparison Strip */}
        {chartGranularity === 'weekly' && (
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 sm:grid-cols-3 lg:grid-cols-5 dark:border-slate-800">
            {summary.weeklySeries.map((w) => (
              <div
                key={w.id}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-xs tabular-nums dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-slate-900 dark:text-white">{w.label}</span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">{w.rangeLabel}</span>
                </div>
                <p className="mt-1 font-bold text-rose-700 dark:text-rose-400">
                  -{formatCompactVND(w.expense)}
                </p>
                <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  +{formatCompactVND(w.income)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Category Breakdown: Donut + Accessible Ranked Table (filterable by Whole Month or Specific Week) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-950 sm:text-base dark:text-white">
              Cơ cấu theo danh mục{' '}
              {scopedWeek ? `— ${scopedWeek.label} (${scopedWeek.rangeLabel})` : '— Cả tháng'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tổng cộng:{' '}
              <span className="font-bold text-slate-800 tabular-nums dark:text-slate-200">
                {formatVND(activeBreakdown.total)}
              </span>
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setBreakdownType('expense')}
              className={`h-8 cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors ${
                breakdownType === 'expense'
                  ? 'bg-white text-rose-700 shadow-2xs dark:bg-slate-900 dark:text-rose-400'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Chi tiêu
            </button>
            <button
              type="button"
              onClick={() => setBreakdownType('income')}
              className={`h-8 cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors ${
                breakdownType === 'income'
                  ? 'bg-white text-emerald-700 shadow-2xs dark:bg-slate-900 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Thu nhập
            </button>
          </div>
        </div>

        {/* Week Scope Filter Pills */}
        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedWeekScope('all')}
            className={`h-8 cursor-pointer rounded-lg px-2.5 text-xs font-semibold transition-colors ${
              selectedWeekScope === 'all'
                ? 'bg-slate-900 text-white dark:bg-blue-600'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Cả tháng
          </button>
          {summary.weeklySeries.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setSelectedWeekScope(w.id)}
              className={`h-8 cursor-pointer rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                selectedWeekScope === w.id
                  ? 'bg-slate-900 text-white dark:bg-blue-600'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>

        {activeBreakdown.list.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            Chưa có giao dịch {breakdownType === 'expense' ? 'chi tiêu' : 'thu nhập'} nào trong{' '}
            {scopedWeek ? scopedWeek.label.toLowerCase() : 'tháng này'}.
          </div>
        ) : (
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* Donut Chart */}
            <div className="h-64 w-full lg:col-span-5">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={activeBreakdown.donutSlices}
                    dataKey="total"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={96}
                    paddingAngle={2}
                    strokeWidth={0}
                  >
                    {activeBreakdown.donutSlices.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<DonutTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Accessible Data Breakdown Table */}
            <div className="space-y-3 lg:col-span-7">
              {activeBreakdown.list.map((item) => (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
                        style={{ backgroundColor: item.color }}
                      >
                        <DynamicIcon name={item.icon} size={16} weight="duotone" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {item.count} giao dịch
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right tabular-nums">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {formatVND(item.total)}
                      </p>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {item.percentage}%
                      </p>
                    </div>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(item.percentage, 2)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
