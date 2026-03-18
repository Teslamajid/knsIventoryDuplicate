# KNS Inventory Management System

A full-stack inventory management application built with **React 19**, **Vite 7**, and **Supabase**. It provides separate admin and user portals for managing inventory items, stock movements, and item requests.

## Features

### Admin Portal
- **Dashboard** — real-time stats (total items, low stock, pending requests, active users) with recent stock movements
- **Inventory Management** — CRUD for inventory items with search, pagination, and inline editing
- **Stock Movement** — record issues, returns, and transfers with validation
- **Request Management** — approve/reject user requests with real-time updates
- **User Management** — view and manage user accounts and roles
- **Reports** — inventory summary, low-stock alerts, usage trends (30-day chart), and CSV export
- **Condition Tracking** — track and update item conditions

### User Portal
- **Dashboard** — overview of assigned items, pending requests, and approved requests
- **Submit Request** — request new items, replacements, or repairs (categories fetched from DB)
- **My Requests** — paginated request history with real-time status updates

### Cross-Cutting
- Toast notifications (replacing native `alert`/`confirm`/`prompt`)
- Confirmation and input dialogs
- Pagination on all data tables
- Real-time Supabase subscriptions on all major views
- Form validation (email, password, name, phone, quantity)
- 404 catch-all route

## Tech Stack

- **Frontend:** React 19, React Router v7, Vite 7
- **Backend:** Supabase (PostgreSQL, Auth, Realtime, Row-Level Security)
- **Testing:** Vitest + React Testing Library
- **Linting:** ESLint 9

## Project Structure

```
src/
├── components/       # Shared UI (Sidebar, Pagination, ConfirmDialog, InputDialog)
├── context/          # React contexts (AuthContext, ToastContext)
├── lib/              # Supabase client setup
├── pages/
│   ├── admin/        # Admin portal pages
│   └── user/         # User portal pages
├── styles/           # CSS stylesheets
└── utils/            # Validation utilities
```

## Getting Started

### Prerequisites
- Node.js 18+
- A Supabase project with the required tables (see Database section)

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
cp .env.example .env
```

Required variables:
- `VITE_SUPABASE_URL` — your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — your Supabase anonymous (public) key

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Testing

```bash
npm test
```

### Linting

```bash
npm run lint
```

## Database Schema

The app uses 6 Supabase tables with Row-Level Security (RLS) enabled:

- **profiles** — user profiles linked to Supabase Auth (full_name, email, role, department, status)
- **departments** — department names
- **categories** — inventory categories
- **inventory_items** — items with name, category, quantity, location, condition, assigned_to
- **stock_movements** — tracks issues, returns, and transfers between locations
- **requests** — user item requests with type, priority, status, and approval workflow

## License

Private project.
