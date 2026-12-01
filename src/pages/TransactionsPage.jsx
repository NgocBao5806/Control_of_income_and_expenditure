import { useMemo, useState } from 'react';
import { FunnelSimple, MagnifyingGlass, Plus, Trash } from '@phosphor-icons/react';
import { TransactionItem } from '../components/transactions/TransactionItem';
import { formatDateHeader } from '../utils/dateUtils';
import { formatVND } from '../utils/formatters';

const TYPE_FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'expense', label: 'Chi tiêu' },
  { id: 'income', label: 'Thu nhập' },
  { id: 'transfer', label: 'Chuyển ví' },
];

export function TransactionsPage({
  monthTxs,
  wallets,
  categories,
  categoriesMap,
  walletsMap,
  onOpenAdd,
  onOpenDeletePeriod,
  onEditTx,
  onDeleteTx,
}) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [walletFilter, setWalletFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return monthTxs.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (
        walletFilter !== 'all' &&
        tx.wallet_id !== walletFilter &&
        tx.to_wallet_id !== walletFilter
      ) {
        return false;
      }
      if (categoryFilter !== 'all' && tx.category_id !== categoryFilter) return false;
      if (q) {
        const catName = (categoriesMap[tx.category_id]?.name || '').toLowerCase();
        const walletName = (walletsMap[tx.wallet_id]?.name || '').toLowerCase();
        const noteText = (tx.note || '').toLowerCase();
        if (!catName.includes(q) && !walletName.includes(q) && !noteText.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [monthTxs, typeFilter, walletFilter, categoryFilter, search, categoriesMap, walletsMap]);

  // Group by transaction_date descending
  const groupedByDate = useMemo(() => {
    const map = new Map();
    for (const tx of filtered) {
      if (!map.has(tx.transaction_date)) {
        map.set(tx.transaction_date, []);
      }
      map.get(tx.transaction_date).push(tx);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="space-y-4">
      {/* Filter Toolbar */}
      <section
        aria-label="Bộ lọc giao dịch"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Search */}
          <div className="relative flex-1 md:max-w-sm">
            <MagnifyingGlass
              size={18}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo ghi chú, danh mục, ví..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900"
            />
          </div>

          {/* Type Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {TYPE_FILTERS.map((tf) => {
              const active = typeFilter === tf.id;
              return (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => setTypeFilter(tf.id)}
                  className={`h-9 cursor-pointer rounded-xl px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-blue-600'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {tf.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Secondary Dropdown Filters */}
        <div className="mt-3 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-3 dark:border-slate-800">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            <FunnelSimple size={15} weight="bold" aria-hidden="true" />
            Lọc thêm:
          </span>

          <select
            aria-label="Lọc theo nguồn tiền"
            value={walletFilter}
            onChange={(e) => setWalletFilter(e.target.value)}
            className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">Tất cả nguồn tiền</option>
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc theo danh mục"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">Tất cả danh mục</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.type === 'income' ? 'Thu' : 'Chi'})
              </option>
            ))}
          </select>

          {(typeFilter !== 'all' || walletFilter !== 'all' || categoryFilter !== 'all' || search) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setTypeFilter('all');
                setWalletFilter('all');
                setCategoryFilter('all');
              }}
              className="h-9 cursor-pointer rounded-lg px-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/60"
            >
              Xóa bộ lọc
            </button>
          )}

          <div className="ml-auto flex items-center gap-2.5">
            <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
              {filtered.length} giao dịch
            </span>
            {onOpenDeletePeriod && (
              <button
                type="button"
                onClick={() => onOpenDeletePeriod({ scope: 'month' })}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60"
              >
                <Trash size={14} weight="bold" aria-hidden="true" />
                <span>Xóa ngày/tháng/năm</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Grouped Transaction Ledger */}
      {groupedByDate.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-base font-bold text-slate-800 dark:text-slate-100">
            Không tìm thấy giao dịch phù hợp
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Thử thay đổi bộ lọc hoặc thêm giao dịch mới trong tháng này.
          </p>
          <button
            type="button"
            onClick={() => onOpenAdd()}
            className="mt-4 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Plus size={16} weight="bold" aria-hidden="true" />
            <span>Thêm giao dịch</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByDate.map(([dateStr, items]) => {
            const inc = items
              .filter((t) => t.type === 'income')
              .reduce((s, t) => s + Number(t.amount || 0), 0);
            const exp = items
              .filter((t) => t.type === 'expense')
              .reduce((s, t) => s + Number(t.amount || 0), 0);

            return (
              <section
                key={dateStr}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {formatDateHeader(dateStr)}
                  </h3>
                  <div className="flex items-center gap-3 text-xs font-semibold tabular-nums">
                    {inc > 0 && (
                      <span className="text-emerald-700 dark:text-emerald-400">
                        +{formatVND(inc)}
                      </span>
                    )}
                    {exp > 0 && (
                      <span className="text-rose-700 dark:text-rose-400">
                        -{formatVND(exp)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  {items.map((tx) => (
                    <TransactionItem
                      key={tx.id}
                      transaction={tx}
                      category={categoriesMap[tx.category_id]}
                      wallet={walletsMap[tx.wallet_id]}
                      toWallet={tx.to_wallet_id ? walletsMap[tx.to_wallet_id] : null}
                      onEdit={onEditTx}
                      onDelete={onDeleteTx}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
