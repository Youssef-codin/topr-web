export function calcFee(egp: number) {
  return Math.round((egp * 0.029 + 9) * 100) / 100;
}

export function fmtEGP(egp: number): string {
  return new Intl.NumberFormat('en-EG', {
    style: 'currency',
    currency: 'EGP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(egp);
}
