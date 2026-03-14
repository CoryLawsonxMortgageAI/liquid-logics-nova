#!/bin/bash

# Liquid Logics Nova Intelligence - Deployment Script
# Usage: ./scripts/deploy.sh [environment]
# Environments: staging, production

set -e

ENVIRONMENT=${1:-staging}
GITHUB_SHA=${2:-latest}

echo "🚀 Starting deployment to $ENVIRONMENT..."
echo "📦 Image Tag: $GITHUB_SHA"

# Validate environment
if [[ "$ENVIRONMENT" != "staging" && "$ENVIRONMENT" != "production" ]]; then
    echo "❌ Error: Environment must be 'staging' or 'production'"
    exit 1
fi

# Load environment variables
if [ -f ".env.$ENVIRONMENT" ]; then
    echo "📋 Loading environment variables..."
    export $(cat .env.$ENVIRONMENT | grep -v '^#' | xargs)
else
    echo "⚠️  Warning: .env.$ENVIRONMENT not found, using existing environment"
fi

# Pull latest images
echo "⬇️  Pulling latest Docker images..."
docker-compose -f docker/docker-compose.prod.yml pull

# Run database migrations
echo "🗄️  Running database migrations..."
docker-compose -f docker/docker-compose.prod.yml run --rm api npx prisma migrate deploy

# Start services
echo "▶️  Starting services..."
docker-compose -f docker/docker-compose.prod.yml up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 15

# Health checks
echo "🏥 Running health checks..."
MAX_RETRIES=5
RETRY_COUNT=0

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    if curl -f http://localhost:3000/health > /dev/null 2>&1; then
        echo "✅ API is healthy!"
        break
    else
        RETRY_COUNT=$((RETRY_COUNT + 1))
        echo "⚠️  Health check failed (attempt $RETRY_COUNT/$MAX_RETRIES), retrying..."
        sleep 5
    fi
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
    echo "❌ Health checks failed after $MAX_RETRIES attempts"
    echo "🔄 Rolling back..."
    docker-compose -f docker/docker-compose.prod.yml down
    exit 1
fi

# Cleanup old images
echo "🧹 Cleaning up old images..."
docker image prune -f --filter "until=168h"

echo ""
echo "✅ Deployment to $ENVIRONMENT completed successfully!"
echo "🌐 Application available at:"
if [ "$ENVIRONMENT" == "production" ]; then
    echo "   https://liquidlogics.com"
else
    echo "   https://staging.liquidlogics.com"
fi
