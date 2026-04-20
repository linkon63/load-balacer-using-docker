import express, { Express } from 'express';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { userRepository } from './repositories';
import { userService, productService } from './services';
import { createUserRoutes } from './routes/userRoutes';
import { createProductRoutes } from './routes/productRoutes';
import { monitoringMiddleware, monitoringEndpoint } from './monitoring';

const prisma = new PrismaClient();
const app: Express = express();

app.use(express.json());

// Serve static files for demo dashboard
app.use(express.static('public'));

// Add monitoring middleware
app.use(monitoringMiddleware);

const userSvc = userService(prisma);
const productSvc = productService(prisma);

app.use('/api/users', createUserRoutes(userSvc));
app.use('/api/products', createProductRoutes(productSvc));

// Add monitoring endpoint
app.get('/api/monitoring', monitoringEndpoint);

app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Node.js CRUD API with Prisma',
    endpoints: {
      users: '/api/users',
      products: '/api/products',
    },
  });
});

const PORT = process.env.PORT || 3000;

// Add middleware to identify which instance handled the request
app.use((req, res, next) => {
  const hostname = require('os').hostname();
  const timestamp = new Date().toISOString();
  const startTime = Date.now();

  // Log incoming request
  console.log(`[${timestamp}] ${req.method} ${req.path} - Received by ${hostname}`);

  // Add custom header to response
  res.setHeader('X-App-Instance', hostname);
  res.setHeader('X-Request-Time', timestamp);

  // Log response when finished
  res.on('finish', () => {
    const responseTime = Date.now() - startTime;
    console.log(`[${timestamp}] ${req.method} ${req.path} - ${res.statusCode} - ${responseTime}ms - Handled by ${hostname}`);
  });

  next();
});

app.listen(PORT, () => {
  const hostname = require('os').hostname();
  console.log(`Server is running on port http://localhost:${PORT}`);
  console.log(`Instance hostname: ${hostname}`);
});

export default app;
