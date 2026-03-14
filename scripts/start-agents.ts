import { agentManager } from '../agents/jarvis/agent-manager.js';
import { logger } from '../server/lib/logger.js';

async function main() {
  try {
    logger.info('Starting AI agents...');
    
    await agentManager.initialize();
    
    logger.info('All agents started successfully');
    
    // Keep the process running
    process.on('SIGINT', async () => {
      logger.info('Shutting down agents...');
      await agentManager.shutdown();
      process.exit(0);
    });
    
    process.on('SIGTERM', async () => {
      logger.info('Shutting down agents...');
      await agentManager.shutdown();
      process.exit(0);
    });
    
  } catch (error) {
    logger.error(error, 'Failed to start agents');
    process.exit(1);
  }
}

main();
