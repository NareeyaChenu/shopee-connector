# Shopee Connector

Connect Shopee shops to your own backend and receive their orders in real time.

A seller authorises the app on Shopee, the backend swaps the authorisation code for an access token, and from then on Shopee pushes order status changes to a webhook. The backend fetches the full order from Shopee and stores it, and the dashboard shows shops and orders as they arrive.

You don't need a Shopee seller account to try it. **Mock mode** (on by default) replaces every Shopee call with a local fake, including the consent page, so the whole flow runs on your machine.

![Orders](docs/screenshots/orders.png)

| Dashboard | Shops |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Shops](docs/screenshots/shops.png) |
| **Connect a shop** | **Mock consent page** |
| ![Connect](docs/screenshots/connect.png) | ![Mock authorize](docs/screenshots/mock-authorize.png) |

## How it works

```mermaid
sequenceDiagram
    participant U as Seller (browser)
    participant W as React app
    participant A as .NET API
    participant S as Shopee Open Platform
    participant D as MariaDB

    U->>W: Connect shop
    W->>A: GET /authorize-url
    A-->>W: signed auth_partner URL
    W->>S: redirect to consent page
    S-->>W: /shopee/callback?code&shop_id
    W->>A: POST /get-token
    A->>S: token/get + get_shop_info
    A->>D: upsert shop + tokens

    S->>A: POST /webhook/shopee/v1/order (push code 3)
    A->>S: get_order_detail
    A->>D: upsert order + items
    W->>A: GET /orders
```

## Tech stack

- **Backend**: ASP.NET Core 8 Web API, EF Core 8 with Pomelo (MariaDB/MySQL), Newtonsoft.Json
- **Frontend**: React 19, TypeScript, React Router 7, Tailwind CSS 3, axios, lucide-react
- **Shopee**: Open Platform API v2 (HMAC-SHA256 request signing, OAuth-style shop authorisation, push notifications)

## Getting started (mock mode)

You need the .NET 8 SDK, Node 18+ and Docker.

```bash
# 1. Database
docker compose up -d

# 2. API on http://localhost:5205 (creates the database and applies migrations on start)
cd api/apps/shopee-sv
dotnet run

# 3. Web app on http://localhost:3000
cd app/shopee-auth
npm install
npm start
```

Then:

1. Open **Connect shop** and click **Continue to Shopee**. The mock consent page opens instead of Shopee.
2. Click **Authorize**. You land back in the app with a connected "Mock Shop".
3. Open **Orders** and click **Simulate order**. It posts the same payload Shopee sends to the real webhook, so the order goes through the full path: webhook, order detail fetch, database.

Swagger UI is at http://localhost:5205/swagger.

## Using the real Shopee sandbox

Create an app on [Shopee Open Platform](https://open.shopee.com) and a sandbox test shop, then set:

| Setting | Environment variable | Notes |
|---|---|---|
| `Shopee:UseMock` | `Shopee__UseMock` | `false` |
| `Shopee:PartnerId` | `Shopee__PartnerId` | from the app console |
| `Shopee:PartnerKey` | `Shopee__PartnerKey` | keep it out of git |
| `Shopee:BaseUrl` | `Shopee__BaseUrl` | sandbox URL is the default |
| `ConnectionStrings:MariaDb` | `ConnectionStrings__MariaDb` | server only; the API adds `Database=ShopeeDB` |

For local development put these in `api/apps/shopee-sv/appsettings.Development.json`, which is git-ignored. The API refuses to start if the keys are missing while mock mode is off.

Shopee only redirects back to the domain registered on the app, so set `REACT_APP_SHOPEE_REDIRECT_URL` in `app/shopee-auth/.env.local` to a callback under that domain. To receive pushes, point the app's push URL at `/webhook/shopee/v1/order` on a public URL (for example through a tunnel).

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/shopee/v1/authorize-url?redirect_url=&timestamp=` | Signed Shopee authorisation link |
| POST | `/api/shopee/v1/get-token` | Exchange `code` + `shop_id` for tokens, save the shop |
| GET | `/api/shopee/v1/shops` | Connected shops with connected/expired status |
| DELETE | `/api/shopee/v1/shops/{id}` | Disconnect a shop |
| POST | `/webhook/shopee/v1/order` | Shopee push endpoint (order status, code 3) |
| GET | `/api/shopee/v1/orders` | Latest 200 orders with items |
| GET | `/api/shopee/v1/app-info` | Whether the API runs in mock mode |

## Project layout

```
api/
  apps/shopee-sv/     Web API: controllers, services, repositories, EF Core migrations
  libs/ShopeeLib/     DTOs, models and the Shopee signature helper
app/
  shopee-auth/        React app: pages, hooks, typed API client
docker-compose.yml    Local MariaDB
```

## Design notes

- **One switch for mock mode.** `IForwardRequest` is the only class that talks to Shopee. `Shopee:UseMock` picks the real or fake implementation at startup, so controllers, services and the database code are the same in both modes.
- **Pushes are idempotent.** Shopee can send the same push more than once. Shops are upserted by `shop_id` and orders by `order_sn`, so repeats update the row instead of creating duplicates. Pushes for shops that aren't connected are logged and ignored.
- **Secrets stay out of the repo.** Keys come from configuration and environment variables, are validated at startup, and the local settings file is git-ignored.
- **Times are UTC on the wire.** The API marks timestamps as UTC and the browser formats them in the user's time zone.

## Roadmap

- Verify the push signature (`Authorization` header) before trusting a webhook
- Refresh access tokens before they expire
- Unit tests for the order service and the signature helper, and CI on GitHub Actions
- Order status history instead of only the latest status
