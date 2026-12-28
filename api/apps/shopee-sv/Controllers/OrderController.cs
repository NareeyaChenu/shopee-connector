using Microsoft.AspNetCore.Mvc;
using shopee_sv.Interfaces;
using ShopeeLib.DTOs;

namespace shopee_sv.Controllers
{
    [ApiController]
    public class OrderController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrderController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        // Shopee push endpoint. A non-2xx response makes Shopee retry the push.
        [HttpPost("webhook/shopee/v1/order")]
        public async Task<IActionResult> OrderReceiver([FromBody] ShopeePushModel push)
        {
            await _orderService.HandlePushAsync(push);
            return Ok();
        }

        [HttpGet("api/shopee/v1/orders")]
        public async Task<ActionResult<List<OrderListItem>>> GetOrders() =>
            Ok(await _orderService.GetOrdersAsync());
    }
}
