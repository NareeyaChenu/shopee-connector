import { useCallback, useEffect, useState } from "react";
import { getOrders, Order } from "../api/orders";

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(
    () =>
      getOrders()
        .then((data) => {
          setOrders(data);
          setError(null);
        })
        .catch(() => setError("Could not load orders. Check that the API is running."))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    reload();
  }, [reload]);

  return { orders, loading, error, reload };
}
