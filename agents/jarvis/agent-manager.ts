import { BaseAgent, AgentResult, AgentTask } from '../base-agent.js';
import { logger } from '../../server/lib/logger.js';
import { diegoAgent } from '../diego/index.js';
import { martinAgent } from '../martin/index.js';
import { sentinelAgent } from '../sentinel/index.js';

export interface SystemHealth {
  healthy: boolean;
  agents: Record<string, { status: string; lastActive: Date | null }>;
  timestamp: string;
}

interface ActivityStreamOptions {
  agentId?: string;
  limit?: number;
  startDate?: Date;
  endDate?: Date;
}

class AgentManager extends BaseAgent {
  protected llmModel = 'claude-3-opus-20240229';
  
  private agents: Map<string, BaseAgent> = new Map();
  private isInitialized = false;
  
  constructor() {
    super({
      id: 'jarvis',
      name: 'JARVIS',
      type: 'orchestrator',
      capabilities: ['agent_coordination', 'system_monitoring', 'task_routing', 'health_checks'],
    });
  }
  
  public async initialize(): Promise<void> {
    if (this.isInitialized) {
      logger.warn('Agent manager already initialized');
      return;
    }
    
    logger.info('Initializing agent manager...');
    
    // Register all agents
    this.registerAgent(diegoAgent);
    this.registerAgent(martinAgent);
    this.registerAgent(sentinelAgent);
    this.registerAgent(this);
    
    // Start all agents
    for (const agent of this.agents.values()) {
      if (agent.id !== this.id) {
        await agent.start();
      }
    }
    
    this.isInitialized = true;
    this.logActivity('SYSTEM', 'All agents initialized successfully');
    
    // Start monitoring loop
    this.startMonitoring();
  }
  
  private registerAgent(agent: BaseAgent): void {
    this.agents.set(agent.id, agent);
    logger.info(`Registered agent: ${agent.name} (${agent.id})`);
  }
  
  public getAgent(id: string): BaseAgent {
    const agent = this.agents.get(id);
    if (!agent) {
      throw new Error(`Agent not found: ${id}`);
    }
    return agent;
  }
  
  public getAllAgents(): BaseAgent[] {
    return Array.from(this.agents.values());
  }
  
  public async routeTask(agentId: string, task: AgentTask): Promise<AgentResult> {
    const agent = this.getAgent(agentId);
    
    this.logActivity('ROUTING', `Routing task to ${agent.name}`, {
      targetAgent: agentId,
      taskId: task.id,
    });
    
    try {
      const result = await agent.execute(task);
      
      this.logActivity('ROUTING_COMPLETE', `Task completed by ${agent.name}`, {
        targetAgent: agentId,
        taskId: task.id,
        success: result.success,
      });
      
      return result;
    } catch (error) {
      logger.error(`Task routing failed: ${error instanceof Error ? error.message : 'Unknown error'} - Agent: ${agentId}, Task: ${task.id}`);
      
      return {
        success: false,
        output: '',
        error: error instanceof Error ? error.message : 'Unknown error',
        executionTime: 0,
      };
    }
  }
  
  public async execute(task: AgentTask): Promise<AgentResult> {
    const startTime = Date.now();
    
    this.logActivity('EXECUTE', `Executing orchestration task: ${task.task}`, {
      taskId: task.id,
    });
    
    // Add to memory
    this.addToMemory({
      id: task.id,
      role: 'user',
      content: task.task,
      timestamp: new Date(),
      metadata: task.context,
    });
    
    // Determine which agent should handle this task
    const targetAgent = this.determineAgentForTask(task);
    
    if (targetAgent && targetAgent !== this.id) {
      return this.routeTask(targetAgent, task);
    }
    
    // Handle system-level tasks
    const output = await this.handleSystemTask(task);
    
    const executionTime = Date.now() - startTime;
    
    return {
      success: true,
      output,
      executionTime,
    };
  }
  
  private determineAgentForTask(task: AgentTask): string | null {
    const taskLower = task.task.toLowerCase();
    
    // Route based on task keywords
    if (taskLower.includes('loan') || taskLower.includes('underwriting') || taskLower.includes('income')) {
      return 'diego';
    }
    
    if (taskLower.includes('workflow') || taskLower.includes('pipeline') || taskLower.includes('task')) {
      return 'martin';
    }
    
    if (taskLower.includes('fraud') || taskLower.includes('investigation') || taskLower.includes('risk')) {
      return 'sentinel';
    }
    
    if (taskLower.includes('system') || taskLower.includes('agent') || taskLower.includes('monitor')) {
      return 'jarvis';
    }
    
    // Default to JARVIS for coordination
    return 'jarvis';
  }
  
  private async handleSystemTask(task: AgentTask): Promise<string> {
    // Handle system-level tasks
    if (task.task.includes('health check')) {
      const health = await this.healthCheck();
      return JSON.stringify(health, null, 2);
    }
    
    if (task.task.includes('agent status')) {
      const statuses = this.getAllAgents().map(a => ({
        id: a.id,
        name: a.name,
        status: a.getStatus(),
        lastActive: a.getLastActive(),
      }));
      return JSON.stringify(statuses, null, 2);
    }
    
    return `JARVIS processed: ${task.task}`;
  }
  
  public async healthCheck(): Promise<SystemHealth> {
    const agents: Record<string, { status: string; lastActive: Date | null }> = {};
    
    for (const [id, agent] of this.agents) {
      agents[id] = {
        status: agent.getStatus(),
        lastActive: agent.getLastActive(),
      };
    }
    
    const allRunning = Object.values(agents).every(a => a.status === 'running');
    
    return {
      healthy: allRunning,
      agents,
      timestamp: new Date().toISOString(),
    };
  }
  
  public async getActivityStream(options: ActivityStreamOptions = {}): Promise<any[]> {
    const { agentId, limit = 50 } = options;
    
    let allActivities: any[] = [];
    
    if (agentId) {
      const agent = this.getAgent(agentId);
      allActivities = agent.getRecentActivity(limit).map(a => ({
        ...a,
        agentId: agent.id,
        agentName: agent.name,
      }));
    } else {
      for (const agent of this.agents.values()) {
        const activities = agent.getRecentActivity(limit).map(a => ({
          ...a,
          agentId: agent.id,
          agentName: agent.name,
        }));
        allActivities.push(...activities);
      }
      
      // Sort by timestamp
      allActivities.sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      
      allActivities = allActivities.slice(0, limit);
    }
    
    return allActivities;
  }
  
  private startMonitoring(): void {
    // Periodic health checks
    setInterval(async () => {
      const health = await this.healthCheck();
      
      if (!health.healthy) {
        const healthStr = JSON.stringify(health);
        logger.warn(`System health check failed: ${healthStr}`);
        this.logActivity('HEALTH_ALERT', 'Some agents are not running', { health: JSON.stringify(health) });
      }
    }, 60000); // Every minute
  }
  
  public async shutdown(): Promise<void> {
    logger.info('Shutting down agent manager...');
    
    for (const agent of this.agents.values()) {
      await agent.stop();
    }
    
    this.logActivity('SYSTEM', 'All agents shut down');
  }
}

export const agentManager = new AgentManager();
