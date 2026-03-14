import { Worker } from 'bullmq';
import { Redis } from 'ioredis';
import { logger } from '../server/lib/logger.js';
import { config } from '../server/config/index.js';
import { agentManager } from '../agents/jarvis/agent-manager.js';

const redis = new Redis(config.REDIS_URL);

const worker = new Worker(
  'agent-tasks',
  async (job) => {
    logger.info({ jobId: job.id, data: job.data }, 'Processing agent task');
    
    const { agentId, task, context } = job.data;
    
    const result = await agentManager.routeTask(agentId, {
      id: job.id || `task_${Date.now()}`,
      task,
      context,
    });
    
    return result;
  },
  {
    connection: redis,
    concurrency: 5,
  }
);

worker.on('completed', (job) => {
  logger.info({ jobId: job.id }, 'Agent task completed');
});

worker.on('failed', (job, err) => {
  logger.error({ jobId: job?.id, error: err }, 'Agent task failed');
});

logger.info('Agent worker started');

// Graceful shutdown
process.on('SIGINT', async () => {
  await worker.close();
  await redis.quit();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await worker.close();
  await redis.quit();
  process.exit(0);
});
