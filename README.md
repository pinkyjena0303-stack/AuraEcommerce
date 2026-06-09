# ⚡ AuraEcommerce

A full-stack e-commerce application built with **Angular 17**, **Node.js + Express**, and **MongoDB**.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Angular 17 (Standalone Components) + Bootstrap 5 |
| Animations | Angular Animations API + CSS3 Keyframes |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) + bcryptjs |

---

## ✨ Features

- **Product listing** with search, category filter, and sort
- **Product detail** page with quantity selector
- **Shopping cart** with animated +/− quantity controls and live price counter
- **Checkout** with form validation, payment method selection, and order success animation
- **JWT Authentication** — register/login with token stored in localStorage
- **Auth Guard** — Cart and Checkout protected, redirects to Login
- **Wishlist** — save products with heart toggle
- **Toast notifications** for all cart/order actions
- **Ripple effect** on all buttons
- **Skeleton loading** cards while products load
- **Fully responsive** — mobile, tablet, desktop

---

## 📁 Project Structure

```
AuraEcommerce/
├── backend/
│   ├── middleware/
│   │   └── auth.js          # JWT verification middleware
│   ├── models/
│   │   ├── Product.js       # Product schema with indexes
│   │   ├── User.js          # User schema with bcrypt
│   │   └── Order.js         # Order schema with indexes
│   ├── routes/
│   │   ├── auth.js          # POST /api/auth/register, /login
│   │   ├── products.js      # GET /api/products, /api/products/:id
│   │   ├── cart.js          # GET/POST/PUT/DELETE /api/cart
│   │   └── orders.js        # GET/POST /api/orders
│   ├── server.js
│   └── package.json
│
└── frontend/
    └── src/app/
        ├── directives/
        │   └── ripple.directive.ts   # Click ripple effect
        ├── guards/
        │   └── auth.guard.ts         # Protects cart & checkout
        ├── interceptors/
        │   └── auth.interceptor.ts   # Adds JWT to every request
        ├── models/                   # TypeScript interfaces
        ├── pages/
        │   ├── login/                # Login + Register (tabbed)
        │   ├── products/             # Product grid with filters
        │   ├── product-details/      # Single product page
        │   ├── cart/                 # Cart with animated total
        │   └── checkout/             # Checkout with validation
        └── services/
            ├── auth.service.ts       # Login, register, logout
            ├── cart.service.ts       # Cart state + API
            ├── product.service.ts    # Products API + fallback
            ├── toast.service.ts      # Global toast notifications
            └── wishlist.service.ts   # Wishlist state (signal-based)
```

---

## ⚙️ Prerequisites

- **Node.js** v18 or higher — [Download](https://nodejs.org)
- **MongoDB** — [Download](https://www.mongodb.com/try/download/community) *(optional — app works without it using fallback data)*
- **Angular CLI** — `npm install -g @angular/cli`

---

## 🛠️ Setup & Run

### 1. Clone / Extract the project

```bash
cd AuraEcommerce
```

### 2. Start the Backend

```bash
cd backend
npm install
node server.js
```

Backend runs on **http://localhost:3000**

Expected output:
```
AuraEcommerce server running on port 3000
Connected to MongoDB        ← if MongoDB is running
```

> **No MongoDB?** The app still works — frontend uses 6 built-in fallback products automatically.

### 3. Start the Frontend

Open a **new terminal**:

```bash
cd frontend
npm install
npx ng serve
```

Frontend runs on **http://localhost:4200**

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | Get all products (supports `?search=`, `?category=`, `?sort=`) |
| GET | `/api/products/:id` | Get single product |

### Cart
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cart` | Get cart items |
| POST | `/api/cart` | Add item to cart |
| PUT | `/api/cart/:productId` | Update quantity |
| DELETE | `/api/cart/:productId` | Remove item |
| DELETE | `/api/cart` | Clear cart |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Place an order |
| GET | `/api/orders` | Get user's orders *(JWT required)* |

---

## 🗄️ Database Schema

### Products Collection
```
_id, name, price, description, image, category, rating, reviews, createdAt, updatedAt
Indexes: category(1), price(1), {category+price}(compound), {name+description+category}(text)
```

### Users Collection
```
_id, name, email, password(hashed), createdAt, updatedAt
Indexes: email(unique)
```

### Orders Collection
```
_id, customerName, address, mobile, paymentMethod, items[], total, status, userId, createdAt
Indexes: userId(1), status(1), {userId+createdAt}(compound)
```

---

## 🎨 Animations

| Feature | Animation |
|---------|-----------|
| Page load | Fade + slide up (300ms) |
| Product cards | Staggered entry (60ms delay each) |
| Card hover | Lift + image zoom |
| Add to cart | Button flips to "Added!" with bounce |
| Cart items | Slide in / slide out on add/remove |
| Price total | Animated counter (counts up/down smoothly) |
| Form errors | Slide-in from top |
| Form invalid submit | Shake animation |
| Order success | Scale bounce in |
| Buttons | Ripple wave on click |
| Route change | Fade + slide transition |

---

## 🔐 Environment Variables

Create `backend/.env`:
```env
MONGO_URI=mongodb://localhost:27017/aura_ecommerce
JWT_SECRET=your_secret_key_here
PORT=3000
```

---

## 👨‍💻 Development

```bash
# Backend with auto-restart
cd backend
npm install -g nodemon
nodemon server.js

# Frontend with live reload
cd frontend
npx ng serve --open
```

---

## 📦 Production Build

```bash
cd frontend
npx ng build --configuration=production
```

Built files will be in `frontend/dist/aura-ecommerce/browser/`

The backend automatically serves these files — so only `node server.js` is needed in production.
