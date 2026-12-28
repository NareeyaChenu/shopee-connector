using shopee_sv.Interfaces;
using ShopeeLib.DTOs;

namespace shopee_sv.Services
{
    // Stands in for the Shopee Open Platform when Shopee:UseMock is true,
    // so the whole connect flow runs without a seller account or partner key.
    public class MockForwardRequest : IForwardRequest
    {
        private static readonly TimeSpan AuthorizationLifetime = TimeSpan.FromDays(365);

        public string BuildAuthorizeUrl(AuthorizationModel model)
        {
            var redirect = new Uri(model.RedirectUrl!);
            var appOrigin = redirect.GetLeftPart(UriPartial.Authority);

            return $"{appOrigin}/mock-shopee/authorize?redirect={Uri.EscapeDataString(redirect.ToString())}";
        }

        public Task<TokenResponseModel> GetAccessTokenAsync(ShopeeTokenRequest model)
        {
            return Task.FromResult(new TokenResponseModel
            {
                AccessToken = $"mock-access-{Guid.NewGuid():N}",
                RefreshToken = $"mock-refresh-{Guid.NewGuid():N}",
                ExpireIn = 14400
            });
        }

        public Task<ShopResponseModel> GetShopInfoAsync(string shopId, string accessToken)
        {
            var now = DateTimeOffset.UtcNow;

            return Task.FromResult(new ShopResponseModel
            {
                ShopName = $"Mock Shop {shopId}",
                AuthTime = now.ToUnixTimeSeconds(),
                ExpireTime = now.Add(AuthorizationLifetime).ToUnixTimeSeconds()
            });
        }

        public Task<ShopeeOrderDetail> GetOrderDetailAsync(string orderSn, long shopId, string accessToken)
        {
            // Seeded by the order number so fetching the same order twice returns the same detail.
            var random = new Random(orderSn.Sum(c => c));

            var items = Catalogue
                .OrderBy(_ => random.Next())
                .Take(random.Next(1, 4))
                .Select(p => new ShopeeOrderItem
                {
                    ItemName = p.Name,
                    ModelQuantityPurchased = random.Next(1, 4),
                    ModelDiscountedPrice = p.Price
                })
                .ToList();

            return Task.FromResult(new ShopeeOrderDetail
            {
                OrderSn = orderSn,
                OrderStatus = "READY_TO_SHIP",
                Currency = "THB",
                BuyerUsername = Buyers[random.Next(Buyers.Length)],
                CreateTime = DateTimeOffset.UtcNow.ToUnixTimeSeconds(),
                TotalAmount = items.Sum(i => i.ModelDiscountedPrice * i.ModelQuantityPurchased),
                ItemList = items
            });
        }

        private static readonly (string Name, decimal Price)[] Catalogue =
        {
            ("Hydrating Face Serum 30ml", 459m),
            ("Vitamin C Sunscreen SPF50", 329m),
            ("Collagen Drink (10 sachets)", 590m),
            ("Bamboo Toothbrush 4-pack", 129m),
            ("Wireless Earbuds", 890m),
            ("Cotton Tote Bag", 199m),
        };

        private static readonly string[] Buyers = { "ploy.shopper", "kittisak_88", "mintmint", "nong.bee", "johnny.th" };
    }
}
