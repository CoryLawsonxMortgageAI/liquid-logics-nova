import { z } from 'zod';
import { router, protectedProcedure } from '../trpc.js';
import { prisma } from '../../database/prisma.js';

export const dashboardRouter = router({
  // Get main dashboard stats
  getStats: protectedProcedure
    .query(async () => {
      const [
        totalLoans,
        loansByStatus,
        fraudAnalyses,
        highRiskLoans,
        investigations,
        recentActivity,
      ] = await Promise.all([
        prisma.loanApplication.count(),
        prisma.loanApplication.groupBy({
          by: ['status'],
          _count: { id: true },
        }),
        prisma.fraudAnalysis.count(),
        prisma.fraudAnalysis.count({
          where: { riskScore: { gte: 70 } },
        }),
        prisma.fraudInvestigation.count({
          where: { status: { in: ['OPEN', 'IN_PROGRESS'] } },
        }),
        prisma.auditLog.findMany({
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            user: {
              select: { firstName: true, lastName: true },
            },
          },
        }),
      ]);
      
      return {
        totalLoans,
        loansByStatus,
        fraudAnalyses,
        highRiskLoans,
        investigations,
        recentActivity,
      };
    }),
  
  // Get fraud heatmap data
  getFraudHeatmap: protectedProcedure
    .input(z.object({
      startDate: z.date().optional(),
      endDate: z.date().optional(),
    }).optional())
    .query(async ({ input }) => {
      const startDate = input?.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const endDate = input?.endDate || new Date();
      
      const analyses = await prisma.fraudAnalysis.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        include: {
          loanApplication: {
            select: {
              property: {
                select: { state: true, city: true },
              },
            },
          },
        },
      });
      
      // Aggregate by location
      const heatmapData = analyses.reduce((acc: Record<string, { count: number; avgRisk: number; total: number }>, analysis: { loanApplication: { property: { state: string } | null } | null; riskScore: number }) => {
        const state = analysis.loanApplication?.property?.state;
        if (state) {
          if (!acc[state]) {
            acc[state] = { count: 0, avgRisk: 0, total: 0 };
          }
          acc[state].count++;
          acc[state].total += analysis.riskScore;
          acc[state].avgRisk = acc[state].total / acc[state].count;
        }
        return acc;
      }, {} as Record<string, { count: number; avgRisk: number; total: number }>);
      
      return {
        period: { startDate, endDate },
        heatmapData: Object.entries(heatmapData).map(([state, d]) => ({
          state,
          count: (d as { count: number; avgRisk: number; total: number }).count,
          avgRisk: Math.round((d as { count: number; avgRisk: number; total: number }).avgRisk * 100) / 100,
        })),
      };
    }),
  
  // Get agent activity stats
  getAgentStats: protectedProcedure
    .query(async () => {
      // This would integrate with agent manager
      return {
        activeAgents: 4,
        tasksCompleted: 1250,
        avgResponseTime: 2.3,
        successRate: 98.5,
      };
    }),
  
  // Get trend data
  getTrends: protectedProcedure
    .input(z.object({
      days: z.number().min(7).max(365).default(30),
    }))
    .query(async ({ input }) => {
      const startDate = new Date(Date.now() - input.days * 24 * 60 * 60 * 1000);
      
      const dailyStats = await prisma.$queryRaw<Array<{ date: Date; loan_count: number; avg_risk: number }>>`
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as loan_count,
          AVG(CASE WHEN fa.risk_score IS NOT NULL THEN fa.risk_score END) as avg_risk
        FROM loan_applications la
        LEFT JOIN fraud_analyses fa ON la.id = fa.loan_application_id
        WHERE la.created_at >= ${startDate}
        GROUP BY DATE(created_at)
        ORDER BY date ASC
      `;
      
      return {
        dailyStats,
      };
    }),
});
