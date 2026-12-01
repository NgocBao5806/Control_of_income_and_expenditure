import { CALENDAR_WEEKDAYS, buildCalendarGrid } from '../../utils/dateUtils';
import { formatCompactVND, formatVND } from '../../utils/formatters';
import { getHeatmapLevel } from '../../utils/financeUtils';

const HEATMAP_STYLES = {
  none: {
    cell: 'bg-white hover:bg-slate-50 border-slate-200/80 dark:bg-slate-900 dark:hover:bg-slate-800/80 dark:border-slate-800',
    dot: null,
  },
  low: {
    cell: 'bg-emerald-50/75 hover:bg-emerald-50 border-emerald-200/80 dark:bg-emerald-950/35 dark:hover:bg-emerald-950/55 dark:border-emerald-900/70',
    dot: 'bg-emerald-500',
  },
  medium: {
    cell: 'bg-amber-50/80 hover:bg-amber-50 border-amber-200/90 dark:bg-amber-950/35 dark:hover:bg-amber-950/55 dark:border-amber-900/70',
    dot: 'bg-amber-500',
  },
  high: {
    cell: 'bg-rose-50/85 hover:bg-rose-50 border-rose-200/90 dark:bg-rose-950/40 dark:hover:bg-rose-950/60 dark:border-rose-900/75',
    dot: 'bg-rose-500',
  },
};

