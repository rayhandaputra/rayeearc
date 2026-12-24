export const idr = (n: number): string => {
  const rounded = Math.trunc(n);
  const abs = Math.abs(rounded).toLocaleString('id-ID');
  return rounded < 0 ? `-Rp ${abs}` : `Rp ${abs}`;
};

export const parseIdrInt = (raw: string): number => {
  const digits = raw.replace(/[^0-9]/g, '');
  return digits ? Number.parseInt(digits, 10) : 0;
};

export const formatDateShort = (dateStr: string): string => {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};
