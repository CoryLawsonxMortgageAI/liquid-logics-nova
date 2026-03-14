import { z } from 'zod';
import { router, analystProcedure } from '../trpc.js';
import { NonQmFraudEngine } from '../../engines/fraud/non-qm-fraud-engine.js';
import { prisma } from '../../database/prisma.js';
// import { TRPCError } from '@trpc/server';

const fraudEngine = new NonQmFraudEngine();

export const fraudRouter = router({
  // Analyze loan application for fraud
  analyzeApplication: analystProcedure
    .input(z.object({
      loanApplicationId: z.string().uuid(),
    }))
    .mutation(async ({ input, ctx }) => {
      const analysis = await fraudEngine.analyzeLoanApplication(input.loanApplicationId);
      
      // Save analysis to database
      const saved = await prisma.fraudAnalysis.create({
        data: {
          loanApplicationId: input.loanApplicationId,
          riskScore: analysis.riskScore,
          findings: analysis.findings,
          indicators: analysis.indicators,
          analyzedBy: ctx.user.id,
        },
      });
      
      return {
        id: saved.id,
        riskScore: analysis.riskScore,
        riskLevel: analysis.riskLevel,
        findings: analysis.findings,
        indicators: analysis.indicators,
        recommendations: analysis.recommendations,
      };
    }),
  
  // Get fraud analysis history
  getAnalysisHistory: analystProcedure
    .input(z.object({
      loanApplicationId: z.string().uuid(),
    }))
    .query(async ({ input }) => {
      const analyses = await prisma.fraudAnalysis.findMany({
        where: { loanApplicationId: input.loanApplicationId },
        orderBy: { createdAt: 'desc' },
        include: {
          analyzedByUser: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
        },
      });
      
      return analyses;
    }),
  
  // List fraud patterns
  getFraudPatterns: analystProcedure
    .query(async () => {
      return fraudEngine.getFraudPatterns();
    }),
  
  // Get fraud statistics
  getStatistics: analystProcedure
    .input(z.object({
      startDate: z.date().optional(),
      endDate: z.date().optional(),
    }).optional())
    .query(async ({ input }) => {
      const startDate = input?.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const endDate = input?.endDate || new Date();
      
      const stats = await prisma.fraudAnalysis.groupBy({
        by: ['riskLevel'],
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        _count: {
          id: true,
        },
        _avg: {
          riskScore: true,
        },
      });
      
      return {
        period: { startDate, endDate },
        breakdown: stats,
      };
    }),
});
