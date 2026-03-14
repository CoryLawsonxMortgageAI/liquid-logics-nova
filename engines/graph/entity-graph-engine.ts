import { logger } from '../../server/lib/logger.js';
import { prisma } from '../../database/prisma.js';

export interface GraphNode {
  id: string;
  type: 'PERSON' | 'COMPANY' | 'PROPERTY' | 'LLC';
  label: string;
  riskScore: number;
  metadata: Record<string, unknown>;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  strength: number;
  metadata: Record<string, unknown>;
}

export interface EntityGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface Community {
  id: string;
  members: string[];
  size: number;
  density: number;
  riskLevel: string;
}

export interface CentralityScores {
  [nodeId: string]: {
    degree: number;
    betweenness: number;
    closeness: number;
    pagerank: number;
  };
}

export interface ConnectionPath {
  nodes: string[];
  edges: string[];
  length: number;
  totalStrength: number;
}

export class EntityGraphEngine {
  
  public async getEntityGraph(entityId: string, depth: number = 2): Promise<EntityGraph> {
    logger.info(`Building entity graph for ${entityId} with depth ${depth}`);
    
    const nodes: Map<string, GraphNode> = new Map();
    const edges: Map<string, GraphEdge> = new Map();
    const visited = new Set<string>();
    const queue: Array<{ id: string; currentDepth: number }> = [{ id: entityId, currentDepth: 0 }];
    
    // BFS traversal
    while (queue.length > 0) {
      const { id, currentDepth } = queue.shift()!;
      
      if (visited.has(id) || currentDepth > depth) {
        continue;
      }
      
      visited.add(id);
      
      // Fetch entity
      const entity = await prisma.entity.findUnique({
        where: { id },
      });
      
      if (entity) {
        nodes.set(id, {
          id: entity.id,
          type: entity.entityType,
          label: entity.displayName,
          riskScore: entity.riskScore,
          metadata: entity.metadata,
        });
        
        // Fetch relationships
        const relationships = await prisma.entityRelationship.findMany({
          where: {
            OR: [
              { sourceEntityId: id },
              { targetEntityId: id },
            ],
          },
          include: {
            sourceEntity: true,
            targetEntity: true,
          },
        });
        
        for (const rel of relationships) {
          // Add edge
          edges.set(rel.id, {
            id: rel.id,
            source: rel.sourceEntityId,
            target: rel.targetEntityId,
            type: rel.relationshipType,
            strength: rel.strength,
            metadata: rel.evidence,
          });
          
          // Add connected entities to queue
          const otherId = rel.sourceEntityId === id ? rel.targetEntityId : rel.sourceEntityId;
          
          if (!visited.has(otherId)) {
            // Add other entity to nodes
            const otherEntity = rel.sourceEntityId === id ? rel.targetEntity : rel.sourceEntity;
            nodes.set(otherId, {
              id: otherEntity.id,
              type: otherEntity.entityType,
              label: otherEntity.displayName,
              riskScore: otherEntity.riskScore,
              metadata: otherEntity.metadata,
            });
            
            queue.push({ id: otherId, currentDepth: currentDepth + 1 });
          }
        }
      }
    }
    
    return {
      nodes: Array.from(nodes.values()),
      edges: Array.from(edges.values()),
    };
  }
  
  public async detectCommunities(): Promise<Community[]> {
    logger.info('Detecting communities in entity graph');
    
    // Simplified Louvain-like community detection
    const communities: Community[] = [];
    
    // Fetch all relationships
    const relationships = await prisma.entityRelationship.findMany();
    
    // Build adjacency list
    const adjacency = new Map<string, Set<string>>();
    
    for (const rel of relationships) {
      if (!adjacency.has(rel.sourceEntityId)) {
        adjacency.set(rel.sourceEntityId, new Set());
      }
      if (!adjacency.has(rel.targetEntityId)) {
        adjacency.set(rel.targetEntityId, new Set());
      }
      
      adjacency.get(rel.sourceEntityId)!.add(rel.targetEntityId);
      adjacency.get(rel.targetEntityId)!.add(rel.sourceEntityId);
    }
    
    // Simple connected components as communities
    const visited = new Set<string>();
    let communityId = 0;
    
    for (const [nodeId] of adjacency) {
      if (visited.has(nodeId)) continue;
      
      const members: string[] = [];
      const queue = [nodeId];
      
      while (queue.length > 0) {
        const current = queue.shift()!;
        if (visited.has(current)) continue;
        
        visited.add(current);
        members.push(current);
        
        const neighbors = adjacency.get(current) || new Set();
        for (const neighbor of neighbors) {
          if (!visited.has(neighbor)) {
            queue.push(neighbor);
          }
        }
      }
      
      if (members.length > 1) {
        // Calculate community risk
        const entities = await prisma.entity.findMany({
          where: { id: { in: members } },
          select: { riskScore: true },
        });
        
        const avgRisk = entities.reduce((sum: number, e: { riskScore: number }) => sum + e.riskScore, 0) / entities.length;
        
        communities.push({
          id: `community_${communityId++}`,
          members,
          size: members.length,
          density: this.calculateDensity(members, relationships),
          riskLevel: avgRisk > 50 ? 'HIGH' : avgRisk > 25 ? 'MEDIUM' : 'LOW',
        });
      }
    }
    
    return communities.sort((a, b) => b.size - a.size);
  }
  
