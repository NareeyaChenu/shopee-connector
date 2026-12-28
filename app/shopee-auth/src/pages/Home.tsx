import { Link } from "react-router-dom";
import { CheckCircle2, Clock, PlusCircle, Store } from "lucide-react";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import ErrorBanner from "../components/ErrorBanner";
import { useShops } from "../hooks/useShops";
import { formatDate } from "../utils/format";

export default function Home() {
  const { shops, loading, error } = useShops();
  const connected = shops.filter((s) => s.status === "connected").length;

  const stats = [
    { label: "Total shops", value: shops.length, icon: Store, tone: "bg-brand-50 text-brand-600" },
    { label: "Connected", value: connected, icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-600" },
    { label: "Expired", value: shops.length - connected, icon: Clock, tone: "bg-slate-100 text-slate-500" },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Overview of the Shopee shops connected to this workspace."
        action={
          <Link to="/connect" className="btn-primary">
            <PlusCircle size={16} /> Connect shop
          </Link>
        }
      />

      {error && <ErrorBanner message={error} />}

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="card flex items-center gap-4 p-5">
            <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${tone}`}>
              <Icon size={20} />
            </span>
            <div>
              <p className="text-sm text-slate-500">{label}</p>
              {loading ? (
                <div className="mt-1 h-7 w-10 animate-pulse rounded bg-slate-200" />
              ) : (
                <p className="text-2xl font-semibold text-slate-900">{value}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="card mt-6">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Recent shops</h2>
          <Link to="/shop" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            View all
          </Link>
        </div>

        {!loading && shops.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-500">
            No shops yet. Connect your first Shopee shop to see it here.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {(loading ? [] : shops.slice(0, 5)).map((shop) => (
              <li key={shop.id} className="flex items-center justify-between px-5 py-3.5">
                <div>
                  <p className="font-medium text-slate-900">{shop.shop_name ?? "Unnamed shop"}</p>
                  <p className="text-xs text-slate-500">Connected {formatDate(shop.created_date)}</p>
                </div>
                <StatusBadge status={shop.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
