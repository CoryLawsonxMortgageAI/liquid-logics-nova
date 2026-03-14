import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import websocket from '@fastify/websocket';
import { fastifyTRPCPlugin } from '@trpc/server/adapters/fastify';
import { appRouter } from './routers/index.js';
import { createContext } from './lib/trpc-context.js';
import { logger } from './lib/logger.js';
import { errorHandler } from './lib/error-handler.js';
import { authPlugin } from './plugins/auth.js';
import { auditPlugin } from './plugins/audit.js';
import { corsOrigins, port, host } from './config/index.js';
import { agentManager } from '../agents/jarvis/agent-manager.js';

const server = Fastify({
  logger: logger as any,
  trustProxy: true,
});

// Security plugins
await server.register(helmet, {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
});

await server.register(cors, {
  origin: corsOrigins,
  credentials: true,
});

await server.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
  skipOnError: true,
});

await server.register(websocket);

// Custom plugins
await server.register(authPlugin);
await server.register(auditPlugin);

// tRPC
await server.register(fastifyTRPCPlugin, {
  prefix: '/api/trpc',
  trpcOptions: {
    router: appRouter,
    createContext,
  },
});

// Health check
server.get('/health', async () => {
  return { status: 'healthy', timestamp: new Date().toISOString() };
});

// Readiness check
server.get('/ready', async () => {
  const checks = await agentManager.healthCheck();
  return { 
    status: checks.healthy ? 'ready' : 'not_ready',
    checks,
    timestamp: new Date().toISOString()
  };
});

// Error handler
server.setErrorHandler(errorHandler);

// Start server
const start = async () => {
  try {
    await server.listen({ 
      port: port, 
      host: host 
    });
    
    logger.info(`🚀 Nova Intelligence Server running on port ${port}`);
    
    // Initialize agents
    await agentManager.initialize();
    logger.info('🤖 All AI agents initialized');
    
  } catch (err) {
    logger.error(`Failed to start server: ${err instanceof Error ? err.message : 'Unknown error'}`);
    process.exit(1);
  }
};

// Graceful shutdown
const shutdown = async (signal: string) => {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);
  
  await agentManager.shutdown();
  await server.close();
  
  logger.info('Server shut down successfully');
  process.exit(0);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

start();
