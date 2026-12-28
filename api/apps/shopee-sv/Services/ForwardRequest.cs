
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;
using Newtonsoft.Json;
using shopee_sv.Configs;
using shopee_sv.Interfaces;
using ShopeeLib.DTOs;
using ShopeeLib.Services;

namespace shopee_sv.Services
{
    public class ForwardRequest : IForwardRequest
    {
        private readonly ShopeeOptions _shopee;

        public ForwardRequest(IOptions<ShopeeOptions> shopee)
        {
            _shopee = shopee.Value;
        }

        public string BuildAuthorizeUrl(AuthorizationModel model)
        {
            string path = "/api/v2/shop/auth_partner";
            var baseString = $"{_shopee.PartnerId}{path}{model.TimeStamp}";
            string sign = SignatureHelper.GenerateSignKey(baseString, _shopee.PartnerKey);

            return
                $"{_shopee.BaseUrl}{path}" +
                $"?partner_id={_shopee.PartnerId}" +
                $"&redirect={Uri.EscapeDataString(model.RedirectUrl!)}" +
                $"&sign={sign}" +
                $"&timestamp={model.TimeStamp}";
        }

        public async Task<TokenResponseModel> GetAccessTokenAsync(ShopeeTokenRequest model)
        {
            long timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
            string path = "/api/v2/auth/token/get";

            string baseString = $"{_shopee.PartnerId}{path}{timestamp}";
            string sign = SignatureHelper.GenerateSignKey(baseString, _shopee.PartnerKey);

            string url =
                $"{_shopee.BaseUrl}/{path}" +
                $"?partner_id={_shopee.PartnerId}" +
                $"&timestamp={timestamp}" +
                $"&sign={sign}";

            var payload = new
            {
                partner_id = int.Parse(_shopee.PartnerId),
                code = model.Code,
                shop_id = model.ShopId,
            };

            using var client = new HttpClient();
            var res = await client.PostAsJsonAsync(url, payload);
            var json = await res.Content.ReadAsStringAsync();

            if (!res.IsSuccessStatusCode)
                throw new Exception($"success: false, message: {json}");



            // Save token to DB (optional)
            // TODO: deserialize Shopee token response here

            var tokenModel = JsonConvert.DeserializeObject<TokenResponseModel>(json);

            return tokenModel!;
        }

        public async Task<ShopeeOrderDetail> GetOrderDetailAsync(string orderSn, long shopId, string accessToken)
        {
            string url =
                BuildShopApiUrl("/api/v2/order/get_order_detail", shopId.ToString(), accessToken) +
                $"&order_sn_list={Uri.EscapeDataString(orderSn)}" +
                "&response_optional_fields=buyer_username,item_list,total_amount";

            using var client = new HttpClient();
            var res = await client.GetAsync(url);
            var json = await res.Content.ReadAsStringAsync();
            var body = JsonConvert.DeserializeObject<ShopeeOrderDetailResponse>(json);

            var order = body?.Response?.OrderList.FirstOrDefault();
            if (!res.IsSuccessStatusCode || !string.IsNullOrEmpty(body?.Error) || order == null)
                throw new Exception($"get_order_detail failed for {orderSn}: {json}");

            return order;
        }

        public async Task<ShopResponseModel> GetShopInfoAsync(string shopId, string accessToken)
        {
            string url = BuildShopApiUrl("/api/v2/shop/get_shop_info", shopId, accessToken);

            using var client = new HttpClient();
            var res = await client.GetAsync(url);
            var json = await res.Content.ReadAsStringAsync();

            if (!res.IsSuccessStatusCode)
                throw new Exception($"success: false, message: {json}");
            

            var shop = JsonConvert.DeserializeObject<ShopResponseModel>(json);

            return shop!;

        }

        // Shop-level Shopee APIs sign partner_id + path + timestamp + access_token + shop_id.
        private string BuildShopApiUrl(string path, string shopId, string accessToken)
        {
            long timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
            string baseString = $"{_shopee.PartnerId}{path}{timestamp}{accessToken}{shopId}";
            string sign = SignatureHelper.GenerateSignKey(baseString, _shopee.PartnerKey);

            return
                $"{_shopee.BaseUrl}{path}" +
                $"?partner_id={_shopee.PartnerId}" +
                $"&timestamp={timestamp}" +
                $"&sign={sign}" +
                $"&shop_id={shopId}" +
                $"&access_token={accessToken}";
        }
    }
}