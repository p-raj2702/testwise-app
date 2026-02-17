import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Globe,
  FileText,
  HeartHandshake,
  ShieldCheck,
  UploadCloud,
  FileSearch,
  ClipboardList,
  BarChart,
} from 'lucide-react';

const trustBadges = [
  {
    icon: Globe,
    text: 'WHO guideline based',
  },
  {
    icon: FileText,
    text: 'NICE pathway compliant',
  },
  {
    icon: ShieldCheck,
    text: 'Evidence backed',
  },
  {
    icon: HeartHandshake,
    text: 'Patient-safe',
  },
];

const howItWorksSteps = [
  {
    step: 1,
    title: 'Upload Prescription',
    icon: UploadCloud,
  },
  {
    step: 2,
    title: 'Clinical Guideline Check',
    icon: FileSearch,
  },
  {
    step: 3,
    title: 'Necessity Analysis',
    icon: ClipboardList,
  },
  {
    step: 4,
    title: 'Evidence-Based Report',
    icon: BarChart,
  },
];

export default function Home() {
  return (
    <div className="flex flex-col items-center">
      <section className="w-full py-20 md:py-32 bg-background">
        <div className="container mx-auto text-center px-4 md:px-6">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tighter text-foreground mb-4 font-headline">
              Know if your medical test is really necessary
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              Upload your prescription and receive an evidence-based second
              opinion using global medical guidelines.
            </p>
            <Button asChild size="lg">
              <Link href="/upload">Upload Prescription</Link>
            </Button>
          </div>

          <div className="mt-16 max-w-4xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {trustBadges.map((badge, index) => (
                <div key={index} className="flex flex-col items-center gap-2">
                  <badge.icon className="h-8 w-8 text-primary" />
                  <span className="text-sm font-medium text-muted-foreground">
                    {badge.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="w-full py-20 md:py-24 bg-secondary/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">How It Works</h2>
            <p className="text-muted-foreground mt-2">
              A simple, transparent process to get you the answers you need.
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {howItWorksSteps.map((step) => (
              <Card
                key={step.step}
                className="bg-card/50 border-border/50 shadow-sm hover:shadow-md transition-shadow"
              >
                <CardContent className="flex flex-col items-center text-center p-6">
                  <div className="mb-4 flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary">
                    <step.icon className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-semibold text-primary mb-2">
                    Step {step.step}
                  </p>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
