export const formatUSD = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);

export const formatDate = (value?: string) => (value ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

export const titleCase = (value?: string) => (value || '').replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

export const lines = (value: string) => value.split('\n').map((line) => line.trim()).filter(Boolean);

/** A message naming the first value that is longer than the database allows, or ''. */
export function tooLong(checks: [label: string, value: string | string[], max: number][]): string {
  for (const [label, value, max] of checks) {
    const over = [value].flat().find((item) => item.length > max);
    if (over !== undefined) return `${label}: "${over.slice(0, 30)}…" is ${over.length} characters; the limit is ${max}.`;
  }
  return '';
}
