import { mockReport, ReportData } from '@/lib/data';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  CircleAlert,
  Download,
  Share2,
  TrendingDown,
  DollarSign,
  Clock,
  Star,
  ShieldAlert,
} from 'lucide-react';

// This would typically fetch data based on the ID
async function getReportData(id: string): Promise<ReportData> {
  console.log(`Fetching report for ID: ${id}`);
  // In a real app, you would fetch from your database:
  // const report = await db.collection('reports').doc(id).get();
  // return report.data() as ReportData;
  return mockReport;
}

const evidenceLevelMap = {
  High: { stars: 3, label: 'High' },
  Moderate: { stars: 2, label: 'Moderate' },
  Low: { stars: 1, label: 'Low' },
};

const riskColorMap = {
    Low: "bg-green-100 text-green-800 border-green-200",
    Medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
    High: "bg-red-100 text-red-800 border-red-200",
}

export default async function ReportPage({
  params,
}: {
  params: { id: string };
}) {
  const report = await getReportData(params.id);

  return (
    <div className="bg-secondary/30">
        <div className="container mx-auto py-8 md:py-12 px-4 md:px-6">
            <div className="mb-8">
                <Card>
                <Alert variant="destructive" className="rounded-lg rounded-b-none border-b-0">
                    <ShieldAlert className="h-4 w-4" />
                    <AlertTitle className="font-semibold">Legal Disclaimer</AlertTitle>
                    <AlertDescription>
                        This tool provides informational second opinion support and does not replace professional medical consultation. Always consult with your doctor.
                    </AlertDescription>
                </Alert>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="text-3xl font-headline">Analysis Report</CardTitle>
                        <CardDescription>
                            Patient: {report.patientInfo.age}-year-old {report.patientInfo.gender}
                        </CardDescription>
                    </div>
                     <div className="flex gap-2">
                        <Button variant="outline"><Share2 className="mr-2 h-4 w-4" /> Share</Button>
                        <Button><Download className="mr-2 h-4 w-4" /> Download PDF</Button>
                    </div>
                </CardHeader>
                </Card>
            </div>
            
            {/* Risk Summary Panel */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Over-testing Risk</CardTitle>
                        <TrendingDown className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${riskColorMap[report.riskSummary.overtestingRisk].replace('bg-', 'text-')}`}>{report.riskSummary.overtestingRisk}</div>
                        <p className="text-xs text-muted-foreground">Based on the provided tests</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Potential Cost Saving</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${report.riskSummary.costSavingEstimate}</div>
                        <p className="text-xs text-muted-foreground">Estimate on optional tests</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Medical Urgency</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${riskColorMap[report.riskSummary.medicalUrgency].replace('bg-', 'text-')}`}>{report.riskSummary.medicalUrgency}</div>
                        <p className="text-xs text-muted-foreground">Consult your doctor for next steps</p>
                    </CardContent>
                </Card>
            </div>

            {/* Analysis Report */}
            <Card>
                <CardHeader>
                    <CardTitle>Detailed Analysis</CardTitle>
                    <CardDescription>Evidence-based breakdown for each test.</CardDescription>
                </CardHeader>
                <CardContent>
                <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
                    {report.analysis.map((test, index) => (
                    <AccordionItem value={`item-${index}`} key={index}>
                        <AccordionTrigger className="text-lg hover:no-underline">
                        <div className="flex items-center gap-4 w-full">
                            <span className="flex-grow text-left">{test.testName}</span>
                             <Badge 
                                className={`
                                    ${test.necessity === 'Necessary' && 'bg-blue-100 text-blue-800'}
                                    ${test.necessity === 'Optional' && 'bg-yellow-100 text-yellow-800'}
                                    ${test.necessity === 'Not Routinely Recommended' && 'bg-gray-100 text-gray-800'}
                                `}
                                variant="outline"
                            >
                                {test.necessity}
                            </Badge>
                        </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-2 text-base">
                            <div className="grid gap-6 p-4 bg-secondary/40 rounded-lg">
                                 <div>
                                    <h4 className="font-semibold text-sm mb-2 text-muted-foreground">Decision Rationale</h4>
                                    <p className="text-foreground/80">{test.explanation}</p>
                                </div>
                                
                                 <Separator />

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <h4 className="font-semibold text-sm mb-2 text-muted-foreground flex items-center gap-2"><Star className="h-4 w-4"/>Evidence Level: {test.evidenceLevel}</h4>
                                        <p className="text-foreground/80">The recommendation is based on a {test.evidenceLevel.toLowerCase()} level of clinical evidence from global health guidelines.</p>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-sm mb-2 text-muted-foreground flex items-center gap-2"><CircleAlert className="h-4 w-4" />When This Test Becomes Necessary</h4>
                                        <p className="text-foreground/80">{test.whenNecessary}</p>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-sm mb-2 text-muted-foreground flex items-center gap-2"><Clock className="h-4 w-4" />Is Watchful Waiting Possible?</h4>
                                        <p className="text-foreground/80">{test.watchfulWaiting}</p>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-sm mb-2 text-muted-foreground flex items-center gap-2"><DollarSign className="h-4 w-4" />Lower-Cost Alternatives</h4>
                                        <p className="text-foreground/80">{test.alternatives}</p>
                                    </div>
                                </div>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                    ))}
                </Accordion>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
