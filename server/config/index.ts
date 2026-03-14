import { cleanEnv, str, num, bool } from 'envalid';

export const config = cleanEnv(process.env, {
  NODE_ENV: str({ choices: ['development', 'test', 'production'], default: 'development' }),
  PORT: num({ default: 3000 }),
  HOST: str({ default: '0.0.0.0' }),
  
  // Database
  DATABASE_URL: str(),
  
  // Redis
  REDIS_URL: str({ default: 'redis://localhost:6379' }),
  
  // JWT
  JWT_SECRET: str(),
  JWT_EXPIRES_IN: str({ default: '24h' }),
  
  // CORS
  CORS_ORIGINS: str({ default: 'http://localhost:5173,http://localhost:3000' }),
  
  // LLM APIs
  ANTHROPIC_API_KEY: str({ default: '' }),
  OPENAI_API_KEY: str({ default: '' }),
  
  // External APIs
  ICE_MORTGAGE_API_KEY: str({ default: '' }),
  REDFIN_API_KEY: str({ default: '' }),
  OFAC_API_KEY: str({ default: '' }),
  NMLS_API_KEY: str({ default: '' }),
  ZAPIER_WEBHOOK_URL: str({ default: '' }),
  
  // Features
  ENABLE_FRAUD_DETECTION: bool({ default: true }),
  ENABLE_ENTITY_GRAPH: bool({ default: true }),
  ENABLE_AGENT_AUTONOMY: bool({ default: true }),
  
  // Logging
  LOG_LEVEL: str({ choices: ['debug', 'info', 'warn', 'error'], default: 'info' }),
  
  // Security
  BCRYPT_ROUNDS: num({ default: 12 }),
  RATE_LIMIT_WINDOW_MS: num({ default: 60000 }),
  RATE_LIMIT_MAX_REQUESTS: num({ default: 100 }),
});

// Parse CORS origins
const parseCorsOrigins = (origins: string): string[] => {
  return origins.split(',').map(o => o.trim());
};

export const corsOrigins = parseCorsOrigins(config.CORS_ORIGINS);

export const port = config.PORT;
export const host = config.HOST;
