import { z } from 'zod';

// Entity Types
export const EntityTypeSchema = z.enum(['PERSON', 'COMPANY', 'PROPERTY', 'LLC']);
export type EntityType = z.infer<typeof EntityTypeSchema>;

export const RiskLevelSchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
export type RiskLevel = z.infer<typeof RiskLevelSchema>;

// Entity Schema
export const EntitySchema = z.object({
  id: z.string().uuid(),
  entityType: EntityTypeSchema,
  displayName: z.string(),
  identifiers: z.record(z.string()).optional(),
  riskScore: z.number().default(0),
  riskLevel: RiskLevelSchema.default('LOW'),
  metadata: z.record(z.any()).optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Entity = z.infer<typeof EntitySchema>;

// Loan Application Schema
export const LoanTypeSchema = z.enum(['NON_QM', 'DSCR', 'BANK_STATEMENT', 'ASSET_QUALIFIER', 'FOREIGN_NATIONAL', 'INVESTOR_DTI']);
export type LoanType = z.infer<typeof LoanTypeSchema>;

export const LoanStatusSchema = z.enum(['PENDING', 'UNDER_REVIEW', 'APPROVED', 'DECLINED', 'FUNDED', 'CANCELLED']);
export type LoanStatus = z.infer<typeof LoanStatusSchema>;

export const LoanApplicationSchema = z.object({
  id: z.string().uuid(),
  loanNumber: z.string(),
  borrowerName: z.string(),
  borrowerEmail: z.string().email(),
  borrowerPhone: z.string(),
  loanAmount: z.number().positive(),
  loanType: LoanTypeSchema,
  status: LoanStatusSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type LoanApplication = z.infer<typeof LoanApplicationSchema>;

// Fraud Analysis Schema
export const FraudIndicatorSchema = z.object({
  type: z.string(),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  description: z.string(),
  confidence: z.number().min(0).max(1),
  evidence: z.record(z.any()).optional(),
});

export type FraudIndicator = z.infer<typeof FraudIndicatorSchema>;

export const FraudAnalysisSchema = z.object({
  id: z.string().uuid(),
  loanApplicationId: z.string().uuid(),
  riskScore: z.number().min(0).max(100),
  riskLevel: RiskLevelSchema,
  indicators: z.array(FraudIndicatorSchema),
  findings: z.array(z.record(z.any())),
  recommendations: z.array(z.string()),
  analyzedAt: z.date(),
});

export type FraudAnalysis = z.infer<typeof FraudAnalysisSchema>;

// Investigation Schema
export const InvestigationStatusSchema = z.enum(['OPEN', 'IN_PROGRESS', 'PENDING_REVIEW', 'CLOSED']);
export type InvestigationStatus = z.infer<typeof InvestigationStatusSchema>;

export const InvestigationPrioritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
export type InvestigationPriority = z.infer<typeof InvestigationPrioritySchema>;

export const FraudInvestigationSchema = z.object({
  id: z.string().uuid(),
  caseNumber: z.string(),
  title: z.string(),
  description: z.string(),
  priority: InvestigationPrioritySchema,
  status: InvestigationStatusSchema,
  assignedTo: z.string().uuid(),
  entitiesInvolved: z.array(z.string().uuid()),
  createdAt: z.date(),
  updatedAt: z.date(),
  closedAt: z.date().optional(),
});

export type FraudInvestigation = z.infer<typeof FraudInvestigationSchema>;

// Agent Types
export const AgentStatusSchema = z.enum(['idle', 'running', 'paused', 'error']);
export type AgentStatus = z.infer<typeof AgentStatusSchema>;

export const AgentActivitySchema = z.object({
  id: z.string(),
  agentId: z.string(),
  type: z.string(),
  description: z.string(),
  timestamp: z.date(),
  metadata: z.record(z.any()).optional(),
});

export type AgentActivity = z.infer<typeof AgentActivitySchema>;

// API Response Types
export const ApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    data: dataSchema.optional(),
    error: z.string().optional(),
    message: z.string().optional(),
  });

export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};
