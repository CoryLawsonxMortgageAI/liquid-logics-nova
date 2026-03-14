# Liquid Logics Nova Intelligence

![Nova Intelligence](https://img.shields.io/badge/Nova-Intelligence-blue)
![Version](https://img.shields.io/badge/version-1.0.0-green)
![License](https://img.shields.io/badge/license-Proprietary-red)

An enterprise AI operating system for autonomous intelligence, fraud detection, mortgage workflow automation, and agent orchestration.

## 🚀 Features

### AI Agents
- **DIEGO** - Loan intelligence and underwriting analysis
- **MARTIN** - Workflow automation and pipeline orchestration  
- **SENTINEL** - Fraud detection and investigation specialist
- **JARVIS** - System orchestration and agent coordination

### Fraud Intelligence
- Non-QM fraud detection (10+ fraud patterns)
- Entity relationship graph analysis
- Risk scoring and propagation
- Investigation case management

### Entity Graph
- Palantir-style relationship visualization
- Community detection algorithms
- Centrality scoring (PageRank, Betweenness)
- Hidden connection discovery

### Integrations
- ICE Mortgage API
- Redfin Property Data
- OFAC Sanctions Screening
- NMLS License Verification
- Zapier Workflow Automation

## 📋 Prerequisites

- Node.js 20+
- PostgreSQL 16+
- Redis 7+
- Docker (optional)

## 🛠️ Quick Start

```bash
# Clone the repository
git clone https://github.com/liquidlogics/nova-intelligence.git
cd nova-intelligence

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Start with Docker Compose
docker-compose -f docker/docker-compose.yml up -d

# Or start manually
npm run db:migrate
npm run db:seed
npm run dev
```

Access the application at:
- Frontend: http://localhost:5173
- API: http://localhost:3000

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│  Frontend (React 19 + Tailwind + ShadCN)                        │
├─────────────────────────────────────────────────────────────────┤
│  API Gateway (Fastify + tRPC)                                   │
├─────────────────────────────────────────────────────────────────┤
│  Agents │ Engines │ Connectors                                  │
├─────────────────────────────────────────────────────────────────┤
│  PostgreSQL │ Redis │ BullMQ                                    │
└─────────────────────────────────────────────────────────────────┘
```

## 📊 Dashboard

The Nova Intelligence dashboard provides:
- Real-time fraud risk monitoring
- Entity relationship visualization
- Investigation case management
- Agent activity monitoring
- Risk heatmaps and analytics

## 🔒 Security

- JWT-based authentication
- Role-based access control
- AES-256 encryption
- Audit logging
- Secret scanning
- Vulnerability scanning

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific suites
npm run test:unit
npm run test:integration
```

## 📚 Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [Production Readiness](docs/PRODUCTION-READINESS.md)
- [Developer Guide](CLAUDE.md)
- [API Documentation](docs/API.md)

## 🚢 Deployment

### Docker
```bash
docker-compose -f docker/docker-compose.yml up -d
```

### Production
```bash
npm run build
npm start
```

## 🤝 Contributing

1. Create a feature branch
2. Write tests
3. Submit a pull request

## 📄 License

Proprietary - Liquid Logics

## 📞 Support

- Email: support@liquidlogics.com
- Documentation: https://docs.liquidlogics.com
- Status: https://status.liquidlogics.com

---

Built with ❤️ by the Liquid Logics Engineering Team
