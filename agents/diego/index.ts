import { BaseAgent, AgentResult, AgentTask, AgentMessage } from '../base-agent.js';
import { logger } from '../../server/lib/logger.js';
import { prisma } from '../../database/prisma.js';
import { NonQmFraudEngine } from '../../engines/fraud/non-qm-fraud-engine.js';

// DIEGO - Loan Intelligence and Underwriting Analysis Agent
class DiegoAgent extends BaseAgent {
  protected llmModel = 'claude-3-opus-20240229';
  private fraudEngine = new NonQmFraudEngine();
  
  constructor() {
    super({
      id: 'diego',
      name: 'DIEGO',
      type: 'loan_intelligence',
      capabilities: [
        'loan_analysis',
        'income_verification',
        'document_review',
        'risk_assessment',
        'underwriting_support',
        'bank_statement_analysis',
        'appraisal_review',
      ],
    });
  }
  
  public async execute(task: AgentTask): Promise<AgentResult> {
    const startTime = Date.now();
    this.status = 'running';
    this.lastActive = new Date();
    
    try {
      this.logActivity('TASK_START', `Starting task: ${task.task}`, {
        taskId: task.id,
        context: task.context,
      });
      
      let result: string;
      
      // Route to specific analysis type
      if (task.task.includes('analyze loan')) {
        const loanId = task.context?.loanId as string;
        result = await this.analyzeLoan(loanId);
      } else if (task.task.includes('bank statement')) {
        const documentId = task.context?.documentId as string;
        result = await this.analyzeBankStatement(documentId);
      } else if (task.task.includes('appraisal')) {
        const documentId = task.context?.documentId as string;
        result = await this.analyzeAppraisal(documentId);
      } else if (task.task.includes('income')) {
        const loanId = task.context?.loanId as string;
        result = await this.verifyIncome(loanId);
      } else {
        // General loan intelligence query
        result = await this.generalQuery(task.task, task.context);
      }
      
      this.addToMemory({
        id: task.id,
        role: 'assistant',
        content: result,
        timestamp: new Date(),
        metadata: { task: task.task },
      });
      
      this.logActivity('TASK_COMPLETE', `Completed task: ${task.task}`, {
        taskId: task.id,
        executionTime: Date.now() - startTime,
      });
      
      return {
        success: true,
        output: result,
        executionTime: Date.now() - startTime,
      };
    } catch (error) {
      this.status = 'error';
      logger.error(`DIEGO task failed: ${error instanceof Error ? error.message : 'Unknown error'} - Task: ${task.id}`);
      
      return {
        success: false,
        output: '',
        error: error instanceof Error ? error.message : 'Unknown error',
        executionTime: Date.now() - startTime,
      };
    } finally {
      this.status = 'idle';
    }
  }
  
