import { getDaysInMonth, parseMonthKey, shiftMonthKey } from './dateUtils.js';

export function computeWalletBalances(wallets, transactions) {
  const balances = {};
  for (const w of wallets) {
    balances[w.id] = Number(w.initial_balance) || 0;
  }

  for (const tx of transactions) {
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      if (tx.wallet_id in balances) balances[tx.wallet_id] += amt;
    } else if (tx.type === 'expense') {
      if (tx.wallet_id in balances) balances[tx.wallet_id] -= amt;
    } else if (tx.type === 'transfer') {
      if (tx.wallet_id in balances) balances[tx.wallet_id] -= amt;
      if (tx.to_wallet_id && tx.to_wallet_id in balances) {
        balances[tx.to_wallet_id] += amt;
      }
    }
  }

  return balances;
}

export function getMonthTransactions(monthKey, transactions) {
  return transactions
    .filter((tx) => tx.transaction_date && tx.transaction_date.startsWith(`${monthKey}-`))
    .sort((a, b) => {
      if (a.transaction_date !== b.transaction_date) {
        return b.transaction_date.localeCompare(a.transaction_date);
      }
      const timeA = a.transaction_time || '';
      const timeB = b.transaction_time || '';
      if (timeA !== timeB) {
        return timeB.localeCompare(timeA);
      }
      return (b.created_at || '').localeCompare(a.created_at || '');
    });
}

