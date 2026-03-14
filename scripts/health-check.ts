import { logger } from '../server/lib/logger.js';
import { prisma } from '../database/prisma.js';
import Redis from 'ioredis';
import { config } from '../server/config/index.js';

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  checks: {
    database: boolean;
    redis: boolean;
    api: boolean;
  };
  timestamp: string;
}

async function checkDatabase(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    logger.error(error, 'Database health check failed');
    return false;
  }
}

async function checkRedis(): Promise<boolean> {
  const redis = new Redis(config.REDIS_URL);
  try {
    await redis.ping();
    return true;
  } catch (error) {
    logger.error(error, 'Redis health check failed');
    return false;
  } finally {
    await redis.quit();
  }
}

async function runHealthCheck(): Promise<HealthStatus> {
  logger.info('Running health check...');

  const [dbHealthy, redisHealthy] = await Promise.all([
    checkDatabase(),
    checkRedis(),
  ]);

  const allHealthy = dbHealthy && redisHealthy;
  const status: HealthStatus['status'] = allHealthy ? 'healthy' : 'unhealthy';

  const healthStatus: HealthStatus = {
    status,
    checks: {
      database: dbHealthy,
      redis: redisHealthy,
      api: true,
    },
    timestamp: new Date().toISOString(),
  };

  logger.info(healthStatus, 'Health check completed');

  // Exit with error code if unhealthy
  if (status !== 'healthy') {
    process.exit(1);
  }

  return healthStatus;
}

runHealthCheck()
  .then(() => process.exit(0))
  .catch((error) => {
    logger.error(error, 'Health check failed');
    process.exit(1);
  });
