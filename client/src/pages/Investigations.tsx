import { useState } from 'react';
import { Search, Plus, FileText, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { formatDate } from '../lib/utils';

const investigations = [
  {
    id: '1',
    caseNumber: 'INV-2024-0045',
    title: 'LLC Shell Company Investigation',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    assignedTo: 'John Analyst',
    createdAt: '2024-01-15',
    loanNumber: 'L-2024-0056',
  },
  {
    id: '2',
    caseNumber: 'INV-2024-0044',
    title: 'Synthetic Identity Fraud Case',
    priority: 'CRITICAL',
    status: 'OPEN',
    assignedTo: 'Sarah Investigator',
    createdAt: '2024-01-14',
    loanNumber: 'L-2024-0045',
  },
  {
    id: '3',
    caseNumber: 'INV-2024-0032',
    title: 'Appraisal Inflation Review',
    priority: 'MEDIUM',
    status: 'PENDING_REVIEW',
    assignedTo: 'Mike Manager',
    createdAt: '2024-01-10',
    loanNumber: 'L-2024-0032',
  },
  {
    id: '4',
    caseNumber: 'INV-2024-0018',
    title: 'Straw Buyer Network Analysis',
    priority: 'HIGH',
    status: 'CLOSED',
    assignedTo: 'Jane Detective',
    createdAt: '2024-01-05',
    loanNumber: 'L-2024-0018',
  },
];

export function Investigations() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredInvestigations = investigations.filter(inv =>
    inv.caseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'OPEN': return <AlertCircle className="w-4 h-4 text-blue-500" />;
      case 'IN_PROGRESS': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'PENDING_REVIEW': return <FileText className="w-4 h-4 text-purple-500" />;
      case 'CLOSED': return <CheckCircle className="w-4 h-4 text-green-500" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Fraud Investigations</h1>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          New Investigation
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by case number or title..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active Investigations</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Case Number</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Loan</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvestigations.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell className="font-medium">{inv.caseNumber}</TableCell>
                  <TableCell>{inv.title}</TableCell>
                  <TableCell>{inv.loanNumber}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      inv.priority === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                      inv.priority === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                      inv.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {inv.priority}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(inv.status)}
                      <span>{inv.status.replace('_', ' ')}</span>
                    </div>
                  </TableCell>
                  <TableCell>{inv.assignedTo}</TableCell>
                  <TableCell>{formatDate(inv.createdAt)}</TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm">View</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