  private calculateDensity(members: string[], relationships: any[]): number {
    const memberSet = new Set(members);
    const internalEdges = relationships.filter(
      r => memberSet.has(r.sourceEntityId) && memberSet.has(r.targetEntityId)
    ).length;
    
    const possibleEdges = (members.length * (members.length - 1)) / 2;
    return possibleEdges > 0 ? internalEdges / possibleEdges : 0;
  }
  
  public calculateCentrality(graph: EntityGraph): CentralityScores {
    const scores: CentralityScores = {};
    
    // Initialize
    for (const node of graph.nodes) {
      scores[node.id] = {
        degree: 0,
        betweenness: 0,
        closeness: 0,
        pagerank: 1 / graph.nodes.length,
      };
    }
    
    // Calculate degree centrality
    for (const edge of graph.edges) {
      scores[edge.source].degree++;
      scores[edge.target].degree++;
    }
    
    // Simplified PageRank calculation
    const dampingFactor = 0.85;
    const iterations = 10;
    
    for (let i = 0; i < iterations; i++) {
      const newRanks: Record<string, number> = {};
      
      for (const node of graph.nodes) {
        let rank = (1 - dampingFactor) / graph.nodes.length;
        
        // Get incoming edges
        const incoming = graph.edges.filter(e => e.target === node.id);
        for (const edge of incoming) {
          const outgoingCount = graph.edges.filter(e => e.source === edge.source).length;
          if (outgoingCount > 0) {
            rank += dampingFactor * (scores[edge.source].pagerank / outgoingCount);
          }
        }
        
        newRanks[node.id] = rank;
      }
      
      for (const node of graph.nodes) {
        scores[node.id].pagerank = newRanks[node.id];
      }
    }
    
    return scores;
  }
  
  public async discoverConnections(entityIds: string[], maxPathLength: number = 3): Promise<ConnectionPath[]> {
    logger.info(`Discovering connections between ${entityIds.length} entities`);
    
    const paths: ConnectionPath[] = [];
    
    // Find paths between all pairs
    for (let i = 0; i < entityIds.length; i++) {
      for (let j = i + 1; j < entityIds.length; j++) {
        const path = await this.findShortestPath(entityIds[i], entityIds[j], maxPathLength);
        if (path) {
          paths.push(path);
        }
      }
    }
    
    return paths.sort((a, b) => a.length - b.length);
  }
  
  private async findShortestPath(
    startId: string,
    endId: string,
    maxLength: number
  ): Promise<ConnectionPath | null> {
    // BFS for shortest path
    const queue: Array<{ node: string; path: string[]; edges: string[]; strength: number }> = [
      { node: startId, path: [startId], edges: [], strength: 0 },
    ];
    
    const visited = new Set<string>();
    
    while (queue.length > 0) {
      const current = queue.shift()!;
      
      if (current.node === endId) {
        return {
          nodes: current.path,
          edges: current.edges,
          length: current.path.length - 1,
          totalStrength: current.strength / current.edges.length,
        };
      }
      
      if (current.path.length > maxLength) continue;
      if (visited.has(current.node)) continue;
      
      visited.add(current.node);
      
      // Get relationships
      const relationships = await prisma.entityRelationship.findMany({
        where: {
          OR: [
            { sourceEntityId: current.node },
            { targetEntityId: current.node },
          ],
        },
      });
      
      for (const rel of relationships) {
        const nextNode = rel.sourceEntityId === current.node ? rel.targetEntityId : rel.sourceEntityId;
        
        if (!current.path.includes(nextNode)) {
          queue.push({
            node: nextNode,
            path: [...current.path, nextNode],
            edges: [...current.edges, rel.id],
            strength: current.strength + rel.strength,
          });
        }
      }
    }
    
    return null;
  }
  
