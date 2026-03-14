import { useState } from 'react';
import { ShieldAlert, Search, TrendingUp, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { RiskGauge } from '../components/RiskGauge';

const fraudPatterns = [
  { id: 'llc-shell', name: 'LLC Shell Company', count: 12, severity: 'high' },
  { id: 'synthetic', name: 'Synthetic Identity', count: 5, severity: 'critical' },
  { id: 'ghost', name: 'Ghost Mortgage', count: 3, severity: 'critical' },
  { id: 'appraisal', name: 'Appraisal Inflation', count: 8, severity: 'high' },
  { id: 'straw', name: 'Straw Buyer', count: 6, severity: 'high' },
  { id: 'bank-fraud', name: 'Bank Statement Fraud', count: 15, severity: 'medium' },
];

const recentAlerts = [
  { id: 1, loanNumber: 'L-2024-0056', type: 'LLC Shell Company', score: 87, time: '5 min ago' },
  { id: 2, loanNumber: 'L-2024-0045', type: 'Synthetic Identity', score: 92, time: '12 min ago' },
  { id: 3, loanNumber: 'L-2024-0032', type: 'Appraisal Inflation', score: 76, time: '1 hour ago' },
];

export function FraudIntelligence() {
  const [loanNumber, setLoanNumber] = useState('');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Fraud Intelligence</h1>
        <Button>
          <ShieldAlert className="w-4 h-4 mr-2" />
          Run Analysis
        </Button>
      </div>

      {/* Quick Search */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Enter loan number to analyze..."
                className="pl-10"
                value={loanNumber}
                onChange={(e) => setLoanNumber(e.target.value)}
              />
            </div>
            <Button>Analyze</Button>
          </div>
        </CardContent>
      </Card>

      {/* Fraud Patterns Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Fraud Patterns Detected</CardTitle>
            <CardDescription>Breakdown by pattern type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {fraudPatterns.map((pattern) => (
                <div key={pattern.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      pattern.severity === 'critical' ? 'bg-red-600' :
                      pattern.severity === 'high' ? 'bg-orange-500' :
                      'bg-yellow-500'
                    }`} />
                    <span className="font-medium">{pattern.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground">{pattern.count} cases</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      pattern.severity === 'critical' ? 'bg-red-100 text-red-800' :
                      pattern.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {pattern.severity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Risk Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <RiskGauge score={42} />
          </CardContent>
        </Card>
      </div>

      {/* Recent Alerts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent High-Risk Alerts</CardTitle>
            <CardDescription>Loans requiring immediate attention</CardDescription>
          </div>
          <AlertCircle className="h-5 w-5 text-red-500" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentAlerts.map((alert) => (
              <div key={alert.id} className="flex items-center justify-between p-4 rounded-lg border border-red-200 bg-red-50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                    <span className="text-lg font-bold text-red-600">{alert.score}</span>
                  </div>
                  <div>
                    <p className="font-medium">{alert.loanNumber}</p>
                    <p className="text-sm text-muted-foreground">{alert.type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">{alert.time}</span>
                  <Button size="sm" variant="outline">View</Button>
                  <Button size="sm">Investigate</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
