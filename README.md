# Mongrels Hybrids – Secure Blogging Platform

## Overview

Mongrels Hybrids is a secure blogging platform developed for the DSS-PGT-002 Secure Software Development module. I was re

The application allows users to register, authenticate, create posts, upload images (membership dependent), and upgrade membership levels. The primary focus of the project is secure backend architecture and mitigation of common web security vulnerabilities.

---

## Technical Stack

### Backend
- Node.js
- Express
- TypeScript
- PostgreSQL
- JWT (JSON Web Tokens)
- bcrypt (password hashing)
- multer (secure file uploads)
- speakeasy + qrcode (TOTP-based 2FA)
- helmet (HTTP security headers)
- express-rate-limit (brute force mitigation)

### Frontend
- HTML
- CSS
- Vanilla JavaScript (no frameworks)

---

## Architecture

The backend follows a layered architecture:

controllers → services → database  
middleware → authentication / authorisation

### Key Components
- Stateless JWT authentication
- Role-based access control (user/admin)
- Membership-based feature restriction
- Parameterised SQL queries
- Secure file upload handling
- Input validation and sanitisation

---

## Security Controls Implemented

### Authentication & Authorisation
- bcrypt password hashing with salt
- JWT with expiry
- Rate limiting on authentication routes
- Account enumeration prevention (generic login errors)
- Role-based route protection
- Membership-based feature gating
- Time-based One-Time Password (TOTP) 2FA
- Graphical password layer for Gold members

### Injection & Input Protection
- Parameterised PostgreSQL queries (SQL injection mitigation)
- Server-side input validation
- Input sanitisation to mitigate XSS
- Content Security Policy (CSP) via helmet
- Controlled static file serving

### File Upload Security
- MIME type validation
- File size restriction (2MB limit)
- Storage in dedicated uploads directory
- Sanitised file naming

### Additional Protections
- Helmet security headers
- Basic CSRF mitigation (partial integration)
- CORS configuration
- Session expiry via JWT expiration

  totp_secret TEXT,
  graphical_password_hash TEXT
);
