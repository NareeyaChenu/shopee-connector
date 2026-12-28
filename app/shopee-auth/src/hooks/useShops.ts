import { useEffect, useState } from "react";
import { deleteShop, getShops, Shop } from "../api/shops";

export function useShops() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getShops()
      .then(setShops)
      .catch(() => setError("Could not load shops. Check that the API is running."))
      .finally(() => setLoading(false));
  }, []);

  const removeShop = async (id: number) => {
    await deleteShop(id);
    setShops((prev) => prev.filter((s) => s.id !== id));
  };

  return { shops, loading, error, removeShop };
}
