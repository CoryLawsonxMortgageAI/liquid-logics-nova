import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { setupTestServer, teardownTestServer } from './setup.js';

describe('API Integration Tests', () => {
  let server: any;

  beforeAll(async () => {
    server = await setupTestServer();
  });

  afterAll(async () => {
    await teardownTestServer(server);
  });

  describe('Health Endpoints', () => {
    it('should return health status', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/health',
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty('status');
      expect(body.status).toBe('healthy');
    });

    it('should return readiness status', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/ready',
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty('status');
    });
  });

  describe('Authentication', () => {
    it('should reject requests without auth token', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/api/trpc/auth.me',
      });

      expect(response.statusCode).toBe(401);
    });
  });
});
