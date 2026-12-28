

using ShopeeLib.DTOs;

namespace shopee_sv.Interfaces
{
    public interface IForwardRequest
    {
        public string BuildAuthorizeUrl (AuthorizationModel model);

        public Task<ShopeeOrderDetail> GetOrderDetailAsync (string orderSn, long shopId, string accessToken);

        public Task<TokenResponseModel> GetAccessTokenAsync (ShopeeTokenRequest modl);


        public Task<ShopResponseModel> GetShopInfoAsync (string shopId , string accessToken);
    }
}