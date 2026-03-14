import { z } from 'zod';
import { router, analystProcedure } from '../trpc.js';
import { FraudInvestigationManager } from '../../engines/investigation/fraud-investigation-manager.js';
import { prisma } from '../../database/prisma.js';

const investigationManager = new FraudInvestigationManager();

export const investigationRouter = router({
  // Create new investigation
  create: analystProcedure
    .input(z.object({
      title: z.string(),
      description: z.string(),
      priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
      loanApplicationId: z.string().uuid().optional(),
      entityIds: z.array(z.string().uuid()).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const investigation = await prisma.fraudInvestigation.create({
        data: {
          title: input.title,
          description: input.description,
          priority: input.priority,
          status: 'OPEN',
          loanApplicationId: input.loanApplicationId,
          assignedTo: ctx.user.id,
          entitiesInvolved: input.entityIds || [],
        },
      });
      
      return investigation;
    }),
  
  // List investigations
  list: analystProcedure
    .input(z.object({
      status: z.enum(['OPEN', 'IN_PROGRESS', 'PENDING_REVIEW', 'CLOSED']).optional(),
      priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
      assignedToMe: z.boolean().default(false),
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
    }))
    .query(async ({ input, ctx }) => {
      const where: any = {};
      
      if (input.status) where.status = input.status;
      if (input.priority) where.priority = input.priority;
      if (input.assignedToMe) where.assignedTo = ctx.user.id;
      
      const [investigations, total] = await Promise.all([
        prisma.fraudInvestigation.findMany({
          where,
          include: {
            assignedToUser: {
              select: { firstName: true, lastName: true },
            },
            loanApplication: {
              select: { loanNumber: true, borrowerName: true },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: input.limit,
          skip: input.offset,
        }),
        prisma.fraudInvestigation.count({ where }),
      ]);
      
      return { investigations, total };
    }),
  
  // Get investigation details
  getById: analystProcedure
    .input(z.object({
      id: z.string().uuid(),
    }))
    .query(async ({ input }) => {
      const investigation = await prisma.fraudInvestigation.findUnique({
        where: { id: input.id },
        include: {
          assignedToUser: true,
          loanApplication: true,
          evidence: true,
          timeline: {
            orderBy: { occurredAt: 'desc' },
          },
        },
      });
      
      return investigation;
    }),
  
  // Update investigation status
  updateStatus: analystProcedure
    .input(z.object({
      id: z.string().uuid(),
      status: z.enum(['OPEN', 'IN_PROGRESS', 'PENDING_REVIEW', 'CLOSED']),
      findings: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const updateData: any = { status: input.status };
      
      if (input.findings) {
        updateData.findings = input.findings;
      }
      
      if (input.status === 'CLOSED') {
        updateData.closedAt = new Date();
        updateData.closedBy = ctx.user.id;
      }
      
      const investigation = await prisma.fraudInvestigation.update({
        where: { id: input.id },
        data: updateData,
      });
      
      return investigation;
    }),
  
  // Add evidence to investigation
  addEvidence: analystProcedure
    .input(z.object({
      investigationId: z.string().uuid(),
      evidenceType: z.enum(['DOCUMENT', 'COMMUNICATION', 'FINANCIAL_RECORD', 'PUBLIC_RECORD', 'ANALYSIS']),
      title: z.string(),
      description: z.string(),
      source: z.string(),
      metadata: z.record(z.any()).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const evidence = await prisma.investigationEvidence.create({
        data: {
          investigationId: input.investigationId,
          evidenceType: input.evidenceType,
          title: input.title,
          description: input.description,
          source: input.source,
          metadata: input.metadata || {},
          collectedBy: ctx.user.id,
        },
      });
      
      return evidence;
    }),
  
  // Generate investigation report
  generateReport: analystProcedure
    .input(z.object({
      investigationId: z.string().uuid(),
      reportType: z.enum(['SUMMARY', 'DETAILED', 'REGULATORY']),
    }))
    .mutation(async ({ input }) => {
      const report = await investigationManager.generateReport(
        input.investigationId,
        input.reportType
      );
      
      return report;
    }),
});
