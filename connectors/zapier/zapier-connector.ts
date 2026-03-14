import axios from 'axios';
import { logger } from '../../server/lib/logger.js';
import { config } from '../../server/config/index.js';

export interface ZapierWebhookPayload {
  event: string;
  data: Record<string, unknown>;
  timestamp: string;
}

export interface WorkflowTrigger {
  workflowId: string;
  triggerType: 'FRAUD_ALERT' | 'INVESTIGATION_CREATED' | 'LOAN_STATUS_CHANGE' | 'SCHEDULED';
  payload: Record<string, unknown>;
}

export class ZapierConnector {
  private webhookUrl: string;
  
  constructor() {
    this.webhookUrl = config.ZAPIER_WEBHOOK_URL;
  }
  
  public async healthCheck(): Promise<boolean> {
    if (!this.webhookUrl) {
      return false;
    }
    
    try {
      const response = await axios.get(this.webhookUrl.replace('/hooks/catch/', '/health/'), {
        timeout: 5000,
      });
      return response.status === 200;
    } catch (error) {
      logger.warn('Zapier webhook health check failed');
      return false;
    }
  }
  
  public async triggerWorkflow(trigger: WorkflowTrigger): Promise<boolean> {
    if (!this.webhookUrl) {
      logger.warn('Zapier webhook URL not configured');
      return false;
    }
    
    logger.info(`Triggering Zapier workflow: ${trigger.workflowId}`);
    
    try {
      const payload: ZapierWebhookPayload = {
        event: trigger.triggerType,
        data: {
          workflowId: trigger.workflowId,
          ...trigger.payload,
        },
        timestamp: new Date().toISOString(),
      };
      
      await axios.post(this.webhookUrl, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 10000,
      });
      
      logger.info(`Zapier workflow triggered successfully: ${trigger.workflowId}`);
      return true;
    } catch (error) {
      logger.error(`Failed to trigger Zapier workflow: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return false;
    }
  }
  
  public async sendFraudAlert(fraudData: {
    loanNumber: string;
    riskScore: number;
    riskLevel: string;
    indicators: string[];
  }): Promise<boolean> {
    return this.triggerWorkflow({
      workflowId: 'fraud-alert',
      triggerType: 'FRAUD_ALERT',
      payload: fraudData,
    });
  }
  
  public async notifyInvestigationCreated(investigationData: {
    caseNumber: string;
    title: string;
    priority: string;
    assignedTo: string;
  }): Promise<boolean> {
    return this.triggerWorkflow({
      workflowId: 'investigation-notification',
      triggerType: 'INVESTIGATION_CREATED',
      payload: investigationData,
    });
  }
  
  public async notifyLoanStatusChange(loanData: {
    loanNumber: string;
    oldStatus: string;
    newStatus: string;
    changedBy: string;
  }): Promise<boolean> {
    return this.triggerWorkflow({
      workflowId: 'loan-status-notification',
      triggerType: 'LOAN_STATUS_CHANGE',
      payload: loanData,
    });
  }
}
