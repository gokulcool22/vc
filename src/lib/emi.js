/** Used while building the page and again in the browser, so both always agree. */
export const first = { price: 3000000, down: 20, rate: 8.5, years: 20 };
export const rupees = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
export const valid = ({ price, down, rate, years }) =>
  price > 0 && down >= 20 && down <= 90 && rate >= 0 && rate <= 20 && years >= 1 && years <= 30;
export function loan({ price, down, rate, years }) {
  const amount = price * (1 - down / 100), r = rate / 1200, n = Math.round(years * 12);
  const emi = r ? (amount * r * (1 + r) ** n) / ((1 + r) ** n - 1) : amount / n;
  return { loan: amount, emi, interest: emi * n - amount, share: (amount / (emi * n)).toFixed(4) };
}
