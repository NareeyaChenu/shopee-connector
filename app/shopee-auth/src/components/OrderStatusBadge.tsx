const tones: Record<string, string> = {
  UNPAID: "bg-amber-50 text-amber-700 ring-amber-600/20",
  READY_TO_SHIP: "bg-blue-50 text-blue-700 ring-blue-600/20",
  PROCESSED: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  SHIPPED: "bg-sky-50 text-sky-700 ring-sky-600/20",
  COMPLETED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  IN_CANCEL: "bg-red-50 text-red-700 ring-red-600/20",
  CANCELLED: "bg-red-50 text-red-700 ring-red-600/20",
  TO_RETURN: "bg-orange-50 text-orange-700 ring-orange-600/20",
};

export const statusLabel = (status: string) =>
  status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, " ");

export default function OrderStatusBadge({ status }: { status: string }) {
  const tone = tones[status] ?? "bg-slate-100 text-slate-600 ring-slate-500/20";

  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${tone}`}>
      {statusLabel(status)}
    </span>
  );
}
