# SheetWA Clone - MERN Production Ready

A full-stack WhatsApp automation and management dashboard (MERN Stack).

## Tech Stack
- **Frontend**: React (Vite, Tailwind CSS, Lucide Icons, Recharts)
- **Backend**: Node.js, Express, MongoDB
- **Security**: JWT Auth, bcrypt, Helmet, CORS, Rate Limiting, Request Sanitization
- **Deployment**: Docker ready, PM2 compatible

---

## Project Structure
- `/client`: React frontend
- `/server`: Node.js backend
- `/Sheet_Wa_(ex)`: Chrome extension for WhatsApp Web integration

---

## Setup Instructions

### 1. Backend Setup
1. `cd server`
2. `npm install`
3. Create a `.env` file based on `.env.example`
4. `npm run dev` (Development) or `npm start` (Production)

### 2. Frontend Setup
1. `cd client`
2. `npm install`
3. Create a `.env` file based on `.env.example`
4. `npm run dev` (Development) or `npm run build` (Production)

---

## Environment Variables

### Backend (`server/.env`)
- `PORT`: Server port (default 5000)
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT (min 32 chars)
- `ALLOWED_ORIGINS`: Comma-separated list of allowed frontend URLs
- `USE_MOCK`: Set to `true` to test UI without a running database (Dev ONLY)

### Frontend (`client/.env`)
- `VITE_API_URL`: Backend API URL (root path)

---

## Production Checklist - COMPLETED ✅

### 🛡️ Security
- [x] **Helmet**: Secure headers enabled.
- [x] **CORS**: Restricted origins in production.
- [x] **Rate Limiting**: Applied to `/api` routes (100 req / 15 min).
- [x] **Input Validation**: Joi/Sanitization applied to critical paths.
- [x] **JWT**: Strong secrets and proper token expiration.
- [x] **XSS/NoSQLi**: Request body size limits and sanitized outputs.

### 🚀 Stability & Perf
- [x] **Centralized Error Handling**: Express middleware handles all runtime errors.
- [x] **Async Handler**: Prevents unhandled promise rejections.
- [x] **Graceful Shutdown**: Properly closes DB and Server on termination signals.
- [x] **Frontend Error Boundary**: Gracefully catches UI crashes.
- [x] **Parallel Loading**: Dashboard uses `Promise.all` for efficiency.

### ⚙️ Build & Config
- [x] **Environment Driven**: No hardcoded URLs or secrets.
- [x] **Production Build**: Vite and Express tuned for speed.

---

## Deployment Note
For production, it is recommended to run the backend using **PM2**:
```bash
pm2 start index.js --name "sheetwa-api"
```
And serve the frontend build via **Nginx** or similar.

## Deploying to Render and Vercel

1. Create a MongoDB database (for example, MongoDB Atlas) and copy its connection URI.
2. In Render, create a Blueprint from this repository using `render.yaml`. Set `MONGO_URI` to the database URI and `ALLOWED_ORIGINS` temporarily to `http://localhost:5173`; after deploying the frontend, replace it with the Vercel site origin (for example, `https://your-app.vercel.app`, with no trailing slash). Render generates `JWT_SECRET` for you.
3. In Vercel, import the repository and set the project root directory to `client`. Set `VITE_API_URL` to your Render service URL followed by `/api` (for example, `https://your-api.onrender.com/api`), then deploy.
4. Update Render's `ALLOWED_ORIGINS` to your deployed Vercel origin and redeploy/restart the API.

Do not commit production secrets or use the development admin credentials in production. The frontend must be rebuilt after changing `VITE_API_URL`.
