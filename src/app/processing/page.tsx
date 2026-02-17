'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle } from 'lucide-react';

const steps = [
  'Parsing prescription...',
  'Extracting medical tests...',
  'Matching against clinical guidelines...',
  'Generating medical necessity score...',
  'Finalizing report...',
];

export default function ProcessingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setCurrentStep((prevStep) => {
        if (prevStep < steps.length - 1) {
          return prevStep + 1;
        }
        clearInterval(stepInterval);
        return prevStep;
      });
    }, 1000);

    const redirectTimeout = setTimeout(() => {
      // In a real app, you would get a report ID from the server
      const mockReportId = '12345';
      router.replace(`/report/${mockReportId}`);
    }, (steps.length + 1) * 1000);

    return () => {
      clearInterval(stepInterval);
      clearTimeout(redirectTimeout);
    };
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold font-headline mb-4">Analyzing Your Prescription</h1>
        <p className="text-muted-foreground mb-8">
          Please wait while we perform an evidence-based analysis. This should only take a moment.
        </p>

        <div className="space-y-4 text-left">
          {steps.map((step, index) => (
            <div key={index} className="flex items-center gap-3">
              {currentStep > index ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : currentStep === index ? (
                <div className="h-5 w-5 flex items-center justify-center">
                    <div className="h-2.5 w-2.5 bg-primary rounded-full animate-pulse"></div>
                </div>
              ) : (
                <div className="h-5 w-5 flex items-center justify-center">
                    <div className="h-2.5 w-2.5 bg-border rounded-full"></div>
                </div>
              )}
              <span className={`transition-colors ${currentStep >= index ? 'text-foreground' : 'text-muted-foreground'}`}>
                {step}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
