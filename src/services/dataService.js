import {
  DEFAULT_CATEGORIES,
  DEFAULT_WALLETS,
  buildSampleDebts,
  buildSampleTransactions,
} from '../constants/defaults';
import { getCurrentMonthKey } from '../utils/dateUtils';

const STORAGE_KEY = 'cie_app_data_v1';
const THEME_KEY = 'cie_theme_v1';

function createId(prefix) {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildInitialData(withSample = true) {
  const currentMonth = getCurrentMonthKey();
  const sampleDebts = withSample ? buildSampleDebts(new Date()) : { debts: [], debt_payments: [] };
  return {
    wallets: DEFAULT_WALLETS.map((w) => ({ ...w })),
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    transactions: withSample ? buildSampleTransactions(new Date()) : [],
    monthly_budgets: withSample
      ? [
          {
            id: `budget-${currentMonth}`,
            month: currentMonth,
            expense_limit: 9000000,
            daily_warning_threshold: 300000,
            note: 'Hạn mức chi tiêu mục tiêu tháng này',
            created_at: new Date().toISOString(),
          },
        ]
      : [],
    debts: sampleDebts.debts,
    debt_payments: sampleDebts.debt_payments,
  };
}

/**
 * LocalStorage data service matching the exact 4-table Supabase schema:
 * - wallets
 * - categories
 * - transactions
 * - monthly_budgets
 *
 * In Phase 2, swap these methods with @supabase/supabase-js queries
 * without changing any UI component.
 */
export const dataService = {
  loadAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = buildInitialData(true);
        this.saveAll(seeded);
        return seeded;
      }
      const parsed = JSON.parse(raw);
      return {
        wallets: Array.isArray(parsed.wallets) && parsed.wallets.length > 0 ? parsed.wallets : DEFAULT_WALLETS,
        categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : DEFAULT_CATEGORIES,
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        monthly_budgets: Array.isArray(parsed.monthly_budgets) ? parsed.monthly_budgets : [],
        debts: Array.isArray(parsed.debts) ? parsed.debts : [],
        debt_payments: Array.isArray(parsed.debt_payments) ? parsed.debt_payments : [],
      };
    } catch {
      const seeded = buildInitialData(true);
      this.saveAll(seeded);
      return seeded;
    }
  },

  saveAll(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  },

  resetData({ withSample = false } = {}) {
    const next = buildInitialData(withSample);
    this.saveAll(next);
    return next;
  },

  createTransaction(payload) {
    return {
      id: createId('tx'),
      type: payload.type,
      amount: Number(payload.amount),
      transaction_date: payload.transaction_date,
      transaction_time: payload.transaction_time || null,
      wallet_id: payload.wallet_id,
      to_wallet_id: payload.type === 'transfer' ? payload.to_wallet_id : null,
      category_id: payload.type === 'transfer' ? null : payload.category_id,
      note: (payload.note || '').trim(),
      created_at: new Date().toISOString(),
    };
  },

  createWallet(payload) {
    return {
      id: createId('wallet'),
      name: payload.name.trim(),
      type: payload.type || 'other',
      provider: (payload.provider || '').trim(),
      initial_balance: Number(payload.initial_balance) || 0,
      color: payload.color || '#1D4ED8',
      icon: payload.icon || 'wallet',
      is_archived: false,
      created_at: new Date().toISOString(),
    };
  },

  createCategory(payload, sortOrder = 99) {
    return {
      id: createId('cat'),
      name: payload.name.trim(),
      type: payload.type,
      icon: payload.icon || 'dots-three-circle',
      color: payload.color || '#64748B',
      sort_order: sortOrder,
      created_at: new Date().toISOString(),
    };
  },

  createDebt(payload) {
    return {
      id: createId('debt'),
      name: payload.name.trim(),
      source_type: payload.source_type || 'bank',
      provider: (payload.provider || '').trim(),
      total_amount: Number(payload.total_amount) || 0,
      initial_paid: Number(payload.initial_paid) || 0,
      monthly_payment: Number(payload.monthly_payment) || 0,
      due_day: payload.due_day ? Number(payload.due_day) : null,
      color: payload.color || '#1D4ED8',
      note: (payload.note || '').trim(),
      created_at: new Date().toISOString(),
    };
  },

  createDebtPayment(payload) {
    return {
      id: createId('dp'),
      debt_id: payload.debt_id,
      amount: Number(payload.amount) || 0,
      payment_date: payload.payment_date,
      wallet_id: payload.wallet_id || null,
      transaction_id: payload.transaction_id || null,
      note: (payload.note || '').trim(),
      created_at: new Date().toISOString(),
    };
  },

  loadTheme() {
    try {
      return localStorage.getItem(THEME_KEY) || 'light';
    } catch {
      return 'light';
    }
  },

  saveTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  },

  exportJSON(data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thu-chi-backup-${getCurrentMonthKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
