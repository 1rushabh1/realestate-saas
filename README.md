# 🏠 PropEstate — Real Estate Listing & CRM SaaS Platform
## Complete Windows Setup Guide

---

## 📋 TABLE OF CONTENTS
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Prerequisites](#prerequisites)
4. [Step-by-Step Installation](#step-by-step-installation)
5. [Running the Application](#running-the-application)
6. [Loading Demo Data](#loading-demo-data)
7. [Project Structure](#project-structure)
8. [Features Guide](#features-guide)
9. [Email Configuration](#email-configuration)
10. [Environment Variables](#environment-variables)
11. [Common Errors & Fixes](#common-errors--fixes)

---

## 🏗 PROJECT OVERVIEW

PropEstate is a full-stack real estate SaaS platform built with the MERN stack. It includes:

| Module | Description |
|--------|-------------|
| 🏠 Property Listings | List with photos, maps, amenities |
| 🎯 Lead Capture | Buyers enquire from public site |
| 📊 Kanban CRM | Drag & drop pipeline (New → Closed) |
| 📧 Email Notifications | Lead alerts + daily follow-up reminders |
| 📄 Document Vault | Upload agreements, deeds, NOCs |
| ⚙️ Admin Panel | Team management + revenue targets |

---

## 🛠 TECHNOLOGY STACK

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, React Hot Toast |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT (JSON Web Tokens) + bcryptjs |
| Email | Nodemailer + Gmail SMTP |
| File Upload | Multer |
| Scheduler | node-cron (daily reminder emails at 8 AM) |
| Styling | Custom CSS with CSS Variables |

---

## ✅ PREREQUISITES

Install these tools **in order** before running the project:

### 1. Node.js (v18 or higher)
- Download from: https://nodejs.org/en/download
- Choose **"LTS"** version (recommended)
- Run the installer — click Next through all steps
- ✅ Verify: Open Command Prompt and run:
  ```
  node --version
  npm --version
  ```
  You should see version numbers (e.g., v18.x.x)

### 2. MongoDB Community Server
- Download from: https://www.mongodb.com/try/download/community
- Choose: Version 7.x → Platform: Windows → Package: MSI
- Run installer:
  - Select "Complete" installation
  - ✅ Check "Install MongoDB as a Service" (important!)
  - ✅ Check "Install MongoDB Compass" (optional GUI tool)
- ✅ Verify: Open Command Prompt and run:
  ```
  mongod --version
  ```

### 3. Git (optional but recommended)
- Download from: https://git-scm.com/download/win

---

## 📦 STEP-BY-STEP INSTALLATION

### METHOD A — Easy Start (Recommended)
Just double-click `start-windows.bat` — it does everything automatically!

### METHOD B — Manual Steps

**Step 1: Extract the ZIP**
- Right-click the downloaded ZIP file
- Select "Extract All..."
- Choose a location (e.g., `C:\Projects\realestate-saas`)
- Click "Extract"

**Step 2: Open Command Prompt in project folder**
- Navigate to the extracted folder in File Explorer
- Hold `Shift` + Right-click in the folder
- Select "Open PowerShell window here" (or "Open Command Prompt here")

**Step 3: Install server (backend) dependencies**
```bash
npm install
```
Wait for it to finish (may take 1-2 minutes).

**Step 4: Install client (frontend) dependencies**
```bash
cd client
npm install
cd ..
```
Wait for it to finish (may take 2-3 minutes).

**Step 5: Set up environment file**
```bash
copy .env.example .env
```
Open `.env` in Notepad and edit if needed (MongoDB URL is fine by default).

**Step 6: Create upload folders**
```bash
mkdir uploads
mkdir uploads\properties
mkdir uploads\documents
mkdir uploads\avatars
```

---

## 🚀 RUNNING THE APPLICATION

You need to start **TWO servers** — the backend (Node.js) and the frontend (React).

### Option A: Use the batch file (Easiest)
Double-click `start-windows.bat` — it opens both servers automatically.

### Option B: Two separate terminals

**Terminal 1 — Backend Server:**
```bash
npm run server
```
You should see:
```
✅ MongoDB Connected
🚀 Server running on http://localhost:5000
```

**Terminal 2 — Frontend (React):**
```bash
cd client
npm start
```
This will automatically open http://localhost:3000 in your browser.

### ✅ Application URLs:
| URL | Description |
|-----|-------------|
| http://localhost:3000 | Public property listings (buyer view) |
| http://localhost:3000/login | Agent/Admin login |
| http://localhost:3000/register | New agent registration |
| http://localhost:3000/dashboard | Agent dashboard (after login) |
| http://localhost:5000/api | Backend API base URL |

---

## 🌱 LOADING DEMO DATA

Run the seed script to create sample properties, leads, and accounts:

```bash
node server/seed.js
```

This creates:
- **Admin account:** `admin@demo.com` / `demo123`
- **Agent account:** `agent@demo.com` / `demo123`
- 6 sample properties (Mumbai, Bangalore, Chennai)
- 8 sample leads across different pipeline stages

---

## 📁 PROJECT STRUCTURE

```
realestate-saas/
│
├── server/                     ← Backend (Node.js + Express)
│   ├── index.js                ← Main server entry point
│   ├── seed.js                 ← Demo data seeder
│   ├── models/
│   │   ├── User.js             ← User schema (agent/admin)
│   │   ├── Property.js         ← Property listing schema
│   │   ├── Lead.js             ← CRM lead schema
│   │   ├── Document.js         ← Document vault schema
│   │   └── Reminder.js         ← Follow-up reminder schema
│   ├── routes/
│   │   ├── auth.js             ← Login, register, profile
│   │   ├── properties.js       ← CRUD + enquiry endpoint
│   │   ├── leads.js            ← Lead management + pipeline
│   │   ├── pipeline.js         ← Pipeline stats
│   │   ├── documents.js        ← Document upload/download
│   │   ├── reminders.js        ← Reminder CRUD
│   │   ├── notifications.js    ← In-app notifications
│   │   └── admin.js            ← Admin dashboard routes
│   ├── middleware/
│   │   ├── auth.js             ← JWT authentication middleware
│   │   └── upload.js           ← Multer file upload config
│   └── utils/
│       └── emailService.js     ← Nodemailer email templates
│
├── client/                     ← Frontend (React 18)
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js              ← Routes and app setup
│       ├── index.css           ← Global styles + design system
│       ├── context/
│       │   └── AuthContext.js  ← Authentication state
│       ├── components/
│       │   └── layout/
│       │       ├── Layout.js   ← Sidebar + header wrapper
│       │       └── NotificationBell.js
│       └── pages/
│           ├── Login.js        ← Login page
│           ├── Register.js     ← Registration page
│           ├── Dashboard.js    ← Agent dashboard
│           ├── Properties.js   ← My listings
│           ├── AddProperty.js  ← Add/edit property form
│           ├── PropertyDetail.js ← Property detail (agent)
│           ├── Leads.js        ← Lead management
│           ├── Pipeline.js     ← Kanban CRM board
│           ├── Documents.js    ← Document vault
│           ├── Reminders.js    ← Follow-up reminders
│           ├── AdminDashboard.js ← Admin panel
│           ├── Profile.js      ← User profile
│           ├── PublicListings.js ← Public property search
│           └── PublicPropertyDetail.js ← Public property page
│
├── uploads/                    ← Uploaded files (auto-created)
├── .env                        ← Environment variables (edit this!)
├── .env.example                ← Template for .env
├── package.json                ← Root npm config
├── start-windows.bat           ← Windows one-click startup
└── README.md                   ← This file
```

---

## 🎯 FEATURES GUIDE

### Public Site (No login required)
1. Open http://localhost:3000
2. Browse all active property listings
3. Filter by city, type, price, bedrooms
4. Click any property to view details
5. Submit an enquiry form — the agent gets an email notification

### Agent Features (Login required)
1. **Dashboard** — Overview of listings, leads, pipeline stats
2. **Properties** → **Add Property** — Create listing with:
   - Basic info (title, description, price, type)
   - Location (city, state, lat/lng for maps)
   - Details (bedrooms, bathrooms, area, floor)
   - Amenities checklist (parking, gym, pool, etc.)
   - Photo URLs (from Imgur, Google Drive, etc.)
3. **Leads** — View all enquiries with:
   - Stage and priority management
   - Activity log (call, note, email, site visit)
   - One-click call/email/WhatsApp actions
4. **Pipeline** — Kanban board (drag & drop):
   - New → Contacted → Site Visit → Negotiation → Won/Lost
   - Enter deal value when marking as "Won"
5. **Documents** — Upload and organize:
   - Agreements, deeds, NOCs, identity docs
   - Link documents to specific leads
   - Download or share securely
6. **Reminders** — Schedule follow-ups:
   - Set due date and priority
   - Get email at 8 AM on due date
   - Recurring reminder option
7. **Profile** — Update name, phone, agency, password

### Admin Features (Admin login required)
1. **Admin Panel** → Overview tab — recent leads + properties
2. **Agents tab** — Manage all agents, set revenue targets, activate/deactivate
3. **Revenue tab** — Track each agent's revenue vs target with progress bars
4. Full pipeline view across all agents

---

## 📧 EMAIL CONFIGURATION

Email is used for:
- 🔔 Lead notification emails (instant when buyer enquires)
- ⏰ Daily follow-up reminders (every day at 8:00 AM)
- 👋 Welcome emails for new registrations

### Setting Up Gmail (Recommended):

1. **Enable 2-Step Verification** on your Google Account:
   - Go to https://myaccount.google.com/security
   - Click "2-Step Verification" and turn it on

2. **Generate an App Password:**
   - Go to https://myaccount.google.com/apppasswords
   - Select app: "Mail", device: "Windows Computer"
   - Click "Generate" — copy the 16-character password

3. **Edit your `.env` file:**
   ```env
   EMAIL_USER=your_actual_gmail@gmail.com
   EMAIL_PASS=xxxx xxxx xxxx xxxx   ← paste the 16-char password here
   EMAIL_FROM=PropEstate <your_actual_gmail@gmail.com>
   ```

4. Restart the server after editing `.env`

> **Note:** The app works fine without email configured — you just won't receive email notifications. Lead capture, CRM, and all other features work normally.

---

## ⚙️ ENVIRONMENT VARIABLES

Open `.env` and configure these:

```env
# Required
PORT=5000
MONGO_URI=mongodb://localhost:27017/realestate_saas
JWT_SECRET=change_this_to_something_random_and_long

# Email (optional but recommended)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=PropEstate <your@gmail.com>

# Client URL (used in email links)
CLIENT_URL=http://localhost:3000
```

---

## 🔧 COMMON ERRORS & FIXES

### ❌ "npm is not recognized"
- Node.js is not installed or not in PATH
- Fix: Reinstall Node.js from https://nodejs.org and restart your terminal

### ❌ "MongoDB connection failed" / ECONNREFUSED
- MongoDB service is not running
- Fix (Windows): Press `Win + R`, type `services.msc`, find "MongoDB", right-click → Start
- Or run in Command Prompt (as Administrator): `net start MongoDB`

### ❌ "Port 3000 already in use"
- Another app is using port 3000
- Fix: Close other running React apps, or set `PORT=3001` in `client/.env`

### ❌ "Port 5000 already in use"
- Another process is using port 5000
- Fix: Change `PORT=5001` in `.env` and update `client/package.json` proxy to `http://localhost:5001`

### ❌ npm install fails with EACCES or permission errors
- Run Command Prompt as Administrator
- Right-click CMD → "Run as administrator"

### ❌ React page shows blank / white screen
- Open browser console (F12) to see error
- Usually means an import is missing — check the terminal for error messages
- Fix: Run `npm install` again in the client folder

### ❌ Images not loading
- Photo URLs must be publicly accessible HTTPS URLs
- Use Imgur (https://imgur.com) to host images for testing
- After uploading, use the "Direct link" URL ending in .jpg or .png

### ❌ Email not sending
- Check `.env` has correct EMAIL_USER and EMAIL_PASS
- Make sure you're using an App Password, not your regular Gmail password
- Check that 2-Step Verification is enabled on your Google account
- App still works without email — just no email notifications

---

## 🔑 DEFAULT LOGIN CREDENTIALS (After seeding)

| Role | Email | Password |
|------|-------|----------|
| 👑 Admin | admin@demo.com | demo123 |
| 🏠 Agent | agent@demo.com | demo123 |

> To create demo data, run: `node server/seed.js`

---

## 🚀 API ENDPOINTS REFERENCE

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | ❌ | Register new user |
| POST | /api/auth/login | ❌ | Login |
| GET | /api/auth/me | ✅ | Get current user |
| GET | /api/properties | ❌ | List all properties |
| POST | /api/properties | ✅ | Create property |
| POST | /api/properties/:id/enquire | ❌ | Submit enquiry |
| GET | /api/leads | ✅ | Get agent's leads |
| GET | /api/leads/pipeline | ✅ | Get pipeline kanban |
| PUT | /api/leads/:id/stage | ✅ | Move lead stage |
| POST | /api/documents/upload | ✅ | Upload document |
| GET | /api/reminders | ✅ | Get reminders |
| GET | /api/admin/dashboard | ✅ Admin | Admin stats |
| GET | /api/notifications | ✅ | Get notifications |

---

## 📞 QUICK TROUBLESHOOTING CHECKLIST

Before asking for help, check these:
- [ ] Node.js installed and `node --version` works
- [ ] MongoDB installed and service is **running**
- [ ] `.env` file exists (copy from `.env.example` if missing)
- [ ] `npm install` run in root folder ✅
- [ ] `npm install` run in `client/` folder ✅
- [ ] Backend server shows "MongoDB Connected" message
- [ ] Frontend URL is http://localhost:3000 (not 5000)
- [ ] Browser console (F12) shows no red errors

---

*Built with ❤️ using MERN Stack — MongoDB, Express, React, Node.js*
