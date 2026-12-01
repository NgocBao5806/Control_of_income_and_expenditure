import { CaretLeft, CaretRight, CalendarBlank } from '@phosphor-icons/react';
import { formatMonthLabel, getCurrentMonthKey } from '../../utils/dateUtils';

export function MonthSelector({ monthKey, onPrev, onNext, onResetToday, compact = false }) {
  const isCurrentMonth = monthKey === getCurrentMonthKey();

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-xs dark:border-slate-700 dark:bg-slate-900">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Tháng trước"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <CaretLeft size={18} weight="bold" aria-hidden="true" />
        </button>

        <div
          className={`flex items-center justify-center gap-1.5 px-2.5 font-semibold text-slate-900 tabular-nums dark:text-slate-50 ${
            compact ? 'min-w-[132px] text-sm' : 'min-w-[156px] text-sm sm:text-base'
          }`}
        >
          <CalendarBlank size={16} weight="duotone" className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>{formatMonthLabel(monthKey)}</span>
        </div>

        <button
          type="button"
          onClick={onNext}
          aria-label="Tháng sau"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <CaretRight size={18} weight="bold" aria-hidden="true" />
        </button>
      </div>

      {!isCurrentMonth && (
        <button
          type="button"
          onClick={onResetToday}
          className="h-11 cursor-pointer rounded-xl border border-blue-200 bg-blue-50 px-3 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60"
        >
          Tháng này
        </button>
      )}
    </div>
  );
}
