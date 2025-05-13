# Mongrels Hybrids - Secure Blogging Platform

This is a secure blog web application developed for the **DSS-PGT-002** module. It allows users to register, log in, create image-based posts, upgrade their membership, and enjoy a variety of security features such as Two-Factor Authentication (2FA), CSRF protection (WIP), input validation, and more.

---

## 🔐 Security Features

- ✅ **Account Enumeration Prevention**
- ✅ **Session Hijacking Prevention**
- ✅ **SQL Injection Mitigation**
- ✅ **Cross-Site Scripting (XSS) Protection**
- ⚠️ **Cross-Site Request Forgery (CSRF) Protection** – _Partially Implemented_
- ✅ **Rate Limiting on Auth Routes**
- ✅ **Password Validation (Frontend + Backend)**
- ✅ **Two-Factor Authentication (TOTP via QR Code)**
- ✅ **Role-Based Access Control (Admin/User)**

---

## 🧰 Tech Stack

- **Frontend**: HTML, CSS, JavaScript (No Frameworks)
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL
- **Authentication**: JWT + bcrypt
- **2FA**: `speakeasy` + `qrcode`
- **File Uploads**: `multer`

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/your-repo/mongrels-hybrids.git
cd mongrels-hybrids/backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the `backend` directory:

```
PORT=5342
DATABASE_URL=postgres://youruser:yourpassword@localhost:5432/yourdbname
JWT_SECRET=your_jwt_secret
```

---

### 4. Set Up the Database

Use the following schema to create the required tables:

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  membership_level TEXT DEFAULT 'bronze',
  role TEXT DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  totp_secret TEXT
);

CREATE TABLE posts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  title TEXT NOT NULL,
  content TEXT,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 5. Run the Backend Server

```bash
npm run dev
```

The backend will be available at:  
**http://localhost:5342**

---

## 🖥 Frontend Setup

The frontend is located in the `frontend` directory. It includes:

- `dashboard.html` – Home page with global post search
- `index.html` – Login & registration
- `posts.html` – Create/edit/delete user posts
- `myAccount.html` – View/upgrade membership
- `2fa.html` – Handle two-factor authentication setup & verification

### To Run the Frontend

- Open `index.html` with **Live Server** 
- All API calls point to:  
  **http://localhost:5342/api/**

**Important:** Running with Live Server helps bypass CORS issues during development.

---
## ✅ Key Functionalities

- User registration/login with password validation
- Upgrade to Silver/Gold with mock card validation
- 2FA setup and login verification (TOTP-based)
- Create, view, edit, and delete user posts
- Admin access to all user posts
- Secure image uploads with content-type filtering
- Rate limiting on authentication routes
- Searchable global post feed

---

## 📌 Notes

- CSRF protection is partially implemented and may require further integration with cookies and frontend headers.