const LEVEL_BADGE = {
  none: { label: 'Chưa chi', cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
  low: { label: 'Chi thấp', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' },
  medium: { label: 'Trong ngưỡng', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' },
  high: { label: 'Vượt ngưỡng', cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' },
};

export function MonthCalendar({
  monthKey,
  dailyMap,
  weeklySeries = [],
  dailyThreshold,
  viewMode = 'daily',
  onChangeViewMode,
  selectedDate,
  selectedWeekId,
  onSelectDate,
  onSelectWeek,
}) {
  const cells = buildCalendarGrid(monthKey);
  const halfThreshold = Math.round(dailyThreshold * 0.5);

  return (
    <section
      aria-label="Lịch quan sát thu chi theo ngày và tuần"
      className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Header + View Mode Switcher */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
            {viewMode === 'weekly' ? 'Quan sát theo từng tuần' : 'Lịch quan sát theo ngày'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {viewMode === 'weekly'
              ? 'Bấm vào một tuần để xem toàn bộ giao dịch tuần đó, hoặc bấm vào từng ngày nhỏ'
              : 'Chạm vào từng ngày để xem hoặc ghi giao dịch chi tiết'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onChangeViewMode && (
            <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => onChangeViewMode('daily')}
                className={`h-8 cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors ${
                  viewMode === 'daily'
                    ? 'bg-white text-slate-950 shadow-2xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                Theo ngày
              </button>
              <button
                type="button"
                onClick={() => onChangeViewMode('weekly')}
                className={`h-8 cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors ${
                  viewMode === 'weekly'
                    ? 'bg-white text-blue-700 shadow-2xs dark:bg-slate-900 dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                Theo tuần
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Heatmap Legend */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5 text-[11px] font-medium text-slate-600 dark:border-slate-800 dark:text-slate-400">
        <span>
          {viewMode === 'weekly'
            ? `Ngưỡng chuẩn mỗi ngày: ${formatVND(dailyThreshold)}`
            : 'Mức chi tiêu so với ngưỡng ngày:'}
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
            &lt; {formatCompactVND(halfThreshold)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" aria-hidden="true" />
            ≤ {formatCompactVND(dailyThreshold)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" aria-hidden="true" />
            &gt; {formatCompactVND(dailyThreshold)}
          </span>
        </div>
      </div>

      {viewMode === 'daily' ? (
        <>
          {/* Weekday Header */}
          <div className="mb-1.5 grid grid-cols-7 gap-1 sm:gap-2">
            {CALENDAR_WEEKDAYS.map((wd, idx) => (
              <div
                key={wd}
                className={`py-1.5 text-center text-xs font-semibold ${
                  idx >= 5
                    ? 'text-blue-700 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Day Grid */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {cells.map((cell) => {
              const stats = cell.isCurrentMonth ? dailyMap[cell.dateStr] : null;
              const income = stats?.income || 0;
              const expense = stats?.expense || 0;
              const transfer = stats?.transfer || 0;
              const level = cell.isCurrentMonth ? getHeatmapLevel(expense, dailyThreshold) : 'none';
              const heat = HEATMAP_STYLES[level];
              const isSelected = !selectedWeekId && cell.dateStr === selectedDate;

              if (!cell.isCurrentMonth) {
                return (
                  <div
                    key={cell.dateStr}
                    aria-hidden="true"
                    className="flex min-h-[62px] flex-col rounded-xl border border-transparent bg-slate-50/50 p-1.5 text-slate-300 sm:min-h-[82px] sm:p-2 dark:bg-slate-950/30 dark:text-slate-700"
                  >
                    <span className="text-xs font-medium tabular-nums">{cell.day}</span>
                  </div>
                );
              }

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => onSelectDate(cell.dateStr)}
                  aria-pressed={isSelected}
                  aria-label={`Ngày ${cell.day}, thu ${formatCompactVND(income)}, chi ${formatCompactVND(expense)}`}
                  className={`group relative flex min-h-[64px] cursor-pointer flex-col justify-between rounded-xl border p-1.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:min-h-[84px] sm:p-2 ${
                    heat.cell
                  } ${
                    isSelected
                      ? 'ring-2 ring-blue-700 ring-offset-1 dark:ring-blue-400 dark:ring-offset-slate-900'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`inline-flex h-6 min-w-6 items-center justify-center rounded-md px-1 text-xs font-bold tabular-nums ${
                        cell.isToday
                          ? 'bg-slate-900 text-white dark:bg-blue-600'
                          : 'text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {cell.day}
                    </span>

                    <div className="flex items-center gap-1">
                      {transfer > 0 && (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-blue-500"
                          title="Có chuyển ví"
                          aria-hidden="true"
                        />
                      )}
                      {heat.dot && (
                        <span
                          className={`h-2 w-2 rounded-full ${heat.dot}`}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  </div>

                  <div className="mt-1 space-y-0.5 text-[10px] leading-tight font-semibold tabular-nums sm:text-[11px]">
                    {income > 0 && (
                      <div className="truncate text-emerald-700 dark:text-emerald-400">
                        +{formatCompactVND(income)}
                      </div>
                    )}
                    {expense > 0 && (
                      <div className="truncate text-rose-700 dark:text-rose-400">
                        -{formatCompactVND(expense)}
                      </div>
                    )}
                    {income === 0 && expense === 0 && transfer > 0 && (
                      <div className="truncate text-blue-600 dark:text-blue-400">
                        ⇄{formatCompactVND(transfer)}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        /* Weekly Observation Cards */
        <div className="space-y-3">
          {weeklySeries.map((week) => {
            const isSelectedWeek = selectedWeekId === week.id;
            const badge = LEVEL_BADGE[week.level] || LEVEL_BADGE.none;
            const usagePct =
              week.weeklyThreshold > 0
                ? Math.min(100, Math.round((week.expense / week.weeklyThreshold) * 100))
                : 0;

            return (
              <div
                key={week.id}
                onClick={() => onSelectWeek && onSelectWeek(week.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectWeek && onSelectWeek(week.id);
                  }
                }}
                className={`cursor-pointer rounded-2xl border p-3.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:p-4 ${
                  isSelectedWeek
                    ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600 dark:border-blue-400 dark:bg-blue-950/30 dark:ring-blue-400'
                    : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-slate-700'
                }`}
              >
                {/* Week Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-950 dark:text-white">
                      {week.label}
                    </span>
                    <span className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 tabular-nums dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
                      {week.rangeLabel}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>

                  <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                    {week.count} giao dịch · {week.dayCount} ngày
                  </span>
                </div>

                {/* Week Totals */}
                <div className="mt-3 grid grid-cols-3 gap-2 text-xs tabular-nums">
                  <div className="rounded-xl bg-white px-2.5 py-2 ring-1 ring-slate-200/70 dark:bg-slate-900 dark:ring-slate-800">
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400">Thu tuần</span>
                    <span className="mt-0.5 block font-bold text-emerald-700 dark:text-emerald-400">
                      +{formatCompactVND(week.income)}
                    </span>
                  </div>
                  <div className="rounded-xl bg-white px-2.5 py-2 ring-1 ring-slate-200/70 dark:bg-slate-900 dark:ring-slate-800">
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400">Chi tuần</span>
                    <span className="mt-0.5 block font-bold text-rose-700 dark:text-rose-400">
                      -{formatCompactVND(week.expense)}
                    </span>
                  </div>
                  <div className="rounded-xl bg-white px-2.5 py-2 ring-1 ring-slate-200/70 dark:bg-slate-900 dark:ring-slate-800">
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400">TB chi / ngày</span>
                    <span className="mt-0.5 block font-bold text-slate-900 dark:text-white">
                      {formatCompactVND(week.avgPerDay)}
                    </span>
                  </div>
                </div>

                {/* Threshold bar */}
                <div className="mt-2.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        week.level === 'high'
                          ? 'bg-rose-500'
                          : week.level === 'medium'
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                      }`}
                      style={{ width: `${usagePct}%` }}
                    />
                  </div>
                </div>

                {/* Mini Day Pills (clickable to jump straight to that day) */}
                <div className="mt-3 grid grid-cols-7 gap-1">
                  {CALENDAR_WEEKDAYS.map((wdLabel, wdIdx) => {
                    const dayObj = week.days.find((d) => d.weekdayIndex === wdIdx);
                    if (!dayObj) {
                      return (
                        <div
                          key={wdLabel}
                          aria-hidden="true"
                          className="rounded-lg border border-transparent py-1.5 text-center text-[10px] text-slate-300 dark:text-slate-700"
                        >
                          {wdLabel}
                        </div>
                      );
                    }
                    const dLevel = getHeatmapLevel(dayObj.expense, dailyThreshold);
                    const dHeat = HEATMAP_STYLES[dLevel];
                    const isDayActive = !selectedWeekId && selectedDate === dayObj.dateStr;

                    return (
                      <button
                        key={dayObj.dateStr}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectDate(dayObj.dateStr);
                        }}
                        className={`flex cursor-pointer flex-col items-center rounded-lg border px-1 py-1.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          dHeat.cell
                        } ${isDayActive ? 'ring-2 ring-blue-600' : ''}`}
                      >
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                          {wdLabel} · {dayObj.day}
                        </span>
                        <span className="mt-0.5 text-[10px] font-bold tabular-nums text-rose-700 dark:text-rose-400">
                          {dayObj.expense > 0 ? `-${formatCompactVND(dayObj.expense)}` : '—'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
