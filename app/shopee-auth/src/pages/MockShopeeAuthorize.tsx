import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, FlaskConical, ShoppingBag } from "lucide-react";

const permissions = ["Read shop profile", "Receive order updates", "Read order details"];

const randomShopId = () => String(100000 + Math.floor(Math.random() * 900000));

export default function MockShopeeAuthorize() {
  const [searchParams] = useSearchParams();
  const [shopId] = useState(randomShopId);
  const redirect = searchParams.get("redirect");

  const approve = () => {
    const callback = new URL(redirect!);
    callback.searchParams.set("code", `mock-code-${Date.now()}`);
    callback.searchParams.set("shop_id", shopId);
    window.location.href = callback.toString();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4">
      <div className="flex w-full max-w-md items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <FlaskConical size={18} className="mt-0.5 shrink-0" />
        <span>
          <strong className="font-semibold">Mock mode.</strong> This page stands in for Shopee. No real
          account, partner key or API call is used.
        </span>
      </div>

      <div className="card w-full max-w-md p-8">
        {redirect ? (
          <>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-500 text-white">
                <ShoppingBag size={22} />
              </span>
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">Shopee Open Platform</p>
                <h1 className="font-semibold text-slate-900">Authorize Shopee Connector</h1>
              </div>
            </div>

            <p className="mt-6 text-sm text-slate-600">
              <span className="font-medium text-slate-900">Mock Shop {shopId}</span> will allow Shopee
              Connector to:
            </p>
            <ul className="mt-3 space-y-2">
              {permissions.map((permission) => (
                <li key={permission} className="flex items-center gap-2 text-sm text-slate-700">
                  <Check size={16} className="text-emerald-500" />
                  {permission}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex justify-end gap-3">
              <Link to="/connect" className="btn-secondary">
                Cancel
              </Link>
              <button onClick={approve} className="btn-primary">
                Authorize
              </button>
            </div>
          </>
        ) : (
          <div className="text-center">
            <h1 className="font-semibold text-slate-900">Missing redirect URL</h1>
            <p className="mt-2 text-sm text-slate-500">Start again from the Connect shop page.</p>
            <Link to="/connect" className="btn-primary mt-6">
              Back to Connect shop
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