export function computeMonthlySummary(monthKey, transactions, budget) {
  const monthTxs = getMonthTransactions(monthKey, transactions);
  const daysInMonth = getDaysInMonth(monthKey);

  let totalIncome = 0;
  let totalExpense = 0;
  let totalTransfer = 0;
  const dailyMap = {};

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${monthKey}-${String(d).padStart(2, '0')}`;
    dailyMap[dateStr] = {
      day: d,
      dateStr,
      income: 0,
      expense: 0,
      transfer: 0,
      count: 0,
    };
  }

  for (const tx of monthTxs) {
    const amt = Number(tx.amount) || 0;
    const entry = dailyMap[tx.transaction_date];
    if (tx.type === 'income') {
      totalIncome += amt;
      if (entry) entry.income += amt;
    } else if (tx.type === 'expense') {
      totalExpense += amt;
      if (entry) entry.expense += amt;
    } else if (tx.type === 'transfer') {
      totalTransfer += amt;
      if (entry) entry.transfer += amt;
    }
    if (entry) entry.count += 1;
  }

  const dailySeries = Object.values(dailyMap);
  const activeSpendDays = dailySeries.filter((d) => d.expense > 0);
  const avgDailyExpense = activeSpendDays.length > 0
    ? Math.round(totalExpense / activeSpendDays.length)
    : 0;

  let highestSpendDay = null;
  for (const d of activeSpendDays) {
    if (!highestSpendDay || d.expense > highestSpendDay.expense) {
      highestSpendDay = d;
    }
  }

  // Daily warning threshold for calendar heatmap
  const expenseLimit = Number(budget?.expense_limit) || 0;
  const customDaily = Number(budget?.daily_warning_threshold) || 0;
  let dailyThreshold = 300_000; // sensible VND default if user hasn't set budget yet
  if (customDaily > 0) {
    dailyThreshold = customDaily;
  } else if (expenseLimit > 0) {
    dailyThreshold = Math.round(expenseLimit / daysInMonth);
  } else if (avgDailyExpense > 0) {
    dailyThreshold = avgDailyExpense;
  }

  // Month-over-month comparison
  const prevKey = shiftMonthKey(monthKey, -1);
  const prevTxs = getMonthTransactions(prevKey, transactions);
  let prevIncome = 0;
  let prevExpense = 0;
  for (const tx of prevTxs) {
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') prevIncome += amt;
    if (tx.type === 'expense') prevExpense += amt;
  }

  const expenseChangePct = prevExpense > 0
    ? Math.round(((totalExpense - prevExpense) / prevExpense) * 100)
    : null;
  const incomeChangePct = prevIncome > 0
    ? Math.round(((totalIncome - prevIncome) / prevIncome) * 100)
    : null;

  // Weekly breakdown aligned to Monday -> Sunday calendar rows
  const { year, monthIndex } = parseMonthKey(monthKey);
  const monthNumStr = String(monthIndex + 1).padStart(2, '0');
  const weeklySeries = [];
  let currentWeek = null;

  for (const dayEntry of dailySeries) {
    const jsWeekday = new Date(year, monthIndex, dayEntry.day).getDay(); // 0=Sun..6=Sat
    const monBased = (jsWeekday + 6) % 7; // 0=Mon..6=Sun

    if (!currentWeek || monBased === 0) {
      if (currentWeek) weeklySeries.push(currentWeek);
      const weekIndex = weeklySeries.length + 1;
      currentWeek = {
        weekIndex,
        id: `${monthKey}-W${weekIndex}`,
        label: `Tuần ${weekIndex}`,
        startDay: dayEntry.day,
        endDay: dayEntry.day,
        startDate: dayEntry.dateStr,
        endDate: dayEntry.dateStr,
        rangeLabel: '',
        days: [],
        income: 0,
        expense: 0,
        transfer: 0,
        count: 0,
      };
    }

    currentWeek.endDay = dayEntry.day;
    currentWeek.endDate = dayEntry.dateStr;
    currentWeek.days.push({ ...dayEntry, weekdayIndex: monBased });
    currentWeek.income += dayEntry.income;
    currentWeek.expense += dayEntry.expense;
    currentWeek.transfer += dayEntry.transfer;
    currentWeek.count += dayEntry.count;
  }
  if (currentWeek) weeklySeries.push(currentWeek);

  const enrichedWeeks = weeklySeries.map((w) => {
    const pad = (n) => String(n).padStart(2, '0');
    const dayCount = w.days.length;
    const weeklyThreshold = dailyThreshold * dayCount;
    return {
      ...w,
      dayCount,
      net: w.income - w.expense,
      avgPerDay: dayCount > 0 ? Math.round(w.expense / dayCount) : 0,
      weeklyThreshold,
      level: getHeatmapLevel(w.expense, weeklyThreshold),
      rangeLabel:
        w.startDay === w.endDay
          ? `${pad(w.startDay)}/${monthNumStr}`
          : `${pad(w.startDay)}/${monthNumStr} – ${pad(w.endDay)}/${monthNumStr}`,
    };
  });

  let highestSpendWeek = null;
  for (const w of enrichedWeeks) {
    if (w.expense > 0 && (!highestSpendWeek || w.expense > highestSpendWeek.expense)) {
      highestSpendWeek = w;
    }
  }

  return {
    monthKey,
    monthTxs,
    daysInMonth,
    totalIncome,
    totalExpense,
    totalTransfer,
    netBalance: totalIncome - totalExpense,
    dailyMap,
    dailySeries,
    weeklySeries: enrichedWeeks,
    highestSpendWeek,
    activeSpendDaysCount: activeSpendDays.length,
    avgDailyExpense,
    highestSpendDay,
    expenseLimit,
    dailyThreshold,
    prevIncome,
    prevExpense,
    expenseChangePct,
    incomeChangePct,
  };
}

export function getHeatmapLevel(expense, dailyThreshold) {
  const value = Number(expense) || 0;
  if (value <= 0) return 'none';
  const threshold = Math.max(Number(dailyThreshold) || 300_000, 1);
  const ratio = value / threshold;
  if (ratio < 0.5) return 'low';
  if (ratio <= 1) return 'medium';
  return 'high';
}

export function computeCategoryBreakdown(monthTxs, categories, type = 'expense') {
  const filtered = monthTxs.filter((tx) => tx.type === type);
  const total = filtered.reduce((acc, tx) => acc + (Number(tx.amount) || 0), 0);
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c]));

  const sums = {};
  for (const tx of filtered) {
    const key = tx.category_id || 'uncategorized';
    if (!sums[key]) {
      const cat = catMap[key];
      sums[key] = {
        id: key,
        name: cat?.name || 'Chưa phân loại',
        icon: cat?.icon || 'dots-three-circle',
        color: cat?.color || '#64748B',
        total: 0,
        count: 0,
      };
    }
    sums[key].total += Number(tx.amount) || 0;
    sums[key].count += 1;
  }

  const list = Object.values(sums)
    .sort((a, b) => b.total - a.total)
    .map((item) => ({
      ...item,
      percentage: total > 0 ? Math.round((item.total / total) * 1000) / 10 : 0,
    }));

  // Per ui-ux-pro-max chart guidelines: cap Donut slices at 6 (group tail into "Khác")
  let donutSlices = list;
  if (list.length > 6) {
    const topFive = list.slice(0, 5);
    const rest = list.slice(5);
    const restTotal = rest.reduce((s, x) => s + x.total, 0);
    const restCount = rest.reduce((s, x) => s + x.count, 0);
    donutSlices = [
      ...topFive,
      {
        id: 'grouped-others',
        name: `Khác (${rest.length} mục)`,
        icon: 'dots-three-circle',
        color: '#94A3B8',
        total: restTotal,
        count: restCount,
        percentage: total > 0 ? Math.round((restTotal / total) * 1000) / 10 : 0,
      },
    ];
  }

  return { total, list, donutSlices };
}

export function computeDebtSummary(debts = [], debtPayments = [], monthKey) {
  const paymentsByDebt = {};
  for (const p of debtPayments) {
    if (!paymentsByDebt[p.debt_id]) paymentsByDebt[p.debt_id] = [];
    paymentsByDebt[p.debt_id].push(p);
  }

  const enrichedDebts = debts.map((debt) => {
    const payments = (paymentsByDebt[debt.id] || []).sort((a, b) =>
      (b.payment_date || '').localeCompare(a.payment_date || '')
    );
    const loggedPaid = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const totalAmount = Number(debt.total_amount) || 0;
    const totalPaid = Math.min(totalAmount, (Number(debt.initial_paid) || 0) + loggedPaid);
    const remaining = Math.max(0, totalAmount - totalPaid);
    const progressPct = totalAmount > 0 ? Math.min(100, Math.round((totalPaid / totalAmount) * 100)) : 100;
    const isSettled = remaining === 0;

    const paidThisMonth = monthKey
      ? payments
          .filter((p) => p.payment_date && p.payment_date.startsWith(`${monthKey}-`))
          .reduce((sum, p) => sum + (Number(p.amount) || 0), 0)
      : 0;

    const monthlyObligation = isSettled
      ? 0
      : Math.min(remaining + paidThisMonth, Number(debt.monthly_payment) || 0);
    const remainingThisMonth = Math.max(0, monthlyObligation - paidThisMonth);

    return {
      ...debt,
      payments,
      totalPaid,
      remaining,
      progressPct,
      isSettled,
      paidThisMonth,
      monthlyObligation,
      remainingThisMonth,
    };
  });

  // Sort active debts first (by due_day ascending), settled debts at bottom
  enrichedDebts.sort((a, b) => {
    if (a.isSettled !== b.isSettled) return a.isSettled ? 1 : -1;
    const dueA = a.due_day ?? 99;
    const dueB = b.due_day ?? 99;
    if (dueA !== dueB) return dueA - dueB;
    return b.remaining - a.remaining;
  });

  let totalDebtRemaining = 0;
  let totalBankDebt = 0;
  let totalEwalletDebt = 0;
  let totalOtherDebt = 0;
  let totalMonthlyDue = 0;
  let totalPaidThisMonth = 0;
  let totalRemainingThisMonth = 0;

  const providerMap = {};

  for (const d of enrichedDebts) {
    totalDebtRemaining += d.remaining;
    totalMonthlyDue += d.monthlyObligation;
    totalPaidThisMonth += d.paidThisMonth;
    totalRemainingThisMonth += d.remainingThisMonth;

    if (d.source_type === 'bank') totalBankDebt += d.remaining;
    else if (d.source_type === 'e_wallet') totalEwalletDebt += d.remaining;
    else totalOtherDebt += d.remaining;

    if (d.remaining > 0) {
      const provName = d.provider || d.name || 'Khác';
      const provKey = `${d.source_type}::${provName}`;
      if (!providerMap[provKey]) {
        providerMap[provKey] = {
          key: provKey,
          provider: provName,
          source_type: d.source_type,
          color: d.color || (d.source_type === 'bank' ? '#1D4ED8' : d.source_type === 'e_wallet' ? '#A50064' : '#64748B'),
          remaining: 0,
          monthlyObligation: 0,
          count: 0,
        };
      }
      providerMap[provKey].remaining += d.remaining;
      providerMap[provKey].monthlyObligation += d.monthlyObligation;
      providerMap[provKey].count += 1;
    }
  }

  const byProvider = Object.values(providerMap).sort((a, b) => b.remaining - a.remaining);

  return {
    enrichedDebts,
    activeCount: enrichedDebts.filter((d) => !d.isSettled).length,
    settledCount: enrichedDebts.filter((d) => d.isSettled).length,
    totalDebtRemaining,
    totalBankDebt,
    totalEwalletDebt,
    totalOtherDebt,
    totalMonthlyDue,
    totalPaidThisMonth,
    totalRemainingThisMonth,
    byProvider,
  };
}
