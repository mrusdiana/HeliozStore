<div align="center">

# ⚡ HeliozStore

**A game top-up e-commerce store: browse games, pick a diamond or currency package, pay with Midtrans, and track the order. No account required.**

<br/>

<img src="https://img.shields.io/badge/Laravel_13-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" alt="Laravel"/>
<img src="https://img.shields.io/badge/PHP_8.5-777BB4?style=for-the-badge&logo=php&logoColor=white" alt="PHP"/>
<img src="https://img.shields.io/badge/MySQL_8.4-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL"/>
<img src="https://img.shields.io/badge/Sanctum-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" alt="Sanctum"/>
<img src="https://img.shields.io/badge/Vue_3-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white" alt="Vue"/>
<img src="https://img.shields.io/badge/Vite_8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"/>
<img src="https://img.shields.io/badge/Pinia-FFD859?style=for-the-badge&logo=vuedotjs&logoColor=black" alt="Pinia"/>
<img src="https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS"/>
<img src="https://img.shields.io/badge/Midtrans-002855?style=for-the-badge" alt="Midtrans"/>
<img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker"/>

</div>

---

## 📌 Overview

To top up a game, a buyer needs four things: the right game, the right package, a correct in-game account ID, and a payment method that works for them. **HeliozStore** handles all of it in a single page per game.

The buyer picks a game from the catalog, enters their account ID and zone, chooses a package and quantity, and pays through the **Midtrans Snap** popup. Supported methods are QRIS, e-wallets, virtual accounts and convenience stores. The order is confirmed against Midtrans and then completed automatically by a **queue worker**. Buyers can sign in to use a cart and see their order history, or check out as a **guest** and track the order later by order number and email.

Admins get a **dashboard with revenue and order charts** and manage games, packages, banners and orders from the admin panel.

> **Payments run in Midtrans Sandbox mode.** No real money is charged, and the Midtrans simulator can be used to complete a payment.

This is **Task 4 (E-Commerce Website)** of the Full Stack Development internship at **Auspify Technologies**.

---

## 🎬 Demo video

