const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num = new Intl.NumberFormat("en-US");

/** Whole dollars for big numbers, cents for small ones. */
export function money(n: number): string {
  return Math.abs(n) >= 100 ? usd0.format(n) : usd2.format(n);
}
export const count = (n: number) => num.format(n);
export const percent = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);
