import { CreateFastifyContextOptions } from '@trpc/server/adapters/fastify';
import { verifyToken } from './jwt.js';
import { logger } from './logger.js';

export interface UserContext {
  id: string;
  email: string;
  role: string;
  permissions: string[];
}

export interface Context {
  user?: UserContext;
  requestId: string;
  logger: typeof logger;
}

export async function createContext({ req, res: _res }: CreateFastifyContextOptions): Promise<Context> {
  const requestId = req.id || crypto.randomUUID();
  
  // Get token from header
  const authHeader = req.headers.authorization;
  let user: UserContext | undefined;
  
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    try {
      const payload = await verifyToken(token);
      user = {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
        permissions: payload.permissions || [],
      };
    } catch (err) {
      req.log.warn({ err }, 'Invalid token');
    }
  }
  
  return {
    user,
    requestId,
    logger: logger.child({ requestId }),
  };
}