[▶ Watch the demo video](https://youtu.be/HWIqBQjyqII): a guest tops up Mobile Legends and pays with QRIS through Midtrans Snap, tracks the order, a signed-in buyer uses the cart, and the admin checks the dashboard, orders and packages.

---

## 🖼️ Screenshots

| Home | Game page | Payment method & cart |
|------|-----------|----------|
| ![Home](<screenshots/home.png>) | ![Game](<screenshots/Game page.png>) | ![Payment](<screenshots/Payment Method and cart.png>) |

| Midtrans popup | Track order | Order history |
|----------------|-------------|---------------|
| ![Midtrans](<screenshots/Popup midtrans.png>) | ![Track](<screenshots/Track Order.png>) | ![History](<screenshots/History Order.png>) |

| Admin dashboard | Game control | Order control |
|-----------------|--------------|---------------|
| ![Dashboard](<screenshots/Dashboard Admin.png>) | ![Games](<screenshots/Game Control.png>) | ![Orders](<screenshots/Order Control.png>) |

<p align="center"><img src="screenshots/mobile.png" alt="Mobile" width="260"/> <img src="screenshots/mobile%202.png" alt="Mobile 2" width="260"/></p>

---

## 🏗️ Architecture

```
┌───────────────────────────────────┐        ┌──────────────────────────────────────────┐
│   Storefront + Admin (Vue 3 SPA)  │        │        REST API  (Laravel 13)            │
│                                   │        │                                          │
│  Vue Router  (store + /admin)     │        │  /api/auth       Sanctum bearer tokens   │
│  Pinia stores  (auth, cart, toast)│◄──────►│  /api/games      catalog · genres · home │
│  axios + Bearer interceptor       │  REST  │  /api/cart       signed-in cart          │
│  Midtrans Snap popup              │        │  /api/orders     checkout · pay · track  │
│  Tailwind CSS 4 design tokens     │        │  /api/admin/*    dashboard · CRUD        │
└──────────────┬────────────────────┘        │                                          │
               │ Snap token                  │  MidtransService ──► Snap + Status API   │
               ▼                             │        │                                 │
      ┌──────────────────┐                   │        ▼                                 │
      │ Midtrans Sandbox │◄──────────────────│  ┌────────────┐  ┌─────────────────────┐ │
      │ (QRIS, e-wallet, │  status check     │  │   MySQL    │  │ Queue worker        │ │
      │  VA, retail)     │                   │  │  (Eloquent)│  │  CompleteOrder job  │ │
      └──────────────────┘                   │  └────────────┘  │ Scheduler           │ │
                                             │                  │  orders:sync-pending│ │
                                             │                  └─────────────────────┘ │
                                             └──────────────────────────────────────────┘
```

**Order lifecycle:** `pending_payment` → `paid` → `completed`, or `cancelled` when the payment expires, is cancelled or is denied. When an order is cancelled its stock is returned. If Midtrans fails while the order is being created, the whole transaction rolls back: no order is left behind and stock and cart stay as they were.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🎮 **Game Catalog** | 16 games with official icons and banners, search, and genre filters |
| ⚡ **Flash Sale & Banners** | Home page promo banner slider and flash-sale packages |
| 🧾 **Step-by-step Checkout** | Account ID / zone → package → quantity → payment method → contact, each validated against the game's own account field rules |
| 🛒 **Shopping Cart** | Signed-in users can add, update and remove items; stock is checked on every change |
| 👤 **Guest Checkout** | Buy now without an account using an email and WhatsApp number |
| 💳 **Midtrans Payments** | Snap popup with QRIS, e-wallets, virtual accounts and retail outlets; buyers can retry a payment |
| 🔄 **Auto Confirmation** | The order page polls the payment status, a scheduler syncs unpaid orders every minute, and a queued job completes paid orders |
| 🔎 **Order Tracking** | Public tracking by order number + email, including paying an order that is still unpaid |
| 📜 **Order History** | Paginated order list and order detail for signed-in buyers |
| 📊 **Admin Dashboard** | Revenue and order charts, top games, and recent orders |
| 🛠️ **Admin CRUD** | Manage games (including custom account fields), packages, banners and orders, with image uploads |
| 🔐 **Auth & Roles** | Register and login with Sanctum tokens; admin routes guarded on both the API and the router |
| 📱 **Responsive UI** | Mobile-first dark theme with a hamburger menu on mobile and a two-row navbar on desktop |
| 🐳 **Docker** | One command runs MySQL, the API, the queue worker, the scheduler and the frontend |

---

## 🛠️ Tech Stack

### 🖥️ Frontend
| Technology | Role |
|-----------|------|
| **Vue 3** (`<script setup>`) | Storefront and admin panel SPA |
| **Vite 8** | Dev server and production build |
| **Vue Router 5** | Lazy-loaded routes with auth and admin guards |
| **Pinia** | Auth, cart and toast stores |
| **axios** | API client with Bearer token and 401 handling |
| **Tailwind CSS 4** | Design tokens and utility styling |
| **lucide-vue-next** | Icons |
| **ESLint + Oxlint + Prettier** | Linting and formatting |

### ⚙️ Backend
| Technology | Role |
|-----------|------|
| **Laravel 13** (PHP 8.5) | REST API under `/api` |
| **Laravel Sanctum** | Personal access tokens for auth |
| **MySQL 8.4** + **Eloquent** | Database, migrations and seeders |
| **Form Requests + API Resources** | Request validation and response shaping |
| **Laravel Queue** (database driver) | `CompleteOrder` job after payment |
| **Laravel Scheduler** | `orders:sync-pending` every minute |
| **Midtrans Snap + Status API** | Payment popup and payment confirmation |
| **PHPUnit** | Feature tests |

### 🐳 DevOps
| Technology | Role |
|-----------|------|
| **Docker + Docker Compose** | `mysql`, `backend`, `queue`, `scheduler` and `frontend` services |
| **nginx** | Serves the built Vue app with history-mode fallback |

---

## 🔌 REST API

Base URL: `http://localhost:8000/api`. Authenticated routes need an `Authorization: Bearer <token>` header.

<details>
<summary><strong>Auth</strong></summary>

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Create an account and receive a token |
| POST | `/auth/login` | Sign in and receive a token |
| GET | `/auth/me` | Current user 🔒 |
| POST | `/auth/logout` | Revoke the current token 🔒 |
</details>

<details>
<summary><strong>Catalog</strong></summary>

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/home` | Banners, flash sale and featured games |
| GET | `/genres` | Genre list |
| GET | `/games?search=&genre=` | Game catalog with search and filter |
| GET | `/games/{slug}` | Game detail with packages and account fields |
</details>

<details>
<summary><strong>Cart & Orders</strong></summary>

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/cart` | Cart items and total 🔒 |
| POST | `/cart/items` | Add an item 🔒 |
| PATCH · DELETE | `/cart/items/{id}` | Update quantity or remove 🔒 |
| POST | `/orders` | Create an order (buy now as guest, or from the cart 🔒) and get a Snap token |
| GET | `/orders` | My orders 🔒 |
| GET | `/orders/{number}` | Order detail 🔒 |
| POST | `/orders/{number}/pay` | New Snap token for an unpaid order 🔒 |
| POST | `/orders/{number}/check-payment` | Check the payment status with Midtrans 🔒 |
| GET | `/orders/track?number=&email=` | Public order tracking |
| POST | `/orders/track/pay` | Pay a tracked unpaid order |
</details>

<details>
<summary><strong>Admin</strong> 🔒 admin role</summary>

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/dashboard` | Stats, revenue chart, top games, recent orders |
| GET · POST | `/admin/games` | List / create games |
| GET · PUT · DELETE | `/admin/games/{id}` | Show / update / delete a game |
| GET · POST | `/admin/products` | List / create packages |
| GET · PUT · DELETE | `/admin/products/{id}` | Show / update / delete a package |
| GET · POST | `/admin/banners` | List / create banners |
| GET · PUT · DELETE | `/admin/banners/{id}` | Show / update / delete a banner |
| GET | `/admin/orders` | All orders |
| GET | `/admin/orders/{number}` | Order detail |
| POST | `/admin/orders/{number}/complete` | Mark a paid order as completed |
</details>

---

## 🗂️ Project Structure

```
E-Commerce Website/
├── backend/                     # Laravel 13 REST API
│   ├── app/
│   │   ├── Http/Controllers/Api # Auth, Home, Game, Cart, Order, TrackOrder
│   │   │   └── Admin/           # Dashboard, Game, Product, Banner, Order
│   │   ├── Http/Requests/       # Form Request validation
│   │   ├── Http/Resources/      # API Resources
│   │   ├── Models/              # User, Game, Product, Banner, CartItem, Order, OrderItem, Payment
│   │   ├── Services/            # MidtransService
│   │   ├── Jobs/                # CompleteOrder
│   │   └── Console/Commands/    # SyncPendingOrders
│   ├── database/                # migrations, seeders (+ game images), factories
│   ├── routes/                  # api.php, console.php (schedule)
│   ├── tests/Feature/           # Auth, Catalog, Cart, Checkout, Order, AdminCatalog
│   ├── Dockerfile
│   └── docker-entrypoint.sh     # migrate, seed, storage:link on first start
│
├── frontend/                    # Vue 3 SPA
│   ├── src/
│   │   ├── views/               # Home, Game, Cart, Checkout, Orders, Track, Auth
│   │   │   └── admin/           # Dashboard, Orders, Games, Packages, Banners
│   │   ├── components/          # store/, admin/, ui/
│   │   ├── layouts/             # StoreLayout, AdminLayout
│   │   ├── stores/              # auth, cart, toast (Pinia)
│   │   ├── services/            # api (axios), snap (Midtrans), adminForm
│   │   ├── composables/         # useLoad, useOrder
│   │   ├── router/              # routes + guards
│   │   └── utils/               # format, formData
│   ├── Dockerfile               # Node build → nginx
│   └── nginx.conf
│
├── docker-compose.yml
├── .env.docker.example
├── PRD.md                       # product requirements
└── DESIGN.md                    # design system
```

---

## 🚀 Getting Started

### Option A: Docker (recommended)

**Prerequisites:** Docker Desktop and a [Midtrans Sandbox](https://dashboard.sandbox.midtrans.com) account.

```bash
git clone <repository-url>
cd "E-Commerce Website"
cp .env.docker.example .env.docker
```

Fill in `.env.docker`:
- `DB_HOST=mysql`.
- `APP_URL=http://localhost:8000`.
- `DB_DATABASE`, `DB_USERNAME` and `DB_PASSWORD` must match `MYSQL_DATABASE`, `MYSQL_USER` and `MYSQL_PASSWORD`.
- Your Midtrans Sandbox `MIDTRANS_SERVER_KEY` and `MIDTRANS_CLIENT_KEY`.
- An `APP_KEY`, generated with `php artisan key:generate --show`.

```bash
docker compose --env-file .env.docker up --build
```

The first start runs migrations and seeders automatically.

| Service | URL |
|---------|-----|
| Storefront | http://localhost:5173 |
| API | http://localhost:8000/api |
| MySQL (from host) | `localhost:3307` |

Stop the stack with `docker compose down`. Add `-v` to also delete the database volume.

### Option B: Run locally

**Prerequisites:** PHP 8.3+, Composer, Node.js 22.18+ or 24.12+, and MySQL.

**1. Backend**
```bash
cd backend
composer install
cp .env.example .env          # set DB_* and MIDTRANS_* values
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve             # http://localhost:8000
```

Run these in two more terminals so that payments complete:
```bash
php artisan queue:work
```
```bash
php artisan schedule:work
```

**2. Frontend**
```bash
cd frontend
npm install
```

Create `frontend/.env.local`:
```env
VITE_API_URL=http://localhost:8000/api
VITE_MIDTRANS_CLIENT_KEY=your-sandbox-client-key
```

```bash
npm run dev                   # http://localhost:5173
```

### 🔑 Demo account

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@example.com` | `password` |

To buy as a regular user, register a new account or check out as a guest.

### 💳 Testing a payment

1. Place an order and choose a payment method. QRIS is the quickest.
2. Copy the QR image URL or the VA number from the Snap popup.
3. Pay it in the [Midtrans Sandbox Simulator](https://simulator.sandbox.midtrans.com).
4. The order page updates to **Paid** and then, a few seconds later, **Completed**.

---

## 🧪 Testing

```bash
cd backend && php artisan test     # PHPUnit feature tests
cd frontend && npm run lint        # ESLint + Oxlint
cd frontend && npm run build       # production build check
```

---

## 👤 Author

Built by Muhamad Rusdiana for the Auspify Technologies Full Stack Development Internship.

`#Auspify` `#AuspifyTechnologies` `#AuspifyInternship` `#AuspifyProjects`
