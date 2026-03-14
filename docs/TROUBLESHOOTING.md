# Troubleshooting Guide

## Common Issues

### Database Connection Errors

**Problem**: `Error: Can't reach database server`

**Solution**:
1. Verify PostgreSQL is running
2. Check DATABASE_URL in .env
3. Ensure network connectivity
4. Verify credentials

```bash
# Test connection
psql $DATABASE_URL -c "SELECT 1;"
```

### Redis Connection Errors

**Problem**: `Error: Connection refused`

**Solution**:
1. Start Redis: `redis-server`
2. Check REDIS_URL in .env
3. Verify Redis is accessible

```bash
# Test connection
redis-cli ping
```

### Build Errors

**Problem**: `Module not found` or `TypeScript errors`

**Solution**:
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
npx prisma generate
npm run build
```

### Agent Failures

**Problem**: Agents not responding

**Solution**:
1. Check agent logs
2. Verify Redis connection
3. Restart agent worker

```bash
# Check agent status
npm run agent:status

# Restart agents
npm run agent:restart
```

### High Memory Usage

**Problem**: Application using too much memory

**Solution**:
1. Check for memory leaks
2. Increase Node.js heap size
3. Monitor garbage collection

```bash
# Increase heap size
NODE_OPTIONS="--max-old-space-size=4096" npm start
```

## Performance Issues

### Slow API Responses

- Check database query performance
- Enable query logging
- Add database indexes
- Check Redis cache hit rate

### Frontend Slow Loading

- Enable gzip compression
- Use CDN for static assets
- Implement code splitting
- Optimize images

## Security Issues

### JWT Expiration

**Problem**: `Token expired` errors

**Solution**:
- Check JWT_EXPIRES_IN setting
- Implement token refresh
- Verify system clock sync

### Rate Limiting

**Problem**: `Too many requests`

**Solution**:
- Adjust RATE_LIMIT_MAX_REQUESTS
- Implement client-side throttling
- Check for abuse patterns

## Getting Help

1. Check logs: `docker logs nova-api`
2. Review documentation
3. Contact support: support@liquidlogics.com
