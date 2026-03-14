import Fastify from 'fastify';
import { appRouter } from '../../server/routers/index.js';
import { fastifyTRPCPlugin } from '@trpc/server/adapters/fastify';
import { createContext } from '../../server/lib/trpc-context.js';

export async function setupTestServer() {
  const server = Fastify({ logger: false });

  await server.register(fastifyTRPCPlugin, {
    prefix: '/api/trpc',
    trpcOptions: {
      router: appRouter,
      createContext,
    },
  });

  server.get('/health', async () => ({ status: 'healthy' }));
  server.get('/ready', async () => ({ status: 'ready' }));

  await server.ready();

  return server;
}

export async function teardownTestServer(server: any) {
  await server.close();
}
