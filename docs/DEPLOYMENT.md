# Deployment Guide

## Liquid Logics Nova Intelligence

### Prerequisites

- Docker 24+
- Docker Compose 2+
- Kubernetes cluster (optional)
- PostgreSQL 16+
- Redis 7+

## Local Deployment

```bash
# Clone repository
git clone https://github.com/liquidlogics/nova-intelligence.git
cd nova-intelligence

# Start with Docker Compose
docker-compose -f docker/docker-compose.yml up -d

# Verify deployment
curl http://localhost/health
```

## Production Deployment

### 1. Environment Setup

Create `.env.production`:
```bash
NODE_ENV=production
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
JWT_SECRET=...
```

### 2. Database Migration

```bash
# Run migrations
npx prisma migrate deploy

# Seed data
npm run db:seed
```

### 3. Build & Deploy

```bash
# Build images
docker build -f docker/Dockerfile.api -t nova-api:latest .
docker build -f docker/Dockerfile.worker -t nova-worker:latest .

# Deploy
docker-compose -f docker/docker-compose.yml up -d
```

### 4. Kubernetes (Optional)

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secret.yaml
kubectl apply -f k8s/postgres.yaml
kubectl apply -f k8s/redis.yaml
kubectl apply -f k8s/api.yaml
kubectl apply -f k8s/worker.yaml
kubectl apply -f k8s/nginx.yaml
```

## Health Checks

- API: `GET /health`
- Database: `pg_isready`
- Redis: `redis-cli ping`

## Rollback

```bash
docker-compose down
docker-compose up -d --build
```

## Monitoring

- Logs: `docker logs -f nova-api`
- Metrics: Prometheus at `/metrics`
- Traces: Jaeger UI
