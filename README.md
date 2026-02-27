# Mongrels Hybrids – Secure JavaScript Blogging Platform

## Overview

Mongrels Hybrids is a security-focused full-stack blogging platform built with **vanilla JavaScript (no frontend frameworks)** and a secure Node.js backend.

The project demonstrates strong frontend JavaScript engineering, secure API communication, dynamic DOM manipulation, state management, and advanced authentication flows including 2FA and graphical passwords.

This project was developed for the DSS-PGT-002 Secure Software Development module.

---

## Tech Stack

### Frontend
- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- Fetch API
- Session Storage

### Backend
- Node.js
- Express
- TypeScript
- PostgreSQL
- JWT (jsonwebtoken)
- bcrypt
- Speakeasy (TOTP 2FA)
- Multer (secure file uploads)
- Helmet (CSP security headers)
- Express Rate Limit
- CSRF protection

---

## Key Frontend Engineering Features

### Authentication System
- Combined login/registration flow
- JWT-based authentication
- Temporary JWT flow for 2FA verification
- Secure token storage via `sessionStorage`
- Conditional routing based on authentication state

### Two-Factor Authentication (TOTP)
- QR code generation
- Authenticator app integration
- Verification step before final JWT issuance
- Conditional UI rendering for 2FA-required users

### Graphical Password (Gold Members)
- Pattern-based visual password system
- Extra authentication layer for high-privilege users
- Integrated dynamically into login workflow

### Post Management
- Create, edit, delete posts dynamically
- Image upload via `FormData`
- Real-time DOM updates after API responses
- Membership-based feature gating
- Search functionality with secure server-side filtering

### Frontend Security Handling
- CSRF token handling via headers
- Secure Fetch API usage
- Structured error handling
- Input validation on client-side
- Defensive UI rendering

---

## Security Features Implemented

- Account Enumeration Prevention
- Session Hijacking Mitigation (JWT + expiry)
- SQL Injection Protection (Parameterized queries)
- XSS Protection (Input sanitisation + CSP headers)
- CSRF Protection
- Rate Limiting on authentication routes
- Password complexity validation (frontend + backend)
- Secure file upload validation (type + size restrictions)
- Role-based access control (Admin/User)
- Membership-tier feature restrictions

--

## Project Architecture

### Frontend
- Event-driven structure
- Fetch-based REST API communication
- Dynamic DOM manipulation
- State handled via `sessionStorage`
- Role-based UI rendering

### Backend
- RESTful Express API
- TypeScript modular architecture
- Middleware-based security layering
- PostgreSQL relational database
- Secure authentication pipeline

---
