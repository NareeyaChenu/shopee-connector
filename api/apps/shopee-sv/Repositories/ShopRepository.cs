

using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using shopee_sv.DBContext;
using shopee_sv.Interfaces;
using ShopeeLib.DTOs;
using ShopeeLib.Models;

namespace shopee_sv.Repositories
{
    public class ShopRepository : IShopRepository
    {
        private readonly AppDbContext _db;

        public ShopRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task UpsertAsync(ShopModel shopModel)
        {
            var existing = await _db.Shops.FirstOrDefaultAsync(s => s.ShopId == shopModel.ShopId);

            if (existing == null)
            {
                var shop = JsonConvert.DeserializeObject<Shop>(JsonConvert.SerializeObject(shopModel))!;
                await _db.AddAsync(shop);
            }
            else
            {
                existing.ShopName = shopModel.ShopName;
                existing.AccessToken = shopModel.AccessToken;
                existing.RefreshToken = shopModel.RefreshToken;
                existing.ExpireDatetime = shopModel.ExpireDatetime;
                existing.ModifiedDate = DateTime.UtcNow;
            }

            await _db.SaveChangesAsync();
        }

        public Task<Shop?> GetByShopIdAsync(long shopId) =>
            _db.Shops.AsNoTracking().FirstOrDefaultAsync(s => s.ShopId == shopId);

        public Task<List<Shop>> GetAllAsync() =>
            _db.Shops.AsNoTracking().OrderByDescending(s => s.CreatedDate).ToListAsync();

        public async Task<bool> DeleteAsync(int id) =>
            await _db.Shops.Where(s => s.Id == id).ExecuteDeleteAsync() > 0;
    }
}