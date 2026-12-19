import 'dotenv/config'; // Load env vars first!
import { createRequire } from 'module';
const require = createRequire(import.meta.url);

// Initialize Lantern APM only when a project key is configured
const lanternProjectKey = process.env.LANTERN_PROJECT_KEY;
let lantern = null;
if (lanternProjectKey) {
    lantern = require('@lantern-apm/sdk');
    lantern.init({
        projectKey: lanternProjectKey,
        collectorURL: process.env.LANTERN_COLLECTOR_URL || 'https://lantern-collector.onrender.com',
        debug: process.env.NODE_ENV !== 'production',
    });
}

import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import session from 'express-session';
import passport from 'passport';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import './config/passport.js';

// Connect to MongoDB
connectDB();

// Initialize Express app
const app = express();
const server = http.createServer(app);

// Trust proxy for secure cookies on Render
app.set('trust proxy', 1);

// Initialize Socket.IO
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        methods: ['GET', 'POST'],
        credentials: true,
    },
});

// Middleware
if (lantern) {
    app.use(lantern.middleware()); // Lantern APM - Captures request metrics
}
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session & Passport
app.use(
    session({
        secret: process.env.JWT_SECRET,
        resave: false,
        saveUninitialized: false,
        proxy: true,
        cookie: {
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        },
    })
);
app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/ai', aiRoutes);

// Health check route
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Kyōsō server is running! 🎓' });
});

import socketHandler from './socket/socketHandler.js';

// ... (imports)

// Socket.IO connection handling
socketHandler(io);

// Start server
const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
    console.log(`🚀 Kyōsō server running on port ${PORT}`);
    console.log(`🌐 Client URL: ${process.env.CLIENT_URL}`);
});
