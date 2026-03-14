import fp from 'fastify-plugin';
import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { auditLogger } from '../lib/logger.js';

interface AuditEvent {
  action: string;
  userId?: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ipAddress: string;
  userAgent?: string;
  timestamp: string;
}

export const auditPlugin = fp(async (fastify: FastifyInstance) => {
  // Add audit decorator
  fastify.decorate('audit', async (
    request: FastifyRequest,
    action: string,
    details?: Record<string, unknown>
  ) => {
    const event: AuditEvent = {
      action,
      userId: request.user?.id,
      resource: request.routerPath || request.url,
      details,
      ipAddress: request.ip,
      userAgent: request.headers['user-agent'],
      timestamp: new Date().toISOString(),
    };
    
    auditLogger.info(event);
  });
  
  // Hook to log all requests
  fastify.addHook('onResponse', async (request: FastifyRequest, reply: FastifyReply) => {
    // Skip health checks and static assets
    if (request.url.startsWith('/health') || request.url.startsWith('/public')) {
      return;
    }
    
    const event: AuditEvent = {
      action: 'REQUEST',
      userId: request.user?.id,
      resource: request.routerPath || request.url,
      details: {
        method: request.method,
        statusCode: reply.statusCode,
        responseTime: reply.elapsedTime,
      },
      ipAddress: request.ip,
      userAgent: request.headers['user-agent'],
      timestamp: new Date().toISOString(),
    };
    
    auditLogger.info(event);
  });
});

declare module 'fastify' {
  interface FastifyInstance {
    audit: (request: FastifyRequest, action: string, details?: Record<string, unknown>) => Promise<void>;
  }
}
