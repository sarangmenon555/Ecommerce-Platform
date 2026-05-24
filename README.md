# E-Commerce Platform

A full-featured e-commerce application built with a modern, production-ready tech stack.

## Tech Stack

### Frontend
- **Next.js** 
- **React**
- **TypeScript**
- **Tailwind CSS**
- **Zustand** 
- **TanStack Query** 
- **React Hook Form + Zod** 
- **Firebase Authentication** 
- **Stripe**

### Backend
- **Django** + **Django REST Framework**
- **PostgreSQL** 
- **Redis** 
- **Celery** 
- **Firebase Admin SDK** 
- **Cloudflare R2**
- **Stripe** 

### Infrastructure
- **Docker** + **Docker Compose**
- **Gunicorn** 
- **WhiteNoise** 

## Project Structure

```
ecommerce/
├── docker-compose.yml
├── .gitignore
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .env
│   ├── ecommerce/
│   │   ├── settings/
│   │   │   ├── base.py
│   │   │   ├── development.py
│   │   │   └── production.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── celery.py
│   ├── apps/
│   │   ├── accounts/     (User auth, addresses)
│   │   ├── products/     (Products, categories, reviews)
│   │   ├── cart/         (Shopping cart)
│   │   └── orders/       (Orders, payments)
│   └── core/
│       ├── pagination.py
│       ├── permissions.py
│       └── firebase.py
└── frontend/
    ├── package.json
    ├── next.config.js
    ├── tailwind.config.js
    ├── Dockerfile
    ├── .env
    └── src/
        ├── app/              (Next.js App Router pages)
        ├── components/       (Reusable UI components)
        ├── hooks/            (Custom React hooks)
        ├── lib/              (API client, Firebase, utils)
        ├── store/            (Zustand stores)
        └── types/            (TypeScript type definitions)
```

## Features

- **Authentication**: Email/password + Google OAuth via Firebase
- **Product Management**: Categories, tags, variants, images, reviews
- **Shopping Cart**: Persistent cart with quantity management
- **Checkout**: Multi-step checkout with address book
- **Orders**: Full order lifecycle tracking with status history
- **Payments**: Stripe integration with webhook handling
- **Admin Panel**: Product and order management for admins/vendors
- **File Storage**: Cloudflare R2 for media (S3-compatible)
- **Caching**: Redis for API response caching
- **Background Tasks**: Celery for async operations

## API Endpoints

### Auth
- `POST /api/auth/register/`
- `POST /api/auth/login/`
- `POST /api/auth/firebase-login/`
- `POST /api/auth/logout/`
- `POST /api/auth/token/refresh/`
- `GET/PATCH /api/auth/profile/`
- `GET/POST /api/auth/addresses/`

### Products
- `GET /api/products/` (with filtering, search, pagination)
- `GET /api/products/featured/`
- `GET /api/products/<slug>/`
- `POST /api/products/create/`
- `GET /api/products/categories/`

### Cart
- `GET/POST/DELETE /api/cart/`
- `PATCH/DELETE /api/cart/items/<id>/`

### Orders
- `GET /api/orders/`
- `POST /api/orders/create/`
- `GET /api/orders/<id>/`
- `POST /api/orders/<id>/cancel/`
- `POST /api/orders/webhook/stripe/`

## User Roles

- **Customer** - Default role, can browse, purchase, manage own orders
- **Vendor** - Can create and manage their own products
- **Admin** - Full access to all products, orders, and user management