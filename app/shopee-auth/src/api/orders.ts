import { api } from "./client";

export interface OrderLine {
  item_name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  order_sn: string;
  shop_id: number;
  shop_name: string | null;
  status: string;
  total_amount: number;
  currency: string;
  buyer_username: string | null;
  order_created_at: string;
  items: OrderLine[];
}

export const getOrders = () =>
  api.get<Order[]>("/api/shopee/v1/orders").then((res) => res.data);

const randomOrderSn = () => {
  const date = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `${date}${suffix}`;
};

// Sends the same payload Shopee posts for an order status change (push code 3)
// to the real webhook endpoint, so the whole pipeline runs in mock mode.
export const simulateOrderPush = (shopId: number) => {
  const now = Math.floor(Date.now() / 1000);
  return api.post("/webhook/shopee/v1/order", {
    shop_id: shopId,
    code: 3,
    timestamp: now,
    data: { ordersn: randomOrderSn(), status: "READY_TO_SHIP", update_time: now },
  });
};
