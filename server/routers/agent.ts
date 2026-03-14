import { z } from 'zod';
import { router, protectedProcedure, adminProcedure } from '../trpc.js';
import { agentManager } from '../../agents/jarvis/agent-manager.js';
import { sentinelAgent } from '../../agents/sentinel/index.js';
import { diegoAgent } from '../../agents/diego/index.js';
import { martinAgent } from '../../agents/martin/index.js';

export const agentRouter = router({
  // List all agents
  list: protectedProcedure
    .query(async () => {
      const agents = agentManager.getAllAgents();
      return agents.map(agent => ({
        id: agent.id,
        name: agent.name,
        type: agent.type,
        status: agent.getStatus(),
        lastActive: agent.getLastActive(),
        capabilities: agent.capabilities,
      }));
    }),
  
  // Get agent details
  getById: protectedProcedure
    .input(z.object({
      id: z.string(),
    }))
    .query(async ({ input }) => {
      const agent = agentManager.getAgent(input.id);
      return {
        id: agent.id,
        name: agent.name,
        type: agent.type,
        status: agent.getStatus(),
        lastActive: agent.getLastActive(),
        capabilities: agent.capabilities,
        memory: agent.getMemory(),
        recentActivity: agent.getRecentActivity(10),
      };
    }),
  
  // Execute agent task
  execute: protectedProcedure
    .input(z.object({
      agentId: z.enum(['diego', 'martin', 'jarvis', 'sentinel']),
      task: z.string(),
      context: z.record(z.any()).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      let agent;
      switch (input.agentId) {
        case 'diego':
          agent = diegoAgent;
          break;
        case 'martin':
          agent = martinAgent;
          break;
        case 'sentinel':
          agent = sentinelAgent;
          break;
        default:
          throw new Error('Agent not found');
      }
      
      const result = await agent.execute({
        id: crypto.randomUUID(),
        task: input.task,
        context: {
          ...input.context,
          userId: ctx.user.id,
        },
      });
      
      return result;
    }),
  
  // Get agent activity stream
  getActivityStream: protectedProcedure
    .input(z.object({
      agentId: z.string().optional(),
      limit: z.number().min(1).max(100).default(50),
    }))
    .query(async ({ input }) => {
      const activities = await agentManager.getActivityStream({
        agentId: input.agentId,
        limit: input.limit,
      });
      
      return activities;
    }),
  
  // Control agent (start/stop/pause)
  control: adminProcedure
    .input(z.object({
      agentId: z.string(),
      action: z.enum(['start', 'stop', 'pause', 'resume']),
    }))
    .mutation(async ({ input }) => {
      const agent = agentManager.getAgent(input.agentId);
      
      switch (input.action) {
        case 'start':
          await agent.start();
          break;
        case 'stop':
          await agent.stop();
          break;
        case 'pause':
          await agent.pause();
          break;
        case 'resume':
          await agent.resume();
          break;
      }
      
      return { success: true, agentId: input.agentId, action: input.action };
    }),
  
  // Get system health
  getSystemHealth: adminProcedure
    .query(async () => {
      const health = await agentManager.healthCheck();
      return health;
    }),
});
