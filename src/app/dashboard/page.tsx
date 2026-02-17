import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, PlusCircle } from 'lucide-react';

const reportHistory = [
  {
    id: '12345',
    date: '2024-05-15',
    testCount: 3,
    riskLevel: 'Medium',
  },
  {
    id: '67890',
    date: '2024-03-22',
    testCount: 1,
    riskLevel: 'Low',
  },
  {
    id: '13579',
    date: '2023-11-10',
    testCount: 5,
    riskLevel: 'High',
  },
];

export default function DashboardPage() {
  return (
    <div className="container mx-auto py-8 md:py-12 px-4 md:px-6">
      <div className="flex items-center justify-between mb-8">
        <div className="grid gap-1">
          <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
          <p className="text-muted-foreground">
            View your past analysis reports and start a new one.
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/upload">
            <PlusCircle className="mr-2 h-5 w-5" />
            New Analysis
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Report History</CardTitle>
          <CardDescription>
            Here is a list of your previous prescription analyses.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead className="text-center">Tests Analyzed</TableHead>
                <TableHead className="text-center">Over-testing Risk</TableHead>
                <TableHead className="text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reportHistory.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="font-medium">
                    {new Date(report.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </TableCell>
                  <TableCell className="text-center">
                    {report.testCount}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge
                      variant={
                        report.riskLevel === 'High'
                          ? 'destructive'
                          : report.riskLevel === 'Medium'
                          ? 'secondary'
                          : 'default'
                      }
                      className={report.riskLevel === 'Low' ? 'bg-green-100 text-green-800' : ''}
                    >
                      {report.riskLevel}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/report/${report.id}`}>
                        View Report
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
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
