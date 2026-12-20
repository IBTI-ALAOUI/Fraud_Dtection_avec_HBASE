/** Intl sépare les milliers par une espace fine, presque invisible à l'écran. */
const spaced = (text: string) => text.replace(/\u202f/g, '\u00a0');

export function formatAmount(n: number): string {
  return spaced(new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n));
}

/** Version courte pour les cartes : 2,37 Md $ */
export function formatAmountCompact(n: number): string {
  return spaced(new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'narrowSymbol',
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(n));
}

export function formatPercent(n: number, digits = 2): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n / 100);
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(iso));
}

export function formatNumber(n: number): string {
  return spaced(new Intl.NumberFormat('fr-FR').format(n));
}