  public detectRings(graph: EntityGraph): string[][] {
    const rings: string[][] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    
    const adjacency = new Map<string, string[]>();
    
    for (const edge of graph.edges) {
      if (!adjacency.has(edge.source)) adjacency.set(edge.source, []);
      if (!adjacency.has(edge.target)) adjacency.set(edge.target, []);
      
      adjacency.get(edge.source)!.push(edge.target);
      adjacency.get(edge.target)!.push(edge.source);
    }
    
    const dfs = (node: string, path: string[]) => {
      if (recursionStack.has(node)) {
        // Found a cycle
        const cycleStart = path.indexOf(node);
        if (cycleStart !== -1) {
          const cycle = path.slice(cycleStart);
          rings.push(cycle);
        }
        return;
      }
      
      if (visited.has(node)) return;
      
      visited.add(node);
      recursionStack.add(node);
      
      const neighbors = adjacency.get(node) || [];
      for (const neighbor of neighbors) {
        if (!path.includes(neighbor) || neighbor === path[0]) {
          dfs(neighbor, [...path, neighbor]);
        }
      }
      
      recursionStack.delete(node);
    };
    
    for (const node of graph.nodes) {
      if (!visited.has(node.id)) {
        dfs(node.id, [node.id]);
      }
    }
    
    // Remove duplicate rings
    const uniqueRings = rings.filter((ring, index, self) => 
      index === self.findIndex(r => 
        r.length === ring.length && r.every((node, i) => node === ring[i])
      )
    );
    
    return uniqueRings;
  }
  
  public propagateRisk(graph: EntityGraph, initialRisks: Record<string, number>): Record<string, number> {
    const propagatedRisks = { ...initialRisks };
    const iterations = 5;
    const decayFactor = 0.5;
    
    for (let i = 0; i < iterations; i++) {
      const newRisks = { ...propagatedRisks };
      
      for (const edge of graph.edges) {
        const sourceRisk = propagatedRisks[edge.source] || 0;
        const targetRisk = propagatedRisks[edge.target] || 0;
        
        // Risk flows both ways based on relationship strength
        // const riskTransfer = Math.min(sourceRisk, targetRisk) * edge.strength * decayFactor;
        
        newRisks[edge.source] = Math.max(sourceRisk, targetRisk * edge.strength * decayFactor);
        newRisks[edge.target] = Math.max(targetRisk, sourceRisk * edge.strength * decayFactor);
      }
      
      for (const node of graph.nodes) {
        propagatedRisks[node.id] = newRisks[node.id] || 0;
      }
    }
    
    return propagatedRisks;
  }
  
  public async buildTimeline(entityId: string): Promise<any[]> {
    logger.info(`Building timeline for entity: ${entityId}`);
    
    const timeline: any[] = [];
    
    // Get entity creation
    const entity = await prisma.entity.findUnique({
      where: { id: entityId },
    });
    
    if (entity) {
      timeline.push({
        date: entity.createdAt,
        type: 'ENTITY_CREATED',
        description: `${entity.displayName} added to registry`,
        metadata: { entityType: entity.entityType },
      });
    }
    
    // Get relationships
    const relationships = await prisma.entityRelationship.findMany({
      where: {
        OR: [
          { sourceEntityId: entityId },
          { targetEntityId: entityId },
        ],
      },
      include: {
        sourceEntity: true,
        targetEntity: true,
      },
      orderBy: { discoveredAt: 'asc' },
    });
    
    for (const rel of relationships) {
      const otherEntity = rel.sourceEntityId === entityId ? rel.targetEntity : rel.sourceEntity;
      timeline.push({
        date: rel.discoveredAt,
        type: 'RELATIONSHIP_DISCOVERED',
        description: `Relationship with ${otherEntity.displayName}`,
        metadata: {
          relationshipType: rel.relationshipType,
          strength: rel.strength,
        },
      });
    }
    
    // Get property transfers
    const propertyTransfers = await prisma.propertyChainOfTitle.findMany({
      where: {
        OR: [
          { grantorId: entityId },
          { granteeId: entityId },
        ],
      },
      orderBy: { transferDate: 'asc' },
    });
    
    for (const transfer of propertyTransfers) {
      timeline.push({
        date: transfer.transferDate,
        type: transfer.grantorId === entityId ? 'PROPERTY_TRANSFERRED_OUT' : 'PROPERTY_ACQUIRED',
        description: `Property transaction: ${transfer.deedType}`,
        metadata: {
          deedType: transfer.deedType,
          consideration: transfer.consideration,
        },
      });
    }
    
    return timeline.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }
}
