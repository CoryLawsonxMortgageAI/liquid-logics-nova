import { logger } from '../../server/lib/logger.js';
import { prisma } from '../../database/prisma.js';

export interface InvestigationReport {
  id: string;
  investigationId: string;
  reportType: 'SUMMARY' | 'DETAILED' | 'REGULATORY';
  generatedAt: Date;
  content: InvestigationReportContent;
}

export interface InvestigationReportContent {
  summary: string;
  findings: InvestigationFinding[];
  evidence: EvidenceSummary[];
  timeline: TimelineEvent[];
  recommendations: string[];
  riskAssessment: RiskAssessment;
  regulatoryFlags?: RegulatoryFlag[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

export interface InvestigationFinding {
  id: string;
  category: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  supportingEvidence: string[];
}

export interface EvidenceSummary {
  id: string;
  type: string;
  title: string;
  relevance: string;
  dateCollected: Date;
}

export interface TimelineEvent {
  date: Date;
  event: string;
  actors: string[];
  significance: string;
}

export interface RiskAssessment {
  overallRisk: string;
  fraudLikelihood: number;
  financialExposure: number;
  reputationalRisk: string;
}

export interface RegulatoryFlag {
  regulation: string;
  requirement: string;
  status: 'compliant' | 'non_compliant' | 'under_review';
  notes: string;
}

export class FraudInvestigationManager {
  
  public async generateReport(
    investigationId: string,
    reportType: 'SUMMARY' | 'DETAILED' | 'REGULATORY'
  ): Promise<InvestigationReport> {
    logger.info(`Generating ${reportType} report for investigation: ${investigationId}`);
    
    const investigation = await prisma.fraudInvestigation.findUnique({
      where: { id: investigationId },
      include: {
        assignedToUser: true,
        evidence: true,
        timeline: true,
        loanApplication: {
          include: {
            property: true,
            fraudAnalyses: {
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
          },
        },
      },
    });
    
    if (!investigation) {
      throw new Error(`Investigation not found: ${investigationId}`);
    }
    
    const content = await this.buildReportContent(investigation, reportType);
    
    const report: InvestigationReport = {
      id: `report_${Date.now()}`,
      investigationId,
      reportType,
      generatedAt: new Date(),
      content,
    };
    
    logger.info(`Report generated: ${report.id}`);
    
    return report;
  }
  
  private async buildReportContent(
    investigation: any,
    reportType: string
  ): Promise<InvestigationReportContent> {
    const findings = await this.compileFindings(investigation);
    const evidence = this.summarizeEvidence(investigation.evidence);
    const timeline = this.buildTimeline(investigation.timeline);
    const riskAssessment = this.assessRisk(investigation);
    
    const content: InvestigationReportContent = {
      summary: this.generateSummary(investigation, findings),
      findings,
      evidence,
      timeline,
      recommendations: this.generateRecommendations(investigation, findings),
      riskAssessment,
    };
    
    if (reportType === 'REGULATORY') {
      content.regulatoryFlags = this.identifyRegulatoryFlags(investigation, findings);
    }
    
    return content;
  }
  
  private async compileFindings(investigation: any): Promise<InvestigationFinding[]> {
    const findings: InvestigationFinding[] = [];
    
    // Analyze fraud analysis results
    if (investigation.loanApplication?.fraudAnalyses?.[0]) {
      const fraudAnalysis = investigation.loanApplication.fraudAnalyses[0];
      
      findings.push({
        id: `finding_${Date.now()}_1`,
        category: 'FRAUD_ANALYSIS',
        description: `Fraud risk assessment indicates ${fraudAnalysis.riskLevel} risk level with score of ${fraudAnalysis.riskScore}/100`,
        severity: this.mapRiskLevelToSeverity(fraudAnalysis.riskLevel),
        supportingEvidence: investigation.evidence
          .filter((e: any) => e.evidenceType === 'ANALYSIS')
          .map((e: any) => e.id),
      });
      
      // Add specific indicator findings
      for (const indicator of fraudAnalysis.indicators || []) {
        findings.push({
          id: `finding_${Date.now()}_${indicator.type}`,
          category: 'FRAUD_INDICATOR',
          description: indicator.description || `${indicator.type} detected`,
          severity: indicator.severity || 'medium',
          supportingEvidence: [],
        });
      }
    }
    
    // Analyze evidence
    const documentEvidence = investigation.evidence.filter((e: any) => e.evidenceType === 'DOCUMENT');
    if (documentEvidence.length > 0) {
      findings.push({
        id: `finding_${Date.now()}_docs`,
        category: 'DOCUMENTATION',
        description: `${documentEvidence.length} documents collected and reviewed`,
        severity: 'low',
        supportingEvidence: documentEvidence.map((e: any) => e.id),
      });
    }
    
    return findings;
  }
  
  private mapRiskLevelToSeverity(riskLevel: string): 'low' | 'medium' | 'high' | 'critical' {
    switch (riskLevel) {
      case 'CRITICAL': return 'critical';
      case 'HIGH': return 'high';
      case 'MEDIUM': return 'medium';
      default: return 'low';
    }
  }
  
  private summarizeEvidence(evidence: any[]): EvidenceSummary[] {
    return evidence.map((e: any) => ({
      id: e.id,
      type: e.evidenceType,
      title: e.title,
      relevance: this.assessRelevance(e),
      dateCollected: e.createdAt,
    }));
  }
  
  private assessRelevance(evidence: any): string {
    // Simple relevance assessment
    if (evidence.evidenceType === 'FINANCIAL_RECORD') return 'high';
    if (evidence.evidenceType === 'DOCUMENT') return 'medium';
    return 'low';
  }
  
  private buildTimeline(timelineEvents: any[]): TimelineEvent[] {
    return timelineEvents.map((e: any) => ({
      date: e.occurredAt,
      event: e.description,
      actors: e.metadata?.actors || [],
      significance: e.metadata?.significance || 'routine',
    }));
  }
  
  private assessRisk(investigation: any): RiskAssessment {
    const fraudAnalysis = investigation.loanApplication?.fraudAnalyses?.[0];
    const riskScore = fraudAnalysis?.riskScore || 0;
    
    return {
      overallRisk: fraudAnalysis?.riskLevel || 'UNKNOWN',
      fraudLikelihood: riskScore / 100,
      financialExposure: Number(investigation.loanApplication?.loanAmount) || 0,
      reputationalRisk: riskScore > 70 ? 'HIGH' : riskScore > 40 ? 'MEDIUM' : 'LOW',
    };
  }
  
  private generateSummary(investigation: any, findings: InvestigationFinding[]): string {
    const criticalCount = findings.filter(f => f.severity === 'critical').length;
    const highCount = findings.filter(f => f.severity === 'high').length;
    
    return `Investigation ${investigation.caseNumber} for loan ${investigation.loanApplication?.loanNumber || 'N/A'}: ` +
      `${findings.length} findings identified, including ${criticalCount} critical and ${highCount} high severity items. ` +
      `Current status: ${investigation.status}. Assigned to: ${investigation.assignedToUser?.firstName} ${investigation.assignedToUser?.lastName}.`;
  }
  
  private generateRecommendations(investigation: any, findings: InvestigationFinding[]): string[] {
    const recommendations: string[] = [];
    
    const hasCriticalFindings = findings.some(f => f.severity === 'critical');
    const hasHighRisk = investigation.loanApplication?.fraudAnalyses?.[0]?.riskLevel === 'HIGH' ||
                       investigation.loanApplication?.fraudAnalyses?.[0]?.riskLevel === 'CRITICAL';
    
    if (hasCriticalFindings || hasHighRisk) {
      recommendations.push('IMMEDIATE: Suspend all loan processing activities pending investigation completion');
      recommendations.push('IMMEDIATE: Notify compliance and legal departments');
      recommendations.push('Conduct comprehensive background check on all involved parties');
    }
    
    if (findings.some(f => f.category === 'FRAUD_INDICATOR')) {
      recommendations.push('Engage third-party fraud investigation firm for independent assessment');
      recommendations.push('Request additional documentation from borrower to address specific indicators');
    }
    
    if (investigation.status === 'OPEN') {
      recommendations.push('Establish investigation timeline with specific milestones');
      recommendations.push('Schedule regular status updates with stakeholders');
    }
    
    recommendations.push('Document all findings in accordance with regulatory requirements');
    recommendations.push('Prepare SAR filing if fraud is confirmed');
    
    return recommendations;
  }
  
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private identifyRegulatoryFlags(_investigation: any, findings: InvestigationFinding[]): RegulatoryFlag[] {
    const flags: RegulatoryFlag[] = [];
    
    // BSA/AML compliance
    flags.push({
      regulation: 'BSA/AML',
      requirement: 'Suspicious Activity Report (SAR) Filing',
      status: findings.some(f => f.severity === 'critical' || f.severity === 'high') ? 'non_compliant' : 'compliant',
      notes: 'SAR filing required if fraud is confirmed',
    });
    
    // Fair Lending
    flags.push({
      regulation: 'ECOA/Fair Lending',
      requirement: 'Non-discriminatory underwriting',
      status: 'compliant',
      notes: 'No evidence of discriminatory practices identified',
    });
    
    // TILA/RESPA
    flags.push({
      regulation: 'TRID',
      requirement: 'Accurate disclosure of loan terms',
      status: 'under_review',
      notes: 'Verify all disclosures were provided accurately',
    });
    
    return flags;
  }
  
  public async assignInvestigation(investigationId: string, userId: string): Promise<void> {
    logger.info(`Assigning investigation ${investigationId} to user ${userId}`);
    
    await prisma.fraudInvestigation.update({
      where: { id: investigationId },
      data: { assignedTo: userId },
    });
  }
  
  public async addTimelineEvent(
    investigationId: string,
    event: { description: string; occurredAt: Date; metadata?: any },
    userId: string
  ): Promise<void> {
    logger.info(`Adding timeline event to investigation ${investigationId}`);
    
    await prisma.investigationTimeline.create({
      data: {
        investigationId,
        eventType: 'MANUAL_ENTRY',
        description: event.description,
        occurredAt: event.occurredAt,
        metadata: event.metadata || {},
        createdBy: userId,
      },
    });
  }
  
  public async calculateInvestigationMetrics(investigationId: string): Promise<any> {
    const investigation = await prisma.fraudInvestigation.findUnique({
      where: { id: investigationId },
      include: {
        evidence: true,
        timeline: true,
      },
    });
    
    if (!investigation) {
      throw new Error(`Investigation not found: ${investigationId}`);
    }
    
    const createdAt = new Date(investigation.createdAt);
    const now = new Date();
    const daysOpen = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
    
    return {
      daysOpen,
      evidenceCount: investigation.evidence.length,
      timelineEvents: investigation.timeline.length,
      status: investigation.status,
      priority: investigation.priority,
    };
  }
}
