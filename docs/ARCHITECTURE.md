# Liquid Logics Nova Intelligence - Architecture

## System Overview

Nova Intelligence is a comprehensive enterprise AI operating system designed for autonomous intelligence, fraud detection, mortgage workflow automation, and agent orchestration in the Non-QM mortgage lending space.

## Architecture Philosophy

- **Microservices-oriented**: Modular, independently deployable components
- **Event-driven**: Asynchronous processing via message queues
- **Domain-driven design**: Clear bounded contexts for each business domain
- **Security-first**: Defense in depth, zero trust architecture
- **Observability**: Comprehensive logging, metrics, and tracing

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              PRESENTATION LAYER                                  │
├─────────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────────────┐  │
│  │   React 19   │ │   ReactFlow  │ │   Recharts   │ │   ShadCN UI          │  │
│  │   Dashboard  │ │   Graph Viz  │ │   Analytics  │ │   Components         │  │
│  └──────┬───────┘ └──────┬───────┘ └──────┬───────┘ └──────────┬───────────┘  │
└─────────┼────────────────┼────────────────┼────────────────────┼──────────────┘
          │                │                │                    │
          └────────────────┴────────────────┴────────────────────┘
                                   │
                              tRPC/WebSocket
                                   │
┌──────────────────────────────────┼──────────────────────────────────────────────┐
│                              API GATEWAY LAYER                                   │
├──────────────────────────────────┼──────────────────────────────────────────────┤
│                         Fastify + tRPC Router                                    │
│  ┌────────────────┬──────────────┼──────────────┬────────────────┐              │
│  │  Auth Middleware│ Rate Limit  │   RBAC       │ Audit Logger   │              │
│  └────────────────┴──────────────┴──────────────┴────────────────┘              │
└──────────────────────────────────┼──────────────────────────────────────────────┘
                                   │
          ┌────────────────────────┼────────────────────────┐
          │                        │                        │
┌─────────▼──────────┐  ┌──────────▼──────────┐  ┌──────────▼──────────┐
│   AGENT LAYER      │  │   ENGINE LAYER      │  │   CONNECTOR LAYER   │
├────────────────────┤  ├─────────────────────┤  ├─────────────────────┤
│ • DIEGO (Loans)    │  │ • NonQmFraudEngine  │  │ • ICE Mortgage API  │
│ • MARTIN (Workflow)│  │ • EntityGraphEngine │  │ • SOS Verification  │
│ • JARVIS (System)  │  │ • InvestigationMgr  │  │ • NMLS Lookup       │
│ • SENTINEL (Fraud) │  │ • AppraisalIntel    │  │ • OFAC Screening    │
│                    │  │ • BankStatementIntel│  │ • Redfin Property   │
│ Reasoning Loops    │  │ • LienAnalysis      │  │ • NightVault OCR    │
│ Tool Use           │  │                     │  │ • Zapier Webhooks   │
│ Memory             │  │ Graph Algorithms    │  │                     │
│ Workflows          │  │ Risk Propagation    │  │                     │
└─────────┬──────────┘  └──────────┬──────────┘  └──────────┬──────────┘
          │                        │                        │
          └────────────────────────┼────────────────────────┘
                                   │
┌──────────────────────────────────┼──────────────────────────────────────────────┐
│                              CORE SERVICES LAYER                                 │
├──────────────────────────────────┼──────────────────────────────────────────────┤
│  ┌──────────────┐ ┌──────────────┐┌──────────────┐ ┌──────────────┐             │
│  │ LLM Service  │ │  Queue/Job   ││  Event Bus   │ │  Cache       │             │
│  │ (Claude GPT) │ │  (BullMQ)    ││  (Redis)     │ │  (Redis)     │             │
│  └──────────────┘ └──────────────┘└──────────────┘ └──────────────┘             │
│  ┌──────────────┐ ┌──────────────┐┌──────────────┐ ┌──────────────┐             │
│  │ Embeddings   │ │  File Store  ││  Secrets     │ │  Config      │             │
│  │ (In-Memory)  │ │  (S3/Local)  ││  (Vault)     │ │  (Consul)    │             │
│  └──────────────┘ └──────────────┘└──────────────┘ └──────────────┘             │
└──────────────────────────────────┼──────────────────────────────────────────────┘
                                   │
