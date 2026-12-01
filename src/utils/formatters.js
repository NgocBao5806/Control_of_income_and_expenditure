const vndFormatter = new Intl.NumberFormat('vi-VN');

export function formatVND(amount, { showSign = false } = {}) {
  const num = Number(amount) || 0;
  const absFormatted = vndFormatter.format(Math.abs(Math.round(num)));
  if (num < 0) return `-${absFormatted} ₫`;
  if (showSign && num > 0) return `+${absFormatted} ₫`;
  return `${absFormatted} ₫`;
}

export function formatCompactVND(amount) {
  const num = Math.abs(Number(amount) || 0);
  if (num === 0) return '0';
  if (num >= 1_000_000_000) {
    const val = (num / 1_000_000_000).toFixed(1).replace(/\.0$/, '');
    return `${val}tỷ`;
  }
  if (num >= 1_000_000) {
    const val = (num / 1_000_000).toFixed(1).replace(/\.0$/, '');
    return `${val}tr`;
  }
  if (num >= 1_000) {
    const val = Math.round(num / 1_000);
    return `${val}k`;
  }
  return String(Math.round(num));
}

export function formatInputNumber(value) {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (!digits) return '';
  return vndFormatter.format(Number(digits));
}

export function parseAmountInput(value) {
  const digits = String(value ?? '').replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}
