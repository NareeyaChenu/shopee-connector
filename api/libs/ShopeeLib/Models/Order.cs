namespace ShopeeLib.Models
{
    public class Order : BaseEntity
    {
        public int Id { get; set; }

        public long ShopId { get; set; }

        public string OrderSn { get; set; } = "";

        public string Status { get; set; } = "";

        public decimal TotalAmount { get; set; }

        public string Currency { get; set; } = "";

        public string? BuyerUsername { get; set; }

        public DateTime OrderCreatedAt { get; set; }

        public List<OrderItem> Items { get; set; } = new();
    }
}
