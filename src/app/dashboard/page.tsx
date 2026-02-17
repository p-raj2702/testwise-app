'use client';

import Link from 'next/link';
import { useMemo } from 'react';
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
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import type { AnalysisReport } from '@/lib/data'; // We can reuse the type
import { collection } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

const getRiskLevel = (score: number): 'Low' | 'Medium' | 'High' => {
  if (score < 40) return 'Low';
  if (score < 70) return 'Medium';
  return 'High';
};

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const reportsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'users', user.uid, 'analysisReports');
  }, [firestore, user]);

  const { data: reports, isLoading: areReportsLoading } =
    useCollection<AnalysisReport>(reportsQuery);

  const sortedReports = useMemo(() => {
    if (!reports) return [];
    return [...reports].sort(
      (a, b) =>
        new Date(b.reportDateTime).getTime() -
        new Date(a.reportDateTime).getTime()
    );
  }, [reports]);

  const renderSkeleton = () => (
    <TableRow>
      <TableCell>
        <Skeleton className="h-5 w-32" />
      </TableCell>
      <TableCell className="text-center">
        <Skeleton className="h-5 w-10 mx-auto" />
      </TableCell>
      <TableCell className="text-center">
        <Skeleton className="h-6 w-16 mx-auto" />
      </TableCell>
      <TableCell className="text-right">
        <Skeleton className="h-8 w-28 ml-auto" />
      </TableCell>
    </TableRow>
  );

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
              {isUserLoading || areReportsLoading ? (
                <>
                  {renderSkeleton()}
                  {renderSkeleton()}
                  {renderSkeleton()}
                </>
              ) : sortedReports && sortedReports.length > 0 ? (
                sortedReports.map((report) => {
                  const riskLevel = getRiskLevel(
                    report.overallOvertestingRiskScore
                  );
                  return (
                    <TableRow key={report.id}>
                      <TableCell className="font-medium">
                        {new Date(report.reportDateTime).toLocaleDateString(
                          'en-US',
                          {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          }
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {report.testCount}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={
                            riskLevel === 'High'
                              ? 'destructive'
                              : riskLevel === 'Medium'
                              ? 'secondary'
                              : 'default'
                          }
                          className={
                            riskLevel === 'Low'
                              ? 'bg-green-100 text-green-800'
                              : ''
                          }
                        >
                          {riskLevel}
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
                  );
                })
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center text-muted-foreground py-10"
                  >
                    You have no analysis reports yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