┌──────────────────────────────────┼──────────────────────────────────────────────┐
│                              DATA LAYER                                          │
├──────────────────────────────────┼──────────────────────────────────────────────┤
│                         PostgreSQL + Prisma ORM                                  │
│  ┌──────────────────────────────────────────────────────────────────────┐        │
│  │  entityRegistry  │  entityRelationships  │  fraudInvestigations     │        │
│  │  propertyChain   │  nonQmFraudAnalyses   │  appraisalIntelligence   │        │
│  │  bankStatement   │  lienAnalysis         │  auditLogs               │        │
│  └──────────────────────────────────────────────────────────────────────┘        │
└──────────────────────────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. AI Agents

#### DIEGO - Loan Intelligence Agent
- **Purpose**: Underwriting analysis and loan intelligence
- **Capabilities**: Document analysis, income verification, risk assessment
- **Tools**: OCR, income calculator, credit analyzer
- **Memory**: Loan file context, borrower history

#### MARTIN - Workflow Automation Agent
- **Purpose**: Pipeline orchestration and task automation
- **Capabilities**: Process management, deadline tracking, notifications
- **Tools**: Calendar, email, task scheduler
- **Memory**: Workflow state, stakeholder preferences

#### JARVIS - System Orchestrator
- **Purpose**: Agent coordination and system management
- **Capabilities**: Agent lifecycle, resource allocation, health monitoring
- **Tools**: Agent registry, metrics collector, alert manager
- **Memory**: System state, performance metrics

#### SENTINEL - Fraud Intelligence Agent
- **Purpose**: Fraud detection and investigation
- **Capabilities**: Pattern recognition, entity analysis, alert generation
- **Tools**: Graph analyzer, risk scorer, investigation builder
- **Memory**: Fraud patterns, entity profiles, case history

### 2. Intelligence Engines

#### NonQmFraudEngine
```
Detection Capabilities:
├── LLC Shell Company Detection
├── Synthetic Identity Fraud
├── Ghost Mortgage Schemes
├── Deed Transfer Manipulation
├── Appraisal Inflation
├── Straw Buyer Networks
├── Bank Statement Fraud
├── P&L Manipulation
├── Ghost Assets
└── Foreclosure Auction Manipulation
```

#### EntityGraphEngine
```
Graph Capabilities:
├── Entity Relationship Construction
├── Community Detection (Louvain)
├── Centrality Scoring (PageRank, Betweenness)
├── Ring Detection (Cycle Finding)
├── Risk Propagation Algorithms
├── Timeline Reconstruction
└── Hidden Connection Discovery
```

#### FraudInvestigationManager
- Case lifecycle management
- Evidence collection and organization
- Timeline analysis
- Report generation
- Regulatory filing preparation

### 3. Database Schema

#### Core Intelligence Tables

```sql
-- Entity registry for all parties in the system
entityRegistry:
  - id: UUID PK
  - entityType: Enum [PERSON, COMPANY, PROPERTY, LLC]
  - displayName: String
  - identifiers: JSON [SSN, EIN, TIN, etc.]
  - riskScore: Float
  - verifiedAt: Timestamp
  - metadata: JSON

-- Relationship graph storage
entityRelationships:
  - id: UUID PK
  - sourceEntityId: UUID FK
  - targetEntityId: UUID FK
  - relationshipType: Enum
  - strength: Float
  - evidence: JSON
  - discoveredAt: Timestamp

-- Property chain of title
propertyChainOfTitle:
  - id: UUID PK
  - propertyId: UUID FK
  - grantorId: UUID FK
  - granteeId: UUID FK
  - deedType: Enum
  - transferDate: Date
  - consideration: Decimal
  - flags: JSON

-- Fraud analysis results
nonQmFraudAnalyses:
  - id: UUID PK
  - loanApplicationId: UUID FK
  - analysisType: Enum
  - riskScore: Float
  - findings: JSON
  - indicators: JSON[]
  - analyzedAt: Timestamp

-- Appraisal intelligence
appraisalIntelligence:
  - id: UUID PK
  - appraisalId: UUID FK
  - propertyId: UUID FK
  - appraiserId: UUID FK
  - estimatedValue: Decimal
  - comparableSales: JSON[]
  - redFlags: JSON[]
  - confidenceScore: Float

-- Bank statement analysis
bankStatementIntelligence:
  - id: UUID PK
  - statementId: UUID FK
  - accountHolderId: UUID FK
  - anomalies: JSON[]
  - depositPatterns: JSON
  - expenseCategories: JSON
  - incomeVerification: JSON
  - fraudIndicators: JSON[]

-- Lien analysis
lienAnalysis:
  - id: UUID PK
  - propertyId: UUID FK
  - lienType: Enum
  - lienholderId: UUID FK
  - amount: Decimal
  - position: Integer
  - recordingDate: Date
  - flags: JSON[]

-- Fraud investigations
fraudInvestigations:
  - id: UUID PK
  - caseNumber: String
  - status: Enum
  - priority: Enum
  - assignedTo: UUID FK
  - entitiesInvolved: UUID[]
  - findings: JSON
  - evidence: JSON[]
  - createdAt: Timestamp
  - closedAt: Timestamp
```

