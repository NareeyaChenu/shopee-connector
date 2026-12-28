using ShopeeLib.Models;

namespace shopee_sv.Interfaces
{
    public interface IOrderRepository
    {
        public Task UpsertAsync(Order order);

        public Task<List<Order>> GetLatestAsync(int limit);
    }
}
