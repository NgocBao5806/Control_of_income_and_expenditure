export const WALLET_TYPES = [
  { value: 'cash', label: 'Tiền mặt', defaultIcon: 'money', defaultColor: '#059669' },
  { value: 'bank', label: 'Ngân hàng', defaultIcon: 'bank', defaultColor: '#1D4ED8' },
  { value: 'e_wallet', label: 'Ví điện tử', defaultIcon: 'device-mobile', defaultColor: '#0284C7' },
  { value: 'other', label: 'Khác', defaultIcon: 'wallet', defaultColor: '#475569' },
];

export const BANK_PRESETS = [
  { name: 'Vietcombank', short: 'VCB', color: '#007A33' },
  { name: 'Techcombank', short: 'TCB', color: '#D9232E' },
  { name: 'MB Bank', short: 'MB', color: '#141ED2' },
  { name: 'BIDV', short: 'BIDV', color: '#005B9F' },
  { name: 'VietinBank', short: 'CTG', color: '#0062A8' },
  { name: 'VPBank', short: 'VPB', color: '#008B45' },
  { name: 'ACB', short: 'ACB', color: '#005BAA' },
  { name: 'TPBank', short: 'TPB', color: '#6D28D9' },
  { name: 'Agribank', short: 'VBA', color: '#AE1C3E' },
  { name: 'Sacombank', short: 'STB', color: '#0068B7' },
  { name: 'VIB', short: 'VIB', color: '#0284C7' },
  { name: 'HDBank', short: 'HDB', color: '#C8102E' },
  { name: 'MSB', short: 'MSB', color: '#EA580C' },
  { name: 'OCB', short: 'OCB', color: '#059669' },
  { name: 'SHB', short: 'SHB', color: '#D97706' },
  { name: 'Cake by VPBank', short: 'Cake', color: '#0EA5E9' },
  { name: 'Timo', short: 'Timo', color: '#4F46E5' },
];

export const EWALLET_PRESETS = [
  { name: 'MoMo', short: 'MoMo', color: '#A50064' },
  { name: 'ZaloPay', short: 'ZaloPay', color: '#0068FF' },
  { name: 'VNPay', short: 'VNPay', color: '#005BAA' },
  { name: 'ShopeePay', short: 'SPay', color: '#EE4D2D' },
  { name: 'Viettel Money', short: 'VTM', color: '#EE0033' },
  { name: 'Apple Pay', short: 'Apple', color: '#0F172A' },
];

export const COLOR_SWATCHES = [
  '#059669',
  '#1D4ED8',
  '#0284C7',
  '#D97706',
  '#DC2626',
  '#EA580C',
  '#0D9488',
  '#4F46E5',
  '#A50064',
  '#64748B',
];

export const CATEGORY_ICON_OPTIONS = [
  'fork-knife',
  'coffee',
  'car',
  'house',
  'receipt',
  'shopping-bag',
  'game-controller',
  'heartbeat',
  'graduation-cap',
  'briefcase',
  'gift',
  'trend-up',
  'piggy-bank',
  'credit-card',
  'dots-three-circle',
];

export const DEFAULT_WALLETS = [
  {
    id: 'wallet-cash',
    name: 'Tiền mặt',
    type: 'cash',
    initial_balance: 2500000,
    color: '#059669',
    icon: 'money',
    is_archived: false,
    created_at: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'wallet-bank',
    name: 'Ngân hàng',
    type: 'bank',
    initial_balance: 18000000,
    color: '#1D4ED8',
    icon: 'bank',
    is_archived: false,
    created_at: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'wallet-ewallet',
    name: 'Ví điện tử',
    type: 'e_wallet',
    initial_balance: 2500000,
    color: '#0284C7',
    icon: 'device-mobile',
    is_archived: false,
    created_at: '2026-01-01T00:00:00.000Z',
  },
];

export const DEFAULT_CATEGORIES = [
  // Expense categories
  { id: 'cat-food', name: 'Ăn uống', type: 'expense', icon: 'fork-knife', color: '#EA580C', sort_order: 1 },
  { id: 'cat-transport', name: 'Di chuyển', type: 'expense', icon: 'car', color: '#0284C7', sort_order: 2 },
  { id: 'cat-bills', name: 'Hóa đơn & Nhà ở', type: 'expense', icon: 'house', color: '#1D4ED8', sort_order: 3 },
  { id: 'cat-shopping', name: 'Mua sắm', type: 'expense', icon: 'shopping-bag', color: '#D97706', sort_order: 4 },
  { id: 'cat-entertainment', name: 'Giải trí', type: 'expense', icon: 'game-controller', color: '#4F46E5', sort_order: 5 },
  { id: 'cat-health', name: 'Sức khỏe', type: 'expense', icon: 'heartbeat', color: '#DC2626', sort_order: 6 },
  { id: 'cat-education', name: 'Học tập', type: 'expense', icon: 'graduation-cap', color: '#0D9488', sort_order: 7 },
  { id: 'cat-debt', name: 'Trả nợ', type: 'expense', icon: 'receipt', color: '#BE123C', sort_order: 8 },
  { id: 'cat-expense-other', name: 'Chi khác', type: 'expense', icon: 'dots-three-circle', color: '#64748B', sort_order: 9 },
  // Income categories
  { id: 'cat-salary', name: 'Lương', type: 'income', icon: 'briefcase', color: '#059669', sort_order: 1 },
  { id: 'cat-bonus', name: 'Thưởng', type: 'income', icon: 'gift', color: '#0D9488', sort_order: 2 },
  { id: 'cat-side', name: 'Thu nhập phụ', type: 'income', icon: 'trend-up', color: '#1D4ED8', sort_order: 3 },
  { id: 'cat-income-other', name: 'Thu khác', type: 'income', icon: 'dots-three-circle', color: '#64748B', sort_order: 4 },
];

