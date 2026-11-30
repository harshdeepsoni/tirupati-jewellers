# Tirupati Jewellers - Backend API 💎

Production-grade RESTful API built with **Node.js**, **Express**, and **MongoDB** for **TIRUPATI JEWELLERS** (Main Sarafa Bazar, Behror, Alwar, Rajasthan).

---

## 🚀 Key Features

1. **Live Gold & Silver Rates Engine**
   - Real-time bullion rates for **24K, 22K (916 BIS Hallmark), 18K Gold** and **999, 925 Sterling Silver**.
   - Admin 1-click rate update API with immediate pricing calculation across all jewellery pieces.
   - Dynamic jewellery price calculator (`Weight × Bhav + Making % + 3% GST`).

2. **Cash on Delivery (COD) & Luxury Order Management**
   - Seamless checkout for customers with Indian address validation.
   - Auto-generated order numbers (e.g. `TJ-ORD-20261119-4194`).
   - Order price locking at the exact time of order placement.
   - Pre-filled WhatsApp order confirmation URL generator.
   - Public order tracking endpoint by Order Number or Phone.

3. **Admin Panel Authentication & Dashboard**
   - Secure Admin Login using **JWT (JSON Web Tokens)** and **bcryptjs** password hashing.
   - Admin endpoints to:
     - Update daily Gold & Silver market rates.
     - View & verify Cash on Delivery orders.
     - Update order transit stages (`Pending Verification` ➔ `Order Confirmed` ➔ `In Crafting` ➔ `Insured Transit` ➔ `Delivered`).
     - Manage catalogue products (Add, Edit, Delete).
     - Manage customer enquiries & custom design requests ("Apna design, hamare karigar").

---

## 🛠️ Tech Stack

- **Runtime:** Node.js (v22+)
- **Framework:** Express.js 4.x
- **Database:** MongoDB & Mongoose ORM
- **Security:** JWT, bcryptjs, CORS
- **Logging:** Morgan

---

## 📂 Project Structure

```
Backend/
├── server.js               # Main Express application entry point
├── package.json            # Project dependencies and scripts
├── .env                    # Environment variables configuration
├── .env.example            # Sample configuration template
└── src/
    ├── config/
    │   └── db.js           # Resilient MongoDB connection handler
    ├── models/
    │   ├── Admin.js        # Admin credentials schema
    │   ├── Rate.js         # Daily Gold & Silver bhav schema
    │   ├── Product.js      # Jewellery items & purity schema
    │   ├── Order.js        # COD Orders & tracking schema
    │   ├── Enquiry.js      # Contact queries & custom designs schema
    │   └── Category.js     # Jewellery category taxonomy schema
    ├── controllers/
    │   ├── authController.js
    │   ├── rateController.js
    │   ├── productController.js
    │   ├── orderController.js
    │   ├── enquiryController.js
    │   └── categoryController.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── rateRoutes.js
    │   ├── productRoutes.js
    │   ├── orderRoutes.js
    │   ├── enquiryRoutes.js
    │   └── categoryRoutes.js
    ├── middleware/
    │   ├── authMiddleware.js # Protects admin endpoints with JWT
    │   └── errorHandler.js   # Centralized error handling
    └── utils/
        ├── priceHelper.js    # Metal price & GST calculator
        └── seedData.js       # Seeds default admin, rates, & items
```

---

## ⚙️ Setup & Running

### 1. Install Dependencies
```bash
cd Backend
npm install
```

### 2. Configure Environment (`.env`)
```ini
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/tirupati_jewellers
JWT_SECRET=tirupati_luxury_jewellers_secret_key_2026_behror
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin@tirupati2026
```

### 3. Seed Database
```bash
npm run seed
```

### 4. Start Server
```bash
# Production mode:
npm start

# Development mode (with auto-reload):
npm run dev
```

---

## 🔐 Default Admin Credentials

- **Username:** `admin`
- **Password:** `admin@tirupati2026`

---

## 📡 API Endpoints Reference

| Method | Endpoint | Access | Description |
|---|---|---|---|
| **GET** | `/api/rates` | Public | Get active Gold & Silver rates |
| **PUT** | `/api/rates` | Admin | Update daily showroom rates |
| **POST** | `/api/rates/calculate` | Public | Calculate live jewellery estimate |
| **GET** | `/api/products` | Public | List products (filters: metal, category, search) |
| **GET** | `/api/products/:identifier` | Public | Get single piece by ID, SKU, or slug |
| **POST** | `/api/products` | Admin | Add a new jewellery piece |
| **PUT** | `/api/products/:id` | Admin | Update product details |
| **DELETE** | `/api/products/:id` | Admin | Remove product from catalogue |
| **POST** | `/api/orders` | Public | Place Cash on Delivery (COD) order |
| **GET** | `/api/orders/track/:query` | Public | Track order by orderNumber or phone |
| **GET** | `/api/orders` | Admin | List all orders with filters & search |
| **GET** | `/api/orders/stats/summary` | Admin | Revenue & order status summary stats |
| **PUT** | `/api/orders/:id/status` | Admin | Update order status / verify COD |
| **POST** | `/api/enquiries` | Public | Submit contact or custom design enquiry |
| **GET** | `/api/enquiries` | Admin | List customer inquiries |
| **POST** | `/api/auth/login` | Public | Admin login (returns JWT token) |
| **GET** | `/api/auth/me` | Admin | Get logged-in admin profile |
| **PUT** | `/api/auth/change-password` | Admin | Change admin password |
| **GET** | `/api/categories` | Public | List jewellery categories |
