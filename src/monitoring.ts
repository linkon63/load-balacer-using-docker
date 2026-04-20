import { Request, Response, NextFunction } from 'express';

// Request counter
const requestCounts = {
  total: 0,
  users: 0,
  products: 0,
  errors: 0,
};

// Response times
const responseTimes: number[] = [];

// Request distribution
const instanceDistribution: { [key: string]: number } = {};

export const monitoringMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  const hostname = require('os').hostname();

  // Increment total requests
  requestCounts.total++;

  // Increment endpoint specific
  if (req.path.includes('users')) {
    requestCounts.users++;
  } else if (req.path.includes('products')) {
    requestCounts.products++;
  }

  // Track instance
  if (!instanceDistribution[hostname]) {
    instanceDistribution[hostname] = 0;
  }
  instanceDistribution[hostname]++;

  // Log request
  console.log(`[MONITOR] ${req.method} ${req.path} - Instance: ${hostname}`);

  // Track response time
  res.on('finish', () => {
    const responseTime = Date.now() - startTime;
    responseTimes.push(responseTime);

    // Track errors
    if (res.statusCode >= 400) {
      requestCounts.errors++;
    }

    // Keep only last 1000 response times
    if (responseTimes.length > 1000) {
      responseTimes.shift();
    }

    console.log(`[MONITOR] ${req.method} ${req.path} - ${res.statusCode} - ${responseTime}ms - Instance: ${hostname}`);
  });

  next();
};

// Get monitoring stats
export const getMonitoringStats = () => {
  const avgResponseTime = responseTimes.length > 0
    ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
    : 0;

  const maxResponseTime = responseTimes.length > 0
    ? Math.max(...responseTimes)
    : 0;

  const minResponseTime = responseTimes.length > 0
    ? Math.min(...responseTimes)
    : 0;

  return {
    requestCounts,
    responseTime: {
      avg: avgResponseTime,
      max: maxResponseTime,
      min: minResponseTime,
      count: responseTimes.length,
    },
    instanceDistribution,
  };
};

// Monitoring endpoint
export const monitoringEndpoint = (req: Request, res: Response) => {
  const stats = getMonitoringStats();
  res.json(stats);
};
