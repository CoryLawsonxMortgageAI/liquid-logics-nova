import { useState } from 'react';
import { Bot, Play, Pause, Activity, Terminal } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const agents = [
  {
    id: 'diego',
    name: 'DIEGO',
    type: 'Loan Intelligence',
    status: 'RUNNING',
    tasksCompleted: 1250,
    avgResponseTime: '2.3s',
    memory: 78,
    lastActivity: '2 min ago',
    description: 'Underwriting analysis and loan intelligence',
  },
  {
    id: 'martin',
    name: 'MARTIN',
    type: 'Workflow Automation',
    status: 'RUNNING',
    tasksCompleted: 890,
    avgResponseTime: '1.8s',
    memory: 45,
    lastActivity: '5 min ago',
    description: 'Pipeline orchestration and task management',
  },
  {
    id: 'sentinel',
    name: 'SENTINEL',
    type: 'Fraud Detection',
    status: 'RUNNING',
    tasksCompleted: 2100,
    avgResponseTime: '3.1s',
    memory: 156,
    lastActivity: '30 sec ago',
    description: 'Fraud intelligence and investigation support',
  },
  {
    id: 'jarvis',
    name: 'JARVIS',
    type: 'System Orchestrator',
    status: 'RUNNING',
    tasksCompleted: 567,
    avgResponseTime: '0.5s',
    memory: 23,
    lastActivity: '1 min ago',
    description: 'Agent coordination and system management',
  },
];

const activityLog = [
  { id: 1, agent: 'SENTINEL', action: 'Completed fraud analysis', target: 'L-2024-0056', time: '30 sec ago' },
  { id: 2, agent: 'DIEGO', action: 'Analyzed bank statement', target: 'DOC-8923', time: '2 min ago' },
  { id: 3, agent: 'MARTIN', action: 'Created workflow', target: 'WF-1234', time: '5 min ago' },
  { id: 4, agent: 'JARVIS', action: 'Routed task', target: 'DIEGO', time: '6 min ago' },
  { id: 5, agent: 'SENTINEL', action: 'Generated alert', target: 'High risk detected', time: '12 min ago' },
];

export function AgentMonitor() {
  const [selectedAgent, setSelectedAgent] = useState(agents[0]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">AI Agent Monitor</h1>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg border">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm font-medium">All Systems Operational</span>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {agents.map((agent) => (
          <Card 
            key={agent.id}
            className={`cursor-pointer transition-all ${selectedAgent.id === agent.id ? 'ring-2 ring-primary' : ''}`}
            onClick={() => setSelectedAgent(agent)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Bot className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">{agent.name}</p>
                    <p className="text-xs text-muted-foreground">{agent.type}</p>
                  </div>
                </div>
                <div className={`w-2 h-2 rounded-full ${agent.status === 'RUNNING' ? 'bg-green-500' : 'bg-yellow-500'}`} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-muted-foreground">Tasks</p>
                  <p className="font-medium">{agent.tasksCompleted.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Response</p>
                  <p className="font-medium">{agent.avgResponseTime}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{selectedAgent.name}</CardTitle>
                <CardDescription>{selectedAgent.description}</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <Pause className="w-4 h-4 mr-2" />
                  Pause
                </Button>
                <Button size="sm">
                  <Play className="w-4 h-4 mr-2" />
                  Execute Task
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="activity">
              <TabsList>
                <TabsTrigger value="activity">Activity</TabsTrigger>
                <TabsTrigger value="memory">Memory</TabsTrigger>
                <TabsTrigger value="tools">Tools</TabsTrigger>
              </TabsList>
              <TabsContent value="activity" className="space-y-4">
                <div className="border rounded-lg p-4 font-mono text-sm bg-slate-50">
                  <div className="flex items-center gap-2 mb-2">
                    <Terminal className="w-4 h-4" />
                    <span className="font-semibold">Agent Activity Log</span>
                  </div>
                  {activityLog.filter(a => a.agent === selectedAgent.name).map((log) => (
                    <div key={log.id} className="py-1 text-muted-foreground">
                      <span className="text-slate-400">[{log.time}]</span>{' '}
                      <span className="text-primary">{log.action}</span>{' '}
                      <span className="text-slate-600">→ {log.target}</span>
                    </div>
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="memory">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Memory Usage</span>
                    <span className="text-sm font-medium">{selectedAgent.memory} MB</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full"
                      style={{ width: `${(selectedAgent.memory / 200) * 100}%` }}
                    />
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="tools">
                <div className="grid grid-cols-2 gap-2">
                  {['analyze_loan', 'verify_income', 'detect_fraud', 'generate_report'].map((tool) => (
                    <div key={tool} className="p-3 rounded-lg border text-sm">
                      <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-green-500" />
                        <span className="font-medium">{tool.replace('_', ' ')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activityLog.map((log) => (
                <div key={log.id} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{log.agent}</p>
                    <p className="text-sm text-muted-foreground">{log.action}</p>
                    <p className="text-xs text-muted-foreground">{log.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
