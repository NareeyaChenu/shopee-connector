using ShopeeLib.DTOs;

namespace shopee_sv.Interfaces
{
    public interface IOrderService
    {
        public Task HandlePushAsync(ShopeePushModel push);

        public Task<List<OrderListItem>> GetOrdersAsync();
    }
}
