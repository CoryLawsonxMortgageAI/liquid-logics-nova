import { useState } from 'react';
import { Search, Filter, Plus, FileText, AlertTriangle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { formatCurrency, formatDate, formatRiskScore } from '../lib/utils';

// Mock data
const loans = [
  {
    id: '1',
    loanNumber: 'L-2024-0001',
    borrowerName: 'John Smith',
    loanAmount: 750000,
    loanType: 'NON_QM',
    status: 'UNDER_REVIEW',
    riskScore: 45,
    createdAt: '2024-01-15',
  },
  {
    id: '2',
    loanNumber: 'L-2024-0002',
    borrowerName: 'Sarah Johnson',
    loanAmount: 520000,
    loanType: 'DSCR',
    status: 'PENDING',
    riskScore: 82,
    createdAt: '2024-01-14',
  },
  {
    id: '3',
    loanNumber: 'L-2024-0003',
    borrowerName: 'Michael Chen',
    loanAmount: 890000,
    loanType: 'BANK_STATEMENT',
    status: 'APPROVED',
    riskScore: 25,
    createdAt: '2024-01-13',
  },
  {
    id: '4',
    loanNumber: 'L-2024-0004',
    borrowerName: 'Emily Davis',
    loanAmount: 650000,
    loanType: 'ASSET_QUALIFIER',
    status: 'UNDER_REVIEW',
    riskScore: 67,
    createdAt: '2024-01-12',
  },
  {
    id: '5',
    loanNumber: 'L-2024-0005',
    borrowerName: 'Robert Wilson',
    loanAmount: 420000,
    loanType: 'NON_QM',
    status: 'DECLINED',
    riskScore: 91,
    createdAt: '2024-01-11',
  },
];

export function Loans() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const filteredLoans = loans.filter(loan => {
    const matchesSearch = 
      loan.loanNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.borrowerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || loan.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Loans</h1>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          New Application
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by loan number or borrower..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="px-3 py-2 rounded-md border border-input bg-background"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="APPROVED">Approved</option>
              <option value="DECLINED">Declined</option>
            </select>
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Loans Table */}
      <Card>
        <CardHeader>
          <CardTitle>Loan Applications</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loan Number</TableHead>
                <TableHead>Borrower</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Risk Score</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLoans.map((loan) => {
                const riskInfo = formatRiskScore(loan.riskScore);
                return (
                  <TableRow key={loan.id}>
                    <TableCell className="font-medium">{loan.loanNumber}</TableCell>
                    <TableCell>{loan.borrowerName}</TableCell>
                    <TableCell>{formatCurrency(loan.loanAmount)}</TableCell>
                    <TableCell>{loan.loanType}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        loan.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                        loan.status === 'DECLINED' ? 'bg-red-100 text-red-800' :
                        loan.status === 'UNDER_REVIEW' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {loan.status.replace('_', ' ')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${riskInfo.color}`}>
                        {riskInfo.text} ({loan.riskScore})
                      </span>
                    </TableCell>
                    <TableCell>{formatDate(loan.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon">
                          <FileText className="w-4 h-4" />
                        </Button>
                        {loan.riskScore >= 60 && (
                          <Button variant="ghost" size="icon" className="text-red-500">
                            <AlertTriangle className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
