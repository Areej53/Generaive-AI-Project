import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { initDatabase } from "./database.js";
import vehicleRoutes from "./routes/vehicles.js";
import alertRoutes from "./routes/alerts.js";

dotenv.config();

const app = express();

// Initialize database (async)
let dbReady = false;
initDatabase().then(() => {
  dbReady = true;
  console.log('✅ Database ready');
}).catch(err => {
  console.error('❌ Database initialization failed:', err);
  // Don't exit - let server start anyway, routes will handle errors
});

// CORS Configuration
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://127.0.0.1:5173"
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  })
);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ 
    status: "ok", 
    message: "TranspoVision Backend is running",
    database: dbReady ? "ready" : "initializing",
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/alerts", alertRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Server Error:", err);
  res.status(500).json({ 
    success: false, 
    error: "Internal server error",
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    error: "Route not found" 
  });
});

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || "127.0.0.1";

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  // Don't exit - keep server running
});

process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err);
  // Don't exit - keep server running
});

// Start server
const server = app.listen(PORT, HOST, () => {
  console.log(`🚀 TranspoVision Backend Server running on http://${HOST}:${PORT}`);
  console.log(`📡 Vehicles API: http://${HOST}:${PORT}/api/vehicles`);
  console.log(`📡 Alerts API: http://${HOST}:${PORT}/api/alerts`);
  console.log(`💚 Health check: http://${HOST}:${PORT}/health`);
  console.log(`💾 Database: transpovision.db (sql.js - no build tools needed!)`);
});

// Handle server errors
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use. Please stop the other server first.`);
  } else {
    console.error('❌ Server error:', err);
  }
  process.exit(1);
});
