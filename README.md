# 🏢 CRM System - Full Stack Web Application

Modern, production-ready Customer Relationship Management (CRM) platform with authentication, advanced analytics dashboard, automated MySQL provisioning, and full testing suite. Built with **React 18**, **Node.js/Express**, **MySQL**, and **Bootstrap 5**.

## 🚀 Features

- **JWT Authentication & Role Management**
  - Login / Register with bcrypt-hashed passwords
  - Protected API routes & role-based access (admin / sales / manager)
  - Persistent sessions via access tokens
- **Advanced Analytics Dashboard**
  - Chart.js powered line/bar/doughnut charts
  - Basic / Advanced toggle, live stage distribution, win-rate tracking
  - Export actions (PDF / Excel placeholders) and KPI widgets
- **Client & Opportunity Management**
  - Full CRUD with validation, modal forms, confirmation prompts
  - Sales stage configuration, probability, expected close dates
- **Activity Tracking API**
  - Activities tied to client or opportunity (calls, emails, meetings, tasks)
- **Automated MySQL Bootstrap**
  - Database/tables created on server start, seeded users & default data
- **Testing & Quality Assurance**
  - React Testing Library & Jest suite with coverage reporting
  - Mocked services, validation and chart rendering tests
- **Developer Experience**
  - Modular architecture, clean services layer, responsive UI, ESLint

## 📸 Screenshots

### Authentication
![Sign In](https://raw.githubusercontent.com/rojguler/crm-system/main/screenshots/crmsignin.png)
*Login Page - Secure JWT authentication*

![Create Account](https://raw.githubusercontent.com/rojguler/crm-system/main/screenshots/crmcreateaccount.png)
*Registration Page - User signup with role selection*

### Dashboard
![Homepage](https://raw.githubusercontent.com/rojguler/crm-system/main/screenshots/crmhomepage.png)
*Main Dashboard - Overview and statistics*

![Basic Dashboard](https://raw.githubusercontent.com/rojguler/crm-system/main/screenshots/crmsalesbasicpage.png)
*Basic Dashboard - Key performance indicators*

![Advanced Dashboard](https://raw.githubusercontent.com/rojguler/crm-system/main/screenshots/crmadvancedpage.png)
*Advanced Dashboard - Analytics with Chart.js visualizations*

### Client Management
![Clients Page](https://raw.githubusercontent.com/rojguler/crm-system/main/screenshots/crmclientspage.png)
*Clients List - Manage customer directory*

![Add New Client](https://raw.githubusercontent.com/rojguler/crm-system/main/screenshots/crmaddnewclients.png)
*Add Client Form - Create new customer records*

### Opportunity Management
![Opportunities Page](https://raw.githubusercontent.com/rojguler/crm-system/main/screenshots/crmopportunitypage.png)
*Opportunities List - Track sales pipeline*

![Add New Opportunity](https://raw.githubusercontent.com/rojguler/crm-system/main/screenshots/crmaddnewopportunity.png)
*Add Opportunity Form - Create new sales opportunities*

## 🛠️ Tech Stack

### Backend
- **Node.js + Express**
- **MySQL2 / Promise pool**
- **jsonwebtoken, bcryptjs, express-validator**
- **dotenv, cors**

### Frontend
- **React 18 + React Bootstrap + Bootstrap 5**
- **React Chart.js 2 + Chart.js**
- **Axios service layer**
- **React Testing Library + Jest**

### Database
- **MySQL** - Relational database
- **Automatic schema creation** - Database and tables created on startup

## 📋 Prerequisites

| Requirement | Version |
|-------------|---------|
| Node.js     | 16+     |
| npm         | 8+      |
| MySQL       | 5.7+ / 8 |

## 🚀 Quick Start

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/rojguler/crm-system.git
cd crm-system

# Install backend & frontend deps
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

### 2. Configure Environment

Create `backend/.env`:

```env
PORT=5000
JWT_SECRET=supersecret
JWT_EXPIRES_IN=24h

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=crm_system

```

> 💡 **Default Admin Credentials (auto-seeded):**
> - `admin@crm.com` / `admin123`
> - `sales@crm.com` / `admin123`

### 3. Start Services

```bash
# Terminal 1 - Backend (from /backend)
node server.js

# Terminal 2 - Frontend (from /frontend)
npm start
```

Frontend: http://localhost:3000  
Backend API: http://localhost:5000/api

## 📁 Project Structure

```
crm-system/
├── backend/
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── routes/
│   │   └── clients.js           # Client API routes
│   ├── .env                     # Environment variables
│   ├── package.json
│   └── server.js                # Main server file
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── ClientForm.js
│   │   │   ├── ClientTable.js
│   │   │   ├── Dashboard.js
│   │   │   ├── AdvancedDashboard.js
│   │   │   ├── OpportunityForm/Table.js
│   │   │   └── Auth components
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── clientService.js
│   │   │   ├── dashboardService.js
│   │   │   └── opportunity/activity services
│   │   ├── App.js
│   │   ├── index.js
│   │   ├── index.css
│   │   └── setupTests.js
│   └── package.json
├── package.json                 # Root package.json
└── README.md
```

## 🗄️ Database Schema

`initializeDatabase()` seeds all tables automatically:

### Tables
- `users` – authentication users (id, name, email, password hash, role)
- `clients` – customer directory
- `sales_stages` – lead stages (Lead, Qualified, Proposal, …)
- `opportunities` – deals (value, probability, expected/actual close, status)
- `activities` – calls, emails, meetings, notes, tasks linked to clients/opps

## 🔌 API Endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login & get token |
| GET  | `/auth/profile` | Get current user |
| POST | `/auth/change-password` | Change password |
| GET  | `/clients` | List clients |
| CRUD | `/clients/:id` | Manage clients |
| GET  | `/opportunities` | List opportunities |
| CRUD | `/opportunities/:id` | Manage opportunities |
| GET  | `/opportunities/stages/all` | Sales stages |
| GET  | `/opportunities?status=open&due_in_days=3` | Filter opportunities (e.g., closing in ≤3 days) |
| GET  | `/activities` | Activity feed |
| CRUD | `/activities/:id` | Manage activities |
| GET  | `/dashboard/stats` | Summary stats |
| GET  | `/dashboard/charts` | Chart data |
| GET  | `/health` | Health check |

## 🎨 UI Highlights

- Dashboard mode toggle (Basic/Advanced) with live KPIs
- Bootstrap 5 theme, icons, cards, skeleton loaders
- Modal-based forms with validation + inline errors
- Toast-style success/error alerts
- Role avatar dropdown with logout

## 🧪 Testing

```bash
cd frontend
npm test              # watch mode
npm run test:coverage # coverage summary
```

- React Testing Library for components (Login, Dashboard)
- Jest mocks for services (authService, dashboardService)
- Coverage thresholds configured in `jest.config.js`

## 🐛 Troubleshooting

| Issue | Fix |
|-------|-----|
| **Invalid credentials** | Ensure backend ran at least once to seed default users, or register a new account |
| **MySQL auth error** | Confirm `.env` credentials & MySQL service running |
| **Port already in use** | Set different `PORT` or accept React alternate port prompt |
| **JWT errors / 401** | Login again, token stored in `localStorage` is cleared automatically on failure |
| **Proxy errors** | Start backend first; React proxies `/api/*` to port 5000 |

## 📄 License

MIT © You — feel free to customize.

---

**Happy Coding & Close Those Deals! 💼🚀**
