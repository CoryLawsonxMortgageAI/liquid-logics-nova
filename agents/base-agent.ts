import { v4 as uuidv4 } from 'uuid';
import { logger } from '../server/lib/logger.js';

export interface AgentConfig {
  id: string;
  name: string;
  type: string;
  capabilities: string[];
  llmModel?: string;
  maxMemoryItems?: number;
}

export interface AgentMessage {
  id: string;
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export interface AgentTask {
  id: string;
  task: string;
  context?: Record<string, unknown>;
  priority?: 'low' | 'medium' | 'high';
}

export interface AgentResult {
  success: boolean;
  output: string;
  data?: Record<string, unknown>;
  error?: string;
  executionTime: number;
}

export interface AgentActivity {
  id: string;
  type: string;
  description: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export abstract class BaseAgent {
  public readonly id: string;
  public readonly name: string;
  public readonly type: string;
  public readonly capabilities: string[];
  
  protected memory: AgentMessage[] = [];
  protected activities: AgentActivity[] = [];
  protected status: 'idle' | 'running' | 'paused' | 'error' = 'idle';
  protected lastActive: Date | null = null;
  protected maxMemoryItems: number;
  
  protected abstract llmModel: string;
  
  constructor(config: AgentConfig) {
    this.id = config.id;
    this.name = config.name;
    this.type = config.type;
    this.capabilities = config.capabilities;
    this.maxMemoryItems = config.maxMemoryItems || 100;
    
    logger.info(`Agent ${this.name} (${this.id}) initialized`);
  }
  
  public getStatus(): string {
    return this.status;
  }
  
  public getLastActive(): Date | null {
    return this.lastActive;
  }
  
  public getMemory(): AgentMessage[] {
    return [...this.memory];
  }
  
  public getRecentActivity(limit: number = 10): AgentActivity[] {
    return this.activities.slice(-limit).reverse();
  }
  
  protected addToMemory(message: AgentMessage): void {
    this.memory.push(message);
    
    // Trim memory if exceeds limit
    if (this.memory.length > this.maxMemoryItems) {
      this.memory = this.memory.slice(-this.maxMemoryItems);
    }
  }
  
  protected logActivity(type: string, description: string, metadata?: Record<string, unknown>): void {
    const activity: AgentActivity = {
      id: uuidv4(),
      type,
      description,
      timestamp: new Date(),
      metadata,
    };
    
    this.activities.push(activity);
    
    // Trim activities
    if (this.activities.length > 1000) {
      this.activities = this.activities.slice(-1000);
    }
    
    logger.info(`Agent activity: ${type} - ${JSON.stringify({ agent: this.name, activity })}`);
  }
  
  public async start(): Promise<void> {
    this.status = 'running';
    this.logActivity('SYSTEM', 'Agent started');
  }
  
  public async stop(): Promise<void> {
    this.status = 'idle';
    this.logActivity('SYSTEM', 'Agent stopped');
  }
  
  public async pause(): Promise<void> {
    this.status = 'paused';
    this.logActivity('SYSTEM', 'Agent paused');
  }
  
  public async resume(): Promise<void> {
    this.status = 'running';
    this.logActivity('SYSTEM', 'Agent resumed');
  }
  
  public abstract execute(task: AgentTask): Promise<AgentResult>;
  
  protected async callLLM(messages: AgentMessage[]): Promise<string> {
    // This would integrate with Claude/OpenAI
    // For now, return a placeholder
    logger.debug(`Calling LLM for agent ${this.name} with ${messages.length} messages`);
    
    // Placeholder implementation
    return `Processed by ${this.name} with ${messages.length} context messages`;
  }
  
  protected async withTimeout<T>(
    promise: Promise<T>,
    timeoutMs: number,
    errorMessage: string
  ): Promise<T> {
    return Promise.race([
      promise,
      new Promise<T>((_, reject) =>
        setTimeout(() => reject(new Error(errorMessage)), timeoutMs)
      ),
    ]);
  }
}
