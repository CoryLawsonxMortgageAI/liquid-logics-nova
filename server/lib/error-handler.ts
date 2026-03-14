import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { logger } from './logger.js';

export class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const errorHandler = (
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) => {
  const requestId = request.id;
  
  // Handle known application errors
  if (error instanceof AppError) {
    logger.warn(`Application error: ${error.code} - ${error.message} - Request: ${requestId}`);
    
    return reply.status(error.statusCode).send({
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
        requestId,
      },
    });
  }
  
  // Handle validation errors
  if (error.validation) {
    logger.warn(`Validation error: ${error.message} - Request: ${requestId}`);
    
    return reply.status(400).send({
      error: {
        code: 'VALIDATION_ERROR',
        message: error.message,
        requestId,
      },
    });
  }
  
  // Handle unexpected errors
  logger.error(`Unexpected error: ${error.message} - Request: ${requestId}`);
  
  return reply.status(500).send({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
      requestId,
    },
  });
};
