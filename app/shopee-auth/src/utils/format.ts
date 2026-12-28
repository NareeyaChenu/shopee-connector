const DAY_MS = 86_400_000;

export const formatDate = (value: string | number | Date) =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export const formatMoney = (amount: number, currency: string) =>
  new Intl.NumberFormat("th-TH", { style: "currency", currency: currency || "THB" }).format(amount);

export const expiryLabel = (expireSeconds: number | null) => {
  if (!expireSeconds) return "—";

  const expireMs = expireSeconds * 1000;
  const days = Math.ceil((expireMs - Date.now()) / DAY_MS);

  if (days < 0) return `Expired ${formatDate(expireMs)}`;
  if (days === 0) return "Expires today";
  return `${days} days left`;
};
