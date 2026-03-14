import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';

export interface TokenPayload {
  sub: string;
  email: string;
  role: string;
  permissions: string[];
}

export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    issuer: 'nova-intelligence',
    audience: 'nova-intelligence-api',
  });
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, config.JWT_SECRET, {
    issuer: 'nova-intelligence',
    audience: 'nova-intelligence-api',
  }) as TokenPayload;
}

export function decodeToken(token: string): TokenPayload | null {
  try {
    return jwt.decode(token) as TokenPayload;
  } catch {
    return null;
  }
}
