import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { testConnection, closePool } from './config/database';
import { initializeDatabase } from './migrations/init';
import { errorHandler } from './middleware/auth';
import routes from './routes';

dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// MIDDLEWARE
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Rate Limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: 'Too many requests from this IP'
});

app.use('/api/', limiter);

// Request logging (development only)
if (NODE_ENV === 'development') {
  app.use((req: Request, res: Response, next: NextFunction) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// ROUTES
app.use('/api', routes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use(errorHandler);

// Database connection and server start
async function start() {
  try {
    console.log('🚀 Starting TechSquare API Server...');
    console.log(`📦 Environment: ${NODE_ENV}`);

    // Test database connection
    const isConnected = await testConnection();
    if (!isConnected) {
      throw new Error('Failed to connect to database');
    }

    // Initialize database tables
    await initializeDatabase();

    // Start server
    const server = app.listen(PORT, () => {
      console.log(`\n✅ Server is running on http://localhost:${PORT}`);
      console.log(`📡 API Documentation: http://localhost:${PORT}/api/health`);
      console.log(`🔐 CORS Origin: ${process.env.CORS_ORIGIN}`);
      console.log(`📝 Environment: ${NODE_ENV}\n`);
    });

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      console.log('\n⏹️  SIGTERM received, shutting down gracefully...');
      server.close(async () => {
        console.log('✓ Server closed');
        await closePool();
        process.exit(0);
      });
    });

    process.on('SIGINT', async () => {
      console.log('\n⏹️  SIGINT received, shutting down gracefully...');
      server.close(async () => {
        console.log('✓ Server closed');
        await closePool();
        process.exit(0);
      });
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
start();

export default app;
