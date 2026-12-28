using Newtonsoft.Json;

namespace ShopeeLib.DTOs
{
    public class ShopeeOrderDetailResponse
    {
        [JsonProperty("error")]
        public string? Error { get; set; }

        [JsonProperty("message")]
        public string? Message { get; set; }

        [JsonProperty("response")]
        public ShopeeOrderList? Response { get; set; }
    }

    public class ShopeeOrderList
    {
        [JsonProperty("order_list")]
        public List<ShopeeOrderDetail> OrderList { get; set; } = new();
    }

    public class ShopeeOrderDetail
    {
        [JsonProperty("order_sn")]
        public string OrderSn { get; set; } = "";

        [JsonProperty("order_status")]
        public string OrderStatus { get; set; } = "";

        [JsonProperty("total_amount")]
        public decimal TotalAmount { get; set; }

        [JsonProperty("currency")]
        public string Currency { get; set; } = "";

        [JsonProperty("buyer_username")]
        public string? BuyerUsername { get; set; }

        [JsonProperty("create_time")]
        public long CreateTime { get; set; }

        [JsonProperty("item_list")]
        public List<ShopeeOrderItem> ItemList { get; set; } = new();
    }

    public class ShopeeOrderItem
    {
        [JsonProperty("item_name")]
        public string ItemName { get; set; } = "";

        [JsonProperty("model_quantity_purchased")]
        public int ModelQuantityPurchased { get; set; }

        [JsonProperty("model_discounted_price")]
        public decimal ModelDiscountedPrice { get; set; }
    }
}
