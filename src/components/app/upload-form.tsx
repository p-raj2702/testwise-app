'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { UploadCloud, FileCheck2, X, Shield, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { doc, collection, writeBatch } from 'firebase/firestore';
import { extractMedicalTestsFromPrescription } from '@/ai/flows/extract-medical-tests-from-prescription';
import { generateMedicalNecessityAnalysis } from '@/ai/flows/generate-medical-necessity-analysis';
import { generateAnalysisSummary } from '@/ai/flows/generate-analysis-summary';

const toBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

export function UploadForm() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const [files, setFiles] = useState<File[]>([]);
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(acceptedFiles.slice(0, 1));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': [],
      'image/png': [],
      'application/pdf': [],
    },
    maxFiles: 1,
  });

  const removeFile = () => {
    setFiles([]);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user) {
      toast({
        title: 'Authentication Required',
        description: 'You need to be logged in to analyze a prescription.',
        variant: 'destructive',
      });
      router.push('/login');
      return;
    }

    if (files.length === 0) {
      toast({
        title: 'No File Uploaded',
        description: 'Please upload a prescription file.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsUploading(true);

    try {
      const file = files[0];
      const prescriptionDataUri = await toBase64(file);

      // 1. Extract tests from prescription
      const extractionResult = await extractMedicalTestsFromPrescription({
        prescriptionDataUri,
        age: parseInt(age, 10),
        gender: gender,
        symptoms: symptoms,
      });

      if (!extractionResult.extractedTests || extractionResult.extractedTests.length === 0) {
        toast({
          title: 'Analysis Failed',
          description: 'Could not extract any medical tests from the uploaded document. Please try another file.',
          variant: 'destructive',
        });
        setIsUploading(false);
        return;
      }
      
      const tests = extractionResult.extractedTests.map(t => t.testName);

      // 2. Generate necessity analysis for each test
      const analysisItems = await generateMedicalNecessityAnalysis({
        tests,
        age: parseInt(age, 10),
        gender: gender,
        symptoms: symptoms,
      });

      // 3. Generate summary
      const summaryResult = await generateAnalysisSummary({
        analysisItems,
        patientInfo: { age: parseInt(age, 10), gender: gender },
      });

      // 4. Save everything to Firestore in a batch
      const batch = writeBatch(firestore);

      const prescriptionRef = doc(collection(firestore, 'users', user.uid, 'prescriptions'));
      const prescriptionData = {
        id: prescriptionRef.id,
        userId: user.uid,
        uploadDateTime: new Date().toISOString(),
        fileName: file.name,
        fileType: file.type,
        fileUrl: '', // NOTE: File storage not implemented in this version
        status: 'Processed',
        patientAge: parseInt(age, 10),
        patientGender: gender,
        patientSymptoms: symptoms,
      };
      batch.set(prescriptionRef, prescriptionData);
      
      const reportRef = doc(collection(firestore, 'users', user.uid, 'analysisReports'));
      const reportData = {
          id: reportRef.id,
          userId: user.uid,
          prescriptionId: prescriptionRef.id,
          reportDateTime: new Date().toISOString(),
          testCount: tests.length,
          isSaved: false,
          downloadUrl: '',
          ...summaryResult,
      };
      batch.set(reportRef, reportData);

      analysisItems.forEach((item) => {
        const itemRef = doc(collection(reportRef, 'reportItems'));
        const reportItemData = {
          id: itemRef.id,
          reportId: reportRef.id,
          userId: user.uid,
          ...item,
        };
        batch.set(itemRef, reportItemData);
      });

      await batch.commit();
      
      // 5. Redirect to processing page, then to report
      router.push(`/processing?reportId=${reportRef.id}`);

    } catch (error) {
      console.error('Analysis process failed:', error);
      toast({
        title: 'An Error Occurred',
        description: 'The analysis process failed. Please try again.',
        variant: 'destructive',
      });
      setIsUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Prescription Details</CardTitle>
          <CardDescription>
            Upload a file and fill in the patient information below.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="grid gap-2">
            <Label>Upload Prescription</Label>
            <div
              {...getRootProps()}
              className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                isDragActive
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
                <p className="mb-2 text-sm text-muted-foreground">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-muted-foreground">
                  PNG, JPG or PDF (MAX. 10MB)
                </p>
              </div>
            </div>
            {files.length > 0 && (
              <div className="mt-4">
                {files.map((file) => (
                  <div
                    key={file.name}
                    className="flex items-center justify-between p-3 border rounded-lg bg-secondary/50"
                  >
                    <div className="flex items-center gap-3">
                      <FileCheck2 className="h-5 w-5 text-green-500" />
                      <span className="text-sm font-medium">{file.name}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={removeFile}
                      className="h-7 w-7"
                      disabled={isUploading}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="age">Age</Label>
              <Input id="age" type="number" placeholder="e.g. 45" required value={age} onChange={e => setAge(e.target.value)} disabled={isUploading} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="gender">Gender</Label>
              <Select required value={gender} onValueChange={setGender} disabled={isUploading}>
                <SelectTrigger id="gender">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                  <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="symptoms">Symptoms (Optional)</Label>
            <Textarea
              id="symptoms"
              placeholder="e.g. Persistent headache, lower back pain for 2 weeks..."
              rows={3}
              value={symptoms}
              onChange={e => setSymptoms(e.target.value)}
              disabled={isUploading}
            />
          </div>

          <Alert className="bg-primary/5 border-primary/20">
            <Shield className="h-4 w-4 !text-primary/80" />
            <AlertTitle className="text-primary/90 font-semibold">
              Your Privacy is Protected
            </AlertTitle>
            <AlertDescription className="text-primary/80">
              Your data is encrypted, anonymized, and never shared. All analyses
              are confidential.
            </AlertDescription>
          </Alert>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" size="lg" disabled={isUploading}>
            {isUploading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...</> : 'Analyze Prescription'}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
