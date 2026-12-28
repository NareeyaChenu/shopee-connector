

using shopee_sv.Interfaces;
using ShopeeLib.DTOs;

namespace shopee_sv.Services
{
    public class AuthorizeService : IAuthorizeService
    {
        private readonly IForwardRequest _forReq;

        private readonly IShopRepository _shopRepo;

        public AuthorizeService(IForwardRequest forReq, IShopRepository shopRepo)
        {
            _forReq = forReq;
            _shopRepo = shopRepo;
        }

        public object GetAthorizeKey(AuthorizationModel model)
        {
            return new { authorizeUrl = _forReq.BuildAuthorizeUrl(model) };
        }

        public async Task<object> GetAccessTokenAsync(ShopeeTokenRequest req)
        {
            var tokenRes = await _forReq.GetAccessTokenAsync(req);

            var shop = await _forReq.GetShopInfoAsync(req.ShopId.ToString(), tokenRes.AccessToken!);



            var shopModel = new ShopModel
            {
                ShopId = req.ShopId,
                AccessToken = tokenRes.AccessToken,
                RefreshToken = tokenRes.RefreshToken,
                ShopName = shop.ShopName,
                ExpireDatetime = shop.ExpireTime
            };


            await _shopRepo.UpsertAsync(shopModel);
            return new ResponseModels();
        }
    }
}