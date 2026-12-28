import { useState } from "react";
import { Link } from "react-router-dom";
import { PlusCircle, Search, Store, Trash2 } from "lucide-react";
import { Shop as ShopItem } from "../api/shops";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import ErrorBanner from "../components/ErrorBanner";
import ConfirmDialog from "../components/ConfirmDialog";
import { useShops } from "../hooks/useShops";
import { expiryLabel, formatDate } from "../utils/format";

type Filter = "all" | ShopItem["status"];

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "connected", label: "Connected" },
  { value: "expired", label: "Expired" },
];

export default function Shop() {
  const { shops, loading, error, removeShop } = useShops();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [pendingDelete, setPendingDelete] = useState<ShopItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const visibleShops = shops.filter(
    (s) =>
      (filter === "all" || s.status === filter) &&
      (s.shop_name ?? "").toLowerCase().includes(query.trim().toLowerCase())
  );

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await removeShop(pendingDelete.id);
      setPendingDelete(null);
    } catch {
      setDeleteError(`Could not remove ${pendingDelete.shop_name ?? "this shop"}. Please try again.`);
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const connectButton = (
    <Link to="/connect" className="btn-primary">
      <PlusCircle size={16} /> Connect shop
    </Link>
  );

  return (
    <>
      <PageHeader
        title="Shops"
        description="Shopee shops authorised to send orders to this workspace."
        action={connectButton}
      />

      {error && <ErrorBanner message={error} />}
      {deleteError && <ErrorBanner message={deleteError} />}

      <div className="card">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative sm:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search shops"
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
            {filters.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  filter === value ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {!loading && shops.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-500">
              <Store size={22} />
            </span>
            <h3 className="mt-4 font-semibold text-slate-900">No shops yet</h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Connect your first Shopee shop to start receiving its orders here.
            </p>
            <div className="mt-6">{connectButton}</div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Shop</th>
                  <th className="hidden px-5 py-3 font-medium md:table-cell">Connected on</th>
                  <th className="hidden px-5 py-3 font-medium md:table-cell">Authorisation</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading &&
                  [1, 2, 3].map((row) => (
                    <tr key={row}>
                      <td colSpan={5} className="px-5 py-4">
                        <div className="h-5 animate-pulse rounded bg-slate-100" />
                      </td>
                    </tr>
                  ))}

                {visibleShops.map((shop) => (
                  <tr key={shop.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 font-semibold text-brand-600">
                          {(shop.shop_name ?? "?").charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <p className="font-medium text-slate-900">{shop.shop_name ?? "Unnamed shop"}</p>
                          <p className="text-xs text-slate-400">ID {shop.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-5 py-4 text-slate-600 md:table-cell">{formatDate(shop.created_date)}</td>
                    <td className="hidden px-5 py-4 text-slate-600 md:table-cell">{expiryLabel(shop.expire_datetime)}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={shop.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setPendingDelete(shop)}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        aria-label={`Remove ${shop.shop_name ?? "shop"}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}

                {!loading && shops.length > 0 && visibleShops.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                      No shops match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pendingDelete && (
        <ConfirmDialog
          title="Remove shop?"
          message={`${pendingDelete.shop_name ?? "This shop"} will stop sending orders until you connect it again.`}
          confirmLabel="Remove"
          loading={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </>
  );
}
