import { UploadForm } from '@/components/app/upload-form';

export default function UploadPage() {
  return (
    <div className="container mx-auto max-w-3xl py-8 md:py-12 px-4 md:px-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold font-headline">
          Upload Your Prescription
        </h1>
        <p className="text-muted-foreground mt-2">
          Provide your prescription and a few details to start the analysis.
        </p>
      </div>
      <UploadForm />
    </div>
  );
}
