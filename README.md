# Stockpile — Inventory & Shipment Tracking System

A full-stack inventory and shipment tracking dashboard with authentication,
role-based access control, audit history, and analytics: Spring Boot +
PostgreSQL backend, React + Vite + Tailwind frontend.

## Stack

- **Backend:** Java 17, Spring Boot 3.2 (Web, Data JPA, Validation, Security), PostgreSQL, JWT (jjwt)
- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Axios, Recharts, Lucide React

## Login credentials

Seeded automatically on first run:

| Username | Password | Role | Access |
|---|---|---|---|
| `admin` | `admin123` | ADMIN | Full read/write — create, edit, delete items & shipments |
| `viewer` | `viewer123` | VIEWER | Read-only — dashboard, inventory, shipments, exports, history |

## Features

**Core**
- Full CRUD for Items and Shipments with server-side DTOs
- Dashboard with 5 stat cards, shipments-by-status bar chart, inventory-by-category
  donut chart, 30-day shipments line chart, top-5-items table, and a recent-activity feed
- Inventory page: debounced search, filters (category, warehouse, quantity range,
  price range), sortable columns, pagination, CSV export, and a stock-history side panel
- Shipments page: multi-select status filter, origin/destination filters, shipped-date
  range filter, sortable columns, pagination, CSV export
- Alerts page: low-stock and out-of-stock items with a "Mark as Reordered" action
- Warehouses page: item count, total quantity, and total value per warehouse location
- Reports page: consolidated analytics (category breakdown, top items by shipment
  volume, shipments-over-time) with a shipment date-range filter, plus CSV export
- Users page (**ADMIN only**): view all users, change roles, deactivate/reactivate accounts
- Settings page: profile info and a change-password form

**Security**
- JWT-based authentication (`/api/auth/login`, `/api/auth/register`)
- Role-based authorization: ADMIN can write, VIEWER is read-only (enforced both
  in the API via Spring Security and in the UI by hiding write actions)
- Passwords hashed with BCrypt; users can change their own password
  (`PUT /api/auth/change-password`)
- Deactivated accounts (`active = false`) are rejected at login with a 403.
  Note: since JWTs are stateless, a token issued *before* deactivation stays
  valid until it expires — this blocks future logins, not already-issued sessions

**Data integrity**
- Shipment creation validates requested quantity against available item stock
  and returns a clear error if insufficient
- Every quantity change (manual edit, shipment created/updated/deleted) is
  logged to a `StockHistory` audit trail, viewable per item
- Structured `{field, message}` validation errors on all write endpoints

**Analytics**
- `/api/reports/shipments-over-time`, `/api/reports/top-items-by-shipment-volume`,
  `/api/reports/inventory-by-category`
- `/api/items/export/csv` and `/api/shipments/export/csv`
- `/api/dashboard/recent-activity` — combined stock-change and shipment events

## Prerequisites

- Java 17+ and Maven
- Node.js 20.19+ or 22.12+ and npm
- PostgreSQL running locally (default port 5432)

## 1. Create the database

Using `psql` (or pgAdmin, or any Postgres client):

```sql
CREATE DATABASE inventory_db;
```

Then set your Postgres credentials in
`backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/inventory_db
spring.datasource.username=postgres
spring.datasource.password=your_password_here
```

The same file also holds the JWT signing secret and token expiry
(`jwt.secret`, `jwt.expiration-ms`) — change the secret for anything beyond
local development.

> Schema changes accumulate across updates (new `quantity`/`created_at`/`updated_at`
> on shipments and new `users`/`stock_history` tables in one update, then new
> `reordered`/`reordered_at` on items and `active`/`created_at` on users in this
> one). If you have an existing `inventory_db` from before, drop and recreate it —
> `spring.jpa.hibernate.ddl-auto=update` cannot add `NOT NULL` columns to a table
> that already has rows.

## 2. Run the backend

```bash
cd backend
mvn spring-boot:run
```

The API starts on `http://localhost:8080`. On first run, `DataSeeder` inserts
the two users above, 15 sample items (Electronics, Furniture, Apparel, Home
Goods), 12 sample shipments across Pending / In Transit / Delivered, and a
few stock-history entries so the dashboard isn't empty.

