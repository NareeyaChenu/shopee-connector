using Newtonsoft.Json;

namespace ShopeeLib.DTOs
{
    public class ShopListItem
    {
        [JsonProperty("id")]
        public int Id { get; set; }

        [JsonProperty("shop_id")]
        public long ShopId { get; set; }

        [JsonProperty("shop_name")]
        public string? ShopName { get; set; }

        [JsonProperty("status")]
        public string Status { get; set; } = "";

        [JsonProperty("expire_datetime")]
        public long? ExpireDatetime { get; set; }

        [JsonProperty("created_date")]
        public DateTime CreatedDate { get; set; }
    }
}
