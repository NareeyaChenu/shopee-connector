import { useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { getAuthorizeUrl } from "../api/auth";
import PageHeader from "../components/PageHeader";
import ErrorBanner from "../components/ErrorBanner";

const steps = [
  { title: "Sign in to Shopee", detail: "You'll be sent to the Shopee Open Platform login page." },
  { title: "Approve access", detail: "Allow this app to read your shop details and orders." },
  { title: "Come back here", detail: "Shopee redirects you back and the shop is saved automatically." },
];

const redirectConfigured = Boolean(process.env.REACT_APP_SHOPEE_REDIRECT_URL);

export default function Authorize() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async () => {
    setLoading(true);
    setError(null);
    try {
      window.location.href = await getAuthorizeUrl();
    } catch {
      setError("Could not create the Shopee authorisation link. Check that the API is running.");
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader title="Connect a shop" description="Link a Shopee shop so its orders flow into this workspace." />

      {!redirectConfigured && (
        <ErrorBanner message="REACT_APP_SHOPEE_REDIRECT_URL is not set. Add your public callback URL to .env.local and restart npm start." />
      )}
      {error && <ErrorBanner message={error} />}

      <div className="card max-w-2xl p-6 md:p-8">
        <ol className="space-y-6">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-600">
                {index + 1}
              </span>
              <div>
                <p className="font-medium text-slate-900">{step.title}</p>
                <p className="mt-0.5 text-sm text-slate-500">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>

        <button
          onClick={handleConnect}
          disabled={loading || !redirectConfigured}
          className="btn-primary mt-8 w-full py-2.5 sm:w-auto"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <ExternalLink size={16} />}
          {loading ? "Opening Shopee…" : "Continue to Shopee"}
        </button>
      </div>
    </>
  );
}
