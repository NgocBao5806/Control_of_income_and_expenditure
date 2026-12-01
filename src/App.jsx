import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { AuthPage } from './components/auth/AuthPage';
import { MigrateLocalModal } from './components/auth/MigrateLocalModal';
import { DeletePeriodModal } from './components/common/DeletePeriodModal';
import { TransactionModal } from './components/transactions/TransactionModal';
import { OverviewPage } from './pages/OverviewPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { DebtsPage } from './pages/DebtsPage';
import { WalletsPage } from './pages/WalletsPage';
import { isSupabaseConfigured } from './lib/supabaseClient';
import { dataService } from './services/dataService';
import { supabaseService } from './services/supabaseService';
import {
  getCurrentMonthKey,
  getCurrentTimeString,
  getMonthKeyFromDate,
  getTodayString,
  shiftMonthKey,
} from './utils/dateUtils';
import {
  computeDebtSummary,
  computeMonthlySummary,
  computeWalletBalances,
} from './utils/financeUtils';

export default function App() {
  const [data, setData] = useState(() => dataService.loadAll());
  const [theme, setTheme] = useState(() => dataService.loadTheme());
  const [activeTab, setActiveTab] = useState('overview');
  const [monthKey, setMonthKey] = useState(() => getCurrentMonthKey());
  const [selectedDate, setSelectedDate] = useState(() => getTodayString());

  // Supabase Auth & Sync state
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [localOverride, setLocalOverride] = useState(false);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState('local'); // 'local' | 'synced' | 'syncing' | 'error'

  // First-time Local -> Cloud migration prompt
  const [migrationPrompt, setMigrationPrompt] = useState({
    isOpen: false,
    localData: null,
    busy: false,
    error: '',
  });

  // Quick-Add / Edit Transaction Modal state
  const [txModalState, setTxModalState] = useState({
    isOpen: false,
    initialTx: null,
    defaultDate: getTodayString(),
    defaultType: 'expense',
  });

  // Delete by Day / Month / Year Modal state
  const [deletePeriodState, setDeletePeriodState] = useState({
    isOpen: false,
    scope: 'month',
    date: getTodayString(),
  });

  // Toast feedback
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const userId = session?.user?.id || null;
  const userEmail = session?.user?.email || null;
  const isCloudActive = Boolean(isSupabaseConfigured && userId);

  // Apply light/dark theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    dataService.saveTheme(theme);
  }, [theme]);

  // Persist to localStorage (local mode) or per-user fast cache (cloud mode)
  useEffect(() => {
    if (!isCloudActive) {
      dataService.saveAll(data);
    } else if (userId && data.wallets.length > 0) {
      try {
        localStorage.setItem(`cie_cloud_cache_${userId}`, JSON.stringify(data));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [data, isCloudActive, userId]);

  // Listen to Supabase auth session
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let mounted = true;
    supabaseService
      .getSession()
      .then((initialSession) => {
        if (!mounted) return;
        setSession(initialSession);
        if (initialSession) setLocalOverride(false);
        setAuthReady(true);
      })
      .catch(() => {
        if (mounted) setAuthReady(true);
      });

    const unsubscribe = supabaseService.onAuthStateChange((nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        setLocalOverride(false);
      } else {
        setSyncStatus('local');
        setData(dataService.loadAll());
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  // Load user's Cloud data when logged in
  const loadCloudData = useCallback(
    async (uid, { checkMigration = false, silent = false } = {}) => {
      if (!uid) return;
      if (!silent) setCloudLoading(true);
      setSyncStatus('syncing');
      try {
        const cloudData = await supabaseService.fetchAllUserData(uid);
        const cloudIsEmpty =
          cloudData.wallets.length === 0 &&
          cloudData.categories.length === 0 &&
          cloudData.transactions.length === 0;

        if (cloudIsEmpty && checkMigration) {
          const localSnapshot = dataService.loadAll();
          const hasLocalContent =
            (localSnapshot.transactions?.length || 0) > 0 ||
            (localSnapshot.debts?.length || 0) > 0;

          if (hasLocalContent) {
            setData(cloudData);
            setMigrationPrompt({
              isOpen: true,
              localData: localSnapshot,
              busy: false,
              error: '',
            });
            setSyncStatus('synced');
            return;
          }

          const seeded = await supabaseService.seedDefaultsForUser(uid);
          setData(seeded);
          setSyncStatus('synced');
          return;
        }

        setData(cloudData);
        setSyncStatus('synced');
      } catch (err) {
        setSyncStatus('error');
        showToast(err?.message || 'Không thể tải dữ liệu từ Supabase.');
      } finally {
        if (!silent) setCloudLoading(false);
      }
    },
    [showToast]
  );

  // Trigger Cloud load + Realtime subscription whenever userId changes
  useEffect(() => {
    if (!isCloudActive || !userId) return;

    // Show cached user data immediately on reopen while refreshing silently from Cloud
    let hasCache = false;
    try {
      const cachedRaw = localStorage.getItem(`cie_cloud_cache_${userId}`);
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (Array.isArray(parsed.wallets) && parsed.wallets.length > 0) {
          setData(parsed);
          hasCache = true;
        }
      }
    } catch {
      // ignore corrupted cache
    }

    loadCloudData(userId, { checkMigration: !hasCache, silent: hasCache });

    const unsubscribe = supabaseService.subscribeToUserChanges(userId, () => {
      loadCloudData(userId, { checkMigration: false, silent: true });
    });

    return () => unsubscribe();
  }, [isCloudActive, userId, loadCloudData]);

  // Helper wrapper for Cloud writes
  const runCloudWrite = async (fn, successMsg) => {
    setSyncStatus('syncing');
    try {
      const result = await fn();
      setSyncStatus('synced');
      if (successMsg) showToast(successMsg);
      return result;
    } catch (err) {
      setSyncStatus('error');
      showToast(err?.message || 'Lỗi đồng bộ dữ liệu lên Cloud.');
      throw err;
    }
  };

  // Keep selectedDate within current viewed month
  const handleChangeMonth = (nextMonthKey) => {
    setMonthKey(nextMonthKey);
    const today = getTodayString();
    if (today.startsWith(`${nextMonthKey}-`)) {
      setSelectedDate(today);
    } else {
      setSelectedDate(`${nextMonthKey}-01`);
    }
  };

  const walletsMap = useMemo(
    () => Object.fromEntries(data.wallets.map((w) => [w.id, w])),
    [data.wallets]
  );

  const categoriesMap = useMemo(
    () => Object.fromEntries(data.categories.map((c) => [c.id, c])),
    [data.categories]
  );

  const walletBalances = useMemo(
    () => computeWalletBalances(data.wallets, data.transactions),
    [data.wallets, data.transactions]
  );

  const totalAssets = useMemo(
    () =>
      data.wallets
        .filter((w) => !w.is_archived)
        .reduce((sum, w) => sum + (walletBalances[w.id] ?? 0), 0),
    [data.wallets, walletBalances]
  );

  const usedWalletIds = useMemo(() => {
    const ids = new Set();
    for (const tx of data.transactions) {
      if (tx.wallet_id) ids.add(tx.wallet_id);
      if (tx.to_wallet_id) ids.add(tx.to_wallet_id);
    }
    return ids;
  }, [data.transactions]);

  const currentBudget = useMemo(
    () => data.monthly_budgets.find((b) => b.month === monthKey) || null,
    [data.monthly_budgets, monthKey]
  );

  const monthlySummary = useMemo(
    () => computeMonthlySummary(monthKey, data.transactions, currentBudget),
    [monthKey, data.transactions, currentBudget]
  );

  const debtSummary = useMemo(
    () => computeDebtSummary(data.debts, data.debt_payments, monthKey),
    [data.debts, data.debt_payments, monthKey]
  );

  // ---------------- MIGRATION ACTIONS ----------------
  const handleMigrateLocal = async () => {
    if (!userId || !migrationPrompt.localData) return;
    setMigrationPrompt((s) => ({ ...s, busy: true, error: '' }));
    try {
      const uploaded = await supabaseService.migrateLocalDataToCloud(
        userId,
        migrationPrompt.localData
      );
      setData(uploaded);
      setMigrationPrompt({ isOpen: false, localData: null, busy: false, error: '' });
      showToast('Đã đồng bộ toàn bộ dữ liệu từ máy lên Cloud!');
    } catch (err) {
      setMigrationPrompt((s) => ({
        ...s,
        busy: false,
        error: err?.message || 'Lỗi khi tải dữ liệu lên Cloud.',
      }));
    }
  };

  const handleStartFreshCloud = async () => {
    if (!userId) return;
    setMigrationPrompt((s) => ({ ...s, busy: true, error: '' }));
    try {
      const seeded = await supabaseService.seedDefaultsForUser(userId);
      setData(seeded);
      setMigrationPrompt({ isOpen: false, localData: null, busy: false, error: '' });
      showToast('Đã khởi tạo sổ mới trên Cloud.');
    } catch (err) {
      setMigrationPrompt((s) => ({
        ...s,
        busy: false,
        error: err?.message || 'Không thể khởi tạo sổ mới.',
      }));
    }
  };

  // ---------------- TRANSACTION CRUD ----------------
  const openAddModal = ({ date = selectedDate, type = 'expense' } = {}) => {
    setTxModalState({
      isOpen: true,
      initialTx: null,
      defaultDate: date || getTodayString(),
      defaultType: type,
    });
  };

  const openEditModal = (tx) => {
    setTxModalState({
      isOpen: true,
      initialTx: tx,
      defaultDate: tx.transaction_date,
      defaultType: tx.type,
    });
  };

  const handleSaveTransaction = async (payload) => {
    const txMonth = getMonthKeyFromDate(payload.transaction_date);

    if (isCloudActive) {
      try {
        if (payload.id) {
          const updated = await runCloudWrite(
            () => supabaseService.updateTransaction(userId, payload.id, payload),
            'Đã cập nhật giao dịch.'
          );
          setData((prev) => ({
            ...prev,
            transactions: prev.transactions.map((t) => (t.id === updated.id ? updated : t)),
          }));
        } else {
          const created = await runCloudWrite(
            () => supabaseService.insertTransaction(userId, payload),
            'Đã lưu giao dịch lên Cloud.'
          );
          setData((prev) => ({
            ...prev,
            transactions: [created, ...prev.transactions],
          }));
        }
        setMonthKey(txMonth);
        setSelectedDate(payload.transaction_date);
        setTxModalState((s) => ({ ...s, isOpen: false }));
      } catch {
        // toast already displayed
      }
      return;
    }

    setData((prev) => {
      if (payload.id) {
        return {
          ...prev,
          transactions: prev.transactions.map((t) =>
            t.id === payload.id
              ? {
                  ...t,
                  type: payload.type,
                  amount: Number(payload.amount),
                  transaction_date: payload.transaction_date,
                  transaction_time: payload.transaction_time || null,
                  wallet_id: payload.wallet_id,
                  to_wallet_id: payload.to_wallet_id,
                  category_id: payload.category_id,
                  note: (payload.note || '').trim(),
                }
              : t
          ),
        };
      }
      const created = dataService.createTransaction(payload);
      return {
        ...prev,
        transactions: [created, ...prev.transactions],
      };
    });

    setMonthKey(txMonth);
    setSelectedDate(payload.transaction_date);
    setTxModalState((s) => ({ ...s, isOpen: false }));
    showToast(payload.id ? 'Đã cập nhật giao dịch.' : 'Đã thêm giao dịch mới.');
  };

  const handleDeleteTransaction = async (tx) => {
    if (isCloudActive) {
      try {
        await runCloudWrite(
          () => supabaseService.deleteTransaction(userId, tx.id),
          'Đã xóa giao dịch.'
        );
        setData((prev) => ({
          ...prev,
          transactions: prev.transactions.filter((item) => item.id !== tx.id),
        }));
        setTxModalState((s) => ({ ...s, isOpen: false }));
      } catch {
        // handled
      }
      return;
    }

    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((item) => item.id !== tx.id),
    }));
    setTxModalState((s) => ({ ...s, isOpen: false }));
    showToast('Đã xóa giao dịch.');
  };

  // ---------------- WALLET CRUD ----------------
  const handleSaveWallet = async (payload) => {
    if (isCloudActive) {
      try {
        if (payload.id) {
          const updated = await runCloudWrite(
            () => supabaseService.updateWallet(userId, payload.id, payload),
            'Đã cập nhật nguồn tiền.'
          );
          setData((prev) => ({
            ...prev,
            wallets: prev.wallets.map((w) => (w.id === updated.id ? updated : w)),
          }));
          return updated;
        }
        const created = await runCloudWrite(
          () => supabaseService.insertWallet(userId, payload),
          `Đã thêm nguồn tiền "${payload.name}".`
        );
        setData((prev) => ({
          ...prev,
          wallets: [...prev.wallets, created],
        }));
        return created;
      } catch {
        return null;
      }
    }

    if (payload.id) {
      setData((prev) => ({
        ...prev,
        wallets: prev.wallets.map((w) =>
          w.id === payload.id
            ? {
                ...w,
                name: payload.name,
                type: payload.type,
                provider: payload.provider ?? w.provider ?? '',
                initial_balance: payload.initial_balance,
                color: payload.color,
                icon: payload.icon,
              }
            : w
        ),
      }));
      showToast('Đã cập nhật nguồn tiền.');
      return null;
    }

    const created = dataService.createWallet(payload);
    setData((prev) => ({
      ...prev,
      wallets: [...prev.wallets, created],
    }));
    showToast(`Đã thêm nguồn tiền "${created.name}".`);
    return created;
  };

  const handleArchiveWallet = async (wallet) => {
    if (!window.confirm(`Ẩn nguồn tiền "${wallet.name}"? Lịch sử giao dịch cũ vẫn được giữ nguyên.`)) {
      return;
    }
    if (isCloudActive) {
      try {
        await runCloudWrite(
          () => supabaseService.archiveWallet(userId, wallet.id),
          `Đã ẩn ví ${wallet.name}.`
        );
        setData((prev) => ({
          ...prev,
          wallets: prev.wallets.map((w) =>
            w.id === wallet.id ? { ...w, is_archived: true } : w
          ),
        }));
      } catch {
        // handled
      }
      return;
    }

    setData((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) =>
        w.id === wallet.id ? { ...w, is_archived: true } : w
      ),
    }));
    showToast(`Đã ẩn ví ${wallet.name}.`);
  };

  // ---------------- BUDGET & CATEGORY CRUD ----------------
  const handleSaveBudget = async ({ month, expense_limit, daily_warning_threshold }) => {
    if (isCloudActive) {
      try {
        const saved = await runCloudWrite(
          () => supabaseService.upsertBudget(userId, { month, expense_limit, daily_warning_threshold }),
          'Đã lưu hạn mức tháng.'
        );
        setData((prev) => {
          const exists = prev.monthly_budgets.some((b) => b.month === month);
          return {
            ...prev,
            monthly_budgets: exists
              ? prev.monthly_budgets.map((b) => (b.month === month ? saved : b))
              : [...prev.monthly_budgets, saved],
          };
        });
      } catch {
        // handled
      }
      return;
    }

    setData((prev) => {
      const exists = prev.monthly_budgets.some((b) => b.month === month);
      if (exists) {
        return {
          ...prev,
          monthly_budgets: prev.monthly_budgets.map((b) =>
            b.month === month ? { ...b, expense_limit, daily_warning_threshold } : b
          ),
        };
      }
      return {
        ...prev,
        monthly_budgets: [
          ...prev.monthly_budgets,
          {
            id: `budget-${month}`,
            month,
            expense_limit,
            daily_warning_threshold,
            note: '',
            created_at: new Date().toISOString(),
          },
        ],
      };
    });
    showToast('Đã lưu hạn mức tháng.');
  };

  const handleAddCategory = async (payload) => {
    if (isCloudActive) {
      try {
        const created = await runCloudWrite(
          () => supabaseService.insertCategory(userId, payload, data.categories.length + 1),
          `Đã thêm danh mục "${payload.name}".`
        );
        setData((prev) => ({
          ...prev,
          categories: [...prev.categories, created],
        }));
        return created;
      } catch {
        return null;
      }
    }

    const created = dataService.createCategory(payload, data.categories.length + 1);
    setData((prev) => ({
      ...prev,
      categories: [...prev.categories, created],
    }));
    showToast(`Đã thêm danh mục "${created.name}".`);
    return created;
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`Xóa danh mục "${cat.name}"?`)) return;
    if (isCloudActive) {
      try {
        await runCloudWrite(
          () => supabaseService.deleteCategory(userId, cat.id),
          `Đã xóa danh mục "${cat.name}".`
        );
        setData((prev) => ({
          ...prev,
          categories: prev.categories.filter((c) => c.id !== cat.id),
        }));
      } catch {
        // handled
      }
      return;
    }

    setData((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== cat.id),
    }));
    showToast(`Đã xóa danh mục "${cat.name}".`);
  };

  // ---------------- DEBT CRUD & PAYMENT ----------------
  const handleSaveDebt = async (payload) => {
    if (isCloudActive) {
      try {
        if (payload.id) {
          const updated = await runCloudWrite(
            () => supabaseService.updateDebt(userId, payload.id, payload),
            'Đã cập nhật khoản nợ.'
          );
          setData((prev) => ({
            ...prev,
            debts: (prev.debts || []).map((d) => (d.id === updated.id ? updated : d)),
          }));
          return;
        }
        const created = await runCloudWrite(
          () => supabaseService.insertDebt(userId, payload),
          `Đã thêm khoản nợ "${payload.name}".`
        );
        setData((prev) => ({
          ...prev,
          debts: [created, ...(prev.debts || [])],
        }));
      } catch {
        // handled
      }
      return;
    }

    if (payload.id) {
      setData((prev) => ({
        ...prev,
        debts: (prev.debts || []).map((d) =>
          d.id === payload.id
            ? {
                ...d,
                name: payload.name,
                source_type: payload.source_type,
                provider: payload.provider,
                total_amount: payload.total_amount,
                initial_paid: payload.initial_paid,
                monthly_payment: payload.monthly_payment,
                due_day: payload.due_day,
                color: payload.color,
                note: payload.note,
              }
            : d
        ),
      }));
      showToast('Đã cập nhật khoản nợ.');
      return;
    }

    const created = dataService.createDebt(payload);
    setData((prev) => ({
      ...prev,
      debts: [created, ...(prev.debts || [])],
    }));
    showToast(`Đã thêm khoản nợ "${created.name}".`);
  };

  const handleDeleteDebt = async (debt) => {
    if (!window.confirm(`Xóa khoản nợ "${debt.name}" và lịch sử trả nợ liên quan?`)) {
      return;
    }
    if (isCloudActive) {
      try {
        await runCloudWrite(
          () => supabaseService.deleteDebt(userId, debt.id),
          `Đã xóa khoản nợ "${debt.name}".`
        );
        setData((prev) => ({
          ...prev,
          debts: (prev.debts || []).filter((d) => d.id !== debt.id),
          debt_payments: (prev.debt_payments || []).filter((p) => p.debt_id !== debt.id),
        }));
      } catch {
        // handled
      }
      return;
    }

    setData((prev) => ({
      ...prev,
      debts: (prev.debts || []).filter((d) => d.id !== debt.id),
      debt_payments: (prev.debt_payments || []).filter((p) => p.debt_id !== debt.id),
    }));
    showToast(`Đã xóa khoản nợ "${debt.name}".`);
  };

  const handleRecordDebtPayment = async ({
    debt,
    amount,
    payment_date,
    wallet_id,
    recordAsExpense,
    note,
  }) => {
    if (isCloudActive) {
      try {
        await runCloudWrite(async () => {
          let createdTx = null;
          let createdCat = null;

          if (recordAsExpense && wallet_id) {
            let debtCat = data.categories.find(
              (c) => c.type === 'expense' && c.name.toLowerCase() === 'trả nợ'
            );
            if (!debtCat) {
              debtCat = await supabaseService.insertCategory(
                userId,
                { name: 'Trả nợ', type: 'expense', icon: 'receipt', color: '#BE123C' },
                data.categories.length + 1
              );
              createdCat = debtCat;
            }
            createdTx = await supabaseService.insertTransaction(userId, {
              type: 'expense',
              amount,
              transaction_date: payment_date,
              transaction_time: getCurrentTimeString(),
              wallet_id,
              category_id: debtCat.id,
              note: note || `Trả nợ ${debt.name}`,
            });
          }

          const paymentRecord = await supabaseService.insertDebtPayment(userId, {
            debt_id: debt.id,
            amount,
            payment_date,
            wallet_id,
            transaction_id: createdTx?.id || null,
            note: note || `Trả nợ ${debt.name}`,
          });

          setData((prev) => ({
            ...prev,
            categories: createdCat ? [...prev.categories, createdCat] : prev.categories,
            transactions: createdTx ? [createdTx, ...prev.transactions] : prev.transactions,
            debt_payments: [paymentRecord, ...(prev.debt_payments || [])],
          }));
        }, recordAsExpense ? `Đã ghi nhận trả nợ "${debt.name}" và trừ vào ví.` : `Đã ghi nhận trả nợ "${debt.name}".`);
      } catch {
        // handled
      }
      return;
    }

    setData((prev) => {
      let nextCategories = prev.categories;
      let createdTx = null;

      if (recordAsExpense && wallet_id) {
        let debtCat = prev.categories.find(
          (c) => c.id === 'cat-debt' || (c.type === 'expense' && c.name.toLowerCase() === 'trả nợ')
        );
        if (!debtCat) {
          debtCat = dataService.createCategory(
            { name: 'Trả nợ', type: 'expense', icon: 'receipt', color: '#BE123C' },
            prev.categories.length + 1
          );
          nextCategories = [...prev.categories, debtCat];
        }
        createdTx = dataService.createTransaction({
          type: 'expense',
          amount,
          transaction_date: payment_date,
          transaction_time: getCurrentTimeString(),
          wallet_id,
          category_id: debtCat.id,
          note: note || `Trả nợ ${debt.name}`,
        });
      }

      const paymentRecord = dataService.createDebtPayment({
        debt_id: debt.id,
        amount,
        payment_date,
        wallet_id,
        transaction_id: createdTx?.id || null,
        note: note || `Trả nợ ${debt.name}`,
      });

      return {
        ...prev,
        categories: nextCategories,
        transactions: createdTx ? [createdTx, ...prev.transactions] : prev.transactions,
        debt_payments: [paymentRecord, ...(prev.debt_payments || [])],
      };
    });

    showToast(
      recordAsExpense
        ? `Đã ghi nhận trả nợ "${debt.name}" và trừ vào ví.`
        : `Đã ghi nhận trả nợ "${debt.name}".`
    );
  };

  // ---------------- BULK DELETE & LOCAL RESET ----------------
  const handleResetEmpty = () => {
    if (!window.confirm('Xóa toàn bộ giao dịch mẫu để bắt đầu sổ trắng?')) return;
    setData(dataService.resetData({ withSample: false }));
    showToast('Đã chuyển sang sổ trắng.');
  };

  const handleResetSample = () => {
    if (!window.confirm('Khôi phục bộ dữ liệu mẫu để trải nghiệm lại?')) return;
    setData(dataService.resetData({ withSample: true }));
    setMonthKey(getCurrentMonthKey());
    setSelectedDate(getTodayString());
    showToast('Đã nạp lại dữ liệu mẫu.');
  };

  const openDeletePeriodModal = ({ scope = 'month', date } = {}) => {
    setDeletePeriodState({
      isOpen: true,
      scope,
      date: date || selectedDate || getTodayString(),
    });
  };

  const handleConfirmDeletePeriod = async ({ scope, value, includeDebtPayments, periodLabel }) => {
    const matchesPeriod = (dateStr) => {
      if (!dateStr) return false;
      if (scope === 'day') return dateStr === value;
      return dateStr.startsWith(`${value}-`);
    };

    const removedTxCount = data.transactions.filter((tx) => matchesPeriod(tx.transaction_date)).length;
    const removedDebtPaymentCount = includeDebtPayments
      ? (data.debt_payments || []).filter((dp) => matchesPeriod(dp.payment_date)).length
      : 0;
    const totalRemoved = removedTxCount + removedDebtPaymentCount;

    if (isCloudActive) {
      try {
        await runCloudWrite(
          () => supabaseService.deleteByPeriod(userId, { scope, value, includeDebtPayments }),
          `Đã xóa ${totalRemoved} mục trong ${periodLabel}.`
        );
        setData((prev) => ({
          ...prev,
          transactions: prev.transactions.filter((tx) => !matchesPeriod(tx.transaction_date)),
          debt_payments: includeDebtPayments
            ? (prev.debt_payments || []).filter((dp) => !matchesPeriod(dp.payment_date))
            : prev.debt_payments || [],
        }));
        setDeletePeriodState((s) => ({ ...s, isOpen: false }));
      } catch {
        // handled
      }
      return;
    }

    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => !matchesPeriod(tx.transaction_date)),
      debt_payments: includeDebtPayments
        ? (prev.debt_payments || []).filter((dp) => !matchesPeriod(dp.payment_date))
        : prev.debt_payments || [],
    }));

    setDeletePeriodState((s) => ({ ...s, isOpen: false }));
    showToast(`Đã xóa ${totalRemoved} mục trong ${periodLabel}.`);
  };

  const handleUpdatePassword = async (newPassword) => {
    await supabaseService.updatePassword(newPassword);
    showToast('Đã lưu mật khẩu! Bạn có thể đăng nhập bằng Email + Mật khẩu này trên iPhone.');
  };

  const handleSignOut = async () => {
    if (!window.confirm('Bạn muốn đăng xuất khỏi tài khoản Cloud?')) return;
    try {
      if (userId) {
        try {
          localStorage.removeItem(`cie_cloud_cache_${userId}`);
        } catch {
          // ignore
        }
      }
      await supabaseService.signOut();
      showToast('Đã đăng xuất.');
    } catch (err) {
      showToast(err?.message || 'Không thể đăng xuất.');
    }
  };

  // ---------------- AUTH GATE VIEWS ----------------
  if (isSupabaseConfigured && !authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-500 dark:bg-slate-950 dark:text-slate-400">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  if (isSupabaseConfigured && !session && !localOverride) {
    return (
      <AuthPage
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onContinueLocal={() => {
          setLocalOverride(true);
          setData(dataService.loadAll());
          setSyncStatus('local');
        }}
      />
    );
  }

  if (isCloudActive && cloudLoading && data.wallets.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-500 dark:bg-slate-950 dark:text-slate-400">
        Đang đồng bộ dữ liệu từ Supabase Cloud...
      </div>
    );
  }

  return (
    <AppLayout
      activeTab={activeTab}
      onChangeTab={setActiveTab}
      monthKey={monthKey}
      onPrevMonth={() => handleChangeMonth(shiftMonthKey(monthKey, -1))}
      onNextMonth={() => handleChangeMonth(shiftMonthKey(monthKey, 1))}
      onResetMonth={() => handleChangeMonth(getCurrentMonthKey())}
      totalAssets={totalAssets}
      totalDebtRemaining={debtSummary.totalDebtRemaining}
      theme={theme}
      onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      onOpenAddModal={() => openAddModal({ date: selectedDate })}
      userEmail={userEmail}
      syncStatus={syncStatus}
      isSupabaseConfigured={isSupabaseConfigured}
      onRequestAuth={() => setLocalOverride(false)}
      onSignOut={handleSignOut}
    >
      {activeTab === 'overview' && (
        <OverviewPage
          summary={monthlySummary}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          categoriesMap={categoriesMap}
          walletsMap={walletsMap}
          onOpenAddForDate={(date) => openAddModal({ date })}
          onOpenDeletePeriod={openDeletePeriodModal}
          onEditTx={openEditModal}
          onDeleteTx={handleDeleteTransaction}
        />
      )}

      {activeTab === 'transactions' && (
        <TransactionsPage
          monthTxs={monthlySummary.monthTxs}
          wallets={data.wallets}
          categories={data.categories}
          categoriesMap={categoriesMap}
          walletsMap={walletsMap}
          onOpenAdd={() => openAddModal({ date: selectedDate })}
          onOpenDeletePeriod={openDeletePeriodModal}
          onEditTx={openEditModal}
          onDeleteTx={handleDeleteTransaction}
        />
      )}

      {activeTab === 'analytics' && (
        <AnalyticsPage
          summary={monthlySummary}
          categories={data.categories}
          theme={theme}
        />
      )}

      {activeTab === 'debts' && (
        <DebtsPage
          monthKey={monthKey}
          debtSummary={debtSummary}
          wallets={data.wallets}
          onSaveDebt={handleSaveDebt}
          onDeleteDebt={handleDeleteDebt}
          onRecordDebtPayment={handleRecordDebtPayment}
        />
      )}

      {activeTab === 'wallets' && (
        <WalletsPage
          monthKey={monthKey}
          wallets={data.wallets}
          walletBalances={walletBalances}
          usedWalletIds={usedWalletIds}
          totalAssets={totalAssets}
          categories={data.categories}
          currentBudget={currentBudget}
          onSaveWallet={handleSaveWallet}
          onArchiveWallet={handleArchiveWallet}
          onOpenTransfer={() => openAddModal({ date: getTodayString(), type: 'transfer' })}
          onSaveBudget={handleSaveBudget}
          onAddCategory={handleAddCategory}
          onDeleteCategory={handleDeleteCategory}
          onOpenDeletePeriod={openDeletePeriodModal}
          onExportJSON={() => dataService.exportJSON(data)}
          onResetEmpty={handleResetEmpty}
          onResetSample={handleResetSample}
          userEmail={userEmail}
          isSupabaseConfigured={isSupabaseConfigured}
          syncStatus={syncStatus}
          onRefreshCloud={() => loadCloudData(userId, { silent: true })}
          onRequestAuth={() => setLocalOverride(false)}
          onUpdatePassword={handleUpdatePassword}
          onSignOut={handleSignOut}
        />
      )}

      {/* Global Quick-Add / Edit Transaction Modal */}
      <TransactionModal
        isOpen={txModalState.isOpen}
        initialTx={txModalState.initialTx}
        defaultDate={txModalState.defaultDate}
        defaultType={txModalState.defaultType}
        wallets={data.wallets}
        categories={data.categories}
        onClose={() => setTxModalState((s) => ({ ...s, isOpen: false }))}
        onSave={handleSaveTransaction}
        onDelete={handleDeleteTransaction}
        onQuickAddCategory={handleAddCategory}
        onQuickAddWallet={handleSaveWallet}
      />

      {/* Delete Data by Day / Month / Year Modal */}
      <DeletePeriodModal
        isOpen={deletePeriodState.isOpen}
        initialScope={deletePeriodState.scope}
        defaultDate={deletePeriodState.date}
        defaultMonthKey={monthKey}
        transactions={data.transactions}
        debtPayments={data.debt_payments || []}
        onClose={() => setDeletePeriodState((s) => ({ ...s, isOpen: false }))}
        onConfirmDelete={handleConfirmDeletePeriod}
        onExportJSON={() => dataService.exportJSON(data)}
      />

      {/* Local -> Cloud First-Login Migration Modal */}
      <MigrateLocalModal
        isOpen={migrationPrompt.isOpen}
        localData={migrationPrompt.localData}
        busy={migrationPrompt.busy}
        error={migrationPrompt.error}
        onMigrate={handleMigrateLocal}
        onStartFresh={handleStartFreshCloud}
      />

      {/* Live Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg lg:bottom-6 dark:bg-blue-600"
        >
          {toast}
        </div>
      )}
    </AppLayout>
  );
}
