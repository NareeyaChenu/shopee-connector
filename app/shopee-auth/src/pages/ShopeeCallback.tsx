import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Loader2, XCircle } from "lucide-react";
import { connectShop } from "../api/auth";

export default function ShopeeCallback() {
  const [error, setError] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const code = searchParams.get("code");
    const shopId = searchParams.get("shop_id");
    const mainAccountId = searchParams.get("main_account_id");

    if (!code || !shopId) {
      setError("Shopee did not return a shop or an authorisation code.");
      return;
    }

    connectShop(code, shopId, mainAccountId)
      .then(() => navigate("/connect-success", { replace: true }))
      .catch(() => setError("We couldn't finish connecting your shop. The code may have expired."));
  }, [navigate, searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="card w-full max-w-md p-8 text-center">
        {error ? (
          <>
            <XCircle size={44} className="mx-auto text-red-500" />
            <h1 className="mt-4 text-lg font-semibold text-slate-900">Connection failed</h1>
            <p className="mt-2 text-sm text-slate-500">{error}</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link to="/" className="btn-secondary">
                Back to dashboard
              </Link>
              <Link to="/connect" className="btn-primary">
                Try again
              </Link>
            </div>
          </>
        ) : (
          <>
            <Loader2 size={44} className="mx-auto animate-spin text-brand-500" />
            <h1 className="mt-4 text-lg font-semibold text-slate-900">Connecting your shop…</h1>
            <p className="mt-2 text-sm text-slate-500">Exchanging the Shopee code for an access token.</p>
          </>
        )}
      </div>
    </div>
  );
}
