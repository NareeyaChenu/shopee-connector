import { api } from "./client";

export const getAuthorizeUrl = () =>
  api
    .get<{ authorizeUrl: string }>("/api/shopee/v1/authorize-url", {
      params: {
        redirect_url: process.env.REACT_APP_SHOPEE_REDIRECT_URL,
        timestamp: Math.floor(Date.now() / 1000),
      },
    })
    .then((res) => res.data.authorizeUrl);

export const connectShop = (code: string, shopId: string, mainAccountId: string | null) =>
  api.post("/api/shopee/v1/get-token", {
    code,
    shop_id: shopId,
    main_account_id: mainAccountId,
  });
