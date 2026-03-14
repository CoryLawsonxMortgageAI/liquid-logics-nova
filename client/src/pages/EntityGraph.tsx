import { useState } from 'react';
import { Network, Search, ZoomIn, ZoomOut, Filter } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';

// Mock graph data
const mockGraphData = {
  nodes: [
    { id: '1', label: 'John Smith', type: 'PERSON', riskScore: 45 },
    { id: '2', label: 'Smith LLC', type: 'LLC', riskScore: 78 },
    { id: '3', label: '123 Main St', type: 'PROPERTY', riskScore: 30 },
    { id: '4', label: 'Jane Doe', type: 'PERSON', riskScore: 25 },
    { id: '5', label: 'Doe Properties', type: 'COMPANY', riskScore: 62 },
  ],
  edges: [
    { source: '1', target: '2', type: 'OWNERSHIP', strength: 1 },
    { source: '2', target: '3', type: 'PROPERTY_TRANSFER', strength: 0.8 },
    { source: '1', target: '4', type: 'FAMILY', strength: 0.9 },
    { source: '4', target: '5', type: 'EMPLOYMENT', strength: 0.7 },
  ],
};

export function EntityGraph() {
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Entity Relationship Graph</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <ZoomIn className="w-4 h-4 mr-2" />
            Zoom In
          </Button>
          <Button variant="outline">
            <ZoomOut className="w-4 h-4 mr-2" />
            Zoom Out
          </Button>
          <Button variant="outline">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {/* Graph Visualization Placeholder */}
        <Card className="lg:col-span-3 min-h-[600px]">
          <CardContent className="p-0 h-full">
            <div className="relative w-full h-full bg-slate-50 rounded-lg overflow-hidden">
              {/* This would be ReactFlow in production */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <Network className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <p className="text-lg font-medium">Entity Graph Visualization</p>
                  <p className="text-sm text-muted-foreground">
                    {mockGraphData.nodes.length} entities, {mockGraphData.edges.length} relationships
                  </p>
                </div>
              </div>
              
              {/* Mock nodes rendered as simple divs */}
              {mockGraphData.nodes.map((node, i) => (
                <div
                  key={node.id}
                  className="absolute p-3 rounded-lg border bg-white shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                  style={{
                    left: `${20 + i * 15}%`,
                    top: `${20 + (i % 2) * 30}%`,
                  }}
                  onClick={() => setSelectedEntity(node.id)}
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${
                      node.riskScore > 60 ? 'bg-red-500' :
                      node.riskScore > 30 ? 'bg-yellow-500' :
                      'bg-green-500'
                    }`} />
                    <span className="font-medium text-sm">{node.label}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{node.type}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Sidebar */}
        <Card>
          <CardHeader>
            <CardTitle>Entity Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search entities..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {selectedEntity ? (
              <div className="space-y-4">
                {(() => {
                  const entity = mockGraphData.nodes.find(n => n.id === selectedEntity);
                  if (!entity) return null;
                  return (
                    <>
                      <div>
                        <p className="text-sm text-muted-foreground">Name</p>
                        <p className="font-medium">{entity.label}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Type</p>
                        <p className="font-medium">{entity.type}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Risk Score</p>
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                          entity.riskScore > 60 ? 'bg-red-100 text-red-800' :
                          entity.riskScore > 30 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {entity.riskScore}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Connections</p>
                        <p className="font-medium">
                          {mockGraphData.edges.filter(e => e.source === selectedEntity || e.target === selectedEntity).length} relationships
                        </p>
                      </div>
                    </>
                  );
                })()}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                Select an entity to view details
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
