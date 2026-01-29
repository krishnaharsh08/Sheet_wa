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
app.use(cors({
    origin: process.env.NODE_ENV === 'production'
        ? process.env.ALLOWED_ORIGINS?.split(',')
        : true,
    credentials: true
}));

app.use(express.json({ limit: '10kb' })); // Body limit to prevent large payload attacks

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: { message: 'Too many requests from this IP, please try again after 15 minutes' },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api/', limiter);

// Basic Route
app.get('/', (req, res) => {
    res.send('SheetWA Clone API is running');
});

const authRoutes = require('./routes/authRoutes');
const connectionRoutes = require('./routes/connectionRoutes');
const messageRoutes = require('./routes/messageRoutes');
const usageRoutes = require('./routes/usageRoutes');
const campaignRoutes = require('./routes/campaignRoutes');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/connection', connectionRoutes);
app.use('/api', messageRoutes);
app.use('/api', usageRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/admin', require('./routes/adminRoutes'));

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
        console.error('MongoDB connection error:', err.message);
        if (process.env.NODE_ENV === 'production') {
            process.exit(1);
        }
        console.log('Falling back to MOCK MODE for development');
        process.env.USE_MOCK = 'true';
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

