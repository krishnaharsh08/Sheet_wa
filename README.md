# Tankar SheetWA

A full-stack WhatsApp automation tool consisting of a React frontend, Node.js/Express backend, and a Chrome Extension.

## Prerequisites

- **Node.js** (v14 or higher recommended)
- **MongoDB** (Must be installed and running locally for data persistence)
- **Google Chrome** (for the extension)

## Installation Guide

### 1. Database Setup
Ensure your local MongoDB instance is running.
```bash
# Verify MongoDB is running
mongod --dbpath "C:\data\db" 
# OR if installed as a service, it should be running automatically.
```

### 2. Backend (Server) Setup
1. Open a terminal and navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file (if not exists) and configure it (you can copy `.env.example` if available, or use the default):
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/sheetwa_clone
   JWT_SECRET=your_super_secret_key_change_this
   JWT_EXPIRES_IN=1h
   USE_MOCK=false
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
   *You should see "MongoDB connected" in the terminal.*

### 3. Frontend (Client) Setup
1. Open a new terminal and navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the client development server:
   ```bash
   npm run dev
   ```
   *The app should open at `http://localhost:5173` (or similar).*

### 4. Chrome Extension Setup
1. Open Google Chrome and go to `chrome://extensions`.
2. Enable **Developer mode** (toggle in the top right).
3. Click **Load unpacked**.
4. Select the `Sheet_Wa_(ex)` folder from this project.
5. The extension "Sheet_WA Sender" should now appear in your browser.

## Running the Project
1. Ensure Server is running (`npm run dev` in `/server`).
2. Ensure Client is running (`npm run dev` in `/client`).
3. Open the Dashboard at `http://localhost:5173`.
4. Open WhatsApp Web (`web.whatsapp.com`) and launch the Extension to start sending messages.
