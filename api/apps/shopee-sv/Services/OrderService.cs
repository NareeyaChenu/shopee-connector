using shopee_sv.Interfaces;
using ShopeeLib.DTOs;
using ShopeeLib.Models;

namespace shopee_sv.Services
{
    public class OrderService : IOrderService
    {
        private const int OrderListLimit = 200;

        private readonly IForwardRequest _forReq;
        private readonly IShopRepository _shopRepo;
        private readonly IOrderRepository _orderRepo;
        private readonly ILogger<OrderService> _logger;

        public OrderService(
            IForwardRequest forReq,
            IShopRepository shopRepo,
            IOrderRepository orderRepo,
            ILogger<OrderService> logger)
        {
            _forReq = forReq;
            _shopRepo = shopRepo;
            _orderRepo = orderRepo;
            _logger = logger;
        }

        public async Task HandlePushAsync(ShopeePushModel push)
        {
            var orderSn = push.Data?.OrderSn;
            if (push.Code != ShopeePushModel.OrderStatusPushCode || string.IsNullOrEmpty(orderSn))
                return;

            var shop = await _shopRepo.GetByShopIdAsync(push.ShopId);
            if (shop == null)
            {
                _logger.LogWarning("Ignored order push {OrderSn} for unknown shop {ShopId}", orderSn, push.ShopId);
                return;
            }

            var detail = await _forReq.GetOrderDetailAsync(orderSn, shop.ShopId, shop.AccessToken!);

            await _orderRepo.UpsertAsync(new Order
            {
                ShopId = shop.ShopId,
                OrderSn = detail.OrderSn,
                Status = detail.OrderStatus,
                TotalAmount = detail.TotalAmount,
                Currency = detail.Currency,
                BuyerUsername = detail.BuyerUsername,
                OrderCreatedAt = DateTimeOffset.FromUnixTimeSeconds(detail.CreateTime).UtcDateTime,
                Items = detail.ItemList
                    .Select(i => new OrderItem
                    {
                        ItemName = i.ItemName,
                        Quantity = i.ModelQuantityPurchased,
                        Price = i.ModelDiscountedPrice
                    })
                    .ToList()
            });
        }

        public async Task<List<OrderListItem>> GetOrdersAsync()
        {
            var orders = await _orderRepo.GetLatestAsync(OrderListLimit);
            var shopNames = (await _shopRepo.GetAllAsync()).ToDictionary(s => s.ShopId, s => s.ShopName);

            return orders
                .Select(o => new OrderListItem
                {
                    Id = o.Id,
                    OrderSn = o.OrderSn,
                    ShopId = o.ShopId,
                    ShopName = shopNames.GetValueOrDefault(o.ShopId),
                    Status = o.Status,
                    TotalAmount = o.TotalAmount,
                    Currency = o.Currency,
                    BuyerUsername = o.BuyerUsername,
                    OrderCreatedAt = DateTime.SpecifyKind(o.OrderCreatedAt, DateTimeKind.Utc),
                    Items = o.Items
                        .Select(i => new OrderListItemLine { ItemName = i.ItemName, Quantity = i.Quantity, Price = i.Price })
                        .ToList()
                })
                .ToList();
        }
    }
}
