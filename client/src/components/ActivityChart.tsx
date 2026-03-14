import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

// Mock data
const data = [
  { date: '2024-01-01', fraudAnalyses: 12, investigations: 2, alerts: 5 },
  { date: '2024-01-02', fraudAnalyses: 18, investigations: 3, alerts: 8 },
  { date: '2024-01-03', fraudAnalyses: 15, investigations: 1, alerts: 4 },
  { date: '2024-01-04', fraudAnalyses: 22, investigations: 4, alerts: 12 },
  { date: '2024-01-05', fraudAnalyses: 28, investigations: 5, alerts: 15 },
  { date: '2024-01-06', fraudAnalyses: 20, investigations: 2, alerts: 7 },
  { date: '2024-01-07', fraudAnalyses: 25, investigations: 3, alerts: 9 },
  { date: '2024-01-08', fraudAnalyses: 30, investigations: 6, alerts: 18 },
  { date: '2024-01-09', fraudAnalyses: 35, investigations: 4, alerts: 14 },
  { date: '2024-01-10', fraudAnalyses: 28, investigations: 3, alerts: 11 },
];

export function ActivityChart() {
  const formattedData = useMemo(() => {
    return data.map(item => ({
      ...item,
      date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    }));
  }, []);

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={formattedData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="fraudAnalyses"
            name="Fraud Analyses"
            stroke="#3b82f6"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="investigations"
            name="Investigations"
            stroke="#8b5cf6"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="alerts"
            name="Alerts"
            stroke="#ef4444"
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
