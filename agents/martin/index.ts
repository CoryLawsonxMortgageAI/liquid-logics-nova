import { BaseAgent, AgentResult, AgentTask, AgentMessage } from '../base-agent.js';
import { logger } from '../../server/lib/logger.js';

// MARTIN - Workflow Automation and Pipeline Orchestration Agent
class MartinAgent extends BaseAgent {
  protected llmModel = 'claude-3-sonnet-20240229';
  
  private activeWorkflows: Map<string, any> = new Map();
  private scheduledTasks: any[] = [];
  
  constructor() {
    super({
      id: 'martin',
      name: 'MARTIN',
      type: 'workflow_automation',
      capabilities: [
        'pipeline_management',
        'task_scheduling',
        'deadline_tracking',
        'notification_management',
        'escalation_routing',
        'process_automation',
        'stakeholder_coordination',
      ],
    });
  }
  
  public async execute(task: AgentTask): Promise<AgentResult> {
    const startTime = Date.now();
    this.status = 'running';
    this.lastActive = new Date();
    
    try {
      this.logActivity('TASK_START', `Starting workflow task: ${task.task}`, {
        taskId: task.id,
        context: task.context,
      });
      
      let result: string;
      
      // Route to specific workflow type
      if (task.task.includes('create workflow')) {
        result = await this.createWorkflow(task.context);
      } else if (task.task.includes('schedule')) {
        result = await this.scheduleTask(task.context);
      } else if (task.task.includes('track')) {
        result = await this.trackPipeline(task.context);
      } else if (task.task.includes('notify')) {
        result = await this.sendNotification(task.context);
      } else if (task.task.includes('escalate')) {
        result = await this.escalateTask(task.context);
      } else {
        result = await this.generalWorkflowQuery(task.task, task.context);
      }
      
      this.addToMemory({
        id: task.id,
        role: 'assistant',
        content: result,
        timestamp: new Date(),
        metadata: { task: task.task },
      });
      
      this.logActivity('TASK_COMPLETE', `Completed workflow task: ${task.task}`, {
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
      logger.error(`MARTIN task failed: ${error instanceof Error ? error.message : 'Unknown error'} - Task: ${task.id}`);
      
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
  
  private async createWorkflow(context?: Record<string, unknown>): Promise<string> {
    const workflowType = context?.workflowType as string;
    const workflowId = `workflow_${Date.now()}`;
    
    const workflow = {
      id: workflowId,
      type: workflowType,
      status: 'active',
      steps: this.generateWorkflowSteps(workflowType),
      createdAt: new Date(),
      metadata: context,
    };
    
    this.activeWorkflows.set(workflowId, workflow);
    
    this.logActivity('WORKFLOW_CREATED', `Created ${workflowType} workflow`, { workflowId });
    
    return JSON.stringify(workflow, null, 2);
  }
  
  private generateWorkflowSteps(workflowType: string): any[] {
    const stepTemplates: Record<string, any[]> = {
      'loan_processing': [
        { id: 1, name: 'Initial Review', status: 'pending', assignee: 'processor' },
        { id: 2, name: 'Document Collection', status: 'pending', assignee: 'borrower' },
        { id: 3, name: 'Fraud Analysis', status: 'pending', assignee: 'sentinel' },
        { id: 4, name: 'Underwriting', status: 'pending', assignee: 'underwriter' },
        { id: 5, name: 'Approval', status: 'pending', assignee: 'manager' },
      ],
      'fraud_investigation': [
        { id: 1, name: 'Case Creation', status: 'pending', assignee: 'analyst' },
        { id: 2, name: 'Evidence Collection', status: 'pending', assignee: 'investigator' },
        { id: 3, name: 'Entity Analysis', status: 'pending', assignee: 'sentinel' },
        { id: 4, name: 'Report Generation', status: 'pending', assignee: 'analyst' },
        { id: 5, name: 'Case Closure', status: 'pending', assignee: 'manager' },
      ],
      'document_review': [
        { id: 1, name: 'Document Receipt', status: 'pending', assignee: 'system' },
        { id: 2, name: 'OCR Processing', status: 'pending', assignee: 'diego' },
        { id: 3, name: 'Data Extraction', status: 'pending', assignee: 'diego' },
        { id: 4, name: 'Verification', status: 'pending', assignee: 'processor' },
      ],
    };
    
    return stepTemplates[workflowType] || [
      { id: 1, name: 'Start', status: 'pending' },
      { id: 2, name: 'Process', status: 'pending' },
      { id: 3, name: 'Complete', status: 'pending' },
    ];
  }
  
  private async scheduleTask(context?: Record<string, unknown>): Promise<string> {
    const task = {
      id: `task_${Date.now()}`,
      description: context?.description as string,
      scheduledFor: context?.scheduledFor as string,
      priority: context?.priority as string || 'medium',
      assignedTo: context?.assignedTo as string,
      status: 'scheduled',
    };
    
    this.scheduledTasks.push(task);
    
    this.logActivity('TASK_SCHEDULED', `Scheduled task: ${task.description}`, { taskId: task.id });
    
    return JSON.stringify(task, null, 2);
  }
  
  private async trackPipeline(context?: Record<string, unknown>): Promise<string> {
    const pipelineId = context?.pipelineId as string;
    
    // Simulate pipeline tracking
    const pipeline = {
      pipelineId,
      activeLoans: 47,
      byStatus: {
        pending: 12,
        under_review: 18,
        approved: 8,
        declined: 5,
        funded: 4,
      },
      avgProcessingTime: '14 days',
      alerts: [
        { type: 'warning', message: '3 loans approaching deadline', loanIds: ['L001', 'L002', 'L003'] },
        { type: 'info', message: '2 new high-risk applications detected' },
      ],
      updatedAt: new Date(),
    };
    
    return JSON.stringify(pipeline, null, 2);
  }
  
  private async sendNotification(context?: Record<string, unknown>): Promise<string> {
    const notification = {
      id: `notif_${Date.now()}`,
      type: context?.type as string,
      recipients: context?.recipients as string[],
      subject: context?.subject as string,
      message: context?.message as string,
      sentAt: new Date(),
      status: 'sent',
    };
    
    this.logActivity('NOTIFICATION_SENT', `Sent ${notification.type} notification`, {
      notificationId: notification.id,
      recipients: notification.recipients,
    });
    
    return JSON.stringify(notification, null, 2);
  }
  
  private async escalateTask(context?: Record<string, unknown>): Promise<string> {
    const escalation = {
      id: `esc_${Date.now()}`,
      originalTaskId: context?.taskId as string,
      reason: context?.reason as string,
      from: context?.from as string,
      to: context?.to as string,
      priority: 'high',
      escalatedAt: new Date(),
      status: 'escalated',
    };
    
    this.logActivity('TASK_ESCALATED', `Escalated task: ${escalation.originalTaskId}`, escalation);
    
    return JSON.stringify(escalation, null, 2);
  }
  
  private async generalWorkflowQuery(query: string, context?: Record<string, unknown>): Promise<string> {
    const messages: AgentMessage[] = [
      {
        id: 'system',
        role: 'system',
        content: `You are MARTIN, a workflow automation and pipeline orchestration AI.
        You specialize in mortgage workflow management, task scheduling, deadline tracking, and process automation.
        Provide organized, actionable workflow recommendations.`,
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
  
  public getActiveWorkflows(): any[] {
    return Array.from(this.activeWorkflows.values());
  }
  
  public getScheduledTasks(): any[] {
    return this.scheduledTasks;
  }
}

export const martinAgent = new MartinAgent();
