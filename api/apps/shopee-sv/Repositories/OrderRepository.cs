using Microsoft.EntityFrameworkCore;
using shopee_sv.DBContext;
using shopee_sv.Interfaces;
using ShopeeLib.Models;

namespace shopee_sv.Repositories
{
    public class OrderRepository : IOrderRepository
    {
        private readonly AppDbContext _db;

        public OrderRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task UpsertAsync(Order order)
        {
            var existing = await _db.Orders
                .Include(o => o.Items)
                .FirstOrDefaultAsync(o => o.OrderSn == order.OrderSn);

            if (existing == null)
            {
                await _db.Orders.AddAsync(order);
            }
            else
            {
                existing.Status = order.Status;
                existing.TotalAmount = order.TotalAmount;
                existing.Currency = order.Currency;
                existing.BuyerUsername = order.BuyerUsername;
                existing.Items = order.Items;
                existing.ModifiedDate = DateTime.UtcNow;
            }

            await _db.SaveChangesAsync();
        }

        public Task<List<Order>> GetLatestAsync(int limit) =>
            _db.Orders
                .AsNoTracking()
                .Include(o => o.Items)
                .OrderByDescending(o => o.OrderCreatedAt)
                .Take(limit)
                .ToListAsync();
    }
}
