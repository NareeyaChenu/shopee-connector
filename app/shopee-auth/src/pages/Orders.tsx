import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronRight, FlaskConical, Loader2, Package, Search } from "lucide-react";
import { simulateOrderPush } from "../api/orders";
import { getAppInfo } from "../api/appInfo";
import PageHeader from "../components/PageHeader";
import ErrorBanner from "../components/ErrorBanner";
import OrderStatusBadge, { statusLabel } from "../components/OrderStatusBadge";
import { useOrders } from "../hooks/useOrders";
import { useShops } from "../hooks/useShops";
import { formatDateTime, formatMoney } from "../utils/format";

export default function Orders() {
  const { orders, loading, error, reload } = useOrders();
  const { shops } = useShops();
  const [mockMode, setMockMode] = useState(false);
  const [simShopId, setSimShopId] = useState<number | null>(null);
  const [simulating, setSimulating] = useState(false);
  const [simError, setSimError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    getAppInfo()
      .then((info) => setMockMode(info.mock_mode))
      .catch(() => setMockMode(false));
  }, []);

  const connectedShops = shops.filter((s) => s.status === "connected");
  const selectedShopId = simShopId ?? connectedShops[0]?.shop_id ?? null;

  const statuses = Array.from(new Set(orders.map((o) => o.status)));
  const q = query.trim().toLowerCase();
  const visibleOrders = orders.filter(
    (o) =>
      (status === "all" || o.status === status) &&
      [o.order_sn, o.buyer_username, o.shop_name].some((v) => (v ?? "").toLowerCase().includes(q))
  );

  const simulate = async () => {
    if (selectedShopId === null) return;
    setSimulating(true);
    setSimError(null);
    try {
      await simulateOrderPush(selectedShopId);
      await reload();
    } catch {
      setSimError("The simulated webhook failed. Check the API logs.");
    } finally {
      setSimulating(false);
    }
  };

  const simulateControls = mockMode && (
    connectedShops.length > 0 ? (
      <div className="flex gap-2">
        <select
          value={selectedShopId ?? ""}
          onChange={(e) => setSimShopId(Number(e.target.value))}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
        >
          {connectedShops.map((s) => (
            <option key={s.id} value={s.shop_id}>
              {s.shop_name ?? `Shop ${s.shop_id}`}
            </option>
          ))}
        </select>
        <button onClick={simulate} disabled={simulating} className="btn-primary">
          {simulating ? <Loader2 size={16} className="animate-spin" /> : <FlaskConical size={16} />}
          Simulate order
        </button>
      </div>
    ) : (
      <Link to="/connect" className="btn-secondary">
        Connect a shop to simulate orders
      </Link>
    )
  );

  return (
    <>
      <PageHeader
        title="Orders"
        description="Orders received through Shopee order status webhooks, newest first."
        action={simulateControls}
      />

      {error && <ErrorBanner message={error} />}
      {simError && <ErrorBanner message={simError} />}

      <div className="card">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative sm:w-80">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search order no., buyer or shop"
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
          >
            <option value="all">All statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
        </div>

        {!loading && orders.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-500">
              <Package size={22} />
            </span>
            <h3 className="mt-4 font-semibold text-slate-900">No orders yet</h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              {mockMode
                ? "Use Simulate order to send a test webhook through the full pipeline."
                : "Orders appear here when Shopee sends an order status push to the webhook."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 sm:px-5 py-3 font-medium">Order</th>
                  <th className="hidden px-3 sm:px-5 py-3 font-medium md:table-cell">Shop</th>
                  <th className="hidden px-3 sm:px-5 py-3 font-medium lg:table-cell">Items</th>
                  <th className="px-3 sm:px-5 py-3 text-right font-medium">Total</th>
                  <th className="px-3 sm:px-5 py-3 font-medium">Status</th>
                  <th className="hidden px-3 sm:px-5 py-3 font-medium md:table-cell">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading &&
                  [1, 2, 3].map((row) => (
                    <tr key={row}>
                      <td colSpan={6} className="px-3 sm:px-5 py-4">
                        <div className="h-5 animate-pulse rounded bg-slate-100" />
                      </td>
                    </tr>
                  ))}

                {visibleOrders.map((order) => {
                  const expanded = expandedId === order.id;
                  const [firstItem, ...otherItems] = order.items;

                  return (
                    <Fragment key={order.id}>
                      <tr
                        onClick={() => setExpandedId(expanded ? null : order.id)}
                        className="cursor-pointer hover:bg-slate-50"
                      >
                        <td className="px-3 sm:px-5 py-4">
                          <div className="flex items-center gap-2">
                            {expanded ? (
                              <ChevronDown size={16} className="text-slate-400" />
                            ) : (
                              <ChevronRight size={16} className="text-slate-400" />
                            )}
                            <div>
                              <p className="font-mono text-sm font-medium text-slate-900">{order.order_sn}</p>
                              <p className="text-xs text-slate-500">{order.buyer_username ?? "Unknown buyer"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="hidden px-3 sm:px-5 py-4 text-slate-600 md:table-cell">
                          {order.shop_name ?? <span className="text-slate-400">Removed shop</span>}
                        </td>
                        <td className="hidden px-3 sm:px-5 py-4 text-slate-600 lg:table-cell">
                          {firstItem?.item_name}
                          {otherItems.length > 0 && (
                            <span className="text-slate-400"> +{otherItems.length} more</span>
                          )}
                        </td>
                        <td className="px-3 sm:px-5 py-4 text-right font-medium text-slate-900">
                          {formatMoney(order.total_amount, order.currency)}
                        </td>
                        <td className="px-3 sm:px-5 py-4">
                          <OrderStatusBadge status={order.status} />
                        </td>
                        <td className="hidden px-3 sm:px-5 py-4 text-slate-600 md:table-cell">
                          {formatDateTime(order.order_created_at)}
                        </td>
                      </tr>

                      {expanded && (
                        <tr className="bg-slate-50/60">
                          <td colSpan={6} className="px-3 pb-5 pt-1 sm:px-5">
                            <table className="w-full max-w-2xl text-sm">
                              <thead className="text-xs text-slate-500">
                                <tr>
                                  <th className="py-2 text-left font-medium">Item</th>
                                  <th className="py-2 text-right font-medium">Qty</th>
                                  <th className="py-2 text-right font-medium">Price</th>
                                  <th className="py-2 text-right font-medium">Subtotal</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200/70">
                                {order.items.map((item, index) => (
                                  <tr key={index}>
                                    <td className="py-2 text-slate-700">{item.item_name}</td>
                                    <td className="py-2 text-right text-slate-600">{item.quantity}</td>
                                    <td className="py-2 text-right text-slate-600">
                                      {formatMoney(item.price, order.currency)}
                                    </td>
                                    <td className="py-2 text-right font-medium text-slate-900">
                                      {formatMoney(item.price * item.quantity, order.currency)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}

                {!loading && orders.length > 0 && visibleOrders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 sm:px-5 py-10 text-center text-slate-500">
                      No orders match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