### Key endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/login` | Authenticate, returns a JWT |
| POST | `/api/auth/register` | Create a new user (defaults to VIEWER) |
| GET | `/api/items` | Paginated/filterable/sortable item list (`name`, `category`, `warehouseLocation`, `minQuantity`, `maxQuantity`, `minPrice`, `maxPrice`, `page`, `size`, `sort`) |
| GET | `/api/items/all` | Full unpaged item list (used for dropdowns) |
| POST/PUT/DELETE | `/api/items`, `/api/items/{id}` | Create / update / delete an item — **ADMIN only** |
| GET | `/api/items/{id}/history` | Stock change history for an item |
| GET | `/api/items/export/csv` | Download all items as CSV |
| GET | `/api/shipments` | Paginated/filterable/sortable shipment list (`status`, `origin`, `destination`, `shippedFrom`, `shippedTo`, `page`, `size`, `sort`) |
| POST/PUT/DELETE | `/api/shipments`, `/api/shipments/{id}` | Create / update / delete a shipment — **ADMIN only** |
| GET | `/api/shipments/export/csv` | Download all shipments as CSV |
| GET | `/api/reports/stock-summary` | Total items, total quantity, low-stock items |
| GET | `/api/reports/shipments-by-status` | Shipment counts grouped by status |
| GET | `/api/reports/dashboard` | Combined summary used by the dashboard stat cards |
| GET | `/api/reports/shipments-over-time` | Daily shipment counts, last 30 days |
| GET | `/api/reports/top-items-by-shipment-volume` | Top 5 items by units shipped |
| GET | `/api/reports/inventory-by-category` | Item count / quantity grouped by category |
| GET | `/api/dashboard/recent-activity` | Last 10 stock/shipment events |
| GET | `/api/alerts/low-stock` | Items with quantity below 10 (includes out-of-stock) |
| POST | `/api/items/{id}/reorder` | Mark an item as reordered — **ADMIN only** |
| GET | `/api/warehouses/summary` | Item count, total quantity, total value per warehouse location |
| PUT | `/api/auth/change-password` | Change your own password (any authenticated user) |
| GET | `/api/users` | List all users — **ADMIN only** |
| PUT | `/api/users/{id}/role` | Change a user's role — **ADMIN only** |
| PUT | `/api/users/{id}/deactivate` | Toggle a user's active status — **ADMIN only** |

`/api/reports/shipments-over-time` and `/api/reports/top-items-by-shipment-volume`
also accept optional `startDate`/`endDate` query params (ISO dates) to filter by
shipment date; both default to the last 30 days if omitted.

All endpoints except `/api/auth/login` and `/api/auth/register` require a valid
`Authorization: Bearer <token>` header. GET requests work for both roles except
`/api/users/**`, which is ADMIN-only; POST/PUT/DELETE require ADMIN everywhere.

## 3. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs on `http://localhost:5173` and talks to the API at
`http://localhost:8080/api` (CORS is pre-configured on the backend for this
origin). You'll land on the login page first — sign in with one of the
credentials above. The JWT is stored in `localStorage` and attached to every
request automatically; it's cleared and you're redirected to `/login` if a
request comes back `401`.

## Project structure

```
backend/
  src/main/java/com/inventory/
    entity/         JPA entities (Item, Shipment, ShipmentStatus, User, Role, StockHistory)
    repository/     Spring Data repositories + JpaSpecificationExecutor
    specification/  Criteria-API filter builders for items/shipments
    dto/            Request/response DTOs (incl. auth/ subpackage)
    service/        Business logic (stock validation, history logging, reports)
    controller/     REST controllers
    security/       JWT service, filter, Spring Security config, entry points
    exception/      Custom exceptions + global exception handler
    config/         Data seeder
    util/           CSV export helper

frontend/
  src/
    components/     Reusable UI (Sidebar, Modal, Pagination, filters, badges, panels)
    context/         AuthContext (JWT/session state)
    pages/           Login, Dashboard, Inventory, Shipments, Alerts, Warehouses,
                     Reports, Users, Settings
    services/        Axios API clients (auth interceptor lives in services/api.js)
```

## Notes

- Low stock threshold is a quantity below 10.
- Shipment `quantity` is deducted from the item's stock on creation (and
  re-balanced on update/delete); creating a shipment for more than what's in
  stock is rejected with a 400.
- Deleting an item that has associated shipments or stock history is blocked
  with a 409 response.
- On the Users page, an admin can't change their own role or deactivate their
  own account (prevents accidentally locking yourself out) — those actions are
  disabled for your own row in the UI.
- Warehouse summaries group by the exact `warehouseLocation` string on each
  item, so distinct aisles (e.g. "Warehouse A - Aisle 3" vs "Aisle 4") show as
  separate entries.
