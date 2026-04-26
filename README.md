# Naturals by Earth — Skincare E-Commerce Platform

A full-stack skincare e-commerce platform built with React + Django REST Framework.
Includes a user-facing storefront, JWT authentication, cart & checkout, order management,
and a custom Django admin dashboard with analytics.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS + Framer Motion + Three.js |
| Backend | Django 5 + Django REST Framework |
| Auth | JWT (SimpleJWT) |
| Database | PostgreSQL (Neon) or SQLite for local dev |
| Admin | Custom Django Admin with analytics dashboard |

## Project Structure

```
skincare-store/
├── backend/          Django API + Admin
└── frontend/         React storefront
```

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- pip

### 1. Clone and set up the backend

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate          # Mac/Linux
venv\Scripts\activate             # Windows PowerShell

# Install dependencies
pip install -r requirements.txt

# The .env file is already included with a Neon PostgreSQL connection.
# To run with local SQLite instead, set USE_SQLITE=True in backend/.env

# Run migrations
python manage.py migrate

# Seed the database with sample data (products, categories, ingredients, coupons)
python manage.py seed

# Create an admin account
python manage.py createsuperuser
# Username: admin
# Email: admin@naturals.com
# Password: Admin1234!

# Start the backend server
python manage.py runserver
# API running at: http://127.0.0.1:8000
# Admin dashboard at: http://127.0.0.1:8000/admin/
```

### 2. Set up the frontend

```bash
cd frontend

# Install dependencies
npm install

# The .env.local file is already configured for local development:
# VITE_API_URL=http://localhost:8000

# Start the development server
npm run dev
# Frontend running at: http://localhost:5173
```

### 3. Open in browser

| URL | What it is |
|-----|-----------|
| `http://localhost:5173` | User-facing storefront |
| `http://127.0.0.1:8000/admin/` | Django admin dashboard |
| `http://127.0.0.1:8000/api/products/` | REST API |

## Default Credentials

### Admin Dashboard (http://127.0.0.1:8000/admin/)
| Field | Value |
|-------|-------|
| Email | `admin@naturalsbyearth.com` |
| Username | `admin` |
| Password | `Admin1234!` |

> Created automatically with `python manage.py seed`

### Test Customer Account (http://localhost:5173)
Register a new account on the website, or create one via shell:

```bash
python manage.py shell
```
```python
from django.contrib.auth import get_user_model
User = get_user_model()
User.objects.create_user(
    username='customer@naturals.com',
    email='customer@naturals.com',
    first_name='Layla',
    password='Test1234!',
    skin_type='dry',
)
exit()
```
Then log in at `http://localhost:5173/login` with `customer@naturals.com` / `Test1234!`

### Test Coupon Code
After running seed, use this code at checkout:
| Code | Discount |
|------|---------|
| `WELCOME10` | 10% off |
| `SAVE20` | 20% off |
| `FLAT15` | $15 off |

## Features

### Storefront
- Product browsing with filtering (category, skin type, price range, availability)
- Full-text search with debounce
- Product detail pages with image gallery and ingredient list
- Shopping cart with stock validation
- Checkout with address management
- Order confirmation with real order data
- User account: profile, order history, address book, wishlist
- Skin type quiz (Routine Finder) with product recommendations
- Ingredient Library — dynamically managed from admin
- Animated Three.js hero with floating leaves
- Page transitions with Framer Motion
- Custom cursor, scroll progress bar

### Admin Dashboard (http://127.0.0.1:8000/admin/)
- Product management: create/edit/delete with image upload
- Category management
- Ingredient library management
- Inventory tracking with low-stock alerts
- Order management with status updates and bulk actions
- User management
- Analytics dashboard: revenue chart, top products, unread messages
- CSV export for orders
- Discount code / coupon management


## Resetting the database

```bash
cd backend
python manage.py seed --flush   # wipe all app data and re-seed
```
