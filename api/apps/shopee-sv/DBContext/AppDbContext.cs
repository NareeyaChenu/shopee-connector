

using Microsoft.EntityFrameworkCore;
using ShopeeLib.Models;

namespace shopee_sv.DBContext
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<Shop> Shops { get; set; }

        public DbSet<Order> Orders { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Shop>()
                .HasIndex(s => s.ShopId)
                .IsUnique();

            modelBuilder.Entity<Order>(order =>
            {
                order.HasIndex(o => o.OrderSn).IsUnique();
                order.HasIndex(o => o.ShopId);
                order.Property(o => o.OrderSn).HasMaxLength(64);
                order.Property(o => o.Status).HasMaxLength(32);
                order.Property(o => o.Currency).HasMaxLength(8);
                order.Property(o => o.TotalAmount).HasPrecision(12, 2);
                order.HasMany(o => o.Items).WithOne().HasForeignKey(i => i.OrderId);
            });

            modelBuilder.Entity<OrderItem>(item =>
            {
                item.ToTable("OrderItems");
                item.Property(i => i.Price).HasPrecision(12, 2);
            });
        }
    }
}