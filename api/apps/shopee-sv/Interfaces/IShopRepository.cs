

using ShopeeLib.DTOs;
using ShopeeLib.Models;

namespace shopee_sv.Interfaces
{
    public interface IShopRepository
    {
        public Task UpsertAsync (ShopModel shopModel);

        public Task<Shop?> GetByShopIdAsync(long shopId);

        public Task<List<Shop>> GetAllAsync();

        public Task<bool> DeleteAsync(int id);
    }
}