const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

// Connect to database (Disable auto-connect in test mode)
if (process.env.NODE_ENV !== 'test') {
    connectDB();
}

// Initialize Express app
const app = express();

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS
app.use(cors({
    origin: true,
    credentials: true,
}));

// ===== SERVE STATIC FILES =====

// 1. Serve Storefront (Root)
app.use(express.static(path.join(__dirname, '../frontend')));

// 2. Serve Admin Panel (Sub-route)
app.use('/admin', express.static(path.join(__dirname, '../frontend/admin')));

// ===== API ROUTES =====

// Authentication (JWT-based)
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/auth', require('./routes/passwordReset'));

// Products (NEW - Dynamic)
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/designs', require('./routes/designRoutes'));

// Orders (Unified)
app.use('/api/orders', require('./routes/orderRoutes'));

// Payments (Storefront)
app.use('/api/payments', require('./routes/payments'));

// AI Virtual Try-on
app.use('/api/ai', require('./routes/aiRoutes'));

// Feedback (Storefront)
app.use('/api/feedback', require('./routes/feedback'));

// ML Sales Prediction
app.use('/api/ml', require('./routes/mlRoutes'));

// Health check
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Shirtify Unified API is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
    });
});

// ===== FALLBACK ROUTES =====

// Serve storefront index.html for root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/homescreen/homescreen.html'));
});

// Serve admin login for /admin
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/admin/login.html'));
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found',
    });
});

// Error handler middleware (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
    const serverInstance = app.listen(PORT, () => {
        console.log(`\n${'='.repeat(60)}`);
        console.log(`🚀 Shirtify Unified E-Commerce Platform`);
        console.log(`${'='.repeat(60)}`);
        console.log(`📦 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`🌐 Server running on port ${PORT}`);
        console.log(`\n🛍️  Storefront:   http://localhost:${PORT}/`);
        console.log(`⚙️  Admin Panel:  http://localhost:${PORT}/admin/`);
        console.log(`🔌 API Health:   http://localhost:${PORT}/api/health`);
        console.log(`${'='.repeat(60)}\n`);
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err) => {
        console.log(`❌ Error: ${err.message}`);
        serverInstance.close(() => process.exit(1));
    });
}

module.exports = app;
