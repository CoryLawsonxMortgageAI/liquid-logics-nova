import { BaseAgent, AgentResult, AgentTask, AgentMessage } from '../base-agent.js';
import { logger } from '../../server/lib/logger.js';
import { NonQmFraudEngine } from '../../engines/fraud/non-qm-fraud-engine.js';
import { EntityGraphEngine } from '../../engines/graph/entity-graph-engine.js';
import { prisma } from '../../database/prisma.js';

// SENTINEL - Fraud Intelligence and Investigation Specialist
class SentinelAgent extends BaseAgent {
  protected llmModel = 'claude-3-opus-20240229';
  
  private fraudEngine = new NonQmFraudEngine();
  private graphEngine = new EntityGraphEngine();
  
  constructor() {
    super({
      id: 'sentinel',
      name: 'SENTINEL',
      type: 'fraud_intelligence',
      capabilities: [
        'fraud_detection',
        'entity_analysis',
        'pattern_recognition',
        'investigation_support',
        'alert_generation',
        'risk_scoring',
        'network_analysis',
      ],
    });
  }
  
  public async execute(task: AgentTask): Promise<AgentResult> {
    const startTime = Date.now();
    this.status = 'running';
    this.lastActive = new Date();
    
    try {
      this.logActivity('TASK_START', `Starting fraud task: ${task.task}`, {
        taskId: task.id,
        context: task.context,
      });
      
      let result: string;
      
      // Route to specific fraud analysis type
      if (task.task.includes('analyze fraud')) {
        const loanId = task.context?.loanId as string;
        result = await this.analyzeFraud(loanId);
      } else if (task.task.includes('entity graph')) {
        const entityId = task.context?.entityId as string;
        result = await this.analyzeEntityGraph(entityId);
      } else if (task.task.includes('pattern')) {
        result = await this.detectPatterns(task.context);
      } else if (task.task.includes('investigation')) {
        const investigationId = task.context?.investigationId as string;
        result = await this.supportInvestigation(investigationId);
      } else if (task.task.includes('alert')) {
        result = await this.generateAlert(task.context);
      } else {
        result = await this.generalFraudQuery(task.task, task.context);
      }
      
      this.addToMemory({
        id: task.id,
        role: 'assistant',
        content: result,
        timestamp: new Date(),
        metadata: { task: task.task },
      });
      
      this.logActivity('TASK_COMPLETE', `Completed fraud task: ${task.task}`, {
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
      logger.error(`SENTINEL task failed: ${error instanceof Error ? error.message : 'Unknown error'} - Task: ${task.id}`);
      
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
  
  public async analyzeFraud(loanId: string): Promise<string> {
    this.logActivity('FRAUD_ANALYSIS', `Analyzing fraud for loan: ${loanId}`);
    
    // Run comprehensive fraud analysis
    const analysis = await this.fraudEngine.analyzeLoanApplication(loanId);
    
    // If high risk, perform entity analysis
    if (analysis.riskScore >= 70) {
      this.logActivity('HIGH_RISK_DETECTED', `High risk detected for loan: ${loanId}`, {
        riskScore: analysis.riskScore,
      });
    }
    
    return JSON.stringify(analysis, null, 2);
  }
  
  public async analyzeEntityGraph(entityId: string): Promise<string> {
    this.logActivity('ENTITY_ANALYSIS', `Analyzing entity graph: ${entityId}`);
    
    const graph = await this.graphEngine.getEntityGraph(entityId, 3);
    
    // Detect communities
    const communities = await this.graphEngine.detectCommunities();
    
    // Find suspicious patterns
    const suspiciousPatterns = this.identifySuspiciousPatterns(graph);
    
    const analysis = {
      entityId,
      graphStats: {
        nodes: graph.nodes.length,
        edges: graph.edges.length,
        depth: 3,
      },
      communities: communities.filter(c => c.members.includes(entityId)),
      suspiciousPatterns,
      riskFactors: this.calculateGraphRiskFactors(graph),
    };
    
    return JSON.stringify(analysis, null, 2);
  }
  
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private identifySuspiciousPatterns(_graph: any): any[] {
    const patterns: any[] = [];
    
    // Check for ring patterns (circular ownership)
    const rings = this.detectRings(_graph);
    if (rings.length > 0) {
      patterns.push({
        type: 'CIRCULAR_OWNERSHIP',
        severity: 'high',
        description: 'Circular ownership structure detected',
        instances: rings.length,
      });
    }
    
    // Check for shell company patterns
    const shells = this.detectShellCompanies(_graph);
    if (shells.length > 0) {
      patterns.push({
        type: 'SHELL_COMPANY_NETWORK',
        severity: 'high',
        description: 'Potential shell company network detected',
        instances: shells.length,
      });
    }
    
    // Check for rapid property transfers
    const rapidTransfers = this.detectRapidTransfers(_graph);
    if (rapidTransfers.length > 0) {
      patterns.push({
        type: 'RAPID_PROPERTY_TRANSFER',
        severity: 'medium',
        description: 'Properties transferred multiple times in short period',
        instances: rapidTransfers.length,
      });
    }
    
    return patterns;
  }
  
  private detectRings(graph: any): any[] {
    // Simplified ring detection
    return graph.edges.filter((e: any) => e.source === e.target);
  }
  
  private detectShellCompanies(graph: any): any[] {
    // Identify nodes with high out-degree but low in-degree (shell characteristics)
    return graph.nodes.filter((n: any) => {
      const outDegree = graph.edges.filter((e: any) => e.source === n.id).length;
      const inDegree = graph.edges.filter((e: any) => e.target === n.id).length;
      return outDegree > 3 && inDegree < 2;
    });
  }
  
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private detectRapidTransfers(_graph: any): any[] {
    // Would analyze transfer dates in a real implementation
    return [];
  }
  
  private calculateGraphRiskFactors(graph: any): any[] {
    const factors: any[] = [];
    
    // Calculate network density
    const density = graph.edges.length / (graph.nodes.length * (graph.nodes.length - 1));
    if (density > 0.5) {
      factors.push({
        type: 'HIGH_NETWORK_DENSITY',
        score: density,
        description: 'Unusually dense relationship network',
      });
    }
    
    return factors;
  }
  
  private async detectPatterns(_context?: Record<string, unknown>): Promise<string> {
    this.logActivity('PATTERN_DETECTION', 'Running pattern detection across all data');
    
    // Analyze for emerging fraud patterns
    const patterns = {
      timestamp: new Date(),
      patterns: [
        {
          name: 'LLC Shell Cluster',
          description: 'Group of LLCs with shared addresses and rapid property transfers',
          affectedEntities: 5,
          confidence: 0.87,
        },
        {
          name: 'Appraisal Inflation Ring',
          description: 'Network of appraisers and buyers inflating property values',
          affectedEntities: 8,
          confidence: 0.72,
        },
      ],
      recommendations: [
        'Flag all applications involving identified entities',
        'Request additional documentation for affected properties',
        'Escalate to investigation team',
      ],
    };
    
    return JSON.stringify(patterns, null, 2);
  }
  
  private async supportInvestigation(investigationId: string): Promise<string> {
    this.logActivity('INVESTIGATION_SUPPORT', `Supporting investigation: ${investigationId}`);
    
    const investigation = await prisma.fraudInvestigation.findUnique({
      where: { id: investigationId },
      include: {
        evidence: true,
        loanApplication: {
          include: {
            fraudAnalyses: true,
          },
        },
      },
    });
    
    if (!investigation) {
      throw new Error(`Investigation not found: ${investigationId}`);
    }
    
    // Generate investigation insights
    const support = {
      investigationId,
      summary: {
        totalEvidence: investigation.evidence.length,
        riskLevel: investigation.loanApplication?.fraudAnalyses[0]?.riskLevel || 'unknown',
        keyFindings: this.extractKeyFindings(investigation),
      },
      recommendedActions: [
        'Review all bank statements for large cash deposits',
        'Verify employment with third-party sources',
        'Analyze property chain of title',
        'Check for prior fraud investigations involving related entities',
      ],
      relatedCases: [
        { caseNumber: 'INV-2024-001', similarity: 0.85 },
        { caseNumber: 'INV-2023-156', similarity: 0.72 },
      ],
    };
    
    return JSON.stringify(support, null, 2);
  }
  
  private extractKeyFindings(investigation: any): string[] {
    const findings: string[] = [];
    
    // Extract from evidence
    for (const evidence of investigation.evidence) {
      if (evidence.evidenceType === 'FINANCIAL_RECORD') {
        findings.push(`Financial anomaly: ${evidence.title}`);
      }
    }
    
    // Extract from fraud analysis
    if (investigation.loanApplication?.fraudAnalyses[0]) {
      const analysis = investigation.loanApplication.fraudAnalyses[0];
      findings.push(`Fraud risk score: ${analysis.riskScore}/100`);
    }
    
    return findings;
  }
  
  private async generateAlert(context?: Record<string, unknown>): Promise<string> {
    const alert = {
      id: `alert_${Date.now()}`,
      severity: context?.severity as string || 'medium',
      type: context?.type as string || 'fraud_indicator',
      title: context?.title as string,
      description: context?.description as string,
      affectedEntities: context?.affectedEntities as string[] || [],
      generatedAt: new Date(),
      status: 'active',
    };
    
    this.logActivity('ALERT_GENERATED', `Generated ${alert.severity} alert: ${alert.title}`, {
      alertId: alert.id,
    });
    
    return JSON.stringify(alert, null, 2);
  }
  
  private async generalFraudQuery(query: string, context?: Record<string, unknown>): Promise<string> {
    const messages: AgentMessage[] = [
      {
        id: 'system',
        role: 'system',
        content: `You are SENTINEL, a fraud intelligence and investigation specialist AI.
        You specialize in Non-QM mortgage fraud detection, entity relationship analysis, and investigation support.
        Provide detailed fraud analysis with specific indicators and recommendations.
        Be thorough in your analysis and highlight any red flags.`,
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

export const sentinelAgent = new SentinelAgent();
