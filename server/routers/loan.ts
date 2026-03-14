import { z } from 'zod';
import { router, analystProcedure } from '../trpc.js';
import { prisma } from '../../database/prisma.js';
import { diegoAgent } from '../../agents/diego/index.js';

export const loanRouter = router({
  // List loan applications
  list: analystProcedure
    .input(z.object({
      status: z.enum(['PENDING', 'UNDER_REVIEW', 'APPROVED', 'DECLINED', 'FUNDED']).optional(),
      borrowerName: z.string().optional(),
      loanNumber: z.string().optional(),
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
    }))
    .query(async ({ input }) => {
      const where: any = {};
      
      if (input.status) where.status = input.status;
      if (input.borrowerName) {
        where.borrowerName = { contains: input.borrowerName, mode: 'insensitive' };
      }
      if (input.loanNumber) {
        where.loanNumber = { contains: input.loanNumber };
      }
      
      const [loans, total] = await Promise.all([
        prisma.loanApplication.findMany({
          where,
          include: {
            fraudAnalyses: {
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
          },
          orderBy: { createdAt: 'desc' },
          take: input.limit,
          skip: input.offset,
        }),
        prisma.loanApplication.count({ where }),
      ]);
      
      return { loans, total };
    }),
  
  // Get loan details
  getById: analystProcedure
    .input(z.object({
      id: z.string().uuid(),
    }))
    .query(async ({ input }) => {
      const loan = await prisma.loanApplication.findUnique({
        where: { id: input.id },
        include: {
          borrower: true,
          property: true,
          fraudAnalyses: {
            include: {
              analyzedByUser: {
                select: { firstName: true, lastName: true },
              },
            },
            orderBy: { createdAt: 'desc' },
          },
          documents: true,
        },
      });
      
      return loan;
    }),
  
  // Create loan application
  create: analystProcedure
    .input(z.object({
      loanNumber: z.string(),
      borrowerName: z.string(),
      borrowerEmail: z.string().email(),
      borrowerPhone: z.string(),
      loanAmount: z.number().positive(),
      loanType: z.enum(['NON_QM', 'DSCR', 'BANK_STATEMENT', 'ASSET_QUALIFIER']),
      propertyAddress: z.string(),
      propertyCity: z.string(),
      propertyState: z.string(),
      propertyZip: z.string(),
      propertyType: z.enum(['SINGLE_FAMILY', 'MULTI_FAMILY', 'CONDO', 'TOWNHOUSE', 'COMMERCIAL']),
    }))
    .mutation(async ({ input, ctx }) => {
      const loan = await prisma.loanApplication.create({
        data: {
          loanNumber: input.loanNumber,
          borrowerName: input.borrowerName,
          borrowerEmail: input.borrowerEmail,
          borrowerPhone: input.borrowerPhone,
          loanAmount: input.loanAmount,
          loanType: input.loanType,
          status: 'PENDING',
          createdBy: ctx.user.id,
          property: {
            create: {
              address: input.propertyAddress,
              city: input.propertyCity,
              state: input.propertyState,
              zipCode: input.propertyZip,
              propertyType: input.propertyType,
            },
          },
        },
      });
      
      // Trigger DIEGO analysis
      await diegoAgent.analyzeLoan(loan.id);
      
      return loan;
    }),
  
  // Upload document
  uploadDocument: analystProcedure
    .input(z.object({
      loanApplicationId: z.string().uuid(),
      documentType: z.enum(['BANK_STATEMENT', 'TAX_RETURN', 'W2', 'PAYSTUB', 'ID_VERIFICATION', 'APPRAISAL', 'TITLE_REPORT']),
      fileName: z.string(),
      fileUrl: z.string().url(),
      metadata: z.record(z.any()).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const document = await prisma.loanDocument.create({
        data: {
          loanApplicationId: input.loanApplicationId,
          documentType: input.documentType,
          fileName: input.fileName,
          fileUrl: input.fileUrl,
          metadata: input.metadata || {},
          uploadedBy: ctx.user.id,
        },
      });
      
      // Trigger document analysis based on type
      if (input.documentType === 'BANK_STATEMENT') {
        await diegoAgent.analyzeBankStatement(document.id);
      } else if (input.documentType === 'APPRAISAL') {
        await diegoAgent.analyzeAppraisal(document.id);
      }
      
      return document;
    }),
});
