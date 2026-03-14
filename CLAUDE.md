# CLAUDE.md - Developer Guide

## Liquid Logics Nova Intelligence

An enterprise AI operating system for autonomous intelligence, fraud detection, and mortgage workflow automation.

## Quick Start

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# Seed database
npm run db:seed

# Start development servers
npm run dev
```

## Project Structure

```
/nova-intelligence
├── agents/                 # AI Agent implementations
│   ├── diego/             # Loan Intelligence Agent
│   ├── martin/            # Workflow Automation Agent
│   ├── sentinel/          # Fraud Detection Agent
│   └── jarvis/            # System Orchestrator
├── client/                # React Frontend
│   ├── src/
│   │   ├── components/    # UI Components
│   │   ├── pages/         # Page Components
│   │   └── hooks/         # Custom Hooks
├── connectors/            # External API Integrations
├── database/              # Database Schema & Migrations
├── docker/                # Docker Configuration
├── docs/                  # Documentation
├── engines/               # Core Business Logic
│   ├── fraud/            # Non-QM Fraud Engine
│   ├── graph/            # Entity Graph Engine
│   └── investigation/    # Investigation Manager
├── lib/                   # Shared Utilities
├── scripts/               # Utility Scripts
├── security/              # Security Tools
├── server/                # Fastify Backend
│   ├── routers/          # tRPC Routers
│   └── plugins/          # Fastify Plugins
└── tests/                 # Test Suites
```

## AI Agents

### DIEGO - Loan Intelligence
- **Purpose**: Underwriting analysis and loan intelligence
- **Capabilities**: Document analysis, income verification, risk assessment
- **Tools**: OCR, income calculator, credit analyzer

### MARTIN - Workflow Automation
- **Purpose**: Pipeline orchestration and task automation
- **Capabilities**: Process management, deadline tracking, notifications
- **Tools**: Calendar, email, task scheduler

### SENTINEL - Fraud Intelligence
- **Purpose**: Fraud detection and investigation
- **Capabilities**: Pattern recognition, entity analysis, alert generation
- **Tools**: Graph analyzer, risk scorer, investigation builder

### JARVIS - System Orchestrator
- **Purpose**: Agent coordination and system management
- **Capabilities**: Agent lifecycle, resource allocation, health monitoring
- **Tools**: Agent registry, metrics collector

## Environment Variables

```bash
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/nova_intelligence

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h

# LLM APIs
ANTHROPIC_API_KEY=your-anthropic-key
OPENAI_API_KEY=your-openai-key

# External APIs
ICE_MORTGAGE_API_KEY=your-ice-key
REDFIN_API_KEY=your-redfin-key
OFAC_API_KEY=your-ofac-key
NMLS_API_KEY=your-nmls-key
ZAPIER_WEBHOOK_URL=your-zapier-webhook
```

## Commands

```bash
# Development
npm run dev              # Start dev servers
npm run dev:server       # Start API server only
npm run dev:client       # Start client only

# Building
npm run build           # Build all
npm run build:server    # Build server
npm run build:client    # Build client

# Testing
npm test                # Run all tests
npm run test:unit       # Run unit tests
npm run test:integration # Run integration tests
npm run test:coverage   # Run with coverage

# Database
npm run db:migrate      # Run migrations
npm run db:generate     # Generate Prisma client
npm run db:seed         # Seed database

# Code Quality
npm run lint            # Run ESLint
npm run lint:fix        # Fix ESLint issues
npm run typecheck       # TypeScript check

# Security
npm run security:audit  # Run security audit
npm run security:secrets # Scan for secrets

# Docker
npm run docker:build    # Build Docker images
npm run docker:up       # Start Docker containers
npm run docker:down     # Stop Docker containers
```

## Architecture

### Backend
- **Framework**: Fastify
- **API**: tRPC
- **Database**: PostgreSQL with Prisma ORM
- **Cache/Queue**: Redis with BullMQ
- **Auth**: JWT-based

### Frontend
- **Framework**: React 19
- **Styling**: Tailwind CSS
- **Components**: ShadCN UI
- **State**: TanStack Query + Zustand
- **Charts**: Recharts
- **Graph**: ReactFlow

### AI/ML
- **LLM**: Claude API (Anthropic)
- **Embeddings**: In-memory
- **Agent Framework**: Custom implementation

## Database Schema

Key entities:
- `User`: System users with RBAC
- `Entity`: Registry of people, companies, properties
- `EntityRelationship`: Graph connections
- `LoanApplication`: Loan data
- `FraudAnalysis`: Analysis results
- `FraudInvestigation`: Investigation cases

See `database/prisma/schema.prisma` for full schema.

## API Routes

### Authentication
- `POST /api/trpc/auth.register`
- `POST /api/trpc/auth.login`
- `GET  /api/trpc/auth.me`

### Fraud
- `POST /api/trpc/fraud.analyzeApplication`
- `GET  /api/trpc/fraud.getAnalysisHistory`
- `GET  /api/trpc/fraud.getFraudPatterns`
- `GET  /api/trpc/fraud.getStatistics`

### Entities
- `GET  /api/trpc/entity.search`
- `GET  /api/trpc/entity.getById`
- `GET  /api/trpc/entity.getGraph`
- `POST /api/trpc/entity.discoverConnections`

### Investigations
- `POST /api/trpc/investigation.create`
- `GET  /api/trpc/investigation.list`
- `GET  /api/trpc/investigation.getById`
- `POST /api/trpc/investigation.updateStatus`

### Agents
- `GET  /api/trpc/agent.list`
- `GET  /api/trpc/agent.getById`
- `POST /api/trpc/agent.execute`
- `GET  /api/trpc/agent.getActivityStream`

## Security

- JWT authentication
- Role-based access control
- Rate limiting
- Input validation with Zod
- Audit logging
- Secret scanning
- Dependency vulnerability scanning

## Testing Strategy

- **Unit Tests**: Vitest for individual functions
- **Integration Tests**: API endpoint testing
- **E2E Tests**: Playwright for user flows
- **Target Coverage**: 80%+

## Deployment

### Docker Compose
```bash
docker-compose -f docker/docker-compose.yml up -d
```

### Environment
- Production: Cloud (AWS/Azure/GCP)
- Database: Managed PostgreSQL
- Cache: Managed Redis
- Monitoring: Prometheus + Grafana

## Contributing

1. Create feature branch
2. Write tests
3. Ensure CI passes
4. Request review
5. Merge to main

## License

Proprietary - Liquid Logics

## Support

Contact: support@liquidlogics.com
