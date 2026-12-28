using Newtonsoft.Json;

namespace ShopeeLib.DTOs
{
    public class OrderListItem
    {
        [JsonProperty("id")]
        public int Id { get; set; }

        [JsonProperty("order_sn")]
        public string OrderSn { get; set; } = "";

        [JsonProperty("shop_id")]
        public long ShopId { get; set; }

        [JsonProperty("shop_name")]
        public string? ShopName { get; set; }

        [JsonProperty("status")]
        public string Status { get; set; } = "";

        [JsonProperty("total_amount")]
        public decimal TotalAmount { get; set; }

        [JsonProperty("currency")]
        public string Currency { get; set; } = "";

        [JsonProperty("buyer_username")]
        public string? BuyerUsername { get; set; }

        [JsonProperty("order_created_at")]
        public DateTime OrderCreatedAt { get; set; }

        [JsonProperty("items")]
        public List<OrderListItemLine> Items { get; set; } = new();
    }

    public class OrderListItemLine
    {
        [JsonProperty("item_name")]
        public string ItemName { get; set; } = "";

        [JsonProperty("quantity")]
        public int Quantity { get; set; }

        [JsonProperty("price")]
        public decimal Price { get; set; }
    }
}
