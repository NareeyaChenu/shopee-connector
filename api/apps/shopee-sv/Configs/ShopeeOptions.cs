namespace shopee_sv.Configs
{
    public class ShopeeOptions
    {
        public const string Section = "Shopee";

        public bool UseMock { get; set; }

        public string PartnerId { get; set; } = "";

        public string PartnerKey { get; set; } = "";

        public string BaseUrl { get; set; } = "";
    }
}
