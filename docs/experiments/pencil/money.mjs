export const money = (cents) => "$" + (cents / 100).toFixed(2);

export function parseCents(value) {
  const text = value.trim();
  if (!/^(?:\d+|\d*\.\d{1,2})$/.test(text)) return null;
  const [dollars, fraction = ""] = text.split(".");
  const cents = Number(dollars) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(cents) ? cents : null;
}
