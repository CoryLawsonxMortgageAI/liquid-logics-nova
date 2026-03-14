import { z } from 'zod';
import { router, analystProcedure } from '../trpc.js';
import { EntityGraphEngine } from '../../engines/graph/entity-graph-engine.js';
import { prisma } from '../../database/prisma.js';

const graphEngine = new EntityGraphEngine();

export const entityRouter = router({
  // Search entities
  search: analystProcedure
    .input(z.object({
      query: z.string(),
      entityTypes: z.array(z.enum(['PERSON', 'COMPANY', 'PROPERTY', 'LLC'])).optional(),
      limit: z.number().min(1).max(100).default(20),
    }))
    .query(async ({ input }) => {
      const entities = await prisma.entity.findMany({
        where: {
          AND: [
            {
              OR: [
                { displayName: { contains: input.query, mode: 'insensitive' } },
                { identifiers: { path: ['ssn'], string_contains: input.query } },
                { identifiers: { path: ['ein'], string_contains: input.query } },
              ],
            },
            input.entityTypes?.length ? { entityType: { in: input.entityTypes } } : {},
          ],
        },
        take: input.limit,
        orderBy: { riskScore: 'desc' },
      });
      
      return entities;
    }),
  
  // Get entity details with relationships
  getById: analystProcedure
    .input(z.object({
      id: z.string().uuid(),
    }))
    .query(async ({ input }) => {
      const entity = await prisma.entity.findUnique({
        where: { id: input.id },
        include: {
          relationshipsAsSource: {
            include: {
              targetEntity: true,
            },
          },
          relationshipsAsTarget: {
            include: {
              sourceEntity: true,
            },
          },
        },
      });
      
      if (!entity) {
        throw new Error('Entity not found');
      }
      
      return entity;
    }),
  
  // Get entity graph
  getGraph: analystProcedure
    .input(z.object({
      entityId: z.string().uuid(),
      depth: z.number().min(1).max(5).default(2),
    }))
    .query(async ({ input }) => {
      const graph = await graphEngine.getEntityGraph(input.entityId, input.depth);
      return graph;
    }),
  
  // Discover hidden connections
  discoverConnections: analystProcedure
    .input(z.object({
      entityIds: z.array(z.string().uuid()).min(2).max(5),
      maxPathLength: z.number().min(1).max(6).default(3),
    }))
    .mutation(async ({ input }) => {
      const paths = await graphEngine.discoverConnections(
        input.entityIds,
        input.maxPathLength
      );
      
      return {
        connections: paths,
        entityCount: input.entityIds.length,
      };
    }),
  
  // Get community detection results
  getCommunities: analystProcedure
    .query(async () => {
      const communities = await graphEngine.detectCommunities();
      return communities;
    }),
  
  // Create entity
  create: analystProcedure
    .input(z.object({
      entityType: z.enum(['PERSON', 'COMPANY', 'PROPERTY', 'LLC']),
      displayName: z.string(),
      identifiers: z.record(z.string()).optional(),
      metadata: z.record(z.any()).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const entity = await prisma.entity.create({
        data: {
          entityType: input.entityType,
          displayName: input.displayName,
          identifiers: input.identifiers || {},
          metadata: input.metadata || {},
          createdBy: ctx.user.id,
        },
      });
      
      return entity;
    }),
  
  // Create relationship
  createRelationship: analystProcedure
    .input(z.object({
      sourceId: z.string().uuid(),
      targetId: z.string().uuid(),
      relationshipType: z.string(),
      strength: z.number().min(0).max(1).default(0.5),
      evidence: z.record(z.any()).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const relationship = await prisma.entityRelationship.create({
        data: {
          sourceEntityId: input.sourceId,
          targetEntityId: input.targetId,
          relationshipType: input.relationshipType,
          strength: input.strength,
          evidence: input.evidence || {},
          discoveredBy: ctx.user.id,
        },
      });
      
      return relationship;
    }),
});
