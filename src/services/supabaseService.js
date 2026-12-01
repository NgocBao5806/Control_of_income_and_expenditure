import { supabase } from '../lib/supabaseClient';
import { DEFAULT_CATEGORIES, DEFAULT_WALLETS } from '../constants/defaults';
import { getDaysInMonth } from '../utils/dateUtils';

function ensureClient() {
  if (!supabase) {
    throw new Error('Supabase chưa được cấu hình trong .env.local.');
  }
  return supabase;
}

function makeUuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback RFC4122 v4 UUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function normalizeWallet(row) {
  return {
    ...row,
    provider: row.provider || '',
    initial_balance: Number(row.initial_balance) || 0,
    is_archived: Boolean(row.is_archived),
  };
}

function normalizeCategory(row) {
  return {
    ...row,
    sort_order: Number(row.sort_order) || 0,
  };
}

function normalizeTransaction(row) {
  return {
    ...row,
    amount: Number(row.amount) || 0,
    transaction_time: row.transaction_time || null,
    note: row.note || '',
  };
}

function normalizeBudget(row) {
  return {
    ...row,
    expense_limit: Number(row.expense_limit) || 0,
    daily_warning_threshold: Number(row.daily_warning_threshold) || 0,
    note: row.note || '',
  };
}

function normalizeDebt(row) {
  return {
    ...row,
    provider: row.provider || '',
    total_amount: Number(row.total_amount) || 0,
    initial_paid: Number(row.initial_paid) || 0,
    monthly_payment: Number(row.monthly_payment) || 0,
    due_day: row.due_day ? Number(row.due_day) : null,
    note: row.note || '',
  };
}

function normalizeDebtPayment(row) {
  return {
    ...row,
    amount: Number(row.amount) || 0,
    note: row.note || '',
  };
}

export function translateAuthError(error) {
  const msg = String(error?.message || error || '').toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'Email hoặc mật khẩu chưa đúng. Vui lòng kiểm tra lại.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Email chưa được xác nhận. Vui lòng kiểm tra hộp thư (hoặc tắt Confirm email trong Supabase).';
  }
  if (msg.includes('user already registered')) {
    return 'Email này đã được đăng ký. Hãy chuyển sang tab Đăng nhập.';
  }
  if (msg.includes('password should be at least')) {
    return 'Mật khẩu phải có ít nhất 6 ký tự.';
  }
  if (msg.includes('unable to validate email')) {
    return 'Định dạng email không hợp lệ.';
  }
  if (msg.includes('provider is not enabled')) {
    return 'Đăng nhập Google chưa được bật trong Supabase Dashboard (Authentication → Providers → Google).';
  }
  if (msg.includes('rate limit')) {
    return 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.';
  }
  return error?.message || 'Đã xảy ra lỗi xác thực. Vui lòng thử lại.';
}

