import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

export default function ConnectSuccess() {
  return (
    <div className="card mx-auto mt-10 max-w-md p-8 text-center">
      <CheckCircle2 size={48} className="mx-auto text-emerald-500" />
      <h1 className="mt-4 text-xl font-semibold text-slate-900">Shop connected</h1>
      <p className="mt-2 text-sm text-slate-500">
        Your Shopee shop is linked. New orders will arrive through the webhook.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/connect" className="btn-secondary">
          Connect another
        </Link>
        <Link to="/shop" className="btn-primary">
          View shops
        </Link>
      </div>
    </div>
  );
}
