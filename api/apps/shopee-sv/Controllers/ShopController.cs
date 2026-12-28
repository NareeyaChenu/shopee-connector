using Microsoft.AspNetCore.Mvc;
using shopee_sv.Interfaces;
using ShopeeLib.DTOs;

namespace shopee_sv.Controllers
{
    [ApiController]
    [Route("api/shopee/v1/shops")]
    public class ShopController : ControllerBase
    {
        private readonly IShopRepository _shopRepo;

        public ShopController(IShopRepository shopRepo)
        {
            _shopRepo = shopRepo;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ShopListItem>>> GetShops()
        {
            var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
            var shops = await _shopRepo.GetAllAsync();

            return Ok(shops.Select(s => new ShopListItem
            {
                Id = s.Id,
                ShopId = s.ShopId,
                ShopName = s.ShopName,
                Status = s.ExpireDatetime > now ? "connected" : "expired",
                ExpireDatetime = s.ExpireDatetime,
                CreatedDate = DateTime.SpecifyKind(s.CreatedDate, DateTimeKind.Utc)
            }));
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteShop(int id) =>
            await _shopRepo.DeleteAsync(id) ? NoContent() : NotFound();
    }
}
