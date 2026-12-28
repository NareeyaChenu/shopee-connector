import { api } from "./client";

export interface AppInfo {
  mock_mode: boolean;
}

export const getAppInfo = () =>
  api.get<AppInfo>("/api/shopee/v1/app-info").then((res) => res.data);
