# 💊 Pharmaceutical Supply Chain & Counterfeit Drug Detection System
### Full Stack: React + Node.js + MongoDB

---

## 🏗️ Project Structure

```
pharma-supply-chain/
├── backend/               # Node.js + Express API
│   ├── config/db.js       # MongoDB connection
│   ├── models/            # Mongoose schemas (User, Drug, Batch, Transaction, Alert, AuditLog)
│   ├── routes/            # Express routes (auth, drugs, batches, admin)
│   ├── middleware/auth.js  # JWT authentication middleware
│   ├── utils/blockchain.js # SHA-256 hash chain + authenticity scoring
│   ├── seed.js            # Database seeder with demo data
│   └── server.js          # Main server with WebSocket (Socket.io)
│
└── frontend/              # React SPA
    └── src/
        ├── context/       # AuthContext, SocketContext
        ├── components/
        │   ├── common/    # Sidebar, Topbar, VerifyBatch
        │   ├── manufacturer/
        │   ├── distributor/
        │   ├── pharmacy/
        │   ├── admin/
        │   └── customer/
        ├── pages/         # Login, Register, DashboardLayout
        ├── utils/api.js   # Axios API calls
        └── styles/main.css
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local install OR MongoDB Atlas free cluster)
- npm

---

### Step 1 — Start MongoDB

**Option A: Local MongoDB**
```bash
mongod
```

**Option B: MongoDB Atlas (Cloud)**
1. Go to https://cloud.mongodb.com → Create free cluster
2. Get your connection string
3. Replace `MONGO_URI` in `backend/.env` with your Atlas URI

---

### Step 2 — Backend Setup

```bash
cd backend
npm install
```

Edit `backend/.env` if needed:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/pharma_supply_chain
JWT_SECRET=pharma_secret_key_2024_secure
```

Seed the database with demo data:
```bash
node seed.js
```

Start the backend:
```bash
npm run dev
```
Backend runs on: http://localhost:5000

---

### Step 3 — Frontend Setup

```bash
cd frontend
npm install
npm start
```
Frontend runs on: http://localhost:3000

---

## 🔐 Demo Login Credentials

| Role         | Email                | Password  |
|--------------|----------------------|-----------|
| Admin        | admin@pharma.com     | admin123  |
| Manufacturer | mfr@pharma.com       | mfr123    |
| Distributor  | dist@pharma.com      | dist123   |
| Pharmacist   | pharm@pharma.com     | pharm123  |
| Customer     | cust@pharma.com      | cust123   |

---

## 🚀 Features

### Manufacturer
- Register drugs with storage conditions
- Create batches → auto-generates QR code + SHA-256 blockchain hash
- View all batches and their status

### Distributor
- View assigned batches
- Record transfers (updates blockchain hash chain)
- Verify batch authenticity

### Pharmacist
- Inventory management
- Verify incoming batches
- Manage and resolve counterfeit alerts

### Customer
- Enter batch ID to verify drug authenticity
- View complete supply chain journey with blockchain proof

### Admin
- Analytics dashboard with charts (Recharts)
- User management (activate/deactivate)
- View all alerts and resolve them
- Immutable audit logs

---

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/drugs | Get all drugs |
| POST | /api/drugs | Create drug |
| GET | /api/batches | Get batches |
| POST | /api/batches | Create batch (QR + hash) |
| POST | /api/batches/verify/:batchId | Verify authenticity |
| PUT | /api/batches/transfer/:batchId | Transfer batch |
| GET | /api/batches/supply-chain/:batchId | Full supply chain |
| GET | /api/admin/analytics | Dashboard analytics |
| GET | /api/admin/alerts | All alerts |
| GET | /api/admin/audit-logs | Audit logs |

---

## 🧠 Tech Stack Coverage (Vasavi FSD Syllabus)

| Unit | Technology | Coverage |
|------|------------|---------|
| I | HTML5 + CSS3 | All dashboards, forms, semantic elements |
| II | JavaScript + XML | Form validation, DOM, user-defined objects |
| III | Bootstrap 5 | Responsive layout, cards, modals, badges |
| IV | Node.js/Express | REST APIs, JWT auth, WebSocket |
| V | React + MongoDB | SPA, hooks, state, 6 collections, CRUD |

---

## 🔐 Blockchain Hash Chain

Each supply chain transfer creates a new SHA-256 hash:
```
hash = SHA256(batchId + timestamp + data + previousHash)
```
This ensures tamper detection — any modification breaks the chain.

### Authenticity Scoring (Rule-Based)
- ✅ Score ≥ 0.95 → **GENUINE**
- ⚠️ Score 0.75–0.95 → **SUSPICIOUS**
- 🚨 Score < 0.75 → **COUNTERFEIT**

Factors checked:
- Temperature out of range (-0.15)
- Expired batch (-0.30)
- Expiring within 30 days (-0.10)
- Broken blockchain hash chain (-0.40)
- Unusually high transaction count (-0.10)
