const WEEKDAY_LABELS_VI = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];

export const CALENDAR_WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function pad2(n) {
  return String(n).padStart(2, '0');
}

export function getTodayString() {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

export function getCurrentTimeString() {
  const now = new Date();
  return `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
}

export function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
}

export function getMonthKeyFromDate(dateStr) {
  return String(dateStr || getTodayString()).slice(0, 7);
}

export function parseMonthKey(monthKey) {
  const [yStr, mStr] = String(monthKey).split('-');
  return {
    year: Number(yStr),
    monthIndex: Number(mStr) - 1, // 0..11
  };
}

export function shiftMonthKey(monthKey, delta) {
  const { year, monthIndex } = parseMonthKey(monthKey);
  const d = new Date(year, monthIndex + delta, 1);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
}

export function getDaysInMonth(monthKey) {
  const { year, monthIndex } = parseMonthKey(monthKey);
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function formatMonthLabel(monthKey) {
  const { year, monthIndex } = parseMonthKey(monthKey);
  return `Tháng ${pad2(monthIndex + 1)} / ${year}`;
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

export function formatDateHeader(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  const weekday = WEEKDAY_LABELS_VI[dateObj.getDay()];
  const todayStr = getTodayString();
  const suffix = dateStr === todayStr ? ' · Hôm nay' : '';
  return `${weekday}, ${pad2(d)}/${pad2(m)}/${y}${suffix}`;
}

export function buildCalendarGrid(monthKey) {
  const { year, monthIndex } = parseMonthKey(monthKey);
  const firstDayOfMonth = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  // Convert JS Sunday=0..Saturday=6 to Monday=0..Sunday=6
  const startWeekday = (firstDayOfMonth.getDay() + 6) % 7;
  const todayStr = getTodayString();

  const cells = [];

  // Leading days from previous month
  const prevMonthDays = new Date(year, monthIndex, 0).getDate();
  const prevMonthKey = shiftMonthKey(monthKey, -1);
  for (let i = startWeekday - 1; i >= 0; i--) {
    const day = prevMonthDays - i;
    const dateStr = `${prevMonthKey}-${pad2(day)}`;
    cells.push({
      dateStr,
      day,
      isCurrentMonth: false,
      isToday: dateStr === todayStr,
    });
  }

  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${monthKey}-${pad2(day)}`;
    cells.push({
      dateStr,
      day,
      isCurrentMonth: true,
      isToday: dateStr === todayStr,
    });
  }

  // Trailing days to complete full weeks (35 or 42 cells)
  const nextMonthKey = shiftMonthKey(monthKey, 1);
  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const needed = 7 - remainder;
    for (let day = 1; day <= needed; day++) {
      const dateStr = `${nextMonthKey}-${pad2(day)}`;
      cells.push({
        dateStr,
        day,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
      });
    }
  }

  return cells;
}
