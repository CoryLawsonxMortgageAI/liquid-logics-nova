import { describe, it, expect, beforeEach } from 'vitest';
import { EntityGraphEngine, EntityGraph } from '../../engines/graph/entity-graph-engine.js';

describe('EntityGraphEngine', () => {
  let engine: EntityGraphEngine;

  beforeEach(() => {
    engine = new EntityGraphEngine();
  });

  describe('calculateCentrality', () => {
    it('should calculate centrality scores for all nodes', () => {
      const graph: EntityGraph = {
        nodes: [
          { id: '1', type: 'PERSON', label: 'A', riskScore: 0, metadata: {} },
          { id: '2', type: 'PERSON', label: 'B', riskScore: 0, metadata: {} },
          { id: '3', type: 'PERSON', label: 'C', riskScore: 0, metadata: {} },
        ],
        edges: [
          { id: 'e1', source: '1', target: '2', type: 'KNOWS', strength: 1, metadata: {} },
          { id: 'e2', source: '2', target: '3', type: 'KNOWS', strength: 1, metadata: {} },
        ],
      };

      const scores = engine.calculateCentrality(graph);

      expect(scores).toHaveProperty('1');
      expect(scores).toHaveProperty('2');
      expect(scores).toHaveProperty('3');
      
      // Node 2 should have higher degree centrality as it's in the middle
      expect(scores['2'].degree).toBeGreaterThan(scores['1'].degree);
      expect(scores['2'].degree).toBeGreaterThan(scores['3'].degree);
    });

    it('should calculate PageRank scores', () => {
      const graph: EntityGraph = {
        nodes: [
          { id: '1', type: 'PERSON', label: 'A', riskScore: 0, metadata: {} },
          { id: '2', type: 'PERSON', label: 'B', riskScore: 0, metadata: {} },
        ],
        edges: [
          { id: 'e1', source: '1', target: '2', type: 'KNOWS', strength: 1, metadata: {} },
        ],
      };

      const scores = engine.calculateCentrality(graph);

      expect(scores['1'].pagerank).toBeGreaterThan(0);
      expect(scores['2'].pagerank).toBeGreaterThan(0);
    });
  });

  describe('detectRings', () => {
    it('should detect circular relationships', () => {
      const graph: EntityGraph = {
        nodes: [
          { id: '1', type: 'PERSON', label: 'A', riskScore: 0, metadata: {} },
          { id: '2', type: 'PERSON', label: 'B', riskScore: 0, metadata: {} },
          { id: '3', type: 'PERSON', label: 'C', riskScore: 0, metadata: {} },
        ],
        edges: [
          { id: 'e1', source: '1', target: '2', type: 'KNOWS', strength: 1, metadata: {} },
          { id: 'e2', source: '2', target: '3', type: 'KNOWS', strength: 1, metadata: {} },
          { id: 'e3', source: '3', target: '1', type: 'KNOWS', strength: 1, metadata: {} },
        ],
      };

      const rings = engine.detectRings(graph);
      expect(rings.length).toBeGreaterThan(0);
    });

    it('should return empty array for acyclic graph', () => {
      const graph: EntityGraph = {
        nodes: [
          { id: '1', type: 'PERSON', label: 'A', riskScore: 0, metadata: {} },
          { id: '2', type: 'PERSON', label: 'B', riskScore: 0, metadata: {} },
        ],
        edges: [
          { id: 'e1', source: '1', target: '2', type: 'KNOWS', strength: 1, metadata: {} },
        ],
      };

      const rings = engine.detectRings(graph);
      expect(rings).toHaveLength(0);
    });
  });

  describe('propagateRisk', () => {
    it('should propagate risk through the graph', () => {
      const graph: EntityGraph = {
        nodes: [
          { id: '1', type: 'PERSON', label: 'A', riskScore: 80, metadata: {} },
          { id: '2', type: 'PERSON', label: 'B', riskScore: 0, metadata: {} },
        ],
        edges: [
          { id: 'e1', source: '1', target: '2', type: 'KNOWS', strength: 0.8, metadata: {} },
        ],
      };

      const initialRisks = { '1': 80, '2': 0 };
      const propagatedRisks = engine.propagateRisk(graph, initialRisks);

      // Node 2 should have increased risk due to connection to high-risk node 1
      expect(propagatedRisks['2']).toBeGreaterThan(0);
    });
  });
});
