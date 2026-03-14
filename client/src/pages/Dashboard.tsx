import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { 
  FileText, 
  ShieldAlert, 
  Search, 
  TrendingUp, 
  AlertTriangle,
  Activity,
  Bot
} from 'lucide-react';
import { formatCurrency, formatRiskScore } from '../lib/utils';
import { RiskGauge } from '../components/RiskGauge';
import { ActivityChart } from '../components/ActivityChart';

// Mock data - would come from API
const dashboardStats = {
  totalLoans: 248,
  fraudAnalyses: 186,
  highRiskLoans: 23,
  investigations: 12,
  avgRiskScore: 34.5,
  loansByStatus: [
    { status: 'PENDING', count: 45 },
    { status: 'UNDER_REVIEW', count: 78 },
    { status: 'APPROVED', count: 89 },
    { status: 'DECLINED', count: 24 },
    { status: 'FUNDED', count: 12 },
  ],
};

const recentActivity = [
  { id: 1, type: 'fraud_alert', description: 'High risk loan detected', time: '2 min ago', severity: 'high' },
  { id: 2, type: 'investigation', description: 'New investigation opened #INV-2024-045', time: '15 min ago', severity: 'medium' },
  { id: 3, type: 'agent', description: 'SENTINEL completed fraud analysis', time: '1 hour ago', severity: 'low' },
  { id: 4, type: 'loan', description: 'Loan application submitted #L-2024-1892', time: '2 hours ago', severity: 'low' },
];

export function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => dashboardStats,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline">Export Report</Button>
          <Button>Run Analysis</Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Loans</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalLoans}</div>
            <p className="text-xs text-muted-foreground">+12 from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fraud Analyses</CardTitle>
            <ShieldAlert className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.fraudAnalyses}</div>
            <p className="text-xs text-muted-foreground">75% of loans analyzed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Risk Loans</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats?.highRiskLoans}</div>
            <p className="text-xs text-muted-foreground">Requires immediate attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Investigations</CardTitle>
            <Search className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.investigations}</div>
            <p className="text-xs text-muted-foreground">3 opened this week</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Risk Overview */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Risk Overview</CardTitle>
            <CardDescription>Average risk score and trends</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-8">
              <div className="flex-1">
                <RiskGauge score={stats?.avgRiskScore || 0} />
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <p className="text-sm font-medium">Risk Distribution</p>
                  <div className="mt-2 space-y-2">
                    {stats?.loansByStatus.map((status) => (
                      <div key={status.status} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{status.status}</span>
                        <span className="font-medium">{status.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest system events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className={`mt-0.5 w-2 h-2 rounded-full ${
                    activity.severity === 'high' ? 'bg-red-500' :
                    activity.severity === 'medium' ? 'bg-yellow-500' :
                    'bg-green-500'
                  }`} />
                  <div className="flex-1">
                    <p className="text-sm">{activity.description}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Trends</CardTitle>
          <CardDescription>30-day fraud detection and investigation activity</CardDescription>
        </CardHeader>
        <CardContent>
          <ActivityChart />
        </CardContent>
      </Card>

      {/* Agent Status */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>AI Agent Status</CardTitle>
            <CardDescription>Current system agent operations</CardDescription>
          </div>
          <Bot className="h-5 w-5 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            {[
              { name: 'DIEGO', status: 'Active', tasks: 45, type: 'Loan Intelligence' },
              { name: 'MARTIN', status: 'Active', tasks: 23, type: 'Workflow' },
              { name: 'SENTINEL', status: 'Active', tasks: 67, type: 'Fraud Detection' },
              { name: 'JARVIS', status: 'Active', tasks: 12, type: 'Orchestration' },
            ].map((agent) => (
              <div key={agent.name} className="flex items-center gap-3 p-3 rounded-lg border">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{agent.name}</p>
                  <p className="text-xs text-muted-foreground">{agent.type}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-xs">{agent.tasks} tasks today</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
