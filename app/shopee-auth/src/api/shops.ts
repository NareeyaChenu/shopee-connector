import { api } from "./client";

export interface Shop {
  id: number;
  shop_id: number;
  shop_name: string | null;
  status: "connected" | "expired";
  expire_datetime: number | null;
  created_date: string;
}

export const getShops = () =>
  api.get<Shop[]>("/api/shopee/v1/shops").then((res) => res.data);

export const deleteShop = (id: number) =>
  api.delete(`/api/shopee/v1/shops/${id}`);
