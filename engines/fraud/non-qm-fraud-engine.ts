import { logger } from '../../server/lib/logger.js';
import { prisma } from '../../database/prisma.js';

export interface FraudIndicator {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  confidence: number;
  evidence?: Record<string, unknown>;
}

export interface FraudFinding {
  category: string;
  description: string;
  details: Record<string, unknown>;
}

export interface FraudAnalysisResult {
  loanApplicationId: string;
  riskScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  findings: FraudFinding[];
  indicators: FraudIndicator[];
  recommendations: string[];
  analyzedAt: Date;
}

export interface FraudPattern {
  id: string;
  name: string;
  description: string;
  indicators: string[];
  detectionMethod: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export class NonQmFraudEngine {
  private fraudPatterns: FraudPattern[] = [
    {
      id: 'llc-shell',
      name: 'LLC Shell Company Fraud',
      description: 'Detection of LLCs created solely for property transactions with no legitimate business purpose',
      indicators: ['recent_llc_formation', 'no_business_history', 'multiple_properties', 'nominee_officer'],
      detectionMethod: 'entity_analysis',
      severity: 'high',
    },
    {
      id: 'synthetic-identity',
      name: 'Synthetic Identity Fraud',
      description: 'Use of fabricated or manipulated identity information',
      indicators: ['mismatched_ssn', 'thin_credit_file', 'recent_address_history', 'inconsistent_documents'],
      detectionMethod: 'identity_verification',
      severity: 'critical',
    },
    {
      id: 'ghost-mortgage',
      name: 'Ghost Mortgage Scheme',
      description: 'Non-existent borrower or straw buyer obtaining mortgage',
      indicators: ['unreachable_borrower', 'po_box_address', 'nominee_signer', 'rapid_resale'],
      detectionMethod: 'borrower_verification',
      severity: 'critical',
    },
    {
      id: 'deed-manipulation',
      name: 'Deed Transfer Manipulation',
      description: 'Fraudulent transfers to obscure ownership or inflate values',
      indicators: ['quitclaim_transfers', 'below_market_sales', 'related_party_transfers', 'rapid_flipping'],
      detectionMethod: 'chain_of_title_analysis',
      severity: 'high',
    },
    {
      id: 'appraisal-inflation',
      name: 'Appraisal Inflation',
      description: 'Intentionally inflated property valuations',
      indicators: ['high_comp_adjustments', 'distant_comps', 'over_improvement_claims', 'appraiser_red_flags'],
      detectionMethod: 'appraisal_review',
      severity: 'high',
    },
    {
      id: 'straw-buyer',
      name: 'Straw Buyer Network',
      description: 'Use of third-party buyers to conceal true purchaser',
      indicators: ['income_mismatch', 'unrelated_occupants', 'purchase_for_another', 'funding_arrangements'],
      detectionMethod: 'transaction_analysis',
      severity: 'critical',
    },
    {
      id: 'bank-statement-fraud',
      name: 'Bank Statement Fraud',
      description: 'Altered or fabricated bank statements',
      indicators: ['inconsistent_fonts', 'rounded_amounts', 'missing_transactions', 'template_mismatch'],
      detectionMethod: 'document_forensics',
      severity: 'high',
    },
    {
      id: 'pl-manipulation',
      name: 'P&L Manipulation',
      description: 'Falsified profit and loss statements for self-employed borrowers',
      indicators: ['revenue_inflation', 'expense_deflation', 'industry_mismatch', 'trend_inconsistencies'],
      detectionMethod: 'financial_analysis',
      severity: 'medium',
    },
    {
      id: 'ghost-assets',
      name: 'Ghost Assets',
      description: 'Non-existent or inflated assets claimed on application',
      indicators: ['unverifiable_accounts', 'round_numbers', 'foreign_banks', 'recent_large_deposits'],
      detectionMethod: 'asset_verification',
      severity: 'high',
    },
    {
      id: 'foreclosure-auction',
      name: 'Foreclosure Auction Manipulation',
      description: 'Fraudulent schemes targeting foreclosure auctions',
      indicators: ['bid_rigging', 'sham_bidders', 'title_clouding', 'undisclosed_interests'],
      detectionMethod: 'auction_monitoring',
      severity: 'medium',
    },
  ];

  public async analyzeLoanApplication(loanId: string): Promise<FraudAnalysisResult> {
    logger.info(`Starting fraud analysis for loan: ${loanId}`);
    
    const startTime = Date.now();
    
    // Fetch loan data
    const loan = await prisma.loanApplication.findUnique({
      where: { id: loanId },
      include: {
        property: true,
        documents: true,
        borrower: true,
      },
    });
    
    if (!loan) {
      throw new Error(`Loan not found: ${loanId}`);
    }
    
    // Run all fraud detection modules
    const indicators: FraudIndicator[] = [];
    const findings: FraudFinding[] = [];
    
    // 1. LLC Shell Detection
    const llcIndicators = await this.detectLLCShellFraud(loan);
    indicators.push(...llcIndicators);
    
    // 2. Synthetic Identity Detection
    const syntheticIndicators = await this.detectSyntheticIdentity(loan);
    indicators.push(...syntheticIndicators);
    
    // 3. Ghost Mortgage Detection
    const ghostIndicators = await this.detectGhostMortgage(loan);
    indicators.push(...ghostIndicators);
    
    // 4. Deed Transfer Analysis
    const deedIndicators = await this.analyzeDeedTransfers(loan);
    indicators.push(...deedIndicators);
    
    // 5. Appraisal Analysis
    const appraisalIndicators = await this.analyzeAppraisal(loan);
    indicators.push(...appraisalIndicators);
    
    // 6. Bank Statement Analysis
    const bankStatementIndicators = await this.analyzeBankStatements(loan);
    indicators.push(...bankStatementIndicators);
    
    // Calculate risk score
    const riskScore = this.calculateRiskScore(indicators);
    const riskLevel = this.determineRiskLevel(riskScore);
    
    // Generate findings summary
    findings.push({
      category: 'OVERALL_ASSESSMENT',
      description: `Risk level: ${riskLevel}`,
      details: {
        score: riskScore,
        indicatorsFound: indicators.length,
        criticalIndicators: indicators.filter(i => i.severity === 'critical').length,
        highIndicators: indicators.filter(i => i.severity === 'high').length,
      },
    });
    
    // Group findings by category
    const findingsByCategory = this.groupIndicatorsByCategory(indicators);
    for (const [category, catIndicators] of Object.entries(findingsByCategory)) {
      findings.push({
        category: category.toUpperCase(),
        description: `${catIndicators.length} indicators detected`,
        details: { indicators: catIndicators },
      });
    }
    
    // Generate recommendations
    const recommendations = this.generateRecommendations(indicators, riskLevel);
    
    const executionTime = Date.now() - startTime;
    logger.info(`Fraud analysis completed in ${executionTime}ms. Risk score: ${riskScore}`);
    
    return {
      loanApplicationId: loanId,
      riskScore,
      riskLevel,
      findings,
      indicators,
      recommendations,
      analyzedAt: new Date(),
    };
  }

  private async detectLLCShellFraud(loan: any): Promise<FraudIndicator[]> {
    const indicators: FraudIndicator[] = [];
    
    // Check if borrower is an LLC
    if (loan.borrower?.entityType === 'LLC') {
      // Check formation date
      const formationDate = loan.borrower.metadata?.formationDate;
      if (formationDate) {
        const daysSinceFormation = (Date.now() - new Date(formationDate).getTime()) / (1000 * 60 * 60 * 24);
        if (daysSinceFormation < 90) {
          indicators.push({
            type: 'RECENT_LLC_FORMATION',
            severity: 'high',
            description: 'LLC formed within 90 days of loan application',
            confidence: 0.9,
            evidence: { formationDate, daysSinceFormation: Math.round(daysSinceFormation) },
          });
        }
      }
      
      // Check for multiple properties
      const entityProperties = await prisma.propertyChainOfTitle.count({
        where: { granteeId: loan.borrower.id },
      });
      
      if (entityProperties > 3) {
        indicators.push({
          type: 'MULTIPLE_PROPERTY_HOLDINGS',
          severity: 'medium',
          description: `LLC holds ${entityProperties} properties, potential shell company activity`,
          confidence: 0.75,
          evidence: { propertyCount: entityProperties },
        });
      }
    }
    
    return indicators;
  }

  private async detectSyntheticIdentity(loan: any): Promise<FraudIndicator[]> {
    const indicators: FraudIndicator[] = [];
    
    // Check for thin credit file indicators
    const identifiers = loan.borrower?.identifiers || {};
    
    if (identifiers.creditHistoryLength && identifiers.creditHistoryLength < 2) {
      indicators.push({
        type: 'THIN_CREDIT_FILE',
        severity: 'medium',
        description: 'Borrower has limited credit history',
        confidence: 0.8,
        evidence: { creditHistoryLength: identifiers.creditHistoryLength },
      });
    }
    
    // Check for address inconsistencies
    if (identifiers.previousAddresses) {
      const addresses = identifiers.previousAddresses as string[];
      if (addresses.length > 3) {
        indicators.push({
          type: 'EXCESSIVE_ADDRESS_HISTORY',
          severity: 'low',
          description: 'Borrower has moved frequently in recent years',
          confidence: 0.6,
          evidence: { addressCount: addresses.length },
        });
      }
    }
    
    return indicators;
  }

  private async detectGhostMortgage(loan: any): Promise<FraudIndicator[]> {
    const indicators: FraudIndicator[] = [];
    
    // Check contact information
    if (loan.borrowerPhone?.includes('000') || loan.borrowerPhone?.includes('111')) {
      indicators.push({
        type: 'SUSPICIOUS_PHONE_NUMBER',
        severity: 'high',
        description: 'Phone number contains suspicious patterns',
        confidence: 0.85,
        evidence: { phone: loan.borrowerPhone },
      });
    }
    
    return indicators;
  }

  private async analyzeDeedTransfers(loan: any): Promise<FraudIndicator[]> {
    const indicators: FraudIndicator[] = [];
    
    // Get chain of title
    const chainOfTitle = await prisma.propertyChainOfTitle.findMany({
      where: { propertyId: loan.property.id },
      orderBy: { transferDate: 'desc' },
    });
    
    if (chainOfTitle.length > 0) {
      const recentTransfer = chainOfTitle[0];
      const daysSinceTransfer = (Date.now() - new Date(recentTransfer.transferDate).getTime()) / (1000 * 60 * 60 * 24);
      
      // Check for recent flip
      if (daysSinceTransfer < 180) {
        indicators.push({
          type: 'RECENT_PROPERTY_TRANSFER',
          severity: 'medium',
          description: 'Property transferred within last 6 months',
          confidence: 0.7,
          evidence: { 
            lastTransferDate: recentTransfer.transferDate,
            daysSinceTransfer: Math.round(daysSinceTransfer),
          },
        });
      }
      
      // Check for quitclaim deeds
      if (recentTransfer.deedType === 'QUITCLAIM') {
        indicators.push({
          type: 'QUITCLAIM_TRANSFER',
          severity: 'medium',
          description: 'Recent quitclaim deed transfer detected',
          confidence: 0.75,
          evidence: { deedType: recentTransfer.deedType },
        });
      }
    }
    
    return indicators;
  }

  private async analyzeAppraisal(loan: any): Promise<FraudIndicator[]> {
    const indicators: FraudIndicator[] = [];
    
    // Get appraisal document
    const appraisalDoc = loan.documents.find((d: any) => d.documentType === 'APPRAISAL');
    
    if (appraisalDoc) {
      const appraisal = await prisma.appraisal.findFirst({
        where: { propertyId: loan.property.id },
        orderBy: { appraisalDate: 'desc' },
      });
      
      if (appraisal) {
        // Check for high value relative to loan
        const ltv = Number(loan.loanAmount) / Number(appraisal.estimatedValue);
        if (ltv > 0.9) {
          indicators.push({
            type: 'HIGH_LOAN_TO_VALUE',
            severity: 'medium',
            description: `High LTV ratio: ${(ltv * 100).toFixed(1)}%`,
            confidence: 0.8,
            evidence: { ltv, loanAmount: loan.loanAmount, appraisedValue: appraisal.estimatedValue },
          });
        }
        
        // Check red flags
        if (appraisal.redFlags && appraisal.redFlags.length > 0) {
          for (const flag of appraisal.redFlags) {
            indicators.push({
              type: `APPRAISAL_${flag.type}`,
              severity: flag.severity as any,
              description: flag.description,
              confidence: flag.confidence || 0.7,
              evidence: flag,
            });
          }
        }
      }
    }
    
    return indicators;
  }

  private async analyzeBankStatements(loan: any): Promise<FraudIndicator[]> {
    const indicators: FraudIndicator[] = [];
    
    // Get bank statement intelligence
    const bankDocs = loan.documents.filter((d: any) => d.documentType === 'BANK_STATEMENT');
    
    for (const doc of bankDocs) {
      const intelligence = await prisma.bankStatementIntelligence.findUnique({
        where: { documentId: doc.id },
      });
      
      if (intelligence) {
        // Check for fraud indicators
        for (const indicator of intelligence.fraudIndicators as any[]) {
          indicators.push({
            type: indicator.type,
            severity: indicator.severity,
            description: indicator.description,
            confidence: intelligence.confidenceScore,
            evidence: { documentId: doc.id },
          });
        }
        
        // Check for anomalies
        for (const anomaly of intelligence.anomalies as string[]) {
          if (anomaly.includes('Large cash')) {
            indicators.push({
              type: 'LARGE_CASH_DEPOSITS',
              severity: 'high',
              description: anomaly,
              confidence: 0.85,
              evidence: { anomaly },
            });
          }
        }
      }
    }
    
    return indicators;
  }

  private calculateRiskScore(indicators: FraudIndicator[]): number {
    if (indicators.length === 0) return 0;
    
    const severityWeights = {
      critical: 25,
      high: 15,
      medium: 8,
      low: 3,
    };
    
    let totalScore = 0;
    for (const indicator of indicators) {
      totalScore += severityWeights[indicator.severity] * indicator.confidence;
    }
    
    // Cap at 100
    return Math.min(Math.round(totalScore), 100);
  }

  private determineRiskLevel(score: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    if (score >= 80) return 'CRITICAL';
    if (score >= 60) return 'HIGH';
    if (score >= 30) return 'MEDIUM';
    return 'LOW';
  }

  private groupIndicatorsByCategory(indicators: FraudIndicator[]): Record<string, FraudIndicator[]> {
    const categories: Record<string, FraudIndicator[]> = {};
    
    for (const indicator of indicators) {
      const category = indicator.type.split('_')[0];
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push(indicator);
    }
    
    return categories;
  }

  private generateRecommendations(indicators: FraudIndicator[], riskLevel: string): string[] {
    const recommendations: string[] = [];
    
    const hasCritical = indicators.some(i => i.severity === 'critical');
    const hasHigh = indicators.some(i => i.severity === 'high');
    
    if (hasCritical) {
      recommendations.push('IMMEDIATE: Escalate to fraud investigation team');
      recommendations.push('IMMEDIATE: Hold loan processing pending investigation');
    }
    
    if (hasHigh) {
      recommendations.push('Request additional documentation to verify flagged items');
      recommendations.push('Conduct enhanced due diligence on borrower and entities');
    }
    
    if (riskLevel === 'HIGH' || riskLevel === 'CRITICAL') {
      recommendations.push('Perform comprehensive entity graph analysis');
      recommendations.push('Verify all income and asset documentation with third parties');
      recommendations.push('Review property chain of title for suspicious transfers');
    }
    
    if (indicators.some(i => i.type.includes('APPRAISAL'))) {
      recommendations.push('Order second appraisal from different appraiser');
    }
    
    if (indicators.some(i => i.type.includes('BANK_STATEMENT'))) {
      recommendations.push('Request 12 months of bank statements instead of 2');
      recommendations.push('Verify account ownership with bank directly');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Standard underwriting procedures apply');
      recommendations.push('No additional fraud verification required');
    }
    
    return recommendations;
  }

  public getFraudPatterns(): FraudPattern[] {
    return this.fraudPatterns;
  }
}
