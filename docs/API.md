# API Documentation

## Liquid Logics Nova Intelligence API

Base URL: `https://api.liquidlogics.com`

## Authentication

All API requests require a Bearer token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Endpoints

### Authentication

#### Register
```http
POST /api/trpc/auth.register
```

Request body:
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "ANALYST"
}
```

Response:
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "ANALYST"
  },
  "token": "jwt_token"
}
```

#### Login
```http
POST /api/trpc/auth.login
```

Request body:
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

### Loans

#### List Loans
```http
GET /api/trpc/loan.list
```

Query parameters:
- `status` (optional): PENDING, UNDER_REVIEW, APPROVED, DECLINED, FUNDED
- `limit` (optional): Number of results (default: 20)
- `offset` (optional): Offset for pagination (default: 0)

Response:
```json
{
  "loans": [...],
  "total": 100
}
```

#### Get Loan Details
```http
GET /api/trpc/loan.getById
```

Query parameters:
- `id`: Loan UUID

### Fraud Analysis

#### Analyze Loan
```http
POST /api/trpc/fraud.analyzeApplication
```

Request body:
```json
{
  "loanApplicationId": "uuid"
}
```

Response:
```json
{
  "id": "uuid",
  "riskScore": 75,
  "riskLevel": "HIGH",
  "findings": [...],
  "indicators": [...],
  "recommendations": [...]
}
```

### Entity Graph

#### Search Entities
```http
GET /api/trpc/entity.search
```

Query parameters:
- `query`: Search string
- `entityTypes` (optional): Array of types [PERSON, COMPANY, PROPERTY, LLC]
- `limit` (optional): Max results (default: 20)

#### Get Entity Graph
```http
GET /api/trpc/entity.getGraph
```

Query parameters:
- `entityId`: Entity UUID
- `depth` (optional): Graph depth (default: 2, max: 5)

### Investigations

#### Create Investigation
```http
POST /api/trpc/investigation.create
```

Request body:
```json
{
  "title": "Investigation Title",
  "description": "Description",
  "priority": "HIGH",
  "loanApplicationId": "uuid",
  "entityIds": ["uuid1", "uuid2"]
}
```

### Agents

#### List Agents
```http
GET /api/trpc/agent.list
```

#### Execute Agent Task
```http
POST /api/trpc/agent.execute
```

Request body:
```json
{
  "agentId": "diego",
  "task": "analyze loan",
  "context": {
    "loanId": "uuid"
  }
}
```

## Error Responses

All errors follow this format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "requestId": "uuid"
  }
}
```

### Error Codes

- `UNAUTHORIZED`: Authentication required
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Invalid input
- `INTERNAL_ERROR`: Server error

## Rate Limiting

- 100 requests per minute per user
- 1000 requests per hour per user

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## Pagination

List endpoints support cursor-based pagination:

```json
{
  "data": [...],
  "pagination": {
    "hasMore": true,
    "nextCursor": "cursor_string",
    "total": 1000
  }
}
```
