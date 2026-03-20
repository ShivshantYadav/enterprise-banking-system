# 🏦 SecureBank - Enterprise Banking System

A full-stack, production-ready enterprise banking platform built with **Spring Boot**, **React.js**, and **MySQL**.

---

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Node.js 18+
- MySQL 8.0+
- Maven 3.8+
- Docker & Docker Compose (optional)

---

## 🐳 Run with Docker (Recommended)

```bash
cd banking-system
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8080/api
- MySQL: localhost:3306

---

## 🖥️ Run Locally

### Backend

```bash
cd backend

# Configure database in src/main/resources/application.properties
# Set: spring.datasource.username, spring.datasource.password
# Set: spring.mail.username, spring.mail.password (Gmail App Password)

mvn clean install -DskipTests
mvn spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm start
```

---

## 👤 Demo Credentials

| Role     | Email                | Password     |
|----------|----------------------|--------------|
| Admin    | admin@bank.com       | Admin@123    |
| Manager  | manager@bank.com     | Manager@123  |
| Customer | customer@bank.com    | Customer@123 |

> **Note**: OTP is sent via email. For testing without email, check the `otp_code` column in the `users` table (it's BCrypt hashed, so check logs or temporarily disable 2FA in `AuthService`).

---

## 🔐 Security Features

- ✅ JWT Authentication + Refresh Tokens
- ✅ Two-Factor Authentication (Email OTP)
- ✅ Role-Based Access Control (ADMIN, MANAGER, CUSTOMER)
- ✅ BCrypt Password Encryption
- ✅ Account Lock after 5 failed attempts (30-min lock)
- ✅ Auto-unlock after 30 minutes
- ✅ Fraud Detection (flags transactions > ₹1 lakh)
- ✅ Daily Transfer Limit (₹1 lakh/day)
- ✅ Audit Logging for all actions
- ✅ IP tracking on login
- ✅ CORS protection

---

## 📦 Project Structure

```
banking-system/
├── backend/                    # Spring Boot Application
│   └── src/main/java/com/banking/
│       ├── controller/         # REST API Controllers
│       ├── service/            # Business Logic
│       ├── repository/         # JPA Repositories
│       ├── entity/             # JPA Entities
│       ├── dto/                # Data Transfer Objects
│       ├── security/           # JWT + Spring Security
│       ├── exception/          # Exception Handling
│       └── util/               # Utilities
├── frontend/                   # React.js Application
│   └── src/
│       ├── pages/
│       │   ├── customer/       # Dashboard, Transfer, Transactions, Loans
│       │   ├── admin/          # Admin Dashboard
│       │   └── manager/        # Manager Dashboard
│       ├── components/         # Reusable Components
│       ├── services/           # API Service Layer
│       └── store/              # Redux State Management
├── database/
│   └── init.sql                # Demo Data
└── docker-compose.yml          # Docker Setup
```

---

## 🌐 REST API Endpoints

### Authentication
```
POST /api/auth/register          # Register new user
POST /api/auth/login             # Login (returns OTP required)
POST /api/auth/verify-otp        # Verify 2FA OTP
```

### Customer APIs (Requires JWT)
```
GET  /api/account/balance        # Get account balance
GET  /api/account/my-accounts    # List all accounts

POST /api/transaction/deposit    # Deposit money
POST /api/transaction/withdraw   # Withdraw money
POST /api/transaction/transfer   # Transfer to another account
GET  /api/transaction/history    # Transaction history

POST /api/beneficiary/add        # Add beneficiary
GET  /api/beneficiary/list       # List beneficiaries
DELETE /api/beneficiary/{id}     # Remove beneficiary

POST /api/loan/apply             # Apply for loan
GET  /api/loan/my-loans          # My loan applications
GET  /api/loan/calculate-emi     # EMI calculator

GET  /api/user/profile           # User profile
GET  /api/user/notifications     # Notifications
```

### Admin APIs (ADMIN role required)
```
GET  /api/admin/dashboard               # Dashboard stats
GET  /api/admin/users                   # All users
POST /api/admin/approve-account/{id}    # Approve account
POST /api/admin/toggle-block/{userId}   # Block/unblock user
POST /api/admin/verify-kyc/{userId}     # Verify KYC
GET  /api/admin/pending-accounts        # Pending approvals
GET  /api/admin/flagged-transactions    # Fraud alerts
```

### Manager APIs (ADMIN + MANAGER roles)
```
GET  /api/manager/pending-loans         # Pending loan applications
POST /api/manager/approve-loan/{id}     # Approve loan
POST /api/manager/reject-loan/{id}      # Reject loan
```

---

## 📊 Database Tables

| Table         | Description                          |
|---------------|--------------------------------------|
| users         | User accounts with roles             |
| accounts      | Bank accounts (savings/current/FD)   |
| transactions  | All transaction records              |
| beneficiaries | Saved payment recipients             |
| loans         | Loan applications                    |
| notifications | User notifications                   |
| audit_logs    | Security & action audit trail        |

---

## 🛡️ Roles & Permissions

### CUSTOMER
- View balance & transactions
- Deposit, withdraw, transfer
- Manage beneficiaries
- Apply for loans
- View notifications

### MANAGER
- All customer permissions (if needed)
- Approve/reject loan applications
- View branch transactions

### ADMIN
- All manager permissions
- Manage all users (block/unblock)
- Approve bank accounts
- Verify KYC
- View fraud alerts
- System dashboard stats

---

## ⚙️ Configuration

Edit `backend/src/main/resources/application.properties`:

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/banking_db
spring.datasource.username=YOUR_DB_USER
spring.datasource.password=YOUR_DB_PASS

# Email (Gmail)
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password  # Use Gmail App Password

# JWT
app.jwt.secret=YourSuperSecretKeyHere
app.jwt.expiration=86400000  # 24 hours

# Security
app.max-login-attempts=5
app.account.lock-duration-minutes=30
```

---

## 🧪 Disable Email OTP for Development

In `AuthService.java`, comment out email lines and set a static OTP:

```java
// emailService.sendOtpEmail(user.getEmail(), otp, user.getFullName());
// For testing:
log.info("OTP for {}: {}", user.getEmail(), otp);
```

---

## 📈 Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Backend    | Spring Boot 3.2, Spring Security, JPA   |
| Frontend   | React 18, Redux Toolkit, Tailwind CSS   |
| Database   | MySQL 8.0                               |
| Auth       | JWT + BCrypt + 2FA (Email OTP)          |
| Charts     | Chart.js + React-chartjs-2              |
| DevOps     | Docker, Docker Compose, Nginx           |
