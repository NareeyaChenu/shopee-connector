using Newtonsoft.Json;

namespace ShopeeLib.DTOs
{
    public class ShopeePushModel
    {
        public const int OrderStatusPushCode = 3;

        [JsonProperty("shop_id")]
        public long ShopId { get; set; }

        [JsonProperty("code")]
        public int Code { get; set; }

        [JsonProperty("timestamp")]
        public long Timestamp { get; set; }

        [JsonProperty("data")]
        public ShopeeOrderPushData? Data { get; set; }
    }

    public class ShopeeOrderPushData
    {
        [JsonProperty("ordersn")]
        public string? OrderSn { get; set; }

        [JsonProperty("status")]
        public string? Status { get; set; }

        [JsonProperty("update_time")]
        public long UpdateTime { get; set; }
    }
}
