# Chennai Craft (Frontend)

React frontend for Chennai Craft, a Chennai-only marketplace where local makers sell handmade products. It works with the Spring Boot API in [chennai-craft-backend](https://github.com/gokul2910/chennai-craft-backend).

**Status:** frontend MVP is complete and runs locally. Deployment is planned.

## Features

- Browse, search and view products (no login needed)
- Cart that is saved in the browser (localStorage)
- Register and login (JWT)
- Checkout with address, phone and Chennai pincode validation
- My orders: every order item has its own status, because each seller updates only their own items
- Seller: apply to become a seller, add, edit and delete products, see shop orders with customer delivery details, and update order status (confirm, ship, deliver, cancel)
- Admin: approve or reject seller applications
- Role-based pages: customers, sellers and admins see different links and pages
- Validation errors from the API are shown next to each form field

## Tech stack

- React (Vite), React Router
- Context API for auth and cart state
- Fetch API with a small API client
- Plain CSS

## Pages

| Route | Who | What |
|---|---|---|
| `/` | Everyone | Product list and search |
| `/products/:id` | Everyone | Product detail, add to cart |
| `/cart` | Everyone | Edit quantities, see total |
| `/login`, `/register` | Everyone | Authentication |
| `/checkout` | Logged in | Place an order |
| `/orders` | Customer, Seller | My orders with item status |
| `/seller/apply` | Logged in | Apply as a seller and check status |
| `/seller/products` | Seller | Manage my products |
| `/seller/orders` | Seller | Orders for my shop, update status |
| `/admin/sellers` | Admin | Approve or reject sellers |

## Getting started

### Prerequisites

- Node.js (current LTS)
- The backend running on `http://localhost:8081` (see the backend README)

### Setup

1. Clone and install

   ```
   git clone https://github.com/gokul2910/chennai-craft-frontend.git
   cd chennai-craft-frontend
   npm install
   ```

2. Create a `.env` file in the project root

   ```
   VITE_API_URL=http://localhost:8081
   ```

3. Start the app

   ```
   npm run dev
   ```

   Open `http://localhost:5173`. The backend allows this origin for CORS.

## Design decisions

- **The cart lives in the browser.** The backend has no cart; it only receives the list of product ids and quantities when the order is placed. Prices are not sent, the server uses the current price.
- **Role checks in the UI are for convenience only.** The backend enforces access with 401 and 403, so hiding a link never replaces a server check.
- **The user is refreshed from the API** (`GET /api/me`) on load and after a seller is approved, so a role change shows up without logging in again.
- **Protected routes** use a small `RequireAuth` component that can also require specific roles.
- The JWT is stored in `localStorage`. This is simple, but a cross-site scripting bug could expose it. A `httpOnly` cookie would be safer for production.

## Known limitations and roadmap

- [ ] Deployment
- [ ] Online payment (orders are placed without payment for now)
- [ ] Image upload (products use an image URL)
- [ ] Customers cannot cancel their own orders yet
- [ ] Pagination for the product list
- [ ] Automated frontend tests

## Author

Gokul ([GitHub](https://github.com/gokul2910) | [LinkedIn](https://www.linkedin.com/in/gokulgandhimyd72))