export const DEBT_SOURCE_TYPES = [
  { value: 'bank', label: 'Ngân hàng', defaultIcon: 'bank', defaultColor: '#1D4ED8' },
  { value: 'e_wallet', label: 'Ví điện tử', defaultIcon: 'device-mobile', defaultColor: '#A50064' },
  { value: 'other', label: 'Khác / Cá nhân', defaultIcon: 'wallet', defaultColor: '#475569' },
];

export function buildSampleDebts(referenceDate = new Date()) {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const prevDate = new Date(year, month - 1, 15);
  const prevDateStr = `${prevDate.getFullYear()}-${pad2(prevDate.getMonth() + 1)}-15`;

  const debts = [
    {
      id: 'debt-sample-1',
      name: 'Ví Trả Sau MoMo',
      source_type: 'e_wallet',
      provider: 'MoMo',
      total_amount: 3200000,
      initial_paid: 800000,
      monthly_payment: 800000,
      due_day: 10,
      color: '#A50064',
      note: 'Chi tiêu mua sắm & thanh toán hóa đơn trả sau',
      created_at: new Date(year, month - 2, 10).toISOString(),
    },
    {
      id: 'debt-sample-2',
      name: 'SPayLater ShopeePay',
      source_type: 'e_wallet',
      provider: 'ShopeePay',
      total_amount: 1800000,
      initial_paid: 600000,
      monthly_payment: 600000,
      due_day: 10,
      color: '#EE4D2D',
      note: 'Trả góp đồ gia dụng 3 kỳ',
      created_at: new Date(year, month - 1, 5).toISOString(),
    },
    {
      id: 'debt-sample-3',
      name: 'Thẻ tín dụng Techcombank',
      source_type: 'bank',
      provider: 'Techcombank',
      total_amount: 9600000,
      initial_paid: 1600000,
      monthly_payment: 1600000,
      due_day: 20,
      color: '#D9232E',
      note: 'Trả góp 0% laptop 6 tháng',
      created_at: new Date(year, month - 2, 20).toISOString(),
    },
  ];

  const debt_payments = [
    {
      id: 'dp-sample-1',
      debt_id: 'debt-sample-3',
      amount: 1600000,
      payment_date: prevDateStr,
      wallet_id: 'wallet-bank',
      transaction_id: null,
      note: 'Thanh toán kỳ tháng trước',
      created_at: prevDate.toISOString(),
    },
  ];

  return { debts, debt_payments };
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

export function buildSampleTransactions(referenceDate = new Date()) {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth(); // 0-indexed
  const daysInCurrent = new Date(year, month + 1, 0).getDate();
  const todayDay = Math.min(referenceDate.getDate(), daysInCurrent);

  const curMonthPrefix = `${year}-${pad2(month + 1)}`;
  const prevDate = new Date(year, month - 1, 1);
  const prevMonthPrefix = `${prevDate.getFullYear()}-${pad2(prevDate.getMonth() + 1)}`;

  const clampDay = (d) => pad2(Math.min(Math.max(1, d), daysInCurrent));

  // Keep sample dates meaningful regardless of whether today is day 1 or day 28
  const samples = [
    // Current month entries
    {
      id: 'tx-sample-1',
      type: 'income',
      amount: 16500000,
      transaction_date: `${curMonthPrefix}-01`,
      wallet_id: 'wallet-bank',
      to_wallet_id: null,
      category_id: 'cat-salary',
      note: 'Lương tháng chính thức',
      created_at: new Date(year, month, 1, 9, 0).toISOString(),
    },
    {
      id: 'tx-sample-2',
      type: 'expense',
      amount: 4500000,
      transaction_date: `${curMonthPrefix}-01`,
      wallet_id: 'wallet-bank',
      to_wallet_id: null,
      category_id: 'cat-bills',
      note: 'Tiền thuê nhà & điện nước',
      created_at: new Date(year, month, 1, 10, 15).toISOString(),
    },
    {
      id: 'tx-sample-3',
      type: 'transfer',
      amount: 1500000,
      transaction_date: `${curMonthPrefix}-01`,
      wallet_id: 'wallet-bank',
      to_wallet_id: 'wallet-ewallet',
      category_id: null,
      note: 'Nạp tiền vào ví điện tử chi tiêu hằng ngày',
      created_at: new Date(year, month, 1, 11, 0).toISOString(),
    },
    {
      id: 'tx-sample-4',
      type: 'expense',
      amount: 45000,
      transaction_date: `${curMonthPrefix}-${clampDay(todayDay)}`,
      wallet_id: 'wallet-ewallet',
      to_wallet_id: null,
      category_id: 'cat-food',
      note: 'Cơm trưa văn phòng',
      created_at: new Date(year, month, todayDay, 12, 10).toISOString(),
    },
    {
      id: 'tx-sample-5',
      type: 'expense',
      amount: 35000,
      transaction_date: `${curMonthPrefix}-${clampDay(todayDay)}`,
      wallet_id: 'wallet-cash',
      to_wallet_id: null,
      category_id: 'cat-food',
      note: 'Cà phê sáng',
      created_at: new Date(year, month, todayDay, 8, 20).toISOString(),
    },
    // Previous month entries (for month-over-month comparison)
    {
      id: 'tx-prev-1',
      type: 'income',
      amount: 16000000,
      transaction_date: `${prevMonthPrefix}-01`,
      wallet_id: 'wallet-bank',
      to_wallet_id: null,
      category_id: 'cat-salary',
      note: 'Lương tháng trước',
      created_at: new Date(prevDate.getFullYear(), prevDate.getMonth(), 1, 9, 0).toISOString(),
    },
    {
      id: 'tx-prev-2',
      type: 'expense',
      amount: 4500000,
      transaction_date: `${prevMonthPrefix}-02`,
      wallet_id: 'wallet-bank',
      to_wallet_id: null,
      category_id: 'cat-bills',
      note: 'Tiền nhà tháng trước',
      created_at: new Date(prevDate.getFullYear(), prevDate.getMonth(), 2, 9, 30).toISOString(),
    },
    {
      id: 'tx-prev-3',
      type: 'expense',
      amount: 2650000,
      transaction_date: `${prevMonthPrefix}-10`,
      wallet_id: 'wallet-ewallet',
      to_wallet_id: null,
      category_id: 'cat-food',
      note: 'Tổng ăn uống siêu thị',
      created_at: new Date(prevDate.getFullYear(), prevDate.getMonth(), 10, 18, 0).toISOString(),
    },
    {
      id: 'tx-prev-4',
      type: 'expense',
      amount: 720000,
      transaction_date: `${prevMonthPrefix}-15`,
      wallet_id: 'wallet-cash',
      to_wallet_id: null,
      category_id: 'cat-transport',
      note: 'Xăng xe & gửi xe',
      created_at: new Date(prevDate.getFullYear(), prevDate.getMonth(), 15, 17, 20).toISOString(),
    },
    {
      id: 'tx-prev-5',
      type: 'expense',
      amount: 1450000,
      transaction_date: `${prevMonthPrefix}-21`,
      wallet_id: 'wallet-bank',
      to_wallet_id: null,
      category_id: 'cat-shopping',
      note: 'Đồ gia dụng & quần áo',
      created_at: new Date(prevDate.getFullYear(), prevDate.getMonth(), 21, 20, 10).toISOString(),
    },
    {
      id: 'tx-prev-6',
      type: 'income',
      amount: 1800000,
      transaction_date: `${prevMonthPrefix}-25`,
      wallet_id: 'wallet-bank',
      to_wallet_id: null,
      category_id: 'cat-side',
      note: 'Dự án freelance nhỏ',
      created_at: new Date(prevDate.getFullYear(), prevDate.getMonth(), 25, 14, 0).toISOString(),
    },
  ];

  // Add rich intra-month daily points if we're past day 1, or spread sample items across early days
  const extraDays = [
    { day: 2, type: 'expense', amount: 85000, wallet_id: 'wallet-cash', category_id: 'cat-transport', note: 'Đổ xăng đầy bình' },
    { day: 3, type: 'expense', amount: 180000, wallet_id: 'wallet-ewallet', category_id: 'cat-food', note: 'Đi chợ thực phẩm tuần' },
    { day: 5, type: 'expense', amount: 340000, wallet_id: 'wallet-bank', category_id: 'cat-entertainment', note: 'Xem phim & ăn tối cuối tuần' },
    { day: 7, type: 'expense', amount: 620000, wallet_id: 'wallet-bank', category_id: 'cat-shopping', note: 'Mua tai nghe & phụ kiện' },
    { day: 9, type: 'income', amount: 1200000, wallet_id: 'wallet-bank', category_id: 'cat-side', note: 'Thu nhập dự án phụ' },
    { day: 11, type: 'expense', amount: 220000, wallet_id: 'wallet-ewallet', category_id: 'cat-health', note: 'Mua thuốc & vitamin' },
  ];

  extraDays.forEach((item, idx) => {
    if (item.day <= Math.max(todayDay, 11) && item.day <= daysInCurrent) {
      samples.push({
        id: `tx-sample-extra-${idx + 1}`,
        type: item.type,
        amount: item.amount,
        transaction_date: `${curMonthPrefix}-${pad2(item.day)}`,
        wallet_id: item.wallet_id,
        to_wallet_id: null,
        category_id: item.category_id,
        note: item.note,
        created_at: new Date(year, month, item.day, 15, 0).toISOString(),
      });
    }
  });

  return samples;
}