  public async analyzeLoan(loanId: string): Promise<string> {
    this.logActivity('ANALYSIS', `Analyzing loan: ${loanId}`);
    
    const loan = await prisma.loanApplication.findUnique({
      where: { id: loanId },
      include: {
        property: true,
        documents: true,
        fraudAnalyses: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });
    
    if (!loan) {
      throw new Error(`Loan not found: ${loanId}`);
    }
    
    // Run fraud analysis
    const fraudAnalysis = await this.fraudEngine.analyzeLoanApplication(loanId);
    
    // Build analysis summary
    const analysis = {
      loanNumber: loan.loanNumber,
      borrower: loan.borrowerName,
      loanAmount: loan.loanAmount,
      loanType: loan.loanType,
      propertyAddress: `${loan.property.address}, ${loan.property.city}, ${loan.property.state}`,
      fraudRisk: {
        score: fraudAnalysis.riskScore,
        level: fraudAnalysis.riskLevel,
        indicators: fraudAnalysis.indicators.length,
      },
      documentStatus: {
        total: loan.documents.length,
        bankStatements: loan.documents.filter((d: { documentType: string }) => d.documentType === 'BANK_STATEMENT').length,
        appraisals: loan.documents.filter((d: { documentType: string }) => d.documentType === 'APPRAISAL').length,
      },
      recommendations: fraudAnalysis.recommendations,
    };
    
    return JSON.stringify(analysis, null, 2);
  }
  
  public async analyzeBankStatement(documentId: string): Promise<string> {
    this.logActivity('ANALYSIS', `Analyzing bank statement: ${documentId}`);
    
    const document = await prisma.loanDocument.findUnique({
      where: { id: documentId },
    });
    
    if (!document) {
      throw new Error(`Document not found: ${documentId}`);
    }
    
    // Simulate bank statement analysis
    const analysis = {
      documentId,
      accountHolder: 'Extracted from OCR',
      period: 'Last 2 months',
      anomalies: [
        'Large cash deposits detected',
        'Round number transactions',
      ],
      depositPatterns: {
        regularDeposits: true,
        avgMonthlyDeposit: 12500,
        nsfFees: 0,
      },
      fraudIndicators: [
        {
          type: 'LARGE_CASH_DEPOSIT',
          severity: 'medium',
          description: 'Unusually large cash deposits without clear source',
        },
      ],
      confidence: 0.85,
    };
    
    // Save to database
    await prisma.bankStatementIntelligence.create({
      data: {
        documentId,
        anomalies: analysis.anomalies,
        depositPatterns: analysis.depositPatterns,
        fraudIndicators: analysis.fraudIndicators,
        confidenceScore: analysis.confidence,
      },
    });
    
    return JSON.stringify(analysis, null, 2);
  }
  
  public async analyzeAppraisal(documentId: string): Promise<string> {
    this.logActivity('ANALYSIS', `Analyzing appraisal: ${documentId}`);
    
    const document = await prisma.loanDocument.findUnique({
      where: { id: documentId },
      include: {
        loanApplication: {
          include: {
            property: true,
          },
        },
      },
    });
    
    if (!document) {
      throw new Error(`Document not found: ${documentId}`);
    }
    
    // Simulate appraisal analysis
    const analysis = {
      documentId,
      propertyAddress: `${document.loanApplication.property.address}`,
      estimatedValue: 750000,
      comparableSales: [
        { address: '123 Similar St', price: 745000, date: '2024-01-15' },
        { address: '456 Comparable Ave', price: 755000, date: '2024-02-01' },
      ],
      redFlags: [
        {
          type: 'COMPS_DISTANCE',
          severity: 'low',
          description: 'Comparable properties are 2+ miles away',
        },
      ],
      confidence: 0.78,
    };
    
    return JSON.stringify(analysis, null, 2);
  }
  
  public async verifyIncome(loanId: string): Promise<string> {
    this.logActivity('VERIFICATION', `Verifying income for loan: ${loanId}`);
    
    // Simulate income verification
    const verification = {
      loanId,
      status: 'verified',
      sources: [
        { type: 'W2', amount: 120000, verified: true },
        { type: 'BANK_STATEMENT', amount: 12500, verified: true },
      ],
      debtToIncome: 0.42,
      recommendations: [
        'Income appears consistent across documents',
        'Self-employment income requires additional verification',
      ],
    };
    
    return JSON.stringify(verification, null, 2);
  }
  
  private async generalQuery(query: string, context?: Record<string, unknown>): Promise<string> {
    const messages: AgentMessage[] = [
      {
        id: 'system',
        role: 'system',
        content: `You are DIEGO, a loan intelligence and underwriting analysis AI. 
        You specialize in Non-QM mortgage analysis, fraud detection, and underwriting support.
        Provide detailed, professional analysis with specific recommendations.`,
        timestamp: new Date(),
      },
      ...this.memory.slice(-5),
      {
        id: 'user',
        role: 'user',
        content: query,
        timestamp: new Date(),
        metadata: context,
      },
    ];
    
    return this.callLLM(messages);
  }
}

export const diegoAgent = new DiegoAgent();
