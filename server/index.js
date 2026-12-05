const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

const rateLimit = require('express-rate-limit');
const errorHandler = require('./middleware/errorHandler');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security: Headers and CORS
app.use(require('helmet')());
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(o => o.trim())
    .filter(Boolean);

// Fail closed in production: without an explicit allow-list, cors would otherwise allow every origin
if (process.env.NODE_ENV === 'production' && allowedOrigins.length === 0) {
    console.error('FATAL: ALLOWED_ORIGINS must be set in production (comma-separated list of frontend origins).');
    process.exit(1);
}

// Behind Render/nginx the client IP comes from X-Forwarded-For; without this every user shares one rate-limit bucket
app.set('trust proxy', 1);

app.use(cors({
    origin: process.env.NODE_ENV === 'production' ? allowedOrigins : true,
    credentials: true
}));

app.use(express.json({ limit: '1mb' })); // Body limit: large enough for bulk contacts/log batches, small enough to block abuse

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // Limit each IP to 1000 requests per windowMs (the dashboard and extension poll the API)
    message: { message: 'Too many requests from this IP, please try again after 15 minutes' },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api/', limiter);

// Basic Route
app.get('/', (req, res) => {
    res.send('SheetWA Clone API is running');
});

// Health check for Render / load balancers (outside /api so it is not rate limited)
app.get('/healthz', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime() });
});

const authRoutes = require('./routes/authRoutes');
const connectionRoutes = require('./routes/connectionRoutes');
const messageRoutes = require('./routes/messageRoutes');
const usageRoutes = require('./routes/usageRoutes');
const campaignRoutes = require('./routes/campaignRoutes');
const contactRoutes = require('./routes/contactRoutes');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/connection', connectionRoutes);
app.use('/api', messageRoutes);
app.use('/api', usageRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/unsubscribe', require('./routes/unsubscribeRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/team', require('./routes/teamRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));

// Centralized Error Handling
app.use(errorHandler);

// Fail fast if critical secrets are missing
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim().length < 16) {
    console.error('FATAL: JWT_SECRET is missing or too weak. Provide a strong secret in server/.env');
    process.exit(1);
}

// Prevent mock mode in production
if (process.env.NODE_ENV === 'production' && process.env.USE_MOCK === 'true') {
    console.error('FATAL: USE_MOCK cannot be true in production. Disable mock mode.');
    process.exit(1);
}

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/sheetwa_clone');
        console.log('MongoDB connected successfully');
    } catch (err) {
        // No silent fallback to mock data: data written in mock mode is lost on restart
        console.error('MongoDB connection error:', err.message);
        console.error('Start MongoDB (or fix MONGO_URI in server/.env) and run the server again.');
        process.exit(1);
    }
};

connectDB();

const server = app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Graceful Shutdown Handling
process.on('SIGTERM', () => {
    console.log('SIGTERM received. Shutting down gracefully...');
    server.close(() => {
        mongoose.connection.close(false, () => {
            console.log('Process terminated.');
            process.exit(0);
        });
    });
});

process.on('unhandledRejection', (err) => {
    console.log(`Error: ${err.message}`);
    // Close server & exit process
    server.close(() => process.exit(1));
});

