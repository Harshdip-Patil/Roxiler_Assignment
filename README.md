# StoreRate - Store Rating Web Application

A full-stack, production-ready Store Rating Web Application with three distinct user roles (System Administrator, Normal User, Store Owner), utilizing a relational MySQL database, Node.js/Express.js backend (with Prisma ORM), and a React.js frontend (scaffolded with Vite and styled with Tailwind CSS v4).

---

## 🚀 Key Features
- **Split-Screen Authentication**: Dynamic, responsive login and signup layouts with premium golden star-rating visual graphs.
- **Persistent Left Navigation Shell**: A collapsible sidebar built with premium Lucide icons (`LayoutDashboard`, `Store`, `Users`, `Star`, `LogOut`) and responsive drawer states on mobile.
- **Interactive Ratings Star Module**: Responsive 5-star ranking module allowing customers to submit and update ratings instantly (integrated with database upserts).
- **Admin Portal**: A dashboard overview with counts widgets, filterable and clickable ASC/DESC API-sorted data tables, and user/store creation modal forms.
- **Owner Dashboard**: KPI cards showing store rating metrics and tables of detailed customer reviews.
- **Robust Field Validation**: Input checking via **Joi** schemas (names: 20-60 characters, password complexity: 8-16 chars containing at least 1 uppercase and 1 special char, email: RFC-compliant, address: max 400 chars).
- **Secure Authentication**: JWT-based session security and `checkRole(['Admin', 'Owner', 'Normal'])` middleware guards preventing cross-role access.

---

## 📁 Directory Structure
```
Rating_Store/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Prisma schema for MySQL
│   │   └── seed.js            # Seeder script
│   ├── src/
│   │   ├── controllers/       # Controller logic (Auth, Admin, Users, Owner)
│   │   ├── middleware/        # Joi validation & JWT role guards
│   │   ├── utils/             # Prisma client exporter
│   │   └── app.js             # Express application entry
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/        # Sidebar Layout shell & Route guards
│   │   ├── context/           # Global AuthContext provider
│   │   ├── pages/             # Login, Signup, Admin, Owner, Stores views
│   │   ├── utils/             # Axios API client configuration
│   │   ├── App.jsx            # Routing configuration
│   │   └── index.css          # Tailwind CSS v4 configurations
│   └── package.json
├── README.md                  # Project overview and setup instructions
└── verify.js                  # Automated API & security verification script
```

---

## 🛠️ Installation & Setup

### Prerequisites
- **Node.js** (v18 or higher recommended, tested on v24)
- **MySQL Server** (listening on `localhost:3306`)

---

### Step 1: Database Migration & Seeding
1. Open the `/backend/.env` file and make sure the connection string matches your local MySQL credentials:
   ```env
   DATABASE_URL="mysql://root:root@123@localhost:3306/store_rating_db"
   JWT_SECRET="super_secret_jwt_key_12345!"
   PORT=5000
   ```
2. Navigate to the backend directory and install dependencies:
   ```bash
   cd backend
   npm install
   ```
3. Run the Prisma migrations to create the database and tables:
   ```bash
   npx prisma migrate dev --name init
   ```
4. Run the database seeder to populate the initial records:
   ```bash
   npm run prisma:seed
   ```

---

### Step 2: Start the Backend Server
From the `/backend` folder:
```bash
npm start
```
The Express.js API will boot on **port 5000** (`http://localhost:5000`).

---

### Step 3: Start the Frontend Application
1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   npm install
   ```
2. Run the development server:
   ```bash
   npm run dev
   ```
The React application will launch on **port 5173** (`http://localhost:5173`).

---

## 🔑 Default Seeded Accounts

Use these credentials to test different roles:

| Role | Email Address | Password | Name / Details |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@storerating.com` | `AdminPassword123!` | `System Administrator User` |
| **Store Owner 1** | `owner1@storerating.com` | `OwnerPassword123!` | `Store Owner Anurag Sharma` (Owns Pizza Palace) |
| **Store Owner 2** | `owner2@storerating.com` | `OwnerPassword123!` | `Store Owner Rohit Verma` (Owns Tech Hub) |
| **Normal Customer** | `normal1@storerating.com` | `NormalPassword123!` | `Normal User Amit Kumar` |

---

## 🧪 Running Automated Tests
We have provided an automated API test script at the root directory (`/verify.js`) to programmatically test Joi parameter checking, password validation boundaries, database upserts, and security guards.

To run it:
1. Ensure your backend server is running on port 5000.
2. In the project root folder, execute:
   ```bash
   node verify.js
   ```
All 11 verification tests will execute in order and print detailed pass/fail reports directly to your terminal console.