### 4. Security Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                           │
├─────────────────────────────────────────────────────────────┤
│ Layer 1: Network                                             │
│   • TLS 1.3 for all communications                           │
│   • VPC isolation                                            │
│   • DDoS protection                                          │
├─────────────────────────────────────────────────────────────┤
│ Layer 2: Application                                         │
│   • JWT-based authentication                                 │
│   • RBAC authorization                                       │
│   • Rate limiting                                            │
│   • Input validation                                         │
├─────────────────────────────────────────────────────────────┤
│ Layer 3: Data                                                │
│   • AES-256 encryption at rest                               │
│   • Field-level encryption for PII                           │
│   • Secure key management                                    │
├─────────────────────────────────────────────────────────────┤
│ Layer 4: Audit                                               │
│   • Immutable audit logs                                     │
│   • Activity tracking                                        │
│   • Compliance reporting                                     │
├─────────────────────────────────────────────────────────────┤
│ Layer 5: Secrets                                             │
│   • HashiCorp Vault integration                              │
│   • Secret rotation                                          │
│   • Scanning and detection                                   │
└─────────────────────────────────────────────────────────────┘
```

## Integration Architecture

### External System Connectors

```
┌────────────────────────────────────────────────────────────────┐
│                    CONNECTOR FRAMEWORK                         │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐        │
│  │   ICE       │    │   SOS       │    │   NMLS      │        │
│  │  Mortgage   │    │  Business   │    │  License    │        │
│  │    API      │    │   Search    │    │  Verify     │        │
│  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘        │
│         │                  │                  │               │
│         └──────────────────┼──────────────────┘               │
│                            │                                  │
│  ┌─────────────┐    ┌──────▼──────┐    ┌─────────────┐        │
│  │    OFAC     │    │   Redfin    │    │ NightVault  │        │
│  │  Sanctions  │    │  Property   │    │    OCR      │        │
│  │  Screening  │    │    Data     │    │  Analysis   │        │
│  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘        │
│         │                  │                  │               │
│         └──────────────────┼──────────────────┘               │
│                            │                                  │
│                      ┌─────▼──────┐                          │
│                      │   Zapier   │                          │
│                      │  Workflow  │                          │
│                      │   Engine   │                          │
│                      └────────────┘                          │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         DOCKER COMPOSE                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────────────┐   │
│  │   API Server  │  │  Agent Worker │  │   WebSocket Server    │   │
│  │    (Fastify)  │  │   (BullMQ)    │  │    (Socket.io)        │   │
│  └───────┬───────┘  └───────┬───────┘  └───────────┬───────────┘   │
│          │                  │                      │               │
│          └──────────────────┼──────────────────────┘               │
│                             │                                      │
│  ┌───────────────┐  ┌───────▼───────┐  ┌───────────────────────┐   │
│  │   PostgreSQL  │  │     Redis     │  │   Nginx (Reverse)     │   │
│  │   (Primary)   │  │  (Queue/Cache)│  │       Proxy           │   │
│  └───────────────┘  └───────────────┘  └───────────────────────┘   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

## Scalability Considerations

- **Horizontal scaling**: Stateless API servers
- **Queue-based processing**: Async job handling
- **Read replicas**: Database scaling
- **Caching layers**: Redis for hot data
- **CDN**: Static asset delivery
- **Microservices ready**: Service decomposition path

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Tailwind CSS, ShadCN UI, ReactFlow |
| Backend | Fastify, tRPC, TypeScript |
| AI/ML | Claude API, LangChain |
| Database | PostgreSQL, Prisma |
| Queue | BullMQ, Redis |
| Auth | JWT, bcrypt |
| Monitoring | Winston, Prometheus |
| Deployment | Docker, Docker Compose |

## Development Workflow

1. **Architecture Team**: Defines system boundaries and interfaces
2. **Backend Engineering**: Implements APIs and business logic
3. **Frontend Engineering**: Builds user interfaces
4. **AI Systems Team**: Develops agent reasoning and capabilities
5. **Security Team**: Reviews and hardens all components
6. **QA Automation**: Generates and runs comprehensive tests
7. **DevOps**: Manages deployment and infrastructure

## Monitoring & Observability

- Structured logging with Winston
- Metrics collection (response times, error rates)
- Distributed tracing
- Health checks and readiness probes
- Alerting on critical conditions
