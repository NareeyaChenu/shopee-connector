using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using shopee_sv.Configs;

namespace shopee_sv.Controllers
{
    [ApiController]
    [Route("api/shopee/v1/app-info")]
    public class AppInfoController : ControllerBase
    {
        private readonly ShopeeOptions _shopee;

        public AppInfoController(IOptions<ShopeeOptions> shopee)
        {
            _shopee = shopee.Value;
        }

        [HttpGet]
        public IActionResult Get() => Ok(new { mock_mode = _shopee.UseMock });
    }
}