export const supabaseService = {
  // ---------------- AUTH ----------------
  async getSession() {
    const client = ensureClient();
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    return data.session;
  },

  onAuthStateChange(callback) {
    const client = ensureClient();
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      callback(session);
    });
    return () => data.subscription.unsubscribe();
  },

  async signInWithEmail(email, password) {
    const client = ensureClient();
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async signUpWithEmail(email, password) {
    const client = ensureClient();
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) throw error;
    return data;
  },

  async signInWithGoogle() {
    const client = ensureClient();
    const { data, error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) throw error;
    return data;
  },

  async resetPassword(email) {
    const client = ensureClient();
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    if (error) throw error;
  },

  async updatePassword(newPassword) {
    const client = ensureClient();
    const { error } = await client.auth.updateUser({ password: newPassword });
    if (error) throw error;
  },

  async signOut() {
    const client = ensureClient();
    const { error } = await client.auth.signOut();
    if (error) throw error;
  },

  // ---------------- FETCH ALL ----------------
  async fetchAllUserData(userId) {
    const client = ensureClient();
    const [wRes, cRes, tRes, bRes, dRes, dpRes] = await Promise.all([
      client.from('wallets').select('*').eq('user_id', userId).order('created_at', { ascending: true }),
      client.from('categories').select('*').eq('user_id', userId).order('sort_order', { ascending: true }),
      client
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .order('transaction_date', { ascending: false })
        .order('created_at', { ascending: false }),
      client.from('monthly_budgets').select('*').eq('user_id', userId),
      client.from('debts').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      client
        .from('debt_payments')
        .select('*')
        .eq('user_id', userId)
        .order('payment_date', { ascending: false }),
    ]);

    const firstError = wRes.error || cRes.error || tRes.error || bRes.error || dRes.error || dpRes.error;
    if (firstError) throw firstError;

    return {
      wallets: (wRes.data || []).map(normalizeWallet),
      categories: (cRes.data || []).map(normalizeCategory),
      transactions: (tRes.data || []).map(normalizeTransaction),
      monthly_budgets: (bRes.data || []).map(normalizeBudget),
      debts: (dRes.data || []).map(normalizeDebt),
      debt_payments: (dpRes.data || []).map(normalizeDebtPayment),
    };
  },

  // ---------------- SEED DEFAULTS FOR NEW CLOUD USER ----------------
  async seedDefaultsForUser(userId) {
    const client = ensureClient();

    const walletRows = DEFAULT_WALLETS.map((w) => ({
      user_id: userId,
      name: w.name,
      type: w.type,
      provider: w.provider || '',
      initial_balance: 0,
      color: w.color,
      icon: w.icon,
      is_archived: false,
    }));

    const catRows = DEFAULT_CATEGORIES.map((c) => ({
      user_id: userId,
      name: c.name,
      type: c.type,
      icon: c.icon,
      color: c.color,
      sort_order: c.sort_order,
    }));

    const [wRes, cRes] = await Promise.all([
      client.from('wallets').insert(walletRows).select('*'),
      client.from('categories').insert(catRows).select('*'),
    ]);

    if (wRes.error) throw wRes.error;
    if (cRes.error) throw cRes.error;

    return this.fetchAllUserData(userId);
  },

  // ---------------- MIGRATE LOCAL STORAGE -> CLOUD ----------------
  async migrateLocalDataToCloud(userId, localData) {
    const client = ensureClient();

    const walletIdMap = {};
    const categoryIdMap = {};
    const txIdMap = {};
    const debtIdMap = {};

    const sourceWallets =
      localData.wallets && localData.wallets.length > 0 ? localData.wallets : DEFAULT_WALLETS;
    const sourceCategories =
      localData.categories && localData.categories.length > 0
        ? localData.categories
        : DEFAULT_CATEGORIES;

    const walletRows = sourceWallets.map((w) => {
      const newId = makeUuid();
      walletIdMap[w.id] = newId;
      return {
        id: newId,
        user_id: userId,
        name: w.name,
        type: w.type || 'other',
        provider: w.provider || '',
        initial_balance: Number(w.initial_balance) || 0,
        color: w.color || '#1D4ED8',
        icon: w.icon || 'wallet',
        is_archived: Boolean(w.is_archived),
      };
    });

    const catRows = sourceCategories.map((c, idx) => {
      const newId = makeUuid();
      categoryIdMap[c.id] = newId;
      return {
        id: newId,
        user_id: userId,
        name: c.name,
        type: c.type || 'expense',
        icon: c.icon || 'dots-three-circle',
        color: c.color || '#64748B',
        sort_order: Number(c.sort_order) || idx + 1,
      };
    });

    const { error: wErr } = await client.from('wallets').insert(walletRows);
    if (wErr) throw wErr;

    const { error: cErr } = await client.from('categories').insert(catRows);
    if (cErr) throw cErr;

    const fallbackWalletId = walletRows[0]?.id;

    const txRows = (localData.transactions || [])
      .filter((tx) => Number(tx.amount) > 0 && tx.transaction_date)
      .map((tx) => {
        const newId = makeUuid();
        txIdMap[tx.id] = newId;
        return {
          id: newId,
          user_id: userId,
          type: tx.type,
          amount: Number(tx.amount),
          transaction_date: tx.transaction_date,
          transaction_time: tx.transaction_time || null,
          wallet_id: walletIdMap[tx.wallet_id] || fallbackWalletId,
          to_wallet_id:
            tx.type === 'transfer' && tx.to_wallet_id ? walletIdMap[tx.to_wallet_id] || null : null,
          category_id:
            tx.type !== 'transfer' && tx.category_id ? categoryIdMap[tx.category_id] || null : null,
          note: tx.note || '',
        };
      });

    if (txRows.length > 0) {
      const { error: tErr } = await client.from('transactions').insert(txRows);
      if (tErr) throw tErr;
    }

    const budgetRows = (localData.monthly_budgets || [])
      .filter((b) => b.month)
      .map((b) => ({
        user_id: userId,
        month: b.month,
        expense_limit: Number(b.expense_limit) || 0,
        daily_warning_threshold: Number(b.daily_warning_threshold) || 0,
        note: b.note || '',
      }));

    if (budgetRows.length > 0) {
      const { error: bErr } = await client
        .from('monthly_budgets')
        .upsert(budgetRows, { onConflict: 'user_id,month' });
      if (bErr) throw bErr;
    }

    const debtRows = (localData.debts || [])
      .filter((d) => Number(d.total_amount) > 0)
      .map((d) => {
        const newId = makeUuid();
        debtIdMap[d.id] = newId;
        return {
          id: newId,
          user_id: userId,
          name: d.name,
          source_type: d.source_type || 'bank',
          provider: d.provider || '',
          total_amount: Number(d.total_amount),
          initial_paid: Number(d.initial_paid) || 0,
          monthly_payment: Number(d.monthly_payment) || 0,
          due_day: d.due_day ? Number(d.due_day) : null,
          color: d.color || '#1D4ED8',
          note: d.note || '',
        };
      });

    if (debtRows.length > 0) {
      const { error: dErr } = await client.from('debts').insert(debtRows);
      if (dErr) throw dErr;
    }

    const dpRows = (localData.debt_payments || [])
      .filter((dp) => debtIdMap[dp.debt_id] && Number(dp.amount) > 0 && dp.payment_date)
      .map((dp) => ({
        user_id: userId,
        debt_id: debtIdMap[dp.debt_id],
        amount: Number(dp.amount),
        payment_date: dp.payment_date,
        wallet_id: dp.wallet_id ? walletIdMap[dp.wallet_id] || null : null,
        transaction_id: dp.transaction_id ? txIdMap[dp.transaction_id] || null : null,
        note: dp.note || '',
      }));

    if (dpRows.length > 0) {
      const { error: dpErr } = await client.from('debt_payments').insert(dpRows);
      if (dpErr) throw dpErr;
    }

    return this.fetchAllUserData(userId);
  },

  // ---------------- TRANSACTIONS CRUD ----------------
  async insertTransaction(userId, payload) {
    const client = ensureClient();
    const { data, error } = await client
      .from('transactions')
      .insert({
        user_id: userId,
        type: payload.type,
        amount: Number(payload.amount),
        transaction_date: payload.transaction_date,
        transaction_time: payload.transaction_time || null,
        wallet_id: payload.wallet_id,
        to_wallet_id: payload.type === 'transfer' ? payload.to_wallet_id : null,
        category_id: payload.type === 'transfer' ? null : payload.category_id,
        note: (payload.note || '').trim(),
      })
      .select('*')
      .single();
    if (error) throw error;
    return normalizeTransaction(data);
  },

  async updateTransaction(userId, id, payload) {
    const client = ensureClient();
    const { data, error } = await client
      .from('transactions')
      .update({
        type: payload.type,
        amount: Number(payload.amount),
        transaction_date: payload.transaction_date,
        transaction_time: payload.transaction_time || null,
        wallet_id: payload.wallet_id,
        to_wallet_id: payload.type === 'transfer' ? payload.to_wallet_id : null,
        category_id: payload.type === 'transfer' ? null : payload.category_id,
        note: (payload.note || '').trim(),
      })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single();
    if (error) throw error;
    return normalizeTransaction(data);
  },

  async deleteTransaction(userId, id) {
    const client = ensureClient();
    const { error } = await client
      .from('transactions')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    if (error) throw error;
  },

  // ---------------- WALLETS CRUD ----------------
  async insertWallet(userId, payload) {
    const client = ensureClient();
    const { data, error } = await client
      .from('wallets')
      .insert({
        user_id: userId,
        name: payload.name.trim(),
        type: payload.type || 'other',
        provider: (payload.provider || '').trim(),
        initial_balance: Number(payload.initial_balance) || 0,
        color: payload.color || '#1D4ED8',
        icon: payload.icon || 'wallet',
        is_archived: false,
      })
      .select('*')
      .single();
    if (error) throw error;
    return normalizeWallet(data);
  },

  async updateWallet(userId, id, payload) {
    const client = ensureClient();
    const { data, error } = await client
      .from('wallets')
      .update({
        name: payload.name.trim(),
        type: payload.type,
        provider: (payload.provider || '').trim(),
        initial_balance: Number(payload.initial_balance) || 0,
        color: payload.color,
        icon: payload.icon,
      })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single();
    if (error) throw error;
    return normalizeWallet(data);
  },

  async archiveWallet(userId, id) {
    const client = ensureClient();
    const { error } = await client
      .from('wallets')
      .update({ is_archived: true })
      .eq('id', id)
      .eq('user_id', userId);
    if (error) throw error;
  },

  // ---------------- CATEGORIES CRUD ----------------
  async insertCategory(userId, payload, sortOrder = 99) {
    const client = ensureClient();
    const { data, error } = await client
      .from('categories')
      .insert({
        user_id: userId,
        name: payload.name.trim(),
        type: payload.type,
        icon: payload.icon || 'dots-three-circle',
        color: payload.color || '#64748B',
        sort_order: sortOrder,
      })
      .select('*')
      .single();
    if (error) throw error;
    return normalizeCategory(data);
  },

  async deleteCategory(userId, id) {
    const client = ensureClient();
    const { error } = await client
      .from('categories')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    if (error) throw error;
  },

  // ---------------- BUDGETS ----------------
  async upsertBudget(userId, { month, expense_limit, daily_warning_threshold }) {
    const client = ensureClient();
    const { data, error } = await client
      .from('monthly_budgets')
      .upsert(
        {
          user_id: userId,
          month,
          expense_limit: Number(expense_limit) || 0,
          daily_warning_threshold: Number(daily_warning_threshold) || 0,
        },
        { onConflict: 'user_id,month' }
      )
      .select('*')
      .single();
    if (error) throw error;
    return normalizeBudget(data);
  },

  // ---------------- DEBTS & PAYMENTS ----------------
  async insertDebt(userId, payload) {
    const client = ensureClient();
    const { data, error } = await client
      .from('debts')
      .insert({
        user_id: userId,
        name: payload.name.trim(),
        source_type: payload.source_type || 'bank',
        provider: (payload.provider || '').trim(),
        total_amount: Number(payload.total_amount) || 0,
        initial_paid: Number(payload.initial_paid) || 0,
        monthly_payment: Number(payload.monthly_payment) || 0,
        due_day: payload.due_day ? Number(payload.due_day) : null,
        color: payload.color || '#1D4ED8',
        note: (payload.note || '').trim(),
      })
      .select('*')
      .single();
    if (error) throw error;
    return normalizeDebt(data);
  },

  async updateDebt(userId, id, payload) {
    const client = ensureClient();
    const { data, error } = await client
      .from('debts')
      .update({
        name: payload.name.trim(),
        source_type: payload.source_type,
        provider: (payload.provider || '').trim(),
        total_amount: Number(payload.total_amount) || 0,
        initial_paid: Number(payload.initial_paid) || 0,
        monthly_payment: Number(payload.monthly_payment) || 0,
        due_day: payload.due_day ? Number(payload.due_day) : null,
        color: payload.color,
        note: (payload.note || '').trim(),
      })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single();
    if (error) throw error;
    return normalizeDebt(data);
  },

  async deleteDebt(userId, id) {
    const client = ensureClient();
    const { error } = await client
      .from('debts')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    if (error) throw error;
  },

  async insertDebtPayment(userId, payload) {
    const client = ensureClient();
    const { data, error } = await client
      .from('debt_payments')
      .insert({
        user_id: userId,
        debt_id: payload.debt_id,
        amount: Number(payload.amount) || 0,
        payment_date: payload.payment_date,
        wallet_id: payload.wallet_id || null,
        transaction_id: payload.transaction_id || null,
        note: (payload.note || '').trim(),
      })
      .select('*')
      .single();
    if (error) throw error;
    return normalizeDebtPayment(data);
  },

  // ---------------- BULK DELETE BY DAY / MONTH / YEAR ----------------
  async deleteByPeriod(userId, { scope, value, includeDebtPayments }) {
    const client = ensureClient();

    let startDate = value;
    let endDate = value;
    if (scope === 'month') {
      const lastDay = String(getDaysInMonth(value)).padStart(2, '0');
      startDate = `${value}-01`;
      endDate = `${value}-${lastDay}`;
    } else if (scope === 'year') {
      startDate = `${value}-01-01`;
      endDate = `${value}-12-31`;
    }

    const txQuery =
      scope === 'day'
        ? client.from('transactions').delete().eq('user_id', userId).eq('transaction_date', value)
        : client
            .from('transactions')
            .delete()
            .eq('user_id', userId)
            .gte('transaction_date', startDate)
            .lte('transaction_date', endDate);

    const { error: txErr } = await txQuery;
    if (txErr) throw txErr;

    if (includeDebtPayments) {
      const dpQuery =
        scope === 'day'
          ? client.from('debt_payments').delete().eq('user_id', userId).eq('payment_date', value)
          : client
              .from('debt_payments')
              .delete()
              .eq('user_id', userId)
              .gte('payment_date', startDate)
              .lte('payment_date', endDate);

      const { error: dpErr } = await dpQuery;
      if (dpErr) throw dpErr;
    }
  },

  // ---------------- REALTIME SUBSCRIPTION ----------------
  subscribeToUserChanges(userId, onChange) {
    const client = ensureClient();
    const tables = [
      'wallets',
      'categories',
      'transactions',
      'monthly_budgets',
      'debts',
      'debt_payments',
    ];

    let debounceTimer = null;
    const trigger = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => onChange(), 350);
    };

    const channel = client.channel(`user-sync-${userId}`);
    for (const table of tables) {
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table, filter: `user_id=eq.${userId}` },
        trigger
      );
    }
    channel.subscribe();

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      client.removeChannel(channel);
    };
  },
};